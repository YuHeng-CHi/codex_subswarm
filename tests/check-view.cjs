// Run with Node and jsdom 26. Pass the unpacked extension directory as argv[2] if needed.
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { JSDOM } = require("jsdom");
const root = process.argv[2] || join(__dirname, "..", "codexpp-swarm-view");
const read = name => readFileSync(join(root, name), "utf8");
const source = JSON.parse(read("codexpp.json")).renderer.map(read).join("\n");
const { window: w } = new JSDOM("<div id='strip'></div><aside></aside>", {
  pretendToBeVisual: true, runScripts: "outside-only"
});
const q = selector => w.document.querySelector(selector);
const content = selector => q(selector)?.textContent || "";
const tick = () => new Promise(resolve => setTimeout(resolve, 5));
const a = randomUUID(), b = randomUUID(), now = Date.now(), stamp = new Date(now).toISOString();
const job = (id, model) => ({ id, model, client: "codex", title: id, status: "running", role: "review",
  needs: [], started: stamp, childThread: randomUUID() });
const opus = job("review", "jojo-code-·-code-anthropic/claude-opus-5-5");
const gpt = job("verify", "jojo-code-·-codex-gpt/gpt-6.2-sol");
const after = { ...job("handoff", gpt.model), status: "pending", needs: ["review"] };
const batch = { run: "latest", mode: "live", status: "running", leadModel: "relaycore-gpt/main",
  started: stamp, updated: stamp, tasks: [opus, gpt, after] };
const earlier = { ...batch, run: "older", status: "completed",
  tasks: [{ ...gpt, title: "older task", status: "completed", childThread: randomUUID() }] };
const demo = { ...batch, run: "sample", mode: "simulation", tasks: [job("mock", gpt.model)] };
const row = (t, relayName) => ({ id: randomUUID(), threadId: t.childThread, phase: "generating",
  model: t.model, relayName, startedAtMs: now });
const r1 = row(opus, "JOJO Code · code_anthropic"), r2 = row(gpt, "JOJO Code_codex_gpt");
const noise = [row(after, "queued"), row(earlier.tasks[0], "done"), row(demo.tasks[0], "demo"),
  { ...r2, id: "other", threadId: randomUUID() }, { ...r2, id: "retry", phase: "retrying" },
  { ...r1, id: "old", startedAtMs: now - 5000 }];
