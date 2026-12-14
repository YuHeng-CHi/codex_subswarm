// A CLI has a 180 s deadline. A stale board is uncertain, never proof of a live call.
function swarmCurrent(board) {
  if (board.status !== "running" || Date.now() - Date.parse(board.updated) < 210000) return board;
  const tasks = board.tasks.map(t => ["pending", "running"].includes(t.status) ?
    { ...t, status: "stale" } : t);
  return { ...board, status: "stale", tasks };
}

// Match by the CLI's own session ID. A planned model never establishes activity.
function swarmActivity(runs, requests) {
  const owners = new Map();
  const uuid = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;
  for (const b of runs) {
    if (b.mode !== "live" || b.status !== "running") continue;
    for (const t of b.tasks) {
      if (t.status !== "running" || !uuid.test(t.childThread)) continue;
      owners.set(t.childThread, owners.has(t.childThread) ? null : { ...t, run: b.run });
    }
  }
  const active = [], seen = new Set();
  for (const r of requests) {
    const t = owners.get(r?.threadId);
    if (!t || typeof r.id !== "string" || !r.id || seen.has(r.id) ||
        typeof r.model !== "string" || !r.model.trim() || typeof r.relayName !== "string" || !r.relayName.trim() ||
        !["requesting", "waiting", "generating"].includes(r.phase)) continue;
    if (!Number.isFinite(r.startedAtMs) || !Number.isFinite(Date.parse(t.started)) ||
        r.startedAtMs < Date.parse(t.started) - 1000) continue;
    seen.add(r.id);
    const qualified = r.model === t.model && r.model.includes("/");
    const model = qualified ? r.model.slice(r.model.indexOf("/") + 1) : r.model;
    active.push({ id: r.id, task: t.id, title: t.title, run: t.run, client: t.client,
      phase: r.phase, supplier: r.relayName.trim(), model, requested: r.model });
  }
  return active.sort((a, b) => a.id.localeCompare(b.id));
}

// Invalidation discards even the first A response of an A -> B -> A switch.
function swarmSampler(load, draw, unavailable, readClock = Date.now) {
  let ticket = null, started = 0, signature = "", lastGood = 0;
  function invalidate() {
    ticket = null;
    signature = "";
    lastGood = 0;
  }
  async function poll(threadId, busy) {
    const now = readClock();
    if (ticket && now - started >= 2400) {
      invalidate();
      unavailable();
    }
    if (busy && lastGood && now - lastGood > 2000) {
      signature = "";
      lastGood = 0;
      unavailable();
    }
    if (ticket) return;
    const mine = ticket = {};
    started = now;
    try {
      const data = await load(threadId, () => mine === ticket);
      if (!data || ticket !== mine) return;
      if (readClock() - started >= 2400) throw new Error("Stale sample");
      const next = JSON.stringify(data);
      lastGood = readClock();
      if (next !== signature) {
        draw(data);
        signature = next;
      }
    } catch {
      if (ticket === mine) {
        invalidate();
        unavailable();
      }
    } finally {
      if (ticket === mine) ticket = null;
    }
  }
  return { invalidate, poll };
}
