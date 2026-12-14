"""Offline contract tests. The real Codex binary can only see a loopback fixture."""
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import sys
import tempfile
import threading
import time
import unittest
from unittest.mock import patch
import uuid

import dispatch as d
import swarm as s


class LocalGateway(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps({"data": [{"id": r["model"]} for r in self.server.routes.values()]}).encode())

    def do_POST(self):
        data = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        claude = self.path.startswith("/gw/claude/")
        sid = (self.headers.get("x-claude-code-session-id") if claude else
               self.headers.get("thread-id") or self.headers.get("session-id"))
        model = data["model"]
        self.server.seen.append((self.path, sid, data, self.headers.get("authorization") == "Bearer fake-local"))
        token = uuid.uuid4().hex
        text = "fixture-" + token
        if hasattr(self.server, "demo"):
            text = self.server.demo[model]
        reply = {"type": "message", "id": "msg_" + token, "status": "completed", "role": "assistant",
                 "content": [{"type": "output_text", "text": text, "annotations": []}]}
        base = {"id": "resp_" + token, "object": "response", "created_at": int(time.time()), "model": model}
        events = [
            {"type": "response.created", "response": {**base, "status": "in_progress", "output": []}},
            {"type": "response.output_item.added", "output_index": 0, "item": {**reply, "content": [], "status": "in_progress"}},
            {"type": "response.output_text.delta", "item_id": reply["id"], "output_index": 0,
             "content_index": 0, "delta": reply["content"][0]["text"]},
            {"type": "response.output_item.done", "output_index": 0, "item": reply},
            {"type": "response.completed", "response": {**base, "output": [reply], "status": "completed",
             "usage": {"input_tokens": 10, "output_tokens": 2, "total_tokens": 12}}}
        ]
        a, b = model.split("/", 1)
        if claude:
            response = {"id": "msg_" + token, "model": model, "type": "message", "role": "assistant",
                        "content": [], "stop_reason": None, "stop_sequence": None,
                        "usage": {"input_tokens": 4, "output_tokens": 1}}
            events = [
                {"type": "message_start", "message": response},
                {"type": "content_block_start", "index": 0, "content_block": {"type": "text", "text": ""}},
                {"type": "content_block_delta", "index": 0,
                 "delta": {"type": "text_delta", "text": text}},
                {"type": "content_block_stop", "index": 0},
                {"type": "message_delta", "delta": {"stop_reason": "end_turn", "stop_sequence": None},
                 "usage": {"output_tokens": 3}},
                {"type": "message_stop"},
            ]
        row = {"id": token, "threadId": sid, "agent": "claude" if claude else "codex", "success": True,
               "relayId": a, "upstreamModel": b, "route": {"requestedModel": model, "model": model,
               "result": "answered", "steps": [{"relayId": a, "model": b, "outcome": "answered"}]}}
        with self.server.lock, self.server.log.open("ab") as stream:
            stream.write((json.dumps(row) + "\n").encode())
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream")
        self.end_headers()
        for i, event in enumerate(events):
            self.wfile.write(("event: " + event["type"] + "\ndata: " +
                              json.dumps({**event, "sequence_number": i}) + "\n\n").encode())


