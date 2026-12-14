# CodeXPP 产品能力与扩展选型

本页说明各模块能做什么、相互如何配合、哪些扩展点适合多模型协作。精确标识和源码位置见[功能与扩展索引](./CodeXPP%20功能与扩展索引.md)，实现和验收步骤见[多模型蜂群调研与实战](./CodeXPP%20多模型蜂群调研与实战.md)。

## 研究范围

以 [Codex++ 官网](https://codexpp.cc/)、[使用指南](https://codexpp.cc/guide.html)、[官方仓库](https://github.com/BigPizzaV3/CodexPlusPlus) 和本机实际版本为依据。2026-12-14 核对了 [v2.9.12 发布源码](https://github.com/BigPizzaV3/CodexPlusPlus/tree/75b4f1acba1c8ad571a1757a2bf5d2d7e2f752c8)。开发分支调研快照为 `f281a9b7fd35c2a4d928f67574459f015377fc99`，与对应标签有 [版本差异](https://github.com/BigPizzaV3/CodexPlusPlus/compare/75b4f1acba1c8ad571a1757a2bf5d2d7e2f752c8...f281a9b7fd35c2a4d928f67574459f015377fc99)。本文的数量和运行约定以发布标签为准。

本次盘点覆盖发行包的静态管理器路由、通用 Agent 规格、内置扩展、随附扩展、增强开关、Feature Lab 本地目录、扩展开发契约与管理器命令。社区市场、登录后可用的上游模型和客户端动态实验项会发生变化。下面涉及平台、订阅、安装和远端服务的功能，除明确标明的本机检查外，均为源码与项目文档核对，未逐个在全部操作系统上启动。

## 产品全景

CodeXPP 是本地应用。它管理客户端配置、提供协议网关、扩展桌面交互，还能通过 MCP 把任务交给外部 CLI。JOJO 和 Relay 承担具体的上游推理。把这几层分开后，才能区分「换个渠道重试」「让第二个模型独立思考」和「启动另一套带工具的客户端」。

| 能力 | 使用方式和边界 | 对蜂群的意义 |
|---|---|---|
| 启动与接管 | 首页查看状态、启动和重启，管理器区分各客户端页签。托盘可快速查看模型、用量、最近请求。增强故障时有启动急救、暂跳扩展、还原皮肤和独立模式补丁 | 保证本地网关正常运行，调度器无需操作窗口 |
| Codex 多开 | 按供应商启动隔离实例，管理运行状态和沙箱选项。与同一实例选不同模型是两种操作 | 适合人工对比环境，多个实例仍需协调文件写入和结论 |
| 供应商配置 | 直连写入客户端自己的连接信息，聚合将客户端接到本机服务。管理协议、默认模型、密钥组、可见模型、连通性与配置冲突 | 独立任务直接传完整模型名，不要并发切换全局默认值 |
| 账户与额度 | 在支持的入口查看订阅额度窗口、重置时间和趋势。不同登录方式、账户与服务有单独适用范围 | 剩余额度、估算成本、实际支付金额应分别对待 |
| 模型目录 | 拉取和补充模型、本地分组、设上下文窗口、压缩、思考等级、价格、视觉输入及生图模型。`[1M]` 等模型后缀表示窗口参数 | 先查当前客户端的暴露目录。可见名称、协议兼容、实际可调用是三项检查 |
| 路由组 | 自动同名组、手工组、嵌套、通配、隐藏成员、分配策略、会话固定、按客户端排除成员 | 适合可替代渠道的可用性。独立复核使用明确供应商 |
| 用量与诊断 | 查看请求方向、目标、候选、错误、重试、首字延迟、缓存、上下文、用量及按配置价格估算的费用。可按 Agent、供应商、模型查看 | 用线程 ID 和请求 ID 关联任务，避免只看最后一条请求 |
| 会话 | 集中列出 Codex、Claude Code、Grok 本地会话，提供终端继续。Codex 还支持归档、删除撤销、迁移、修复、轮次回退、侧聊保存、历史补全和 Markdown 导出 | 区分会话回退和工作区回滚，单独验收代码与文件 |
| 输入和阅读 | 听写、输入预测、粘贴修复、提示词参数、命令输入、模型选择器、上下文调节、对话宽度、导航条、滚动恢复、步骤建议、回答大纲和书签 | 可做派发按钮、角色模板、等待提示和结果定位 |
| 日常设置 | 新任务默认 Plan、项目默认根目录、侧栏项目、缩放与列表密度。主题支持本地图片、视频和扩展提供的样式 | 可改善观察体验，不承担调度状态存储 |
| 技能与插件 | MCP 按 Agent 启用、导入和诊断。Skills 支持从仓库安装、按 Agent 启用和迁移。还有 Codex 官方插件目录、CodeXPP 扩展和 dsh 工具插件导入 | Skill 定义流程，MCP 暴露可调用操作，CodeXPP 扩展负责宿主集成 |
| Agent 协作 | 管理默认执行器、可用性、CLI 路径、模型、并发与队列。委派后拿任务 ID，可等待、查询、取消和有条件续聊 | 适合执行器固定，且确实需要客户端工具能力的工作 |
| 任务面板 | Markdown 卡片按收集、待办、进行中、待验收、卡住、完成、取消流转。可以用 `[T-编号]` 关联 Codex 会话 | 适合人看的里程碑。不能从卡片标题推断模型已执行成功 |
| Claude Code | 直连支持客户端所需的 Anthropic 接口，聚合支持网关协议转换。单独管理供应商池和角色模型 | 需要 Claude Code 的 CLI 或工具时应指定执行器，并核实独立绑定 |
| Claude Desktop | 区分原版、增强和补丁副本，支持语言、语音、Cowork 与扩展等。具体模式按平台提供 | 其页面、Code 会话和独立 Claude CLI 有不同接入方式 |
| Computer Use | 项目文档说明可把已有桌面和浏览器控制能力提供给其他客户端。平台、原始应用、权限与安装状态决定可用性 | 本次 Windows 调度没有启用桌面控制。并发工作不能争用同一前台窗口 |
| 远程和通知 | 微信连接、浏览器或手机管理会话，钉钉与飞书通知、提问和审批。具体操作随入口和版本变化 | 可做人工审批提示，运行依据留在本机任务记录 |
| 维护与恢复 | 通用设置、按 Agent 设置、配置诊断、环境冲突、WSL 同步、缓存扫描、更新下载、日志与恢复直连 | 升级后复核目录、命令行参数、日志结构和扩展兼容性 |

资料入口有 [产品功能表](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/README.md#L151)、[管理器导航](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L43)、[日常操作](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/docs/daily-ui.md)、[历史轮次](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/docs/history-turn-recovery.md)、[轮次回退](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/docs/turn-rewind.md) 和 [任务通知](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/docs/guides/chat-robot-notifications.md)。

## 聚合网关

### 从请求到上游

1. **客户端身份。** 本机服务按 `/gw/<agent>/...` 区分调用端。Codex 走 Responses，Claude Code 走 Messages，其他适配器还包括 Chat Completions 和 Gemini。各客户端有独立绑定和可用池。`/models` 返回当前客户端的目录。生图、编辑、计数等端点有各自的处理逻辑。
2. **供应商来源。** Codex 直连供应商可以被网关引用，导入其他配置时还可能创建副本。引用与复制的后续同步行为不同。扩展贡献的供应商也可能只在运行时并入。客户端目录里的同一品牌可能有几个 `relayId`。
3. **模型选择。** 完整限定名通常锁定入口，裸名可以走自动组，`group/<id>` 选择手工组。组成员可嵌套或按通配符匹配，自动组会随供应商池变化。隐藏成员主要影响目录显示。强制独立派发时需避免同名歧义和默认映射，详见实战页。
4. **候选顺序。** 依次按配置优先级，轮换用于分摊，权重用于不同比例，额度优先结合剩余窗口，速度优先参考历史首包耗时，手动模式只用当前指定成员。会话可短期固定、整个会话固定或不固定。暂时固定的默认窗口为 10 分钟，记忆保存在内存中。
5. **失败处理。** 多 Key 可展开为不同候选。项目文档列出 429 冷却、额度耗尽延长冷却、401 停用、反复 5xx 触发供应商熔断，部分请求格式错误不会切换。还有本地限速、请求避震与扩展重试。一次子任务可能对应多次 HTTP 调用。面向副作用任务应单独设计幂等和人工复核。
6. **协议转换。** Claude Code 可经网关使用不同上游，原生 Anthropic 能保留更多专属语义。缓存控制、服务端工具、PDF、思考块等跨协议可能损失。先验收简单文本，再逐项验证流式结果、工具参数、附件、长上下文与中断行为。
7. **日志。** 供应商计划、尝试步骤和最终答复分别记录。判断委派成功需同时核对客户端完成、模型路径和实际答案。价格未配置、余额不可读和零成本要分开处理。

源码见 [HTTP 接口](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/server.rs#L1)、[路由与组](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/docs/local-gateway.md#L91)、[协议限制](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/docs/local-gateway.md#L278)、[通用客户端规格](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/mod.rs#L152)。上游有 [真实 helper 与模拟上游的集成测试](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/tests/gateway_e2e.rs)，本次没有执行上游 Rust 测试套件。

### 内置协作和外部执行器

本机实际查询到的 MCP 有 `list_agents`、四个 `delegate_to_...`、`delegate_task`、`send_task`、`wait_task`、`get_task`、`list_tasks`、`cancel_task`。可指定 Codex、DeepSeek Harness、Claude Code、Google Antigravity。工具名称和参数见[协作工具](./CodeXPP%20功能与扩展索引.md#协作工具)。

| 维度 | v2.9.12 当前实现 |
|---|---|
| 选择模型 | 派发工具选择执行器。执行器侧处理已配置模型，DeepSeek 使用不同的启动参数。任务调用契约没有通用逐任务 `model` 字段 |
| 排队 | 每个执行器默认 1 并发，可调到 4，另允许 8 条排队。并发限制跨会话共享。各执行器相互独立 |
| 生命周期 | `queued`、`running` 表示未结束。仅 `completed` 算成功。失败、取消、中断需要核对持久结果。`wait_task` 单次最多等待 30 秒 |
| 运行边界 | 默认运行 10 分钟，可设到 240 分钟。提示上限 64 KiB，输出上限 256 KiB，任务记录上限 1000。源码常量与运行版本优先于旧文案 |
| 续聊与文件 | 续聊依赖同执行器、原工作目录和已记录会话 ID。内置 CLI 可直接改工作区，多写入者应使用不同工作目录，统一合并 |
| 本机状态 | `list_agents` 可查可用性与配置并发。检测到文件不代表已经通过登录或推理验证 |

依据为 [协作说明](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/docs/agent-collaboration.md)、[MCP 接口定义](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/agent_collaboration/mcp.rs#L428)、[启动参数](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/agent_collaboration/executor.rs#L575)、[队列和运行上限](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/agent_collaboration/mod.rs)。

## 扩展接口

### 页面与服务

| 接口 | 可做的事 | 开发边界 |
|---|---|---|
| 单脚本、`codexpp.json` 包 | 配置 `id`、版本、引擎范围、入口和权限，按需增加前台及后台 | 检查 `apiVersion` 或 semver。入口限包内相对路径，旧版本可能忽略新字段 |
| `codexPlus.extension`、`apply`、`dispose` | 初始化、卸载、清理和热重载 | 用 `effect`、返回清理函数和生命周期句柄释放资源，避免重复注册和重复派单 |
| `provide`、`get`、`inject` | 共享服务、声明必需和可选依赖，处理依赖消失和恢复 | 一个组件可提供只读任务状态，其他组件订阅状态 |
| `config`、`instances`、`onConfigUpdate`、`storage` | 通用设置、同包多实例、原地更新或重载、保存本地状态 | 将可配置路由别名和每批结果分开保存，配置缺失时展示缺项 |
| `assets`、`locale`、`themes` | 打包资源、多语言、本机主题适配 | 图片、音频和字体有各自的格式和大小限制 |
| 导航、页面、菜单、行操作、命令 | 新增独立管理页、任务命令和会话行操作 | 优先用公开 API，原生 DOM 没有稳定契约 |
| 输入框操作、触发器、快捷键、`ask` | 选团队、选择交接范围、会话内确认 | 取消和超时都需有明确分支，不应当作用户同意 |
| 消息操作与装饰、侧面板 | 给消息添加审核、对照和结果详情 | 只处理用户选中的信息，注意页面切换和旧会话状态 |
| `registerSlot`、悬浮页签、工具视图、设置分区 | 21 个固定插槽，覆盖输入框、会话、回合、活动、审批、侧栏等 | 组件应能重复挂载，渲染失败不应影响正在运行的任务 |
| `ctx.call`、`permissions.routes` | 28 个公开路由，覆盖公开目录、价格、请求状态、用量、导出、诊断与限定页面功能 | 清单和运行时都要允许。管理器内部命令不自动向扩展开放 |
| `manager.page`、`manager.nav`、`manager.replaces`、`settings` 面板 | 在管理器 iframe 显示页面，加入导航或顶替允许替换的页 | 启动急救、扩展管理等恢复入口受保护，不能任意替换所有页面 |
| `manager.data` | 查询请求、用量、会话、供应商、路由、健康、缓存额度、已装技能与插件、协作摘要，合计 11 类 | `agentCollaboration` 读已持久化的快照，可能滞后且省略答案。额度缓存为空不等于余额为零 |

完整方法和标识见[扩展 API](./CodeXPP%20功能与扩展索引.md#扩展-api)、[界面插槽](./CodeXPP%20功能与扩展索引.md#界面插槽)、[管理器面板数据](./CodeXPP%20功能与扩展索引.md#管理器面板数据)和[扩展类型定义](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L694)。

### 介入模型和工具的时机

| 时机 | 入口 | 能力与边界 |
|---|---|---|
| 用户发消息时 | `agent/pre-step` | 增删输入或拒绝本轮。只覆盖首次发送，工具返回后的每一步不会再次触发 |
| 选择本轮模型 | `agent/request` | 调整 `provider`、`model` 和 `reasoningEffort`。与上一项共用发送阶段，超时或出错可能继续原请求 |
| 页面请求发出 | `codex/request` | 可改 `params`，无法换方法。新会话还没有线程 ID。`turn/start`、`turn/steer` 可能分别出现一次，派单需去重 |
| 会话变化 | `session/event`、`agent/status`、`observeSession`、`observeAll` | 可靠性随宿主版本变化。新版 Codex 的部分 `codex/*` 通知不再经过页面，追踪进度优先使用会话投影和持久记录 |
| 授权、工具、压缩、子 Agent 开始或结束 | 清单 `hooks` | 共 12 种事件。首次启用需信任宿主钩子。不同钩子可返回的控制结果不同 |
| 每次模型请求前后 | `PreModelRequest`、`PostModelRequest` | 即使官方直连也能做只读计时、计步和用量观察，无法拦截、换模型或修改上下文 |
| 请求进入代理 | `gateway.request` 的 `request` 段 | 对经过代理的请求按步处理，可改请求或明确拒绝。单个脚本 1 至 10 秒，整条链最多 15 秒，异常或超时会按原请求继续 |
| 供应商候选排好后 | `gateway.request` 的 `route` 段 | 可重排或删减已有候选。只有一个候选、显式模型路由等情形不经过此段。它无法从一条请求创建四条协作任务 |
| 每次发往上游前 | `gateway.request` 的 `upstream` 段 | 能看到当次候选及协议转换后的请求。更换候选后会再调用，不能把调用次数当作任务数 |
| 流式响应返回 | `gateway.response` | 可转换 Responses SSE 事件。文本增量和终态全文必须一致，处理中断时后续事件可能原样放行 |
| 上游返回错误状态 | `gateway.error` | 可选择延迟重试或更换模型。上限 3 次，每次间隔最多 10 秒，流式中途断开不在此列。严格点名供应商时要防止备用模型被算成原成员 |
| 内置处理段 | `gateway.replaces` | 16 个可顶替环节，包含候选切换、限速、协议转换和日志等。使用前先确定接手后谁承担原职责 |
| 工具调用前、中、后 | `toolPipeline.preExecute`、`execute`、`postExecute` | 前两段通过原生工具前置钩子匹配，第三段在网关改写模型看到的工具结果，页面仍可能显示原始结果 |
| 开机和页面初始化 | `launch.args`、`launch.before`、`launch.after`、`preload` | 分别负责启动参数、启动前、退出后、页面最早执行。需要重启，适合宿主兼容，不适合长时间等待子任务 |

核对 [页面链路](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L237)、[首步限制](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L285)、[模型钩子](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L411)、[网关请求与候选](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L430)、[响应和重试](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L515)、[工具管道](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L559) 和 [启动周期](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L869)。

### 编排与分发

| 可选接口 | 可以承担的工作 | 适用条件 |
|---|---|---|
| `skills`、`agents` | 分发工作流程、角色、指令、模型、推理强度、昵称 | 写入 Codex 托管配置，角色的 `model` 仍受宿主和网关规则影响 |
| `mcpServers`、`instructions`、`prompts`、`resources` | 登记本地或远程工具服务、托管全局规则、发布提示模板与只读资源 | 指令会影响更多对话，适合明确的全局规则。模板和资源可以按需读取 |
| `tools` | 经 `codex_plus_extensions` 向模型暴露有 JSON Schema 的工具，每次启动 Node 进程 | 单次 1 至 300 秒。长任务应尽快返回任务 ID，另外查询结果 |
| `sessionQuery` | 列表、筛选、读取会话与标题、事件过滤、状态投影和订阅 | 只读，内容可能含私密信息。让使用者明确选择需要共享的部分 |
| `sessions`、`sessionContext` | 列出、新建、分叉、命名、追加、发起回合、插话、中断、压缩和管理上下文 | 经正在运行的 Codex 页面及 app-server 处理。分叉可能继承不需要的历史，启动回合会消耗额度 |
| `llm.listModels`、`llm.complete` | 获取目录和执行单轮文本请求，带模型、推理、温度或输出限制 | 最长 120 秒，跳过扩展自身的网关中间件。适合小型评估器 |
| `providers` | 每个扩展最多声明 8 个供应商，可配置模型发现、协议或本地适配器 | 清单文档列出 `responses`、`chat`、`anthropic`。运行期合并，默认同 ID 以用户配置优先，停用后恢复 |
| 常驻 `backend` | 提供方法、事件和跨扩展服务，维持任务队列、持久化快照 | 前端 `backend.call` 默认 20 秒、最多 24 秒。适合异步提交和查询，后台退出后需从磁盘恢复状态 |
| `backend.http`、`schedules` | 提供本地专属路由和定时调用 | 最多 8 条计划，按分钟间隔或本地时刻。CodeXPP 关闭时不会执行，重启不补跑 |
| `replaces` 与内置扩展 | 用第三方实现替换指定的 38 项内置功能之一 | 与网关段替换、管理器页面替换是三个独立范围。随附的 5 个独立包另计 |
| `claudeDesktop` | 页面用 `renderer`、`styles`、`methods`，本地 Code 会话用 `buttons`、`events`、`tools` | Chat、Cowork、Code 的页面集成与 Code Mods 分开。页面可刷新，Mods 变更需重启，远程会话不在此范围 |
| 扩展创建与市场 | 开发工具支持读写、检查、截图、设置、启停、重载与发布检查。可从本地包、精选和社区分发 | 内部测试先在本机完成。扩展钩子和后台能以用户权限运行，安装前应检查来源与声明 |

源码入口有 [Codex 托管资源](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/extension_codex.rs#L1)、[会话和模型接口](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L592)、[后台服务](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1039)、[管理器只读数据](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1131)、[扩展包清单](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1177)、[Claude Desktop 适配](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/docs/claude-desktop-extensions.md) 和 [未开放接口](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1618)。

## 二次开发的取舍

当前需求的关键路径是每个任务单独选路、稳定交接和核验结果。Skill 加独立 CLI 可以保留原来的桌面和网关设置。桌面版本变化时，先运行两套真实 CLI 的离线测试，再对照新日志结构和目录。

本项目已将 `board.json` 映射到「蜂群任务」只读侧面板，列出状态、型号、依赖、耗时和错误。输入框下方按子线程匹配 `/proxy-status`，实时调用与历史回执分开。后台从当前会话索引提取摘要，只有展开任务详情才请求完整回答或回执。若要求沿用原生协作历史、续聊与取消，则应考虑将逐任务路由并入现有 MCP。

修改上游时可按下面四处划分工作。

1. 在 `agent_collaboration/mcp.rs` 增加可选的任务级 `model`、执行器能力和允许的供应商约束，保留旧调用的默认行为。
2. 在任务持久化层保存计划模型、冻结的路由、最终入口和回执。重启后保留 `interrupted`，不能把失联的任务直接重发。
3. 在 `executor.rs` 根据执行器决定可用参数。把模型作为独立参数，保持凭据与命令行分离。缺少对应能力时明确报错。
4. 扩展管理器任务详情和测试，验证两家同名模型并行、禁用路由、日志裁剪、取消、续聊、升级兼容和旧数据库迁移。若发布修改版或提供网络服务，按上游 [AGPL-3.0 许可证](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/LICENSE) 评估源代码提供与保留声明等义务。

当前交付未修改或再发行 CodeXPP 主程序，也未给全局网关添加请求拦截器。