let session = a, boards = [batch, earlier], requests = [r1, r1, r2, ...noise], proxyFailure = false;
let scan, poll, open, close, pending, wake, boardFailure = false, calls = 0, reads = 0;
const dispose = [];
const ctx = {
  currentSessionId: () => "local:" + session,
  registerSidePanel: def => ({
    open() { close ??= def.render({ container: q("aside") }); },
    close() { close?.(); close = null; q("aside").replaceChildren(); }
  }),
  registerSlot(def) {
    assert.equal(def.slot, "composer.below");
    dispose.push(def.render({ container: q("#strip") }));
    return { refresh: () => assert.fail("unexpected global slot refresh") };
  },
  registerCommand(def) { assert.equal(def.name, "swarmboard"); open = def.run; },
  onScan(fn) { scan = fn; },
  on(name, fn) { if (name === "dispose") dispose.push(fn); },
  listen(target, name, fn) { target.addEventListener(name, fn); },
  setInterval(fn, ms) { assert.equal(ms, 400); poll = fn; },
  backend: { on(name, fn) { assert.equal(name, "batch"); wake = fn; }, async call(method, arg) {
    assert.equal(arg.threadId, session);
    if (method === "result") return { answer: "<img onerror='alert(1)'>", thread: gpt.childThread,
      model: gpt.model, requests: ["verified-id"] };
    if (boardFailure) throw Error("board");
    reads++;
    return { watching: true, runs: session === a ? structuredClone(boards) : [] };
  } },
  async call(route) {
    calls++;
    assert.equal(route, "/proxy-status");
    if (proxyFailure) throw Error("offline");
    if (pending) return pending;
    return { status: "ok", requests };
  }
};
const count = n => assert.equal(w.document.querySelectorAll("#strip .sw-chip").length, n);
const focus = () => w.dispatchEvent(new w.Event("focus"));
async function test() {
  w.codexPlus = { extension: init => init(ctx) };
  w.eval(source);
  await tick();
  count(2);
  assert.match(content(".sw-live"), /2 路并行 · 1 家/);
  assert.match(content(".sw-live"), /JOJO · claude-opus-5-5/);
  assert.match(content(".sw-live"), /JOJO · gpt-6\.2-sol/);
  q(".sw-chip[data-key='latest/review']").click();
  assert.match(content("aside section"), /Codex CLI/);
  q("[data-key='link-handoff']").click();
  assert.match(content("aside section"), /handoff/);
  q("[data-key='back']").click();
  assert.equal(w.document.activeElement.dataset.key, "latest/handoff");
  q("[data-key='history']").click();
  q("[data-key='older']").click();
  assert.equal(content(".sw-title"), "older task");
  count(2);
  q("[data-swarm-task='verify']").click();
  assert.equal(q(".sw-answer"), null);
  q("[data-key='answer']").click();
  q("[data-key='proof']").click();
  await tick();
  assert.match(content(".sw-answer"), /<img/);
  assert.equal(q("aside img"), null);
  assert.match(content("aside"), /verified-id/);
  q("[data-key='back']").click();
  q("[data-key='history']").click();
  q("[data-key='latest']").click();
  requests = [r2, ...noise];
  await poll();
  count(1);
  assert.doesNotMatch(content(".sw-live"), /opus/);
  requests = noise;
  await poll();
  count(0);
  assert.equal(q("[data-swarm-view='strip']"), null);
  assert.match(content(".sw-launch"), /蜂群任务调度中/);
  q(".sw-launch").click();
  assert.equal(q(".sw-launch").getAttribute("aria-expanded"), "false");
  q(".sw-launch").click();
  assert.equal(q(".sw-launch").getAttribute("aria-expanded"), "true");
  assert.equal(content(".sw-title"), "review");
  console.log("PASS 2 -> 1 -> 0, one vendor, details, handoff, history and plain-text proof");
  const twin = job("twin", gpt.model);
  batch.tasks.push(twin);
  requests = [r2, row(twin, r2.relayName)];
  await poll();
  count(2);
  requests[1].relayName = "RelayCore";
  await poll();
  assert.match(content(".sw-live"), /2 家/);
  proxyFailure = true;
  opus.status = "failed";
  await poll();
  count(0);
  assert.match(content(".sw-alert"), /网关/);
  assert.match(content("[data-swarm-task='review']"), /失败/);
  proxyFailure = false;
  await poll();
  count(2);
  boardFailure = true;
  await poll();
  count(0);
  assert.match(content(".sw-alert"), /任务板/);
  boardFailure = false;
  await wake();
  count(2);
  console.log("PASS identical models, distinct vendors, independent failure and recovery");
  let resolve;
  pending = new Promise(done => { resolve = done; });
  const oldPoll = poll();
  await tick();
  pending = null;
  session = b;
  await scan();
  await poll();
  count(0);
  assert.match(content(".sw-note"), /暂无/);
  session = a;
  requests = [r2];
  await scan();
  await poll();
  resolve({ status: "ok", requests: [] });
  await oldPoll;
  count(1);
  w.innerHeight = 100;
  w.dispatchEvent(new w.Event("resize"));
  count(0);
  const hiddenReads = reads;
  await wake();
  await poll();
  assert.equal(reads, hiddenReads);
  w.innerHeight = 700;
  w.dispatchEvent(new w.Event("resize"));
  await tick();
  count(1);
  const before = calls;
  boards = [demo, earlier];
  requests = noise;
  focus();
  await tick();
  count(0);
  assert.equal(calls, before);
  assert.match(content(".sw-alert"), /未调用上游/);
  assert.match(content(".sw-launch"), /本地演示中/);
  boards = [earlier];
  focus();
  await tick();
  assert.match(content(".sw-launch"), /暂无调用/);
  assert.equal(q(".sw-live"), null);
  close();
  close = null;
  open();
  assert.equal(content(".sw-title"), "older task");
  console.log("PASS A-B-A stale response, minimize/restore, simulation and command");
  boards = [batch];
  requests = [r2];
  await wake();
  count(1);
  const launcher = q(".sw-launch");
  await poll();
  assert.equal(q(".sw-launch"), launcher);
  batch.updated = new Date(now - 220000).toISOString();
  const previous = calls;
  await poll();
  assert.match(content("aside"), /状态过期/);
  count(0);
  assert.equal(previous, calls);
  const oldReads = reads;
  await poll();
  assert.equal(reads, oldReads);
  assert.equal(w.document.querySelectorAll("style").length, 1);
  dispose.reverse().forEach(fn => fn());
  assert.equal(q("style"), null);
  assert.equal(q(".sw-launch"), null);
  console.log("PASS wake-up, unchanged DOM, expired runs, style and slot cleanup");
}
test().catch(err => { console.error(err); process.exitCode = 1; }).finally(() => w.close());
