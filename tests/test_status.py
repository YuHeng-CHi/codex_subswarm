from datetime import datetime, timedelta, timezone
import importlib.util
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import Mock
from uuid import uuid4

path = Path(__file__).resolve().parents[1] / "codexpp-swarm-status/scripts/status.py"
spec = importlib.util.spec_from_file_location("swarm_status", path)
status = importlib.util.module_from_spec(spec)
spec.loader.exec_module(status)


class Status(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name).resolve()
        self.thread, self.child = str(uuid4()), str(uuid4())
        index = self.root / ".threads" / self.thread
        index.mkdir(parents=True)
        (index / "run.ref").touch()
        (self.root / "run").mkdir()
        self.now = datetime.now(timezone.utc)
        self.task = {"id": "a", "title": "example", "needs": [], "model": "relay/example", "client": "codex",
                     "started": self.now.isoformat(), "status": "running", "childThread": self.child,
                     "brief": "private", "answer": "private"}
        self.board = {"run": "run", "parentThread": self.thread, "mode": "live", "status": "running",
                      "updated": self.now.isoformat(), "goal": "private", "tasks": {"a": self.task}}
        self.request = {"id": "one", "threadId": self.child, "phase": "waiting", "model": "example",
                        "relayName": "relay", "startedAtMs": self.now.timestamp() * 1000}

    def read(self, fetch):
        (self.root / "run/board.json").write_text(json.dumps(self.board), encoding="utf-8")
        result = status.inspect(self.root, self.thread, fetch)
        self.assertNotIn("private", json.dumps(result))
        return result

    def test_real_requests_only(self):
        r = self.request
        result = self.read(lambda: [r, r, dict(r, id="two"), dict(r, id="old", startedAtMs=0),
                                    dict(r, id="other", threadId=str(uuid4())), dict(r, id="retry", phase="retrying")])
        self.assertEqual(result["gateway"], "observed")
        self.assertEqual(len(result["active"]), 2)
        self.assertEqual(self.read(Mock(side_effect=TimeoutError))["gateway"], "unknown")
        self.board["tasks"]["b"] = dict(self.task, id="b")
        self.assertEqual(self.read(lambda: [r])["active"], [])

    def test_no_calls_for_demo_stale_or_another_thread(self):
        self.board["mode"] = "simulation"
        self.assertEqual(self.read(self.fail)["gateway"], "idle")
        self.board.update(mode="live", updated=(self.now - timedelta(seconds=220)).isoformat())
        self.assertEqual(self.read(self.fail)["runs"][0]["tasks"][0]["status"], "stale")
        self.board.update(parentThread=str(uuid4()), updated=self.now.isoformat())
        self.assertEqual(self.read(self.fail)["runs"], [])
        with self.assertRaises(ValueError):
            status.inspect(self.root, "../other", self.fail)

    def test_verified_is_not_live(self):
        self.board["status"] = self.task["status"] = "completed"
        self.task["receipt"] = {"thread": self.child, "relayId": "relay", "upstreamModel": "example",
                                "requests": ["private"]}
        result = self.read(self.fail)
        self.assertEqual(result["active"], [])
        self.assertEqual(result["runs"][0]["tasks"][0]["verified"], self.task["model"])
        self.task["receipt"]["thread"] = str(uuid4())
        self.assertNotIn("verified", self.read(self.fail)["runs"][0]["tasks"][0])
