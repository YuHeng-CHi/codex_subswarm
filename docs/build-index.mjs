// Rebuild the Markdown index from the published tag, without executing upstream code.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";

const root = process.argv[2];
assert(root, "node build-index.mjs <CodexPlusPlus checkout>");
const tag = "v2.9.12";
const git = (...args) => execFileSync("git", ["-C", root, ...args], { encoding: "utf8", maxBuffer: 16e6 });
const commit = git("rev-parse", `${tag}^{commit}`).trim();
assert.equal(commit, "75b4f1acba1c8ad571a1757a2bf5d2d7e2f752c8");
const prefix = `https://github.com/BigPizzaV3/CodexPlusPlus/blob/${tag}/`;
const core = "crates/codex-plus-core/";
const app = "apps/codex-plus-manager/";
const renderer = "assets/inject/renderer-inject/";
const files = new Map();
function read(file) {
  if (!files.has(file)) files.set(file, git("show", `${tag}:${file}`).replaceAll("\r\n", "\n"));
  return files.get(file);
}
const quoted = s => [...s.matchAll(/"([^"]+)"/g)].map(m => m[1]);
const code = s => "`" + s + "`";
function ref(file, term, label = "") {
  const src = read(file);
  const pos = typeof term === "string" ? src.indexOf(term) : term;
  assert(pos >= 0 && pos < src.length, `${file} ${term}`);
  const n = src.slice(0, pos).split("\n").length;
  return `[${label || "L" + n}](${prefix}${file}#L${n})`;
}
const results = [];
const stats = {};
const add = (...lines) => results.push(...lines, "");
function table(title, headings, rows, note = "", count) {
  assert(rows.length && rows.every(row => row.length === headings.length && row.every(x => x != null)), title);
  if (count) assert.equal(rows.length, count, title);
  const line = cells => "| " + cells.map(c => String(c).replaceAll("|", "\\|").replaceAll("\n", " ")).join(" | ") + " |";
  stats[title] = rows.length;
  add(`## ${title}`, "", `${rows.length} 项。${note}`, "", line(headings), line(headings.map(() => "---")), ...rows.map(line));
}
add("# CodeXPP 功能与扩展索引", "",
    "配合[多模型蜂群调研与实战](./CodeXPP%20多模型蜂群调研与实战.md)，可按标识符查找上游发布标签中的源码。", "",
    `本次静态检查使用 [${tag}](${prefix}README.md)（${code(commit.slice(0, 12))}）。按声明表分别计数，同一能力可以同时拥有开关、界面、命令和扩展。不同表不可相加。界面标签沿用上游命名，平台、版本、订阅和实际安装状态另行核验。`, "",
    "常查入口：" + ["管理器页面", "网关客户端", "协作工具", "内置扩展", "扩展开发手册", "界面插槽", "请求中间件", "后端白名单", "管理器内部命令"].map(x => `[${x}](#${x})`).join("、") + "。");

