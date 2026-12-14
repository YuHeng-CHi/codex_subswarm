"""One-shot status of the current Codex conversation. No model client is started."""
from datetime import datetime, timezone
import http.client
import json
import os
from pathlib import Path
import re
import sys
import tomllib

SID = re.compile(r"[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}", re.I | re.ASCII)
ID = re.compile(r"[a-z][a-z0-9_-]{0,47}")


def active_requests():
    home = Path(os.getenv("CODEX_HOME") or Path.home() / ".codex")
    cfg = tomllib.loads((home / "config.toml").read_text(encoding="utf-8-sig"))
    provider = cfg["model_providers"][cfg["model_provider"]]
    match = re.fullmatch(r"http://127\.0\.0\.1:(\d{1,5})/gw/codex/v1/?", provider["base_url"])
    if not match or not 0 < int(match[1]) < 65536:
        raise ValueError("No local CodeXPP gateway")
    conn = http.client.HTTPConnection("127.0.0.1", int(match[1]), timeout=2)
    try:
        conn.request("GET", "/proxy-status")
        response = conn.getresponse()
        if response.status != 200:
            raise ValueError("Gateway unavailable")
        sample = json.loads(response.read(2_000_000))
        if sample["status"] != "ok" or not isinstance(sample["requests"], list):
            raise ValueError("Invalid sample")
        return sample["requests"]
    finally:
        conn.close()


def timestamp(value):
    try:
        parsed = datetime.fromisoformat(value)
        return parsed.timestamp() if parsed.tzinfo else None
    except (TypeError, ValueError, OverflowError):
        return None


def recent(root, thread):
    if not SID.fullmatch(thread):
        raise ValueError("No current thread")
    folder = root / ".threads" / thread
    if not folder.is_dir():
        return
    if folder.resolve() != root.parent.resolve() / root.name / ".threads" / thread:
        raise ValueError("Unexpected index path")
    markers = [p for p in folder.glob("*.ref") if ID.fullmatch(p.stem) and not p.is_symlink() and p.is_file()]
    for ref in sorted(markers, key=lambda p: p.stat().st_mtime_ns, reverse=True)[:6]:
        path = root / ref.stem / "board.json"
        if path.resolve() != path or not path.is_file() or path.stat().st_size > 1_048_576:
            continue
        b = json.loads(path.read_text(encoding="utf-8"))
        if (b["parentThread"] == thread and b["run"] == ref.stem and b["mode"] in ("simulation", "live")
                and isinstance(b["tasks"], dict) and 1 <= len(b["tasks"]) <= 6):
            yield b


def inspect(root, thread, fetch=active_requests):
    now = datetime.now(timezone.utc)
    out = {"sampled": now.isoformat(), "gateway": "idle", "active": [], "runs": []}
    owners = {}
    for b in recent(root, thread):
        updated = timestamp(b.get("updated"))
        expired = b["status"] == "running" and (not updated or now.timestamp() - updated >= 210)
        run = {"run": b["run"], "mode": b["mode"], "status": "stale" if expired else b["status"], "tasks": []}
        out["runs"].append(run)
        for key, job in b["tasks"].items():
            if not ID.fullmatch(key) or job["id"] != key:
                raise ValueError("Unexpected task")
            status = job["status"]
            if expired and status in ("pending", "running"):
                status = "stale"
            entry = {"id": key, "title": job["title"][:60], "status": status, "needs": job["needs"],
                     "requested": job["model"], "client": job["client"]}
            run["tasks"].append(entry)
            sid = job.get("childThread", "")
            if b["mode"] != "live" or not SID.fullmatch(sid):
                continue
            proof = job.get("receipt") or {}
            route = f"{proof.get('relayId')}/{proof.get('upstreamModel')}"
            if (status == "completed" and proof.get("thread") == sid and proof.get("requests")
                    and route == job["model"]):
                entry["verified"] = route
            if status == run["status"] == "running":
                owners[sid] = None if sid in owners else (b["run"], key, timestamp(job.get("started")))
    if not owners:
        return out
    try:
        requests = fetch()
    except (OSError, ValueError, KeyError, TypeError, http.client.HTTPException):
        out["gateway"] = "unknown"
        return out
    out["gateway"] = "observed"
    seen = set()
    for request in requests:
        if not isinstance(request, dict):
            continue
        owner = owners.get(request.get("threadId"))
        if not owner or not owner[2] or request.get("phase") not in ("requesting", "waiting", "generating"):
            continue
        if not all(isinstance(request.get(k), str) and request[k].strip() for k in ("id", "model", "relayName")):
            continue
        started = request.get("startedAtMs")
        if not isinstance(started, (int, float)) or started < owner[2] * 1000 - 1000 or request["id"] in seen:
            continue
        seen.add(request["id"])
        out["active"].append({"run": owner[0], "task": owner[1], "supplier": request["relayName"],
                              "model": request["model"], "phase": request["phase"]})
    return out


if __name__ == "__main__":
    thread = os.getenv("CODEX_THREAD_ID", "")
    if not SID.fullmatch(thread):
        sys.exit("缺少当前 Codex 会话 ID，未查询其他会话。")
    try:
        result = inspect(Path.home() / ".codexpp-swarm/runs", thread)
        print(json.dumps(result, ensure_ascii=False, indent=2))
    except (OSError, ValueError, KeyError, TypeError, AttributeError) as exc:
        sys.exit("无法确认本对话的蜂群状态：" + type(exc).__name__)
