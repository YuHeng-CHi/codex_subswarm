import { watch } from "node:fs";
import { lstat, readdir, readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

const sid = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;
const id = /^[a-z][a-z0-9_-]{0,47}$/;
const text = (s, n = 180) => typeof s === "string" ? s.slice(0, n) : "";
const states = new Set(["pending", "running", "completed", "failed", "blocked", "cancelled"]);

async function stat(path) {
  try {
    return await lstat(path);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

// The index contains only empty markers. Never search other conversations for a matching run.
async function index(root, threadId, subscribe) {
  if (typeof threadId !== "string" || !sid.test(threadId)) return;
  let path = root;
  for (const part of ["", "runs", ".threads"]) {
    path = join(path, part);
    if (!(await stat(path))?.isDirectory()) return;
  }
  const folder = join(path, threadId);
  const exists = (await stat(folder))?.isDirectory();
  subscribe?.(exists ? folder : path);
  if (exists) return folder;
}

async function board(root, threadId, run, cache) {
  const folder = join(root, "runs", run);
  const path = join(folder, "board.json");
  if (!(await stat(folder))?.isDirectory()) return;
  const file = await stat(path);
  if (!file?.isFile() || file.size > 1048576) return;
  const stamp = `${file.ino}:${file.ctimeMs}:${file.mtimeMs}:${file.size}`;
  if (cache?.get(run)?.stamp === stamp) return cache.get(run).value;
  const b = JSON.parse(await readFile(path, "utf8"));
  if (b.parentThread !== threadId || b.run !== run || !["live", "simulation"].includes(b.mode)) return;
  const tasks = Object.entries(b.tasks || {});
  if (!tasks.length || tasks.length > 6 || !tasks.every(([k, j]) =>
    id.test(k) && j?.id === k && states.has(j.status) && Array.isArray(j.needs) &&
    j.needs.every(n => typeof n === "string" && id.test(n)))) return;
  if (!cache) return b;
  const value = summary(b);
  cache.set(run, { stamp, value });
  return value;
}

function summary(b) {
  return {
    run: b.run, mode: b.mode, lead: text(b.lead), leadModel: text(b.leadModel),
    started: text(b.started), updated: text(b.updated), status: text(b.status),
    tasks: Object.values(b.tasks).map(j => ({
      id: j.id, title: text(j.title, 60), role: text(j.role), client: text(j.client),
      model: text(j.model), target: text(j.target), status: j.status, needs: j.needs.slice(0, 6),
      childThread: sid.test(j.childThread) ? j.childThread : "",
      started: text(j.started), finished: text(j.finished), error: text(j.error, 320)
    }))
  };
}

export function viewer(root, emit) {
  let watcher, watched, timer, owner, cache, generation = 0;
  function unwatch() {
    clearTimeout(timer);
    watcher?.close();
    watcher = watched = undefined;
  }
  function subscribe(path) {
    if (!emit || watched === path) return;
    unwatch();
    try {
      // Watch only the local index, never the answer files. Events contain no thread data.
      watcher = watch(path, { persistent: false }, () => {
        clearTimeout(timer);
        timer = setTimeout(() => emit("batch", {}), 80);
      });
      watched = path;
      watcher.on("error", function () {
        if (watcher === this) { unwatch(); emit("batch", {}); }
      });
    } catch {
      // No watcher on this filesystem: the renderer will use its shorter fallback interval.
      unwatch();
    }
  }
  return {
    async snapshot({ threadId }) {
      const ticket = ++generation;
      if (owner !== threadId || !cache) {
        unwatch();
        owner = threadId;
        cache = new Map();
      }
      const local = cache;
      let watching = false;
      const path = await index(root, threadId, folder => {
        if (ticket !== generation) return;
        subscribe(folder);
        watching = !!watcher;
      });
      if (!path) return { watching, runs: [] };
      const records = [];
      for (const entry of await readdir(path, { withFileTypes: true })) {
        const run = entry.name.slice(0, -4);
        if (!entry.isFile() || !entry.name.endsWith(".ref") || !id.test(run)) continue;
        const file = await stat(join(path, entry.name));
        if (file?.isFile()) records.push({ run, time: file.mtimeMs });
      }
      const recent = records.sort((a, b) => b.time - a.time).slice(0, 6);
      for (const key of local.keys()) if (!recent.some(r => r.run === key)) local.delete(key);
      const runs = await Promise.all(recent.map(async ({ run }) => {
        try {
          return await board(root, threadId, run, local);
        } catch (error) {
          if (error instanceof SyntaxError || error.code === "ENOENT") return;
          throw error;
        }
      }));
      return { watching, runs: runs.filter(Boolean) };
    },
    async result({ threadId, run, task }) {
      if (typeof run !== "string" || !id.test(run) || typeof task !== "string" || !id.test(task)) return null;
      const path = await index(root, threadId);
      if (!path || !(await stat(join(path, run + ".ref")))?.isFile()) return null;
      const b = await board(root, threadId, run);
      const j = b?.tasks[task];
      if (j?.status !== "completed" || !j.receipt) return null;
      const r = j.receipt;
      return {
        answer: text(j.answer, 16000), thread: text(r.thread),
        model: `${text(r.relayId)}/${text(r.upstreamModel)}`,
        requests: Array.isArray(r.requests) ? r.requests.slice(0, 30).map(x => text(x)) : []
      };
    }
  };
}

export default ({ emit }) => viewer(join(homedir(), ".codexpp-swarm"), emit);