class Offline(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.routes = s.routes_config()
        self.spec = d.load(s.REF / "matrix.json")
        srv = ThreadingHTTPServer(("127.0.0.1", 0), LocalGateway)
        srv.routes, srv.seen, srv.lock = self.routes, [], threading.Lock()
        srv.log = self.root / "request-log.jsonl"
        srv.log.touch()
        self.srv = srv
        self.port = srv.server_port
        threading.Thread(target=srv.serve_forever, args=(0.02,), daemon=True).start()
        self.addCleanup(srv.server_close)
        self.addCleanup(srv.shutdown)
        models = {}
        for r in self.routes.values():
            supplier, upstream = r["model"].split("/", 1)
            models.setdefault(supplier, []).append(upstream)
        self.settings = {"bindings": {"codex": {"enabled": True, "token": "fake-local"}},
                         "providers": [{"enabled": True, "relay": {"id": k, "modelList": "\n".join(v)}}
                                       for k, v in models.items()]}
        def local_fixture():
            return self.routes[self.spec["lead"]]["model"], self.port, self.root, self.settings
        mock = patch.object(d, "local_config", side_effect=local_fixture)
        mock.start()
        self.addCleanup(mock.stop)

    def board(self):
        return s.plan(self.spec, self.routes)

    def test_matrix(self):
        board = self.board()
        self.assertEqual([t["target"] for t in board["tasks"].values()],
                         ["jojo-gpt", "relay-gpt", "jojo-claude", "relay-gemini"])
        self.spec["lead"] = "relay-main"
        self.assertEqual([t["target"] for t in self.board()["tasks"].values()],
                         ["relay-main", "jojo-gpt", "relay-gemini", "jojo-claude"])

    def test_english_only(self):
        b = self.board()
        self.assertTrue(b["tasks"]["audit"]["model"].endswith("/claude-opus-5-5"))
        self.assertTrue(s.child_input(b, b["tasks"]["formula"]).startswith("Use English only."))
        self.spec["goal"] = "非英文"
        with self.assertRaises(d.Stop):
            self.board()
        self.spec["tasks"] = self.spec["tasks"][:1]
        self.assertIn("非英文", s.child_input(self.board(), self.board()["tasks"]["formula"]))

    def test_team_handoff(self):
        self.spec = d.load(s.REF / "team.json")
        for t in self.spec["tasks"]:
            t.pop("target")
        board = self.board()
        self.assertEqual([j["target"] for j in board["tasks"].values()], ["jojo-claude", "jojo-gpt", "jojo-claude"])
        barrier = threading.Barrier(2, timeout=5)
        inputs = {}
        def reviewer(job, routes, prompt):
            if not job["needs"]:
                barrier.wait()
            self.assertTrue(prompt.isascii())
            inputs[job["id"]] = [j["answer"] for j in json.loads(prompt.split("\n", 1)[1])["inputs"]]
            return {"answer": job["id"], "receipt": {}}
        result = s.execute(board, self.routes, self.root / "team", reviewer, mode="simulation")
        self.assertEqual(result["status"], "completed")
        self.assertEqual(inputs, {"design": [], "cases": [], "audit": ["design", "cases"]})

    def test_english_handoff_encoding(self):
        b = self.board()
        task = b["tasks"]["audit"]
        b["tasks"]["formula"]["answer"] = "Check \u201cyes\u201d \u2014 first."
        b["tasks"]["cases"]["answer"] = "Wait\u2026"
        prompt = s.child_input(b, task)
        self.assertTrue(prompt.isascii())
        values = json.loads(prompt.split("\n", 1)[1])["inputs"]
        self.assertEqual([v["answer"] for v in values], ['Check "yes" - first.', "Wait..."])
        b["tasks"]["cases"]["answer"] = "中文"
        with self.assertRaises(d.Stop):
            s.run_job(self.fail, task, self.routes, s.child_input(b, task), s.SimpleQueue())

    def test_jojo_preference_and_explicit_only(self):
        self.spec["tasks"] = [{"id": "check", "role": "verify", "brief": "Verify."},
                              {"id": "core", "role": "review", "brief": "Review."}]
        self.assertEqual([j["target"] for j in self.board()["tasks"].values()], ["jojo-gpt", "jojo-claude"])
        self.routes["jojo-claude"]["roles"] = []
        self.spec["tasks"][1]["client"] = "claude"
        with self.assertRaises(d.Stop):
            self.board()
        self.spec["tasks"][1]["target"] = "jojo-claude"
        self.assertEqual(self.board()["tasks"]["core"]["client"], "claude")
        self.routes["jojo-claude"]["model"] = "jojo/other"
        with self.assertRaises(d.Stop):
            self.board()

    def test_failure_summary_is_scoped_and_redacted(self):
        task = self.board()["tasks"]["audit"]
        model = task["model"]
        log = self.srv.log
        marker = b'{"id":"old"}\n'
        row = {"threadId": "child", "agent": "codex", "statusCode": 400, "success": False,
               "relayId": model.split("/", 1)[0], "error": "attribution header; private message"}
        log.write_bytes(marker + json.dumps(row).encode() + b"\n")
        self.assertIsNone(d.failure_hint(log, marker, "other", "codex", model))
        self.assertIsNone(d.failure_hint(log, marker, "child", "claude", model))
        self.assertIsNone(d.failure_hint(log, d.log_cursor(log), "child", "codex", model))
        self.assertIsNone(d.failure_hint(log, marker, "child", "codex", "other/model"))
        def failed(*args, publish):
            publish("child")
            with log.open("ab") as stream:
                stream.write(json.dumps({**row, "id": "new-request"}).encode() + b"\n")
            raise d.Stop("codex exit 1")
        with patch.object(d, "invoke", side_effect=failed), self.assertRaises(d.Stop) as err:
            d.dispatch(task, self.routes, "Test failure")
        self.assertIn("HTTP 400", str(err.exception))
        self.assertNotIn("private", str(err.exception))

    def test_invalid_dag(self):
        for needs in (["missing"], ["audit"], ["formula"]):
            self.spec["tasks"][0]["needs"] = needs
            with self.assertRaises(d.Stop):
                self.board()

    def test_bounded_and_no_silent_substitution(self):
        self.spec["tasks"][0]["target"] = "relay-gpt"
        with self.assertRaises(d.Stop):
            self.board()
        self.spec["tasks"][0].pop("target")
        self.spec["tasks"][0]["client"] = "claude"
        with self.assertRaises(d.Stop):
            self.board()
        self.spec["tasks"] *= 2
        with self.assertRaises(d.Stop):
            self.board()

    def test_disabled_client_and_excluded_provider(self):
        with self.assertRaises(d.Stop):
            d.inspect_gateway(self.routes, ["claude"])
        self.settings["bindings"]["codex"]["poolExclude"] = ["relaycore-gpt"]
        self.assertNotIn("relay-main", d.inspect_gateway(self.routes)["clients"]["codex"]["allowed"])
        with self.assertRaises(d.Stop):
            d.dispatch(self.board()["tasks"]["cases"], self.routes, "stop")
        self.assertFalse(self.srv.seen)

    def test_preflight(self):
        info = d.inspect_gateway(self.routes)
        allowed = {t["target"] for t in self.board()["tasks"].values()}
        s.preflight(self.board(), info, allowed)
        with self.assertRaises(d.Stop):
            s.preflight(self.board(), info, {"jojo-gpt"})
        info["observedLead"] = "different/gpt"
        with self.assertRaises(d.Stop):
            s.preflight(self.board(), info, allowed)

    def test_model_collision_and_disappearing_supplier(self):
        relay = self.settings["providers"][0]["relay"]
        relay["modelList"] += "[1M]"
        self.assertIn("jojo-gpt", d.inspect_gateway(self.routes)["clients"]["codex"]["allowed"])
        relay["modelList"] = "unrelated"
        self.assertNotIn("jojo-gpt", d.inspect_gateway(self.routes)["clients"]["codex"]["allowed"])
        relay["modelList"] = self.routes["relay-gpt"]["model"].upper()
        self.assertNotIn("relay-gpt", d.inspect_gateway(self.routes)["clients"]["codex"]["allowed"])
        self.assertFalse(self.srv.seen)

    def test_refuse_unverified(self):
        model = self.routes["jojo-gpt"]["model"]
        row = {"threadId": "child", "agent": "codex", "success": True, "relayId": "wrong",
               "upstreamModel": "gpt-6.2-sol", "route": {"model": model, "requestedModel": model,
               "result": "answered", "steps": [{"relayId": "wrong", "model": "gpt-6.2-sol"}]}}
        self.srv.log.write_bytes(json.dumps(row).encode() + b"\n")
        for sid in ("child", "missing"):
            with self.assertRaises(d.Stop):
                d.receipt(self.srv.log, b"", sid, model, "codex", 0)

    def test_trimmed_log_and_failed_response(self):
        log = self.srv.log
        model = self.routes["relay-main"]["model"]
        vendor, upstream = model.split("/", 1)
        row = {"id": "answer", "threadId": "child", "agent": "codex", "success": True,
               "upstreamModel": upstream, "relayId": vendor,
               "route": {"requestedModel": model, "model": model, "result": "answered",
                         "steps": [{"model": upstream, "relayId": vendor, "outcome": "answered"}]}}
        marker = b'{"id":"marker"}\n'
        log.write_bytes(b'{"id":"old","threadId":"child","agent":"codex"}\n' + marker)
        cursor = d.log_cursor(log)
        self.assertEqual(cursor, marker)
        for success in (False, True):
            row["success"] = success
            log.write_bytes(marker + json.dumps(row).encode() + b'\n{"id":')
            if success:
                proof = d.receipt(log, cursor, "child", model, "codex", 0)
                self.assertEqual(proof["requests"], ["answer"])
            else:
                with self.assertRaises(d.Stop):
                    d.receipt(log, cursor, "child", model, "codex", 0)
        log.write_bytes(json.dumps(row).encode() + b"\n")
        with self.assertRaises(d.Stop):
            d.receipt(log, cursor, "child", model, "codex", 0)

    def test_failure_and_no_replay(self):
        def fail(job, routes, prompt):
            if job["id"] == "cases":
                raise d.Stop("failed")
            return {"answer": "sample", "receipt": {}}
        out = self.root / "run"
        board = s.execute(self.board(), self.routes, out, fail)
        self.assertEqual([j["status"] for j in board["tasks"].values()],
                         ["completed", "failed", "blocked", "blocked"])
        self.assertEqual(d.load(out / "board.json")["status"], "incomplete")
        with self.assertRaises(FileExistsError):
            s.execute(self.board(), self.routes, out, fail)

    def test_cancel(self):
        out = self.root / "run"
        def stop(job, routes, prompt):
            (out / "stop").touch()
            return {"answer": "sample", "receipt": {}}
        board = s.execute(self.board(), self.routes, out, stop)
        self.assertEqual(board["tasks"]["audit"]["status"], "cancelled")

    def test_thread_attribution(self):
        sid = str(uuid.uuid4())
        def worker(job, routes, prompt):
            return {"answer": "ok", "receipt": {}}
        with patch.dict(os.environ, CODEX_THREAD_ID=sid):
            board = s.execute(self.board(), self.routes, self.root / "valid", worker, mode="simulation")
            self.assertTrue((self.root / ".threads" / sid / "valid.ref").is_file())
            self.assertEqual(board["parentThread"], sid)
            self.assertEqual(board["mode"], "simulation")
            self.assertTrue(all(t["started"] <= t["finished"] for t in board["tasks"].values()))
        with patch.dict(os.environ, CODEX_THREAD_ID="../invalid"):
            self.assertEqual(s.execute(self.board(), self.routes, self.root / "bad", worker)["parentThread"], "")
        self.spec["parentThread"] = sid
        with self.assertRaises(d.Stop):
            self.board()

    def run_matrix(self, mixed=False, demo=False):
        if demo:
            self.spec["lead"] = "relay-main"
            self.srv.demo = {self.routes[name]["model"]: answer for name, answer in {
                "relay-main": "Fixture A: Base fare 2, plus the ceiling of the extra stops divided by 2.",
                "jojo-gpt": "Fixture B: 3, 4, 5, 6 stops cost 2, 3, 3, 4 yuan.",
                "relay-gemini": "Fixture C: The fourth and sixth stops each add one yuan.",
                "jojo-claude": "Fixture D: A partial pair of additional stops costs one yuan.",
            }.items()}
        if mixed:
            self.settings["bindings"]["claude"] = {"enabled": True, "token": "fake-local"}
            self.spec["tasks"][3 if demo else 2]["client"] = "claude"
        plan = self.board()
        s.preflight(plan, d.inspect_gateway(self.routes, {j["client"] for j in plan["tasks"].values()}),
                    {j["target"] for j in plan["tasks"].values()})
        folder = s.RUNS / ("demo-" + uuid.uuid4().hex[:10]) if demo else self.root / "offline"
        if demo:
            print(f"本地模拟网关，未请求上游。批次 {folder.name}", flush=True)
        board = s.execute(plan, self.routes, folder, mode="simulation")
        self.assertEqual(board["status"], "completed", board["tasks"])
        self.assertEqual(len(self.srv.seen), 4)
        self.assertEqual(len({x[1] for x in self.srv.seen}), 4)
        jobs = board["tasks"]
        for path, sid, payload, auth in self.srv.seen:
            self.assertTrue(auth)
            task = next(t for t in jobs.values() if t["receipt"]["thread"] == sid)
            self.assertEqual(task["childThread"], sid)
            claude = task["client"] == "claude"
            self.assertEqual(path.split("?")[0], "/gw/claude/v1/messages" if claude else "/gw/codex/v1/responses")
            self.assertEqual(task["model"], payload["model"])
            text = json.dumps(payload["messages" if claude else "input"], ensure_ascii=False)
            self.assertIn(task["brief"], text)
            for key, item in jobs.items():
                self.assertEqual(item["answer"] in text, key in task["needs"])
            tools = {t.get("name", t.get("type")) for t in payload.get("tools", [])}
            self.assertTrue(tools <= (set() if claude else {"message_user"}), tools)
            print(task["id"], task["client"], task["target"], "inputs:", task["needs"])
        self.assertNotIn("fake-local", json.dumps(board))
        return board

    def local_demo(self):
        self.run_matrix(mixed=bool(d.executable("claude")), demo=True)

    def test_real_codex(self):
        self.run_matrix()

    @unittest.skipUnless(d.executable("claude"), "未安装 Claude Code，跳过可选客户端测试")
    def test_real_claude_and_codex(self):
        board = self.run_matrix(mixed=True)
        self.assertTrue(board["tasks"]["audit"]["answer"].startswith("fixture-"))


if __name__ == "__main__":
    if sys.argv[1:] == ["--demo"]:
        result = unittest.TextTestRunner(verbosity=2).run(Offline("local_demo"))
        sys.exit(0 if result.wasSuccessful() else 1)
    unittest.main(verbosity=2)
