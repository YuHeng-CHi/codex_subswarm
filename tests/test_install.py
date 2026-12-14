import io
import json
from contextlib import redirect_stdout
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

import install as app


class Installer(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory(prefix="swarm install ")
        self.addCleanup(temp.cleanup)
        self.profile = Path(temp.name) / "test profile"
        self.roots = app.locations(self.profile)
        self.enterContext(redirect_stdout(io.StringIO()))

    def test_dry_run_reinstall_and_undo(self):
        app.install(self.roots, dry=True)
        self.assertFalse(self.profile.exists())
        token = app.install(self.roots)
        for name in app.FILES:
            self.assertEqual((app.SOURCE / name).read_bytes(), app.destination(self.roots, name).read_bytes())
        self.assertIsNone(app.install(self.roots))
        self.assertEqual(len(list(self.roots["backups"].iterdir())), 1)
        app.rollback(self.roots, token, dry=True)
        self.assertTrue(app.destination(self.roots, app.ROUTES).exists())
        app.rollback(self.roots, token)
        app.rollback(self.roots, token)
        self.assertTrue(all(not app.destination(self.roots, name).exists() for name in app.FILES))

    def test_preserves_user_files_and_custom_routes(self):
        skill = self.roots[app.SKILL]
        (skill / "references").mkdir(parents=True)
        files = {skill / "my-notes": b"unchanged", app.destination(self.roots, app.ROUTES): b"custom"}
        for file, data in files.items():
            file.write_bytes(data)
        old = skill / "SKILL.md"
        old.write_bytes(b"previous version")
        token = app.install(self.roots)
        self.assertNotEqual(old.read_bytes(), b"previous version")
        app.rollback(self.roots, token)
        self.assertEqual(old.read_bytes(), b"previous version")
        for file, data in files.items():
            self.assertEqual(file.read_bytes(), data)

    def test_after_install_edit_is_preserved(self):
        token = app.install(self.roots)
        path = app.destination(self.roots, app.FILES[0])
        path.write_bytes(b"local edit")
        with self.assertRaisesRegex(ValueError, "changed"):
            app.rollback(self.roots, token)
        self.assertEqual(path.read_bytes(), b"local edit")
        self.assertTrue(all(app.destination(self.roots, name).exists() for name in app.FILES))

    def test_partial_failure_restores_first_package(self):
        before = self.roots[app.SKILL] / "SKILL.md"
        before.parent.mkdir(parents=True)
        before.write_bytes(b"original")
        write = app.atomic
        def fail_once(dst, data):
            if dst == self.roots[app.VIEW] / "panel.js":
                raise OSError("simulated interruption")
            write(dst, data)
        with patch.object(app, "atomic", side_effect=fail_once), self.assertRaises(OSError):
            app.install(self.roots)
        self.assertEqual(before.read_bytes(), b"original")
        self.assertEqual([n for n in app.FILES if app.destination(self.roots, n).exists()],
                         ["codexpp-swarm/SKILL.md"])

    def test_rollback_validation(self):
        token = app.install(self.roots)
        with self.assertRaises(ValueError):
            app.rollback(self.roots, "../bad")
        path = self.roots["backups"] / token / "manifest.json"
        m = json.loads(path.read_text(encoding="utf-8"))
        m["files"]["../outside"] = {}
        path.write_text(json.dumps(m), encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "Unknown package"):
            app.rollback(self.roots, token)

    @unittest.skipUnless(app.os.name == "nt", "Windows launcher")
    def test_cmd_in_path_with_spaces(self):
        args = [str(app.SOURCE / "install.cmd"), "--prefix", str(self.profile)]
        for _ in range(2):
            result = subprocess.run(args, cwd=self.profile.parent, capture_output=True, timeout=60)
            self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn(b"Already up to date", result.stdout)
        self.assertTrue((self.roots[app.VIEW] / "codexpp.json").is_file())