const pages = app + "src/routes.ts";
const pageIds = quoted(read(pages).match(/export type Route = ([^;]+);/)[1]);
const entries = [...read(pages).matchAll(/^  \{ id: "(\w+)", (?:get label\(\) \{ return t\("|label: ")([^"]+)"(.*)$/gm)];
assert.deepEqual(entries.map(m => m[1]).sort(), pageIds.toSorted());
const subtitles = Object.fromEntries([...read(pages).matchAll(/^    (\w+): t\("(.+)"\),$/gm)].map(m => [m[1], m[2]]));
table("管理器页面", ["入口", "所属", "用途", "页面 ID"], entries.map(m => [
  m[2], m[3].match(/tool: "([^"]+)"/)?.[1] || "公共", subtitles[m[1]].replace(/[；：]/g, "，"), ref(pages, m.index, code(m[1]))
]), "含兼容路由。服务与接入、路由是本地服务的两个页签，旧的共享供应商、设置、皮肤入口可能已合并。", 30);

const agentRows = [];
for (const [group, label, size] of [["core", "基础", 1], ["cli", "CLI", 16], ["tools", "工具", 21], ["apps", "应用", 17]]) {
  const path = `${core}src/gateway/agents/catalog_${group}.rs`;
  const src = read(path);
  const ids = src.match(/pub static SPECS: &\[AgentSpec\] = &\[([\s\S]+?)\];/)[1].match(/[A-Z][A-Z0-9_]+/g);
  assert.equal(ids.length, size);
  if (group === "apps") ids.push("CLAUDE_DESKTOP_LOCAL");
  for (const constant of ids) {
    const term = ` ${constant}: AgentSpec = AgentSpec {`;
    const body = src.slice(src.indexOf(term)).split("\n};")[0];
    const text = key => body.match(new RegExp(`\\n    ${key}: "([^"]*)"`))?.[1];
    const wire = body.match(/\n    wire: AgentWire::(\w+)/)?.[1];
    assert(text("id") && text("name") && wire, constant);
    agentRows.push([constant === "CLAUDE_DESKTOP_LOCAL" ? "特殊" : label,
      text("name"), wire, text("binary") ? code(text("binary")) : "应用", ref(path, term, code(text("id")))]);
  }
}
assert.equal(new Set(agentRows.map(row => row[4])).size, 56);
table("网关客户端", ["目录", "名称", "入站协议", "探测命令", "绑定 ID"], agentRows,
  `通用目录有 55 项，另有 Claude Desktop 本地特殊规格。Codex、Claude Code、Grok CLI 有各自的接入逻辑，见 ${ref(core + "src/gateway/agents/mod.rs", "pub fn all()", "汇总")} 和 ${ref("README.md", "## 功能一览", "专用入口")}。协议指客户端与网关之间的格式。`, 56);

const mcp = core + "src/agent_collaboration/mcp.rs";
const operations = {
  list_agents: "列出默认选择、启用状态与本机程序检测结果",
  delegate_to_codex: "交给独立 Codex CLI", delegate_to_claude_code: "交给 Claude Code CLI",
  delegate_to_deepseek: "交给 DeepSeek Harness", delegate_to_antigravity: "交给 Google Antigravity CLI",
  delegate_task: "指定 agentId 或走配置的默认执行器", send_task: "兼容入口，显式指定执行器并支持满足条件的续聊",
  get_task: "读取单条任务状态和输出", list_tasks: "先返回活跃任务，再返回近期任务",
  wait_task: "单次最长 30 秒，pending 时仍须等待", cancel_task: "请求停止，已发生的操作保留"
};
table("协作工具", ["工具", "行为"], [...read(mcp).matchAll(/json!\(\{"name": "(\w+)", "description":/g)]
  .map(m => [ref(mcp, m.index, code(m[1])), operations[m[1]]]),
  "协作 MCP 提供四类固定 CLI 执行器。它们与网关通用接入目录分开维护。", 11);

const enhancements = core + "assets/enhancement-settings.json";
const { groups, items } = JSON.parse(read(enhancements));
table("增强设置", ["分组", "名称", "可见位置", "配置键"], items.map(item => [
  groups.find(g => g.id === item.group).title, item.title, item.surfaces.join(" / "),
  ref(enhancements, `"key": "${item.key}"`, code(item.key))
]), "独立模式条目在增强总开关关闭后仍可能生效。点击配置键查看说明、界面与关联开关。", 36);
const builtins = renderer + "96-builtin-extensions.js";
const builtinRows = [...read(builtins).matchAll(/^      \{ id: "([^"]+)", name: "([^"]+)"(?:, apply: (\w+))? \},/gm)];
table("内置扩展", ["名字", "运行位置", "replaces 标识"], builtinRows.map(m => [
  m[2], m[3] ? "页面" : "宿主或独立运行时", ref(builtins, m.index, code(m[1]))
]), "同一项的启用状态与功能开关都要满足。顶替涉及宿主的功能时可能需要重启。");
const bundled = git("ls-tree", "-r", "--name-only", tag, "assets/extensions").split("\n").filter(x => x.endsWith("/codexpp.json"));
table("随附扩展包", ["名字", "版本", "入口字段", "清单"], bundled.map(file => {
  const entry = JSON.parse(read(file));
  return [entry.name, entry.version, Object.keys(entry).filter(x =>
    !["id", "version", "name", "description", "icon", "engines"].includes(x)).map(code).join(" "), ref(file, 0, code(entry.id))];
}), "这些独立包可以单独查版本、清单及所需权限。", 5);

const lab = renderer + "96-feature-lab.js";
const labSrc = read(lab);
const catalog = labSrc.match(/const codexPlusFeatureLabCatalog = \{([\s\S]+?)\n  \};/)[1];
const featureRows = [...catalog.matchAll(/^    (\w+): \{ title: "([^"]+)"/gm)];
assert.equal(featureRows.length, catalog.split("\n").filter(row => /^    \w+:/.test(row)).length);
table("Feature Lab 实验项", ["名称", "开关"], featureRows.map(m => [m[2], ref(lab, m[0], code(m[1]))]),
  "代码附带说明的功能集。界面还会向本机 app-server 动态读取可用功能，稳定性与上游版本相关。");
for (const [key, field, title] of [["HiddenSetting", "key", "客户端隐藏设置"], ["BundledPlugin", "name", "客户端插件套件"]]) {
  const part = labSrc.split(`const codexPlusFeatureLab${key}Specs = [`)[1].split("\n  ];")[0];
  const objects = [...part.matchAll(/^    \{([\s\S]*?)^    \},/gm)];
  assert.equal(objects.length, part.match(/^    \{/gm).length);
  table(title, ["名称", "标识"], objects.map(m => {
    const name = m[1].match(new RegExp(`\\n      ${field}: "([^"]+)"`))[1];
    return [m[1].match(/\n      title: "([^"]+)"/)[1], ref(lab, m[0], code(name))];
  }), "各项是否可用还取决于客户端、操作系统及依赖。");
}
const statsig = core + "assets/statsig-gates.json";
table("Statsig 本地目录", ["界面名称", "上游风险标记", "开关 ID"], JSON.parse(read(statsig)).gates.map(g => [
  g.title, g.risk ?? "未标注", ref(statsig, `"id": "${g.id}"`, code(g.id))
]), "列出上游维护的标识，供排查桌面版本差异。仅有本地选项无法证明相应服务可用。");

const guide = "EXTENSIONS.md";
table("扩展开发手册", ["层级", "原文位置"], [...read(guide).matchAll(/^(#{2,3}) (.+)$/gm)]
  .map(m => [m[1].length === 2 ? "章" : "节", ref(guide, m.index, m[2])]), "从生命周期到分发，按文档顺序列出。");
const types = "types/codex-plus-extensions.d.ts";
const union = key => quoted(read(types).split(`type ${key} =`)[1].split(";")[0]);
const slots = union("CodexPlusSlotName");
table("界面插槽", ["插槽名", "位置"], slots.map((name, i) => [
  ref(types, `"${name}"`, code(name)), ["输入框上部", "输入框下部", "输入框左侧", "输入框右侧", "模型区", "首页上方", "设置导航",
    "会话顶部", "会话底部", "每个回合之后", "活动条目之后", "顶部标题", "标题栏", "审批区域", "侧栏上方", "侧栏下方", "侧栏分区",
    "会话行开头", "会话行末尾", "项目行末尾", "浮层"][i]
]), "使用 registerSlot 挂载。不同位置得到的上下文参数不同，挂载函数可以返回清理函数。", 21);
const apiRows = [];
for (const key of ["ExtensionApi", "ExtensionContext", "ExtensionStorage", "SessionQuery", "Sessions",
                   "SessionContext", "Llm", "Themes", "Locale", "ManagerPanelApi"]) {
  const body = read(types).match(new RegExp(`interface CodexPlus${key} \\{([\\s\\S]+?)\\n\\}`))[1];
  const start = read(types).indexOf(body);
  const methods = new Map();
  for (const m of body.matchAll(/^  (?:readonly )?(\w+)(?=[<(:?])/gm)) {
    methods.set(m[1], ref(types, start + m.index, code(m[1])));
  }
  apiRows.push([code(key), [...methods.values()].join(" ")]);
}
table("扩展 API", ["类型简称", "顶层成员及签名"], apiRows,
  "名称省略 CodexPlus 前缀，同名重载合并。ctx.backend 另有 call 和 on，注入服务需等待相应依赖就绪。");
const scripts = core + "src/user_scripts.rs";
const rustList = key => quoted(read(scripts).split(`pub const ${key}: &[&str] = &[`)[1].split("];")[0]);
const labels = ["会话开始", "提交用户消息", "使用工具前", "请求许可", "使用工具后", "压缩前", "压缩后", "子任务开始", "子任务结束", "回合停止", "模型请求前，只观察", "模型请求后，只观察"];
table("生命周期钩子", ["事件", "时点"], rustList("EXTENSION_HOOK_EVENTS").map((name, i) => [
  ref(scripts, read(scripts).indexOf(`"${name}"`, read(scripts).indexOf("pub const EXTENSION_HOOK_EVENTS")), code(name)), labels[i]
]), "不同事件支持的返回值有区别，不能据此假定可以改写请求。", 12);
const segments = ["本地压缩", "推理折叠", "执行工具适配", "中转轮换", "网关候选切换", "请求避震", "跨模型推理兼容",
  "未登记模型映射", "Key 冷却", "供应商熔断", "本地速率与并发", "标题模型", "协议转换", "上游认证头", "官方请求整形", "请求记录"];
table("请求中间件", ["内置环节", "作用"], rustList("BUILTIN_GATEWAY_SEGMENTS").map((name, i) => [
  ref(scripts, `"${name}"`, code(name)), segments[i]
]), "属于 gateway.replaces 的内置环节。调度器依赖原有请求记录，本方案没有替换任何环节。", 16);
const rendererApi = renderer + "91-extension-api.js";
const whitelist = quoted(read(rendererApi).split("const codexPlusExtensionRoutes = new Set([")[1].split("]);")[0]);
assert.deepEqual(whitelist.toSorted(), union("CodexPlusExtensionRoute").toSorted());
const functions = ["诊断日志", "线程用量历史", "用量汇总", "执行列表", "执行详情", "独立用量归档", "归档会话",
  "导出 Markdown", "脚本清单", "允许的页面目标", "限定页面执行", "系统指针位置", "近期完成请求", "进行中请求",
  "当前线程用量", "后端状态", "公开设置子集", "配置价格", "模型目录", "桌宠目录", "图片", "音效", "导入音效",
  "媒体资源", "完整数据", "历史数据", "会话数据", "已配置背景图片"];
table("后端白名单", ["调用路径", "用途"], whitelist.map((name, i) => [
  ref(rendererApi, `"${name}"`, code(name)), functions[i]
]), "TypeScript 声明与渲染层运行时集合已互校。扩展包还需声明 permissions.routes，部分数据另有独立开关。", 28);
const data = ["requestFlow", "requestLogs", "gatewayUsage", "localSessions", "gatewayProviders",
  "gatewayRouting", "gatewayHealth", "gatewayQuota", "installedSkills", "installedPlugins", "agentCollaboration"];
const fields = ["近期流量", "请求记录", "分时用量", "本机会话", "网关供应商的公开字段", "手动组和自动组", "管理器进程的健康统计",
  "缓存额度窗口", "已装技能", "已装插件", "协作状态快照，省略任务内容"];
table("管理器面板数据", ["名称", "内容"], data.map((name, i) => [
  ref(guide, read(guide).indexOf(code(name), read(guide).indexOf("### 管理器面板")), code(name)), fields[i]
]), "在 manager.data 声明后由 iframe 使用。独立于上表，数据有缓存和时效限制。", 11);
const creator = core + "src/extension_creator.rs";
const actions = ["开发指南", "已有扩展", "读取文件", "界面检查", "截图", "发布检查", "写入扩展", "切换启用", "更改配置", "重新加载"];
table("对话开发工具", ["名字", "作用"], [...read(creator).matchAll(/"name": "(codexpp_extension_\w+)"/g)]
  .map((m, i) => [ref(creator, m.index, code(m[1])), actions[i]]), "用于扩展开发，与负责委派的协作 MCP 各自独立。", 10);

const lib = app + "src-tauri/src/lib.rs";
const handler = read(lib).split(".invoke_handler(tauri::generate_handler![")[1].split("])")[0];
const pos = read(lib).indexOf(handler);
const commands = [...handler.matchAll(/^            (?:(\w+)::)?(\w+),?$/gm)];
assert.equal(commands.length, handler.split("\n").filter(line => line.trim() && !line.trim().startsWith("//")).length);
table("管理器内部命令", ["注册模块", "入口"], commands.map(m => [
  code(m[1] || "lib"), ref(lib, pos + m.index, code(m[2]))
]), "按注册顺序列出内部 Tauri 命令，便于定位 UI 到后端的实现。部分 request 命令内还有多个操作。此表不代表第三方接口授权范围。");
add("## 复查方法", "", "使用 Node.js 22 以上，在本目录运行下面的命令。第二个参数指向含 v2.9.12 标签的官方仓库本地副本。脚本只读取上游 Git 对象，校验提交与多组注册表后重新生成本页。", "",
    "```powershell", 'node .\\build-index.mjs "D:\\path\\to\\CodexPlusPlus"', "```", "",
    "资料来自 [CodexPlusPlus](https://github.com/BigPizzaV3/CodexPlusPlus) 的公开源代码与项目文档。标识、标题和页面说明归上游项目，遵循其 [许可证](" + prefix + "LICENSE)。本页不包含本机请求正文、账号、Key 和端点。");
writeFileSync(new URL("CodeXPP 功能与扩展索引.md", import.meta.url), results.join("\n"), "utf8");
console.log({ commit, stats, sources: files.size });
