function swarmUI(ctx, session) {
  const labels = { pending: "等待", running: "执行中", completed: "已完成", failed: "失败",
    blocked: "已阻断", cancelled: "已取消", incomplete: "未全部完成", stale: "状态过期" };
  const phases = { requesting: "请求中", waiting: "等待响应", generating: "生成中" };
  const icons = { pending: "clock-3", running: "loader-circle", completed: "circle-check",
    failed: "circle-alert", stale: "circle-alert", blocked: "circle-dashed", cancelled: "circle-x" };
  const roles = { design: "设计", implement: "实现", verify: "验证", review: "复核", research: "调研", write: "撰写" };
  const client = t => t.client === "claude" ? "Claude Code" : "Codex CLI";
  const time = iso => new Date(iso).toLocaleTimeString("zh-CN", { hour12: false });
  const brand = raw => ({
    "jojo code_codex_gpt": "JOJO", "jojo code_code_anthropic": "JOJO",
    "jojo code · code_anthropic": "JOJO", "jojo code · codex_gpt": "JOJO",
    "jojo-code-·-code-anthropic": "JOJO", "jojo-code-·-codex-gpt": "JOJO",
    "relaycore gpt": "RelayCore", "relaycore-gpt": "RelayCore", "relaycore": "RelayCore"
  })[raw.toLowerCase()] || raw;
  const shortModel = raw => {
    const [prefix, ...rest] = raw.split("/");
    return rest.length ? `${brand(prefix)} · ${rest.join("/")}` : raw;
  };
  const display = r => `${brand(r.supplier)} · ${r.model}`;
  const duration = t => {
    if (!t.started) return "";
    const seconds = Math.max(0, Math.floor(((t.finished ? Date.parse(t.finished) : Date.now()) - Date.parse(t.started)) / 1000));
    return seconds < 60 ? `${seconds} 秒` : `${Math.floor(seconds / 60)} 分 ${seconds % 60} 秒`;
  };
  const summary = b => ["running", "pending", "completed", "failed", "blocked", "cancelled", "stale"]
    .map(status => {
      const count = b.tasks.filter(t => t.status === status).length;
      return count ? `${count} ${labels[status]}` : "";
    }).filter(Boolean).join(" · ");
  const style = `
    .cpp-swarm{font:inherit;font-size:13px;line-height:1.5;letter-spacing:0;color:inherit;overflow-wrap:anywhere;
      --line:color-mix(in srgb,currentColor 12%,transparent);--dim:var(--color-token-text-secondary,color-mix(in srgb,currentColor 69%,transparent));
      --hover:var(--color-token-list-hover-background,color-mix(in srgb,currentColor 6%,transparent))}
    .cpp-swarm *{box-sizing:border-box;letter-spacing:0}
    .cpp-swarm button,.cpp-swarm summary{background:none;color:inherit;font:inherit;line-height:inherit;border:0;
      margin:0;text-align:left;cursor:pointer;border-radius:6px;min-width:0;overflow-wrap:anywhere;white-space:normal}
    .cpp-swarm button:hover,.cpp-swarm summary:hover{background:var(--hover)}
    .cpp-swarm button:focus-visible,.cpp-swarm summary:focus-visible{outline:2px solid #4596ea;outline-offset:-2px}
    .cpp-swarm svg{height:16px;width:16px;flex:none;color:var(--dim)}
    .cpp-swarm .sw-row,.cpp-swarm .sw-flex{display:flex;gap:9px;align-items:center;min-width:0}
    .cpp-swarm .sw-row{width:100%;padding:7px 5px}
    .cpp-swarm .sw-fill{flex:1;min-width:0}
    .cpp-swarm .sw-meta{color:var(--dim);font-size:12px;font-weight:400}
    .cpp-swarm .sw-num{font-size:12px;color:var(--dim);font-variant-numeric:tabular-nums;white-space:nowrap}
    .cpp-swarm .sw-heading{display:flex;align-items:center;flex-wrap:wrap;justify-content:space-between;
      gap:4px 8px;color:var(--dim);font-weight:550;padding:4px 5px 6px}
    .cpp-swarm section{padding:10px 0;border-bottom:1px solid var(--line)}
    .cpp-swarm section:first-of-type{padding-top:0}
    .cpp-swarm section:last-child{border-bottom:none}
    .cpp-swarm .sw-title{font-size:13px;font-weight:500;display:block}
    .cpp-swarm .sw-row .sw-meta{display:block;margin-top:1px}
    .cpp-swarm .sw-badge{display:flex;align-items:center;gap:5px;font-size:12px;white-space:nowrap;color:var(--dim)}
    .cpp-swarm .sw-badge svg{width:14px;height:14px}
    .cpp-swarm [data-state=completed] svg{color:#2ca77e}
    .cpp-swarm [data-state=running] svg{color:#408fdd}
    .cpp-swarm [data-state=failed] svg,.cpp-swarm [data-state=blocked] svg,.cpp-swarm [data-state=stale] svg{color:#e47759}
    .cpp-swarm .sw-arrow{width:14px;height:14px}
    .cpp-swarm[data-swarm-view=dock]{display:flex;align-items:center;gap:6px;height:26px;container:swarm-dock / inline-size;
      padding:0 5px;position:relative;pointer-events:auto;font-size:12px;min-width:0;color:var(--color-token-text-primary,inherit)}
    .cpp-swarm .sw-launch{display:inline-flex;align-items:center;gap:6px;flex:none;height:26px;padding:3px 6px;
      font-weight:550;white-space:nowrap;max-width:100%;overflow:hidden}
    .cpp-swarm .sw-launch .sw-meta{padding-left:3px}
    .cpp-swarm .sw-launch .sw-arrow{width:13px;height:13px}
    .cpp-swarm .sw-live{display:flex;align-items:center;gap:8px;font-size:12px;min-width:0;white-space:nowrap;
      overflow-x:auto;overflow-y:hidden;scrollbar-width:none;overscroll-behavior-x:contain}
    .cpp-swarm .sw-live button{display:inline-flex;align-items:center;gap:6px;padding:3px 5px;flex:none;white-space:nowrap}
    .cpp-swarm .sw-live button:before{content:"";width:7px;height:7px;border-radius:50%;background:#4098e8;flex:none}
    .cpp-swarm .sw-live [data-state=generating]:before{background:#28a37c}
    @container swarm-dock (max-width:610px){
      .cpp-swarm .sw-launch:has(+.sw-live)>:not(:first-child){display:none}
    }
    @container swarm-dock (max-width:510px){
      .cpp-swarm .sw-live{gap:5px}
      .cpp-swarm .sw-live button{padding-inline:3px;gap:4px}
      .cpp-swarm .sw-live .sw-meta{display:none}
    }
    @container swarm-dock (max-width:410px){
      .cpp-swarm .sw-live .sw-extra,.cpp-swarm .sw-live[data-single=true] button+button .sw-brand{display:none}
      .cpp-swarm .sw-live button{padding-inline:1px}
      .cpp-swarm .sw-launch:has(+.sw-live){padding-inline:3px}
    }
    @container swarm-dock (max-width:350px){
      .cpp-swarm .sw-live{font-size:11px;gap:4px}
      .cpp-swarm .sw-live button:before{width:5px;height:5px}
    }
    .cpp-swarm .sw-section-label{font-weight:550;padding:0 5px 6px}
    .cpp-swarm .sw-keyval{display:grid;grid-template-columns:65px minmax(0,1fr);gap:10px;padding:5px;font-size:12px;user-select:text}
    .cpp-swarm .sw-alert{font-size:12px;line-height:1.65;margin:4px 5px;padding-left:9px;border-left:2px solid #d88b45}
    .cpp-swarm .sw-answer{white-space:pre-wrap;user-select:text;line-height:1.65;padding:5px;overflow-wrap:anywhere}
    .cpp-swarm details summary{list-style:none}
    .cpp-swarm details summary::-webkit-details-marker{display:none}
    .cpp-swarm details[open]>summary>.sw-arrow{transform:rotate(90deg)}
    .cpp-swarm .sw-scroll{max-height:330px;overflow:auto}
    .cpp-swarm .sw-note{padding:3px 5px;color:var(--dim);font-size:12px}
    .cpp-swarm[data-swarm-view=panel]{container-type:inline-size}
    @container (max-width:300px){
      .cpp-swarm .sw-task{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 5px}
      .cpp-swarm .sw-task .sw-badge{grid-row:2;grid-column:1}
      .cpp-swarm .sw-task>.sw-arrow{grid-row:1;grid-column:2}
    }
  `;
  let holder, selection, picked, focusTarget, showHistory = false, listOffset = 0;
  let thread = "", runs = [], active = [], problem = "";
  const opened = new Set(), docks = new Set();
  const sheet = document.createElement("style");
  sheet.dataset.codexPlusExt = "codexpp-swarm-view";
  sheet.textContent = style;
  document.head.append(sheet);
  ctx.on("dispose", () => { sheet.remove(); docks.clear(); });
  function syncLauncher() {
    for (const container of docks) {
      const button = container.querySelector(".sw-launch");
      if (!button) continue;
      button.setAttribute("aria-expanded", String(!!holder));
      if (holder) button.setAttribute("aria-controls", "cpp-swarm-panel");
      else button.removeAttribute("aria-controls");
    }
  }
  function add(parent, tag, text, cls) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    parent.append(el);
    return el;
  }
  function icon(parent, name, cls = "") {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    for (const [key, val] of Object.entries({ viewBox: "0 0 24 24", width: 16, height: 16, fill: "none",
      stroke: "currentColor", "stroke-width": 1.8, "stroke-linejoin": "round", "stroke-linecap": "round",
      "aria-hidden": "true", class: cls })) svg.setAttribute(key, val);
    for (const [tag, attrs] of swarmIcons[name]) {
      const child = document.createElementNS(svg.namespaceURI, tag);
      for (const [key, val] of Object.entries(attrs)) child.setAttribute(key, val);
      svg.append(child);
    }
    parent?.append(svg);
    return svg;
  }
  function root(container, part) {
    const el = add(container, "div", "", "cpp-swarm");
    el.dataset.codexPlusExt = "codexpp-swarm-view";
    el.dataset.swarmView = part;
    return el;
  }
  function button(parent, key, label, fn, cls = "sw-row") {
    const el = add(parent, "button", "", cls);
    el.type = "button";
    el.dataset.key = key;
    el.title = label;
    el.setAttribute("aria-label", label);
    el.onclick = fn;
    return el;
  }
  function value(parent, key, text) {
    const row = add(parent, "div", "", "sw-keyval");
    add(row, "span", key, "sw-meta");
    add(row, "span", text);
  }
  function badge(parent, b, t) {
    const live = active.filter(r => r.run === b.run && r.task === t.id);
    const label = live.length > 1 ? `${live.length} 路并行` : live.length ? phases[live[0].phase] :
      t.status === "running" && b.mode === "live" ? "处理中" : labels[t.status];
    const node = add(parent, "span", "", "sw-badge");
    node.dataset.state = t.status;
    icon(node, icons[t.status]);
    add(node, "span", label);
    return label;
  }
  function section(parent, label, note) {
    const el = add(parent, "section");
    const head = add(el, "div", "", "sw-heading");
    add(head, "span", label);
    if (note) add(head, "span", note, "sw-meta");
    return el;
  }
  function enter(run, task) {
    listOffset = holder?.scrollTop || 0;
    selection = { run, task };
    opened.clear();
    focusTarget = "back";
    paint(true);
  }
  function dock(container) {
    if (!thread || document.hidden) return;
    const node = root(container, "dock");
    node.setAttribute("role", "status");
    node.setAttribute("aria-live", "polite");
    node.setAttribute("aria-atomic", "true");
    const launch = button(node, "open", "查看蜂群任务", () => {
      picked = selection = null;
      showHistory = false;
      if (holder && !holder.querySelector('[data-key="back"]')) panel.close();
      else if (holder) paint(true);
      else panel.open();
    }, "sw-launch");
    syncLauncher();
    icon(launch, "users-round");
    add(launch, "span", "蜂群任务");
    if (!active.length || problem) {
      const running = runs.filter(b => b.status === "running");
      const status = problem ? "状态未确认" : running.some(b => b.mode === "live")
        ? "调度中" : running.length ? "本地演示中" : "暂无调用";
      add(launch, "span", status, "sw-meta");
      launch.setAttribute("aria-label", `蜂群任务，${status}，查看任务列表`);
      icon(launch, "chevron-right", "sw-arrow");
      return;
    }
    icon(launch, "chevron-right", "sw-arrow");
    const el = add(node, "div", "", "sw-live");
    el.dataset.swarmView = "strip";
    const count = new Set(active.map(r => brand(r.supplier))).size;
    const summary = active.length > 1 ? `${active.length} 路并行 · ${count} 家` : "1 路调用";
    launch.setAttribute("aria-label", `蜂群任务，${summary}，查看任务列表`);
    launch.title = `蜂群任务 · ${summary}`;
    el.dataset.single = String(count === 1);
    const quantity = add(el, "strong", `${active.length} 路`);
    add(quantity, "span", active.length > 1 ? `并行 · ${count} 家` : "调用", "sw-extra");
    for (const r of active) {
      const key = `${r.run}/${r.task}`;
      const label = `${r.title} · ${r.supplier} · 请求模型 ${r.requested} · ${phases[r.phase]}`;
      const el2 = button(el, key, label, () => {
        picked = null;
        showHistory = false;
        enter(r.run, r.task);
        if (!holder) panel.open();
      }, "sw-chip");
      el2.dataset.state = r.phase;
      const name = add(el2, "span");
      add(name, "span", `${brand(r.supplier)} · `, "sw-brand");
      add(name, "span", r.model);
      add(el2, "span", phases[r.phase], "sw-meta");
    }
  }
  function redrawDock(container) {
    const key = container.contains(document.activeElement) && document.activeElement.dataset.key;
    const left = container.querySelector(".sw-live")?.scrollLeft || 0;
    container.replaceChildren();
    dock(container);
    const strip = container.querySelector(".sw-live");
    if (strip) strip.scrollLeft = left;
    if (key) Array.from(container.querySelectorAll("[data-key]")).find(e => e.dataset.key === key)?.focus({ preventScroll: true });
  }
  function list(parent) {
    const current = runs.filter(b => b.status === "running");
    const primary = runs.find(b => b.run === picked) || current[0] || runs[0];
    if (!primary) {
      add(parent, "div", "当前对话暂无蜂群任务", "sw-note");
      return;
    }
    const selected = picked || !current.length ? [primary] : current;
    const source = section(parent, "主模型", primary.mode === "simulation" ? "本地演示" : time(primary.started));
    const lead = add(source, "div", "", "sw-row");
    icon(lead, "workflow");
    add(lead, "span", shortModel(primary.leadModel)).title = primary.leadModel;
    for (const b of selected) {
      const live = active.filter(r => r.run === b.run);
      const part = section(parent, "子智能体", live.length ? `${live.length} 路调用中` : summary(b));
      if (b.mode === "simulation") add(part, "div", "模拟网关 · 未调用上游模型", "sw-alert");
      if (selected.length > 1) add(part, "div", b.run, "sw-note");
      for (const t of b.tasks) {
        const key = `${b.run}/${t.id}`;
        const row = button(part, key, t.title, () => enter(b.run, t.id), "sw-row sw-task");
        row.dataset.swarmTask = t.id;
        const group = add(row, "span", "", "sw-fill");
        add(group, "span", t.title, "sw-title");
        const req = live.find(r => r.task === t.id);
        const model = req ? display(req) : shortModel(t.model);
        add(group, "span", model, "sw-meta");
        const status = badge(row, b, t);
        row.title = `${t.title} · ${client(t)} · ${t.model} · ${status}`;
        row.setAttribute("aria-label", `${t.title}，${model}，${status}，查看详情`);
        icon(row, "chevron-right", "sw-arrow");
      }
    }
    if (runs.length < 2) return;
    const past = add(parent, "section");
    const history = button(past, "history", "历史批次", () => {
      showHistory = !showHistory;
      paint();
    });
    history.setAttribute("aria-expanded", String(showHistory));
    icon(history, "history");
    add(history, "span", "历史批次", "sw-fill");
    add(history, "span", `最近 ${runs.length} 批`, "sw-meta");
    icon(history, showHistory ? "chevron-down" : "chevron-right", "sw-arrow");
    if (!showHistory) return;
    const choices = add(past, "div", "", "sw-scroll");
    for (const b of runs) {
      const item = button(choices, b.run, b.run, () => {
        picked = b === (current[0] || runs[0]) ? null : b.run;
        showHistory = false;
        focusTarget = `${b.run}/${b.tasks[0].id}`;
        paint(true);
      });
      const group = add(item, "span", "", "sw-fill");
      add(group, "span", b.mode === "simulation" ? `本地演示 · ${time(b.started)}` : b.tasks[0].title, "sw-title");
      add(group, "span", `${new Date(b.started).toLocaleDateString("zh-CN")} ${time(b.started)} · ${summary(b)}`, "sw-meta");
      item.setAttribute("aria-label", `${group.textContent}，${b.run}`);
      icon(item, primary === b ? "circle-check" : "chevron-right");
    }
  }
  function disclosure(parent, key, label, symbol, draw) {
    const details = add(parent, "details");
    const header = add(details, "summary", "", "sw-row");
    header.dataset.key = key;
    icon(header, symbol);
    add(header, "span", label, "sw-fill");
    icon(header, "chevron-right", "sw-arrow");
    const body = add(details, "div");
    const render = () => {
      if (!details.isConnected) return;
      if (details.open) {
        opened.add(key);
        if (!body.childElementCount) draw(body);
      } else {
        opened.delete(key);
        body.replaceChildren();
      }
    };
    details.ontoggle = render;
    details.open = opened.has(key);
    if (details.open) render();
  }
  function detail(parent, b, t) {
    const back = button(parent, "back", "返回子智能体", () => {
      selection = null;
      focusTarget = `${b.run}/${t.id}`;
      paint(true);
    });
    icon(back, "arrow-left");
    add(back, "span", "子智能体", "sw-meta");
    const title = section(parent, t.title);
    badge(title.firstElementChild, b, t);
    if (b.mode === "simulation") add(title, "div", "本地演示 · 未调用上游模型", "sw-alert");
    value(title, "角色", roles[t.role] || t.role);
    value(title, "执行器", client(t));
    value(title, "请求模型", t.model);
    for (const r of active.filter(r => r.run === b.run && r.task === t.id)) value(title, phases[r.phase], display(r));
    if (t.started) value(title, "开始时间", time(t.started));
    if (t.finished) value(title, "耗时", duration(t));
    if (t.error) add(title, "div", t.error, "sw-alert");
    const links = b.tasks.filter(j => t.needs.includes(j.id) || j.needs.includes(t.id));
    if (links.length) {
      const handoff = section(parent, "交接");
      for (const other of links) {
        const label = (t.needs.includes(other.id) ? "接收自" : "交给") + " · " + other.title;
        const link = button(handoff, `link-${other.id}`, label, () => {
          selection = { run: b.run, task: other.id };
          opened.clear();
          focusTarget = "back";
          paint(true);
        });
        add(link, "span", label, "sw-fill");
        icon(link, "chevron-right");
      }
    }
    let receipt;
    const source = thread;
    const load = async (body, evidence) => {
      const message = add(body, "div", "读取中", "sw-meta");
      try {
        receipt ??= ctx.backend.call("result", { threadId: source, run: b.run, task: t.id }, { timeout: 5000 });
        const result = await receipt;
        if (!message.isConnected || ctx.disposed || session() !== source) return;
        if (!result) throw new Error();
        if (!evidence) {
          message.className = "sw-answer";
          message.textContent = result.answer;
        } else {
          message.remove();
          value(body, "实际路由", result.model);
          value(body, "线程", result.thread);
          value(body, "请求编号", result.requests.join(", "));
        }
      } catch {
        receipt = null;
        if (session() === source) message.textContent = "暂时无法读取";
      }
    };
    const more = add(parent, "section");
    if (t.status === "completed") {
      disclosure(more, "answer", "输出内容", "layers", body => load(body, false));
      disclosure(more, "proof", b.mode === "simulation" ? "模拟回执" : "网关回执", "file-check", body => load(body, true));
    } else if (t.childThread) value(more, "线程", t.childThread);
    value(more, "批次", b.run);
  }
  function paint(navigate = false) {
    if (!holder) return;
    const offset = holder.scrollTop;
    const key = focusTarget || (holder.contains(document.activeElement) ? document.activeElement.dataset.key : null);
    focusTarget = null;
    holder.replaceChildren();
    const el = root(holder, "panel");
    el.id = "cpp-swarm-panel";
    if (session() !== thread) return;
    if (problem) add(el, "div", problem === "gateway" ? "网关暂不可用，实时调用未确认" :
      "任务板暂不可用，以下为上次记录", "sw-alert");
    const b = runs.find(item => item.run === selection?.run);
    const t = b?.tasks.find(item => item.id === selection.task);
    if (t) detail(el, b, t);
    else { selection = null; list(el); }
    holder.scrollTop = navigate ? (t ? 0 : listOffset) : offset;
    if (key) Array.from(el.querySelectorAll("[data-key]")).find(e => e.dataset.key === key)?.focus({ preventScroll: true });
  }
  const panel = ctx.registerSidePanel({
    title: "蜂群任务", icon: icon(null, "users-round").outerHTML,
    width: Math.min(390, Math.max(290, Math.round(window.innerWidth * 0.3))),
    render({ container }) {
      holder = container;
      paint();
      syncLauncher();
      return () => {
        if (holder === container) {
          holder = null;
          syncLauncher();
          selection = null;
          opened.clear();
        }
      };
    }
  });
  ctx.registerSlot({ slot: "composer.below", order: 50, render({ container }) {
    docks.add(container);
    if (thread && session() === thread) redrawDock(container);
    return () => { docks.delete(container); container.replaceChildren(); };
  } });
  ctx.registerCommand({ name: "swarmboard", description: "查看本对话的蜂群任务", run: () => panel.open() });
  return {
    update(id, data, requests, error = "") {
      if (id !== thread) {
        picked = selection = null;
        showHistory = false;
        listOffset = 0;
        opened.clear();
      }
      const fresh = data[0]?.run && data[0].run !== runs[0]?.run;
      if (!data.some(b => b.run === picked)) picked = null;
      thread = id;
      runs = data;
      active = requests;
      problem = error;
      for (const container of docks) redrawDock(container);
      paint();
      if (fresh && !holder && window.innerWidth >= 1100 && data[0].status === "running" &&
          Date.now() - Date.parse(data[0].started) < 10000) panel.open();
    }
  };
}
