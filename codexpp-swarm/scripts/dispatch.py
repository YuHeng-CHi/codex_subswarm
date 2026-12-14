"""CodeXPP gateway and CLI adapters. Secrets never enter a run board."""
import http.client
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import threading
import time
import tomllib
import uuid


class Stop(Exception):
    pass


def require(condition, reason):
    if not condition:
        raise Stop(reason)


def load(path):
    return json.loads(Path(path).read_text(encoding="utf-8-sig"))


def local_config():
    home = Path(os.environ.get("CODEX_HOME") or Path.home() / ".codex")
    cfg = tomllib.loads((home / "config.toml").read_text(encoding="utf-8-sig"))
    provider = cfg.get("model_providers", {}).get(cfg.get("model_provider"), {})
    url = provider.get("base_url", "")
    match = re.fullmatch(r"http://127\.0\.0\.1:(\d{1,5})/gw/codex/v1/?", url)
    require(match and 0 < int(match[1]) < 65536 and provider.get("wire_api") == "responses",
            "未找到本机 CodeXPP Responses 网关；禁止改用远端或直连。")
    args = cfg.get("mcp_servers", {}).get("codex_plus_collaboration", {}).get("args", [])
    state = Path.home() / ".codex-session-delete"
    if "--state-dir" in args:
        state = Path(args[args.index("--state-dir") + 1])
    require(state.is_absolute() and not str(state).startswith(("\\\\", "//")), "需要本机状态目录")
    settings = load(state / "gateway.json")
    binding = settings["bindings"]["codex"]
    token = provider.get("experimental_bearer_token")
    require(token and binding.get("enabled") and token == binding.get("token"),
            "Codex 与网关绑定不一致；请在 CodeXPP 检查接入。")
    return cfg.get("model"), int(match[1]), state, settings


def catalog(port, client, token):
    conn = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
    try:
        conn.request("GET", f"/gw/{client}/v1/models", headers={"Authorization": "Bearer " + token})
        response = conn.getresponse()
        require(response.status == 200, f"{client} 目录 HTTP {response.status}")
        return {entry["id"] for entry in json.loads(response.read(4_000_000))["data"]}
    finally:
        conn.close()


def executable(client):
    require(client in ("codex", "claude"), "不支持的执行器")
    name = client + (".exe" if os.name == "nt" else "")
    if client == "claude" and os.name == "nt":
        private = Path.home() / ".codexpp-swarm/clients/node_modules/@anthropic-ai/claude-code-win32-x64/claude.exe"
        if private.is_file():
            return str(private)
    for item in os.get_exec_path():
        path = Path(item.strip('"'))
        if path.is_absolute() and path.resolve() != Path.cwd().resolve():
            found = shutil.which(str(path / name))
            if found:
                return found
    return None


def active_pool(settings, binding):
    # CodeXPP gives native names containing '/' precedence over routing prefixes.
    pool = {}
    for p in settings["providers"]:
        relay = p["relay"]
        if not p.get("enabled") or relay["id"] in binding.get("poolExclude", []):
            continue
        names = re.split(r"[\r\n,]", relay.get("modelList", ""))
        contents = relay.get("configContents") or ""
        names.extend([tomllib.loads(contents).get("model", ""), relay.get("model") or ""])
        pool[relay["id"]] = {re.sub(r"\[\d+[kKmM]?\]$", "", n.strip()).strip() for n in names if n}
    return pool


def eligible(model, models, pool):
    supplier, upstream = model.split("/", 1)
    return (model in models and upstream in pool.get(supplier, set())
            and not any(model.casefold() == name.casefold() for group in pool.values() for name in group))


def inspect_gateway(routes, clients=("codex",)):
    default, port, state, settings = local_config()
    data = {}
    for client in clients:
        binding = settings["bindings"].get(client, {})
        require(binding.get("enabled") and binding.get("token"), f"{client} 未接入本地网关")
        active = active_pool(settings, binding)
        models = catalog(port, client, binding["token"])
        allowed = [name for name, r in routes.items() if eligible(r["model"], models, active)
                   and (client != "claude" or r["family"] == "claude")
                   and (r["family"] != "claude" or r["model"].endswith("/claude-opus-5-5"))]
        data[client] = {"catalog": len(models), "allowed": allowed, "cli": bool(executable(client)),
                        "unknownModel": binding.get("unknownModel")}
    log = state / "request-log.jsonl"
    return {"configuredDefault": default, "observedLead": observed_lead(log),
            "clients": data, "log": log.is_file(),
            "nativeChildFollowsRequest": settings.get("subagentModelFollowRequest") is True,
            "claudeCli": bool(executable("claude")),
            "claudeBinding": bool(settings["bindings"].get("claude", {}).get("enabled"))}


