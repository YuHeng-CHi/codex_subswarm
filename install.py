"""Install the skills and view locally, without changing any gateway or provider settings."""
import argparse
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import sys
from tempfile import NamedTemporaryFile
from uuid import uuid4

SOURCE = Path(__file__).resolve().parent
SKILL, VIEW = "codexpp-swarm", "codexpp-swarm-view"
STATUS = "codexpp-swarm-status"
ROUTES = f"{SKILL}/references/routes.json"
FILES = (
    *(f"{SKILL}/{name}" for name in ("references/routes.json", "references/matrix.json", "references/team.json",
       "scripts/dispatch.py", "scripts/swarm.py", "scripts/check.py", "agents/openai.yaml", "SKILL.md")),
    *(f"{STATUS}/{name}" for name in ("scripts/status.py", "agents/openai.yaml", "SKILL.md")),
    *(f"{VIEW}/{name}" for name in ("icons.js", "activity.js", "panel.js", "main.js",
       "backend.mjs", "codexpp.json")),
)


def locations(prefix):
    if prefix:
        home = prefix.resolve()
        codex, appdata = home / ".codex", home / "AppData/Roaming"
    else:
        home = Path.home()
        codex = Path(os.getenv("CODEX_HOME") or home / ".codex")
        appdata = Path(os.getenv("APPDATA") or home / "AppData/Roaming")
        if os.name != "nt" or not codex.is_absolute() or not appdata.is_absolute():
            raise ValueError("Use Windows with absolute configuration paths, or test with --prefix DIR.")
    return {SKILL: codex / "skills" / SKILL, STATUS: codex / "skills" / STATUS,
            VIEW: appdata / "Codex++/user_scripts" / VIEW,
            "backups": home / ".codexpp-swarm/backups"}


def destination(roots, name):
    if name not in FILES:
        raise ValueError("Unknown package file")
    package, subpath = name.split("/", 1)
    root = roots[package]
    dst = root / subpath
    if root.is_symlink() or dst.is_symlink() or dst.resolve() != root.parent.resolve() / package / subpath:
        raise ValueError(f"Refusing to write through a link: {dst}")
    return dst


def digest(data):
    return None if data is None else sha256(data).hexdigest()


def current(path):
    return path.read_bytes() if path.exists() else None


def atomic(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=path.parent, prefix=".subswarm-", suffix=".tmp", delete=False) as f:
        tmp = Path(f.name)
        try:
            f.write(data)
            f.flush()
            os.fsync(f.fileno())
        except BaseException:
            f.close()
            tmp.unlink(missing_ok=True)
            raise
    try:
        os.replace(tmp, path)
    finally:
        tmp.unlink(missing_ok=True)


def validate(roots):
    manifest = json.loads((SOURCE / VIEW / "codexpp.json").read_text(encoding="utf-8"))
    if manifest["id"] != VIEW or any(f"{VIEW}/{n}" not in FILES for n in
                                     [*manifest["renderer"], manifest["backend"]["script"]]):
        raise ValueError("Extension manifest does not match the installer")
    paths = [d.resolve() for d in roots.values()]
    for i, one in enumerate(paths):
        if any(one.is_relative_to(other) or other.is_relative_to(one) for other in paths[i + 1:]):
            raise ValueError("Installation and backup locations cannot overlap")
    return manifest["version"]


def rollback(roots, token, dry=False):
    if not re.fullmatch("[0-9a-f]{32}", token):
        raise ValueError("Invalid backup ID")
    base = roots["backups"] / token
    manifest = json.loads((base / "manifest.json").read_text(encoding="utf-8"))
    expected = {k: str(v.resolve()) for k, v in roots.items()}
    if STATUS not in manifest["roots"] and not any(k.startswith(STATUS + "/") for k in manifest["files"]):
        expected.pop(STATUS)
    if manifest["roots"] != expected:
        raise ValueError("The backup belongs to a different installation")
    # Verify every file before restoring even one. Never overwrite later user edits.
    restore = []
    for name, hashes in reversed(list(manifest["files"].items())):
        dst = destination(roots, name)
        actual = digest(current(dst))
        if actual == hashes["before"]:
            continue
        if actual != hashes["after"]:
            raise ValueError(f"File changed after installation, rollback stopped: {dst}")
        old = None if hashes["before"] is None else (base / name).read_bytes()
        if digest(old) != hashes["before"]:
            raise ValueError(f"Backup checksum mismatch: {name}")
        restore.append((dst, old))
    if not dry:
        for dst, old in restore:
            if old is None:
                dst.unlink()
            else:
                atomic(dst, old)
    print(f"{'Would restore' if dry else 'Restored'} {len(restore)} file(s).")


def install(roots, dry=False):
    version = validate(roots)
    print(f"Codex Subswarm {version} | Python {sys.version.split()[0]}")
    for name in (SKILL, STATUS, VIEW):
        print(f"{name}: {roots[name]}")
    changes = {}
    for name in FILES:
        src = SOURCE / name
        if src.resolve() != src or not src.is_file():
            raise ValueError(f"Missing or linked package file: {name}")
        dst = destination(roots, name)
        before, after = current(dst), src.read_bytes()
        if before == after:
            continue
        if name == ROUTES and before is not None:
            print("Keeping existing references/routes.json. Compare with the new example if needed.")
            continue
        changes[name] = (before, after)
    if not changes or dry:
        print(f"Would update {len(changes)} file(s)." if dry else "Already up to date.")
        return
    token = uuid4().hex
    backup = roots["backups"] / token
    backup.mkdir(parents=True, exist_ok=False)
    record = {"version": version, "python": sys.executable, "files": {},
              "roots": {k: str(v.resolve()) for k, v in roots.items()}}
    for name, (before, after) in changes.items():
        if before is not None:
            atomic(backup / name, before)
        record["files"][name] = {"before": digest(before), "after": digest(after)}
    atomic(backup / "manifest.json", json.dumps(record, indent=2).encode("utf-8"))
    print(f"Backup: {backup}\nRollback ID: {token}", flush=True)
    try:
        for name, (before, after) in changes.items():
            dst = destination(roots, name)
            if current(dst) != before:
                raise ValueError(f"File changed during installation: {dst}")
            atomic(dst, after)
            if current(dst) != after:
                raise OSError(f"Verification failed: {dst}")
    except BaseException:
        rollback(roots, token)
        raise
    print(f"Installed {len(changes)} file(s). Reload extensions in Codex++ and start a new Codex chat.")
    return token


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--prefix", type=Path, help="Isolated test profile, not the current user")
    parser.add_argument("--dry-run", action="store_true", help="Preview without writing files")
    parser.add_argument("--rollback", metavar="ID", help="Undo a specific installation")
    args = parser.parse_args()
    roots = locations(args.prefix)
    if args.rollback:
        rollback(roots, args.rollback, args.dry_run)
    else:
        install(roots, args.dry_run)


if __name__ == "__main__":
    if sys.version_info < (3, 11):
        sys.exit("Python 3.11 or newer required.")
    try:
        main()
    except (OSError, ValueError, KeyError, TypeError) as exc:
        sys.exit(f"Installation stopped: {exc}")
