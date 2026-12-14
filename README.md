# Codex Subswarm

在一条 Codex 对话里，由主模型分工，借助 [Codex++](https://codexpp.cc/) 本地聚合网关并行调用不同供应商、不同系列或同一型号的模型。输入框下方的「蜂群任务」显示正在请求的供应商品牌和型号，点开侧栏查看分工、交接、输出和网关回执。

![同一家供应商的 GPT 和 Opus 同时请求](docs/JOJO-live.png)

## Windows 一键安装

需要 Python 3.11+、Codex Desktop、可从 PATH 启动的原生 `codex.exe`，以及已接入 Codex 的 CodeXPP 本地 Responses 网关。独立 Claude Code 客户端是可选项。桌面拓展需 CodeXPP 支持常驻 Node 后台。

1. [下载 ZIP](https://github.com/YuHeng-CHi/codex_subswarm/archive/refs/heads/main.zip)，解压后双击 **`install.cmd`**。也可用 `gh repo clone YuHeng-CHi/codex_subswarm` 克隆后运行安装脚本。
2. 在 CodeXPP 管理器重新加载本地拓展，确认「蜂群任务」已启用。新开一条 Codex 对话以发现两份 Skill。
3. 根据自己的供应商目录核对已安装的 `codexpp-swarm/references/routes.json`。仓库提供的 [JOJO 和 Relay 路由](codexpp-swarm/references/routes.json) 是示例，渠道 ID 和型号不通用。填写 `供应商ID/模型名`，不要把 API Key 写进路由表。升级保留已有路由表。

安装脚本只更新两个 Skill 和一个拓展，不下载客户端、不改网关、不发起付费请求。默认安装在 `%USERPROFILE%\.codex\skills` 和 `%APPDATA%\Codex++\user_scripts`；设置了 `CODEX_HOME` 时使用其下的 `skills`。

## 直接对 Codex 说

**预演分工，不调用供应商：**

> 用 $codexpp-swarm 预演并发状态设计。JOJO Opus 5.5 做关键方案，JOJO GPT 独立找反例，然后交给 Opus 复核。只展示路由和任务依赖。

**实际执行，会消耗额度：**

> 用 $codexpp-swarm 实际执行以下公开题，允许使用 JOJO 的 GPT 和 Opus 5.5 额度，共两个只读任务。前 3 站 2 元，之后每满或不足 2 站加 1 元。让 Opus 推导、GPT 独立举例，由你复算 3 至 6 站的票价并核验路由。

**查看进度，不启动 Agent：**

> 用 $codexpp-swarm-status 查当前对话有几家、几路、分别是什么型号。标出等待交接和状态过期的任务。

![任务列表和最近六批历史](docs/JOJO-panel.png)

点击型号直达详情，或用 `/swarmboard` 打开列表。只有当前会话中与子线程匹配的在途请求才算实时调用。没有活动请求不代表没有待处理任务。极短请求可能在两次采样之间结束，最终以任务详情里的网关回执为准。

## 调度边界

- **谁负责什么**：[调度 Skill](codexpp-swarm/SKILL.md) 让总控规划任务、选择路由、验收和实际改文件。独立 CLI 子任务是只读分析者，不是 Codex 原生子 Agent 树，不会直接浏览项目。每批最多六项，同时两项，每个 CLI 最多 180 秒。
- **如何交接**：子任务只看到公共目标、自身说明和直接依赖的答案。失败或路由无法核验会阻断依赖者，不自动切换供应商或重发。停止派发不能撤回已发出的请求，也不能保证账单上限。
- **如何选路**：同品牌同系列、同品牌跨系列、跨品牌同系列、跨品牌跨系列均可预演。`target` 可固定具体别名；`lead` 只引用已有主模型。关键设计和复核优先 JOJO Opus 5.5，含 Claude 的批次使用英文提示与交接、中文本地标题。字符集检查不能替代语言核对。
- **区分模型与客户端**：默认用 Codex CLI 经网关请求 Claude 模型。要启动 Claude Code 本身，须单独安装、绑定其网关并指定 `client: "claude"`。本项目只用 Opus 5.5；不借用其他客户端的认证。
- **隐私**：任务板在 `%USERPROFILE%\.codexpp-swarm\runs` 明文保存输入与结果。不要共享整个目录。网关回执是事后校验，不能撤回已发送内容，也不能证明供应商内部模型权重。请先确认供应商、可外发材料和预算。

## 本地检查与恢复

以下示例用 PowerShell。将 `-3.15` 换成自己的 Python 3.11+ 版本。`doctor` 只检查本机配置、模型目录和日志条件；`plan` 不派发。`--demo` 启动真实 CLI 连接本地模拟服务，不请求上游；在 Codex 对话的命令工具中运行才能关联面板。

```powershell
$homeDir = if ($env:CODEX_HOME) { $env:CODEX_HOME } else { "$HOME\.codex" }
$root = "$homeDir\skills\codexpp-swarm"
py -3.15 -B -X utf8 "$root\scripts\swarm.py" doctor
py -3.15 -B -X utf8 "$root\scripts\swarm.py" plan --file "$root\references\team.json"
py -3.15 -B -X utf8 "$root\scripts\swarm.py" plan --matrix --lead jojo-gpt
py -3.15 -B -X utf8 "$root\scripts\check.py" --demo
```

在源码目录运行 `.\install.cmd --dry-run` 预览变更。有修改时安装器在 `%USERPROFILE%\.codexpp-swarm\backups` 备份旧文件并打印回滚 ID。执行 `.\install.cmd --rollback <ID>` 恢复该次安装，按时间倒序回滚到首次安装前即可卸载；发现安装后手工修改的文件会停止。回滚后重载拓展并新开对话。任务记录和其他用户文件保留。

## 开发与验证

用 Windows、Codex++ 2.9.12、Codex CLI 0.177.1 验证过 Relay GPT 总控调度 JOJO GPT 和 Opus 5.5，实机观察到并行数从 2 到 1 再到 0。四路矩阵与独立 Claude Code 2.1.346 用本机模拟网关验收，未逐一做真实上游测试。

前台执行中约每 400 毫秒取样；空闲主要依赖目录通知，20 秒兜底，不能监听时 2 秒探测。隐藏窗口暂停任务采样。`tests/idle.cjs` 重放一分钟高频页面变化，检查会话查询次数、任务板读取及全局刷新，不代表整机帧率。

```powershell
py -3.15 -B -X utf8 -m unittest discover -s tests -v
py -3.15 -B -X utf8 codexpp-swarm/scripts/check.py
npm install --ignore-scripts --no-package-lock
npm test
```

Node.js 22+ 与 jsdom 仅用于开发测试和生成索引，安装器不运行 npm。图标来自 Lucide，声明见 [icons.js](codexpp-swarm-view/icons.js)。本仓库不包含 Codex++ 主程序。

## 调研文档

- [多模型蜂群调研与实战](docs/CodeXPP%20多模型蜂群调研与实战.md)：任务图、PowerShell 示例、JOJO 接入和故障处理。
- [产品能力与扩展选型](docs/CodeXPP%20产品能力与扩展选型.md)：原生子 Agent、协作 MCP、网关和桌面拓展的取舍。
- [功能与扩展索引](docs/CodeXPP%20功能与扩展索引.md)：由上游发布标签生成，逐项链接到源码。