def observed_lead(log):
    sid = os.environ.get("CODEX_THREAD_ID")
    if not sid or not log.is_file():
        return None
    with log.open("rb") as f:
        f.seek(max(0, log.stat().st_size - 4_000_000))
        lines = f.read().splitlines()
    for raw in reversed(lines):
        if sid.encode() in raw:
            try:
                entry = json.loads(raw)
            except ValueError:
                continue
            if (entry.get("threadId") == sid and entry.get("agent") == "codex" and entry.get("success")
                    and entry.get("path", "").split("?")[0].endswith("/responses")
                    and (entry.get("route") or {}).get("result") == "answered"):
                return f"{entry.get('relayId')}/{entry.get('upstreamModel')}"
    return None


def environment(folder):
    # No parent thread metadata, MCP settings, user API keys or inherited proxies.
    keep = {"PATH", "PATHEXT", "SYSTEMROOT", "WINDIR", "TEMP", "TMP", "COMSPEC",
            "PROGRAMFILES", "PROGRAMFILES(X86)", "PROGRAMDATA", "LANG", "SYSTEMDRIVE"}
    env = {k: v for k, v in os.environ.items() if k.upper() in keep}
    env.update(HOME=folder, USERPROFILE=folder, CODEX_HOME=folder, CLAUDE_CONFIG_DIR=folder,
               NO_PROXY="127.0.0.1,localhost", CODEX_CI="1")
    return env


def run_codex(args, prompt, folder, env, timeout, publish):
    # The first JSONL event associates an ephemeral CLI with its gateway requests.
    with tempfile.TemporaryFile(dir=folder) as source:
        source.write(prompt.encode("utf-8"))
        source.seek(0)
        with subprocess.Popen(args, stdin=source, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                              cwd=folder, env=env, creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0)) as proc:
            expired = threading.Event()
            def expire():
                expired.set()
                proc.kill()
            timer = threading.Timer(timeout, expire)
            timer.start()
            events = []
            try:
                for raw in proc.stdout:
                    if not raw.strip():
                        continue
                    event = json.loads(raw)
                    events.append(event)
                    if event.get("type") == "thread.started":
                        publish(event["thread_id"])
                proc.wait()
            finally:
                timer.cancel()
                if proc.poll() is None:
                    proc.kill()
                timer.join()
            require(not expired.is_set(), "CLI 超时，远端状态未知；勿自动重发")
            require(proc.returncode == 0, f"codex 退出码 {proc.returncode}；请检查本地请求日志")
            return events


