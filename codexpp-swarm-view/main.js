window.codexPlus.extension(ctx => {
  const session = () => String(ctx.currentSessionId() || "").replace(/^local:/, "");
  const hidden = () => document.hidden || window.innerHeight < 160;
  const ui = swarmUI(ctx, session);
  let thread = "", runs = [], problem = "", paused = hidden();
  let dirty = false, due = 0, wake = 0;
  const live = b => b.mode === "live" && b.status === "running" &&
    b.tasks.some(t => t.status === "running" && t.childThread);

  const sampler = swarmSampler(async (id, current) => {
    const start = wake;
    const { watching, runs } = await ctx.backend.call("snapshot", { threadId: id }, { timeout: 2000 });
    if (!current() || ctx.disposed || hidden() || session() !== id) return;
    const data = runs.map(swarmCurrent);
    // Keep a watchdog for missed events. No gateway or board polling per frame.
    due = data.some(b => b.status === "running") || start !== wake ? 0 :
      Date.now() + (watching ? 20000 : 2000);
    let visible = [], error = "";
    if (data.some(live)) {
      try {
        const snapshot = await ctx.call("/proxy-status", {}, { timeout: 1600 });
        if (snapshot?.status !== "ok" || !Array.isArray(snapshot.requests)) throw new Error("No proxy status");
        visible = swarmActivity(data, snapshot.requests);
      } catch {
        // The task board is still current even if the gateway cannot confirm activity.
        error = "gateway";
      }
    }
    return { id, data, visible, error };
  }, sample => {
    if (!sample || ctx.disposed || hidden() || session() !== sample.id) return;
    runs = sample.data;
    problem = sample.error;
    ui.update(sample.id, runs, sample.visible, problem);
  }, () => {
    due = Date.now() + 2000;
    if (problem === "board" || ctx.disposed || hidden() || session() !== thread) return;
    problem = "board";
    ui.update(thread, runs, [], problem);
  });

  function sync(force = false) {
    if (ctx.disposed) return;
    const sleep = hidden();
    if (paused && sleep) return;
    if (!force && !dirty && !sleep && !paused && Date.now() < due) return;
    dirty = false;
    const id = sleep ? thread : session(), changed = thread !== id;
    if (changed || paused !== sleep) {
      sampler.invalidate();
      if (changed) {
        thread = id;
        runs = [];
        problem = "";
      }
      paused = sleep;
      ui.update(thread, runs, [], problem);
      force = true;
    }
    if (!thread) { due = Date.now() + 20000; return; }
    if (paused || (!force && Date.now() < due)) return;
    return sampler.poll(thread, runs.some(b => b.status === "running"));
  }
  ctx.on("dispose", sampler.invalidate);
  ctx.onScan(() => { dirty = true; }, { phase: "deferred" });
  ctx.backend.on("batch", () => {
    wake++;
    due = 0;
    return sync();
  });
  ctx.listen(window, "resize", () => { if (paused !== hidden()) sync(); });
  ctx.listen(window, "focus", () => sync(true));
  ctx.listen(document, "visibilitychange", () => sync(true));
  ctx.setInterval(() => sync(), 400);
  sync(true);
});
