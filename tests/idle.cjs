// Reproducible renderer workload: one minute, 50 host scans per second, no running jobs.
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { JSDOM } = require("jsdom");
const dir = process.argv[2] || join(__dirname, "..", "codexpp-swarm-view");
const read = file => readFileSync(join(dir, file), "utf8");
const config = JSON.parse(read("codexpp.json"));
const { window: w } = new JSDOM("<div id='slot'></div>", { pretendToBeVisual: true, runScripts: "outside-only" });
const threadId = randomUUID(), container = w.document.getElementById("slot");
let time = 1_000_000, scan, poll, interval, wake;
const counts = { sessions: 0, snapshots: 0, gateway: 0, refreshes: 0 };
w.Date.now = () => time;
const ctx = {
  currentSessionId() { counts.sessions++; return threadId; },
  onScan(fn) { scan = fn; },
  setInterval(fn, ms) { poll = fn; interval = ms; },
  listen() {}, on() {}, registerCommand() {}, registerSidePanel() {},
  registerSlot(def) {
    let release = def.render({ container });
    return { refresh() { counts.refreshes++; release?.(); release = def.render({ container }); } };
  },
  backend: {
    on(name, fn) { wake = fn; },
    async call() {
      counts.snapshots++;
      return wake ? { watching: true, runs: [] } : [];
    }
  },
  async call() { counts.gateway++; }
};
async function replay() {
  w.codexPlus = { extension: init => init(ctx) };
  w.eval(config.renderer.map(read).join("\n"));
  await new Promise(resolve => setImmediate(resolve));
  const mounted = container.firstElementChild;
  for (let elapsed = 20; elapsed <= 60_000; elapsed += 20) {
    time += 20;
    await scan();
    if (elapsed % interval === 0) await poll();
  }
  console.log(config.version, counts);
  if (!process.argv[2]) {
    assert.ok(counts.sessions <= 170);
    assert.ok(counts.snapshots <= 4);
    assert.equal(counts.gateway, 0);
    assert.equal(counts.refreshes, 0);
    assert.ok(mounted && container.firstElementChild === mounted);
  }
}
replay().catch(err => { console.error(err); process.exitCode = 1; }).finally(() => w.close());