def invoke(client, model, prompt, port, token, timeout=180, publish=lambda sid: None):
    exe = executable(client)
    require(exe and (os.name != "nt" or exe.lower().endswith(".exe")), f"未找到 {client} 原生可执行文件")
    base = f"http://127.0.0.1:{port}/gw/{client}"
    with tempfile.TemporaryDirectory(prefix="codexpp-child-") as folder:
        env = environment(folder)
        if client == "codex":
            env["CODEXPP_LOCAL_TOKEN"] = token
            config = {
                "model_provider": "swarm", "model_providers.swarm.name": "CodeXPP",
                "model_providers.swarm.base_url": base + "/v1",
                "model_providers.swarm.env_key": "CODEXPP_LOCAL_TOKEN",
                "model_providers.swarm.wire_api": "responses",
                "model_providers.swarm.request_max_retries": 0,
                "model_providers.swarm.stream_max_retries": 0,
                "approval_policy": "never", "web_search": "disabled",
                "features.shell_tool": False, "features.multi_agent": False,
                "features.multi_agent_v2": False, "features.plugins": False,
                "features.hooks": False, "features.shell_snapshot": False,
                "features.goals": False, "features.view_image": False, "features.image_generation": False,
            }
            args = [exe, "exec", "--json", "--ephemeral", "--skip-git-repo-check",
                    "--ignore-user-config", "--sandbox", "read-only", "--model", model]
            for key, value in config.items():
                args.extend(["-c", key + "=" + json.dumps(value)])
            args.append("-")
        else:
            require(client == "claude", "不支持的执行器")
            require(model.endswith("/claude-opus-5-5") and prompt.isascii(), "Claude Code requires Opus 5.5 and English input.")
            sid = str(uuid.uuid4())
            publish(sid)
            env.update(ANTHROPIC_BASE_URL=base, ANTHROPIC_AUTH_TOKEN=token,
                       CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC="1", CLAUDE_CODE_MAX_RETRIES="0")
            args = [exe, "-p", "--bare", "--output-format", "json", "--session-id", sid,
                    "--no-session-persistence", "--tools", "", "--strict-mcp-config",
                    "--mcp-config", '{"mcpServers":{}}', "--setting-sources", "", "--model", model]
        if client == "codex":
            events = run_codex(args, prompt, folder, env, timeout, publish)
            starts = [e["thread_id"] for e in events if e.get("type") == "thread.started"]
            require(len(starts) == 1 and events[-1].get("type") == "turn.completed"
                    and not any(e.get("type") in ("error", "turn.failed") for e in events),
                    "未收到唯一线程和完整回合回执")
            sid = starts[0]
            texts = [e["item"]["text"] for e in events if e.get("type") == "item.completed"
                     and e["item"].get("type") == "agent_message"]
            text = texts[-1] if texts else ""
        else:
            try:
                run = subprocess.run(args, input=prompt.encode("utf-8"), capture_output=True, cwd=folder,
                                     env=env, timeout=timeout, creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
            except subprocess.TimeoutExpired:
                raise Stop("CLI 超时，远端状态未知；勿自动重发") from None
            require(run.returncode == 0, f"{client} 退出码 {run.returncode}；请检查本地请求日志")
            result = json.loads(run.stdout)
            require(result.get("session_id") == sid and not result.get("is_error")
                    and result.get("subtype") == "success", "Claude Code 结果或会话不匹配")
            text = result["result"]
        require(isinstance(sid, str) and sid and isinstance(text, str) and text.strip()
                and len(text) <= 16000 and token not in text, "子任务回执为空、过长或含凭据")
        return sid, text


def log_snapshot(path):
    with path.open("rb") as stream:
        data = stream.read(8_000_001)
    require(len(data) <= 8_000_000, "网关日志超出预期大小")
    return data[:data.rfind(b"\n") + 1]


def log_cursor(path):
    # CodeXPP trims the log from 2 MiB to 1 MiB. The final old row survives one trim.
    data = log_snapshot(path)
    return data[data.rfind(b"\n", 0, len(data) - 1) + 1:]


def child_entries(path, cursor, sid, client):
    batch = log_snapshot(path)
    if cursor:
        boundary = batch.rfind(cursor)
        require(boundary >= 0, "无法定位派发前的日志记录，停止核验")
        batch = batch[boundary + len(cursor):]
    for raw in batch.splitlines(keepends=True):
        if raw.endswith(b"\n") and sid.encode() in raw:
            entry = json.loads(raw)
            if entry.get("threadId") == sid and entry.get("agent") == client:
                yield entry


def failure_hint(path, cursor, sid, client, model):
    # Never copy upstream error text, which can contain secrets or request excerpts.
    try:
        rows = list(child_entries(path, cursor, sid, client))
    except (Stop, OSError, ValueError):
        return None
    for entry in reversed(rows):
        if entry.get("success") is not False or entry.get("relayId") != model.split("/", 1)[0]:
            continue
        code = entry.get("statusCode")
        if not isinstance(code, int) or not 400 <= code < 600:
            continue
        error = str(entry.get("error", "")).casefold()
        hint = {401: "请检查对应渠道的认证", 403: "请检查模型权限与分组",
                429: "限流或容量不足", 502: "请检查上游协议和地址", 503: "当前渠道不可用"}.get(code, "上游请求失败")
        if code == 400 and ("客户端归属" in error or "attribution header" in error):
            hint = "缺少客户端归属信息，请检查 Claude Code 接入"
        elif code == 500 and ("not implemented" in error or "未实现" in error):
            hint = "上游未实现该接口"
        return f"HTTP {code} · {hint}"


def receipt(path, cursor, sid, model, client, wait=5):
    """Only accept new entries tagged with this child, not the most recent answer."""
    deadline = time.monotonic() + wait
    supplier, upstream = model.split("/", 1)
    while True:
        matched = []
        for entry in child_entries(path, cursor, sid, client):
            route = entry.get("route") or {}
            require(entry.get("relayId") == supplier and entry.get("upstreamModel") == upstream
                    and route.get("requestedModel") == model and route.get("model") == model
                    and not route.get("groupId") and route.get("steps")
                    and all(s.get("relayId") == supplier and s.get("model") == upstream
                            for s in route["steps"]), "日志显示改道或缺少完整路由证据")
            require(entry.get("success") is True and route.get("result") == "answered",
                    "网关记录未成功，禁止自动重发")
            matched.append(entry["id"])
        if matched:
            return {"thread": sid, "requests": matched, "relayId": supplier, "upstreamModel": upstream}
        require(time.monotonic() < deadline, "没有匹配的请求日志；结果不确定，勿自动重发")
        time.sleep(0.25)


def dispatch(task, routes, prompt):
    client, target = task["client"], task["target"]
    model = routes[target]["model"]
    _, port, state, settings = local_config()
    binding = settings["bindings"].get(client, {})
    require(binding.get("enabled") and binding.get("token"), f"{client} 网关未启用")
    active = active_pool(settings, binding)
    require(eligible(model, catalog(port, client, binding["token"]), active),
            "路由已失效或模型名有歧义，停止派发")
    log = state / "request-log.jsonl"
    cursor = log_cursor(log)
    sid = None
    def publish(child):
        nonlocal sid
        sid = child
        if task.get("publish"):
            task["publish"](child)
    try:
        sid, text = invoke(client, model, prompt, port, binding["token"], publish=publish)
        proof = receipt(log, cursor, sid, model, client)
    except Stop as exc:
        hint = failure_hint(log, cursor, sid, client, model) if sid else None
        if hint:
            raise Stop(hint) from None
        raise
    return {"receipt": proof, "answer": text}
