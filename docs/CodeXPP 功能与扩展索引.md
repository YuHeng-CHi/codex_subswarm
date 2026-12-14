# CodeXPP 功能与扩展索引

配合[多模型蜂群调研与实战](./CodeXPP%20多模型蜂群调研与实战.md)，可按标识符查找上游发布标签中的源码。

本次静态检查使用 [v2.9.12](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/README.md)（`75b4f1acba1c`）。按声明表分别计数，同一能力可以同时拥有开关、界面、命令和扩展。不同表不可相加。界面标签沿用上游命名，平台、版本、订阅和实际安装状态另行核验。

常查入口：[管理器页面](#管理器页面)、[网关客户端](#网关客户端)、[协作工具](#协作工具)、[内置扩展](#内置扩展)、[扩展开发手册](#扩展开发手册)、[界面插槽](#界面插槽)、[请求中间件](#请求中间件)、[后端白名单](#后端白名单)、[管理器内部命令](#管理器内部命令)。

## 管理器页面

30 项。含兼容路由。服务与接入、路由是本地服务的两个页签，旧的共享供应商、设置、皮肤入口可能已合并。

| 入口 | 所属 | 用途 | 页面 ID |
| --- | --- | --- | --- |
| 首页 | 公共 | Codex 与 Claude 启动台、本地服务与今日状态概览 | [`home`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L58) |
| 连接与供应商 | codex | 管理 API 供应商、协议、Key 与配置文件 | [`relay`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L60) |
| 供应商 | claude | Claude Code 的连接方式（聚合 / 直连）、供应商开关与默认模型 | [`claudeProviders`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L62) |
| 供应商 | claude-desktop | Claude Desktop 经本地服务使用的供应商、模型组与默认模型 | [`claudeDesktopProviders`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L63) |
| 多开 | codex | 为不同供应商启动相互隔离的 Codex 实例 | [`multiLaunch`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L64) |
| Desktop 增强 | claude-desktop | 启动原版 Claude Desktop，选择 3p 或完整功能模式 | [`claude`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L66) |
| 补丁 Desktop | claude-desktop | 制作、更新与启动改过代码的 Desktop 副本，原件与 app.asar 不动 | [`claudePatch`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L69) |
| 万物皆拓展 | claude-desktop | Claude Desktop 的拓展，往 Claude 页面加的页面扩展，以及 Code 会话里的按钮和工具 | [`claudeExtensions`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L71) |
| 会话 | 公共 | Codex、Claude Code、Grok 的本地会话放在一起，在终端继续，Codex 会话还能删除、归档与修复 | [`sessions`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L73) |
| MCP | 公共 | 同时管理 Codex、Claude Code、Grok 的 MCP 服务器，每列一个 Agent，打开即写入它的配置 | [`context`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L74) |
| Skills | 公共 | 从 GitHub 仓库安装 Skill，按 Agent 启用到 Codex、Claude Code 或 Grok | [`skills`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L75) |
| 微信连接 | codex | 通过个人微信连接本机 Codex 会话 | [`weixin`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L76) |
| 启动急救 | codex | Codex 打不开或显示异常时用，增强总开关、独立模式补丁、本地拓展与恢复默认皮肤 | [`enhance`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L78) |
| 皮肤管理 | codex | Codex 打不开或显示异常时用，增强总开关、独立模式补丁、本地拓展与恢复默认皮肤 | [`dreamSkin`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L80) |
| 万物皆拓展 | codex | Codex++ 拓展，内置、精选、社区和自己做的拓展 | [`userScripts`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L82) |
| Codex 插件 | codex | Codex 官方插件目录，检索插件，按需下载并安装到 Codex | [`pluginMarket`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L84) |
| AI Agent 缓存清理 | 公共 | 扫描 Codex、Claude 与 Codex++ 的已知缓存目录，由你选择清理项目。 | [`agentCache`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L86) |
| Agent 协作 | 公共 | 连接 Codex、DeepSeek Harness、Claude Code 与 Google Antigravity，派发任务并查看结果。 | [`agentCollaboration`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L88) |
| Computer Use | 公共 | 复用 ChatGPT.app 的 Computer Use 与 Chrome 控制，通过 MCP 接给 Claude Code、BaoCode、Antigravity、Claude Desktop、DeepSeek Harness、ZCode、WorkBuddy 与 Devin。 | [`computerUse`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L89) |
| 远程控制 | codex | 在浏览器里查看和操控 Codex 桌面的会话，发消息、停止、审批命令、回答提问 | [`remoteControl`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L91) |
| 本地服务总览 | 公共 | 任意 Agent 经 Codex++ 接入任意供应商，谁在用、走哪家、是否健康，一屏看全 | [`hub`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L94) |
| 共享供应商 | 公共 | 接入本地服务的 Agent 共用的供应商，多 Key 轮换、出错换下一家、协议自动转换 | [`gatewayProviders`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L95) |
| 服务与接入 | 公共 | 选择哪些 Agent 经 Codex++ 本地服务接入，以及它们默认用哪个模型 | [`gateway`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L96) |
| 路由 | 公共 | 多家都有的模型怎么分、你建的组怎么走，路由方式、会话固定、出错换谁 | [`gatewayRouting`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L97) |
| 用量 | 公共 | 调用统计与每条请求，按 Agent、供应商与模型汇总 token、缓存与费用 | [`gatewayUsage`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L98) |
| 设置 | 公共 | 本地服务的监听地址、Key 轮换方式与退出时的恢复策略 | [`gatewaySettings`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L99) |
| 设置 | 公共 | 主题、配置文件、版本更新与日志诊断，不随 Agent 变化 | [`settings`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L101) |
| Codex 设置 | codex | 当前 Agent 的专属设置 | [`agentSettings`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L104) |
| 请求日志 | 公共 | 所有 Agent 经 Codex++ 的请求，状态、模型、重试、token 用量与缓存命中 | [`requestLog`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L105) |
| 拓展页面 | 公共 | 由拓展提供的页面 | [`extension`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/routes.ts#L107) |

## 网关客户端

56 项。通用目录有 55 项，另有 Claude Desktop 本地特殊规格。Codex、Claude Code、Grok CLI 有各自的接入逻辑，见 [汇总](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/mod.rs#L180) 和 [专用入口](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/README.md#L151)。协议指客户端与网关之间的格式。

| 目录 | 名称 | 入站协议 | 探测命令 | 绑定 ID |
| --- | --- | --- | --- | --- |
| 基础 | OpenCode | Chat | `opencode` | [`opencode`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_core.rs#L82) |
| CLI | OpenChamber | Chat | `openchamber` | [`openchamber`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_cli.rs#L501) |
| CLI | MiMo Code | Chat | `mimo` | [`mimo-code`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_cli.rs#L524) |
| CLI | DevEco Code | Chat | `deveco` | [`deveco-code`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_cli.rs#L544) |
| CLI | Pi | Chat | `pi` | [`pi`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_cli.rs#L617) |
| CLI | oh-my-pi (omp) | Chat | `omp` | [`omp`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_cli.rs#L819) |
| CLI | OmO | Chat | `omo` | [`omo`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_cli.rs#L634) |
| CLI | Prime Agent | Chat | `prime-agent` | [`prime-agent`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_cli.rs#L651) |
| CLI | StepCode | Chat | `step` | [`stepcode`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_cli.rs#L689) |
| CLI | MothX | Chat | `mothx` | [`mothx`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_cli.rs#L860) |
| CLI | PenguinHarness | Responses | `penguin` | [`penguin`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_cli.rs#L919) |
| CLI | Aside | Chat | `aside` | [`aside`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_cli.rs#L719) |
| CLI | Copilot CLI | Chat | `copilot` | [`copilot-cli`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_cli.rs#L977) |
| CLI | Crush | Chat | `crush` | [`crush`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_cli.rs#L1069) |
| CLI | Command Code | Chat | `command-code` | [`command-code`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_cli.rs#L1114) |
| CLI | Kimi Code | Chat | `kimi` | [`kimi-code`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_cli.rs#L1189) |
| CLI | Qwen Code | Chat | `qwen` | [`qwen-code`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_cli.rs#L1250) |
| 工具 | Gemini CLI | Gemini | `gemini` | [`gemini-cli`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_tools.rs#L87) |
| 工具 | Goose | Chat | `goose` | [`goose`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_tools.rs#L173) |
| 工具 | DeepSeek Harness | Chat | `dsh` | [`dsh`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_tools.rs#L814) |
| 工具 | Reasonix Studio | Chat | `reasonix` | [`reasonix`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_tools.rs#L802) |
| 工具 | Hermes Agent | Chat | `hermes` | [`hermes`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_tools.rs#L874) |
| 工具 | Mister Morph | Responses | 应用 | [`mister-morph`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_tools.rs#L914) |
| 工具 | jcode | Chat | `jcode` | [`jcode`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_tools.rs#L965) |
| 工具 | Empryo | Chat | `empryo` | [`empryo`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_tools.rs#L1033) |
| 工具 | MiniMax Code | Anthropic | `mcode` | [`minimax-code`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_tools.rs#L1087) |
| 工具 | Droid | Chat | `droid` | [`droid`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_tools.rs#L1172) |
| 工具 | Cline | Chat | `cline` | [`cline`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_tools.rs#L1260) |
| 工具 | Qoder CLI | Chat | `qodercli` | [`qoder`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_tools.rs#L1318) |
| 工具 | Qoder CN CLI | Chat | `qoderclicn` | [`qoder-cn`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_tools.rs#L1331) |
| 工具 | Grok App | Chat | 应用 | [`grok-app`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_tools.rs#L1415) |
| 工具 | ZCode | Anthropic | 应用 | [`zcode`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_tools.rs#L1523) |
| 工具 | WorkBuddy | Chat | 应用 | [`workbuddy`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_tools.rs#L1709) |
| 工具 | WorkBuddy AI | Chat | 应用 | [`workbuddy-ai`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_tools.rs#L1721) |
| 工具 | CodeBuddy | Chat | `codebuddy` | [`codebuddy`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_tools.rs#L1750) |
| 工具 | AtomCode | Chat | `atomcode` | [`atomcode`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_tools.rs#L1803) |
| 工具 | Snow CLI | Chat | `snow` | [`snow`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_tools.rs#L1894) |
| 工具 | Ante | Chat | `ante` | [`ante`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_tools.rs#L1948) |
| 应用 | Claude Desktop | Anthropic | 应用 | [`claude-desktop`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_apps.rs#L415) |
| 应用 | Zed | Chat | `zed` | [`zed`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_apps.rs#L506) |
| 应用 | VS Code Chat | Chat | `code` | [`vscode`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_apps.rs#L819) |
| 应用 | VS Code Insiders Chat | Chat | `code-insiders` | [`vscode-insiders`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_apps.rs#L831) |
| 应用 | VSCodium Chat | Chat | `codium` | [`vscodium`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_apps.rs#L843) |
| 应用 | Zoo Code | Chat | 应用 | [`zoo-code`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_apps.rs#L920) |
| 应用 | JetBrains Air | Chat | 应用 | [`jetbrains-air`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_apps.rs#L978) |
| 应用 | Copilot (JetBrains) | Chat | 应用 | [`copilot-jetbrains`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_apps.rs#L1073) |
| 应用 | Pencil | Chat | 应用 | [`pencil`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_apps.rs#L1123) |
| 应用 | OpenPencil | Chat | 应用 | [`openpencil`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_apps.rs#L1191) |
| 应用 | Raycast | Chat | 应用 | [`raycast`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_apps.rs#L1376) |
| 应用 | T3 Code | Anthropic | 应用 | [`t3code`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_apps.rs#L1468) |
| 应用 | AstrBot | Chat | `astrbot` | [`astrbot`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_apps.rs#L1579) |
| 应用 | OpenClaw | Chat | `openclaw` | [`openclaw`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_apps.rs#L1703) |
| 应用 | OpenBot | Chat | 应用 | [`openbot`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_apps.rs#L1751) |
| 应用 | LobeHub | Chat | 应用 | [`lobehub`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_apps.rs#L1790) |
| 应用 | OpenAI 兼容客户端 | Chat | 应用 | [`openai-compat`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_apps.rs#L1826) |
| 特殊 | Claude Desktop 本地模式 | Anthropic | 应用 | [`claude-desktop-local`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/agents/catalog_apps.rs#L444) |

## 协作工具

11 项。协作 MCP 提供四类固定 CLI 执行器。它们与网关通用接入目录分开维护。

| 工具 | 行为 |
| --- | --- |
| [`list_agents`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/agent_collaboration/mcp.rs#L443) | 列出默认选择、启用状态与本机程序检测结果 |
| [`delegate_to_deepseek`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/agent_collaboration/mcp.rs#L444) | 交给 DeepSeek Harness |
| [`delegate_to_claude_code`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/agent_collaboration/mcp.rs#L445) | 交给 Claude Code CLI |
| [`delegate_to_codex`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/agent_collaboration/mcp.rs#L446) | 交给独立 Codex CLI |
| [`delegate_to_antigravity`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/agent_collaboration/mcp.rs#L447) | 交给 Google Antigravity CLI |
| [`delegate_task`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/agent_collaboration/mcp.rs#L448) | 指定 agentId 或走配置的默认执行器 |
| [`send_task`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/agent_collaboration/mcp.rs#L449) | 兼容入口，显式指定执行器并支持满足条件的续聊 |
| [`wait_task`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/agent_collaboration/mcp.rs#L450) | 单次最长 30 秒，pending 时仍须等待 |
| [`get_task`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/agent_collaboration/mcp.rs#L451) | 读取单条任务状态和输出 |
| [`list_tasks`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/agent_collaboration/mcp.rs#L452) | 先返回活跃任务，再返回近期任务 |
| [`cancel_task`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/agent_collaboration/mcp.rs#L453) | 请求停止，已发生的操作保留 |

## 增强设置

36 项。独立模式条目在增强总开关关闭后仍可能生效。点击配置键查看说明、界面与关联开关。

| 分组 | 名称 | 可见位置 | 配置键 |
| --- | --- | --- | --- |
| 常规 | 启用内置拓展 | manager / codex | [`enhancementsEnabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L78) |
| 模型与插件 | 原生 Edge / Chrome 请求标识兼容（实验） | codex | [`codexAppNativeBrowserRequireIdentification`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L92) |
| 模型与插件 | 插件市场解锁 | codex | [`codexAppPluginMarketplaceUnlock`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L109) |
| 模型与插件 | 模型白名单解锁 | codex | [`codexAppModelWhitelistUnlock`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L122) |
| 模型与插件 | 原生 Fast 强制解锁 | codex | [`codexAppNativeFastUnlock`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L135) |
| 输入与发送 | 原生输入预测（实验） | codex | [`codexAppNativePredictions`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L149) |
| 外观与阅读 | 第三方模型回答完自动折叠过程 | codex | [`codexAppThirdPartyReasoningCollapse`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L163) |
| 模型与插件 | 拿不到远程开关时补开「替我审批」 | codex | [`codexAppOfflineAutoReview`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L176) |
| 模型与插件 | Statsig 界面增强 | codex | [`codexAppStatsigOverrides`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L189) |
| 会话 | 按上报用量判断压缩（实验） | codex | [`codexAppReportedUsageCompaction`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L203) |
| 会话 | 会话删除 | codex | [`codexAppSessionDelete`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L216) |
| 会话 | 删除会话时不再确认 | codex | [`codexAppSessionDeleteSkipConfirm`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L229) |
| 会话 | 旁支保存 | codex | [`codexAppSideChatSave`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L242) |
| 会话 | 轮次回退（实验性） | codex | [`codexAppTurnRewind`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L255) |
| 模型与插件 | 纯 API 模式禁用 Work 视图 | codex | [`codexAppDisableWorkView`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L268) |
| 会话 | Markdown 导出 | codex | [`codexAppMarkdownExport`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L282) |
| 输入与发送 | 粘贴修复 | codex | [`codexAppPasteFix`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L295) |
| 输入与发送 | 自定义 prompt 参数 | codex | [`codexAppPromptArgs`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L308) |
| 输入与发送 | 斜杠触发 Skills 快捷条 | codex | [`codexAppSlashSkillsBar`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L321) |
| 外观与阅读 | 强制中文界面 | codex | [`codexAppForceChineseLocale`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L333) |
| 输入与发送 | 容量错误自动重试 | codex | [`codexAppCapacityAutoRetry`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L347) |
| 会话 | 会话 ID 标识 | codex | [`codexAppThreadIdBadge`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L376) |
| 外观与阅读 | 对话居中宽度 | codex | [`codexAppConversationView`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L389) |
| 会话 | 切换对话保留位置 | codex | [`codexAppThreadScrollRestore`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L411) |
| 会话 | 历史轮次补载（实验） | codex | [`codexAppHistoryTurnRecovery`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L424) |
| 会话 | 启动前修复会话索引 | manager / codex | [`sessionIndexRepairEnabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L437) |
| 会话 | 切换供应商时同步会话归属 | manager / codex | [`providerSyncEnabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L451) |
| 会话 | 切换模型后旧会话跟随新默认 | manager / codex | [`threadModelFollowSwitchEnabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L465) |
| 会话 | 非官方登录时保留本地项目 | manager / codex | [`keepProjectsWithoutAccount`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L479) |
| 桌宠与活动 | 活动进度条右侧布局 | codex | [`codexAppActivityOverlayRight`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L493) |
| 桌宠与活动 | 桌宠跟随真实鼠标 | codex | [`codexAppPetRealMouseLook`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L506) |
| 下一步建议 | 下一步建议 | codex | [`codexAppStepwiseEnabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L523) |
| 下一步建议 | 回答大纲 | codex | [`codexAppAnswerOutlineEnabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L536) |
| 下一步建议 | 建议直接发送 | codex | [`codexAppStepwiseDirectSend`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L549) |
| 独立模式 | 官方额度解锁 | manager / codex | [`codexAppStandaloneQuotaUnlock`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L562) |
| 拓展权限 | 本机用量历史 | codex | [`usageHistoryEnabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/enhancement-settings.json#L581) |

## 内置扩展

38 项。同一项的启用状态与功能开关都要满足。顶替涉及宿主的功能时可能需要重启。

| 名字 | 运行位置 | replaces 标识 |
| --- | --- | --- |
| 语音听写 | 页面 | [`dictation`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L34) |
| Feature Lab | 页面 | [`feature-lab`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L35) |
| Hooks 编辑器 | 页面 | [`hooks-editor`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L36) |
| 轮次回退 | 页面 | [`turn-rewind`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L37) |
| 侧聊保存 | 页面 | [`side-chat-save`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L38) |
| 历史轮次补全 | 宿主或独立运行时 | [`history-turn-recovery`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L40) |
| 容量不足自动重试 | 页面 | [`capacity-auto-retry`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L41) |
| 模型分组 | 页面 | [`model-picker-groups`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L42) |
| 皮肤主题 | 页面 | [`dream-skin`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L43) |
| 插件市场解锁 | 页面 | [`plugin-market-unlock`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L44) |
| 多开身份提示 | 页面 | [`instance-identity`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L45) |
| 会话标题中间件 | 页面 | [`session-title-hook`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L46) |
| 会话删除 | 页面 | [`session-delete`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L47) |
| Markdown 导出 | 页面 | [`markdown-export`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L48) |
| 会话 ID 角标 | 页面 | [`thread-id-badge`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L49) |
| 滚动位置恢复 | 页面 | [`thread-scroll-restore`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L50) |
| 对话宽度 | 页面 | [`conversation-view`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L51) |
| 消息导航条靠右 | 页面 | [`activity-overlay-right`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L52) |
| 粘贴修复 | 页面 | [`paste-fix`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L53) |
| 自定义 prompt 参数 | 页面 | [`prompt-args`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L54) |
| ! 命令 | 页面 | [`shell-command`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L55) |
| 上下文与压缩 | 页面 | [`context-tuning`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L56) |
| 界面与日常操作 | 页面 | [`daily-ui`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L57) |
| 拿不到远程开关时补开「替我审批」 | 页面 | [`offline-auto-review`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L58) |
| Statsig 界面增强 | 页面 | [`statsig-overrides`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L59) |
| 微信会话同步 | 页面 | [`weixin-desktop-sync`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L60) |
| 下一步建议 | 页面 | [`stepwise`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L62) |
| 回答大纲 | 页面 | [`answer-outline`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L63) |
| 桌宠跟随鼠标 | 宿主或独立运行时 | [`pet-real-mouse`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L65) |
| 模型白名单解锁 | 宿主或独立运行时 | [`model-whitelist-unlock`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L68) |
| 原生 Fast 强制解锁 | 宿主或独立运行时 | [`native-fast-unlock`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L69) |
| 原生输入预测 | 宿主或独立运行时 | [`native-predictions`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L70) |
| 按上报用量判断压缩（实验） | 宿主或独立运行时 | [`reported-usage-compaction`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L71) |
| 第三方模型回答完自动折叠过程 | 宿主或独立运行时 | [`reasoning-collapse`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L72) |
| 纯 API 模式禁用 Work 视图 | 宿主或独立运行时 | [`disable-work-view`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L73) |
| 强制中文界面 | 宿主或独立运行时 | [`force-chinese-locale`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L74) |
| 原生 Edge / Chrome 请求标识兼容 | 宿主或独立运行时 | [`native-browser-identification`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L75) |
| 官方额度解锁 | 宿主或独立运行时 | [`standalone-quota-unlock`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-builtin-extensions.js#L76) |

## 随附扩展包

5 项。这些独立包可以单独查版本、清单及所需权限。

| 名字 | 版本 | 入口字段 | 清单 |
| --- | --- | --- | --- |
| Agent 桌宠 | 1.0.0 | `renderer` `settings` `permissions` `config` | [`agent-pet`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/extensions/agent-pet/codexpp.json#L1) |
| 背景图 | 1.0.2 | `renderer` `permissions` `config` | [`image-overlay`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/extensions/image-overlay/codexpp.json#L1) |
| 请求状态条 | 1.0.0 | `renderer` `permissions` | [`proxy-request-status`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/extensions/proxy-request-status/codexpp.json#L1) |
| 打字特效 | 1.0.0 | `renderer` `config` | [`typing-effects`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/extensions/typing-effects/codexpp.json#L1) |
| 用量状态栏 | 1.1.0 | `renderer` `permissions` | [`usage-statusline`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/extensions/usage-statusline/codexpp.json#L1) |

## Feature Lab 实验项

192 项。代码附带说明的功能集。界面还会向本机 app-server 动态读取可用功能，稳定性与上游版本相关。

| 名称 | 开关 |
| --- | --- |
| Code mode | [`code_mode`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L103) |
| Code mode（仅此模式） | [`code_mode_only`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L104) |
| Code mode 严格约束第三方工具 | [`code_mode_only_strict_3p_tools`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L105) |
| Code mode 独立宿主 | [`code_mode_host`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L106) |
| Code mode 输出截断保护 | [`code_mode_host_output_truncation`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L107) |
| Code mode 支持中断 | [`code_mode_interrupt`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L108) |
| Code mode 缓冲执行 | [`code_mode_buffered_exec`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L109) |
| Code mode 暴露全部工具 Schema | [`code_mode_all_tools_schema`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L110) |
| Code mode MCP 结果去重 | [`code_mode_mcp_result_dedup`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L111) |
| Code mode 预热 | [`code_mode_prewarm`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L112) |
| Code mode 工具检索 | [`code_mode_tool_search`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L113) |
| 延迟执行器 | [`deferred_executor`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L114) |
| 延迟工具的世界状态 | [`deferred_tool_world_state`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L115) |
| 工具检索 | [`tool_search`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L116) |
| MCP 工具一律延迟暴露 | [`tool_search_always_defer_mcp_tools`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L117) |
| 搜索工具 | [`search_tool`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L118) |
| 独立网页搜索 | [`standalone_web_search`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L119) |
| 网页搜索走缓存 | [`web_search_cached`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L120) |
| 网页搜索请求开关 | [`web_search_request`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L121) |
| 网页搜索默认走索引 | [`web_search_indexed_default`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L122) |
| 统一 exec 工具 | [`unified_exec`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L123) |
| 统一 exec 支持 TTY | [`unified_exec_tty`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L124) |
| shell 工具 | [`shell_tool`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L125) |
| sleep 工具 | [`sleep_tool`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L126) |
| 看图工具 | [`view_image`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L127) |
| 补丁流式事件 | [`apply_patch_streaming_events`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L128) |
| 按工作目录相对路径输出 Diff | [`cwd_relative_turn_diffs`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L129) |
| 记录已执行工具元数据 | [`executed_tool_call_metadata`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L130) |
| 不可信内容隔离为工具输出 | [`untrusted_as_tool_output`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L131) |
| 给条目分配 id | [`item_ids`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L132) |
| 条目类型细分 | [`content_item_kinds`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L133) |
| 增量工具流 | [`incremental_tools`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L134) |
| 增量 exec 工具 | [`incremental_exec_tools`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L135) |
| 立即中断 | [`instant_interrupt`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L136) |
| 取消即中断 | [`interrupt_on_cancel`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L137) |
| 多代理 | [`multi_agent`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L140) |
| 多代理 v2 | [`multi_agent_v2`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L141) |
| 多代理 v2 动态工具 | [`multi_agent_v2_dynamic_tools`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L142) |
| 多代理模式 | [`multi_agent_mode`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L143) |
| 扇出 | [`enable_fanout`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L144) |
| 代理留言板 | [`agent_message_board`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L145) |
| 代理留言板（MCP） | [`agent_message_board_mcp`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L146) |
| 有消息即唤醒 | [`wake_on_agent_messages`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L147) |
| 延迟邮箱抢占 | [`defer_mailbox_preemption`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L148) |
| 异步给用户发消息 | [`send_message_to_user_async`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L149) |
| 子代理默认上下文上限 | [`subagent_default_context_limits`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L150) |
| 子代理独立环境 | [`subagent_thread_environments`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L151) |
| 代理运行实例 | [`runtime_agent_instances`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L152) |
| 启用代理独立身份 | [`use_agent_identity`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L153) |
| 记忆 | [`memories`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L156) |
| 导入外部 Agent 的记忆 | [`external_agent_memory_import`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L157) |
| 上下文管理 | [`context_management`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L158) |
| 精简文件系统上下文 | [`compact_filesystem_context`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L159) |
| 当前时间提醒 | [`current_time_reminder`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L160) |
| 环境日期统一用 UTC | [`utc_environment_date`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L161) |
| 恢复历史会话预热 | [`restored_history_prewarm`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L162) |
| token 预算 | [`token_budget`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L163) |
| rollout 预算 | [`rollout_budget`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L164) |
| 异步压缩 | [`async_compaction`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L165) |
| 异步压缩仅根会话 | [`async_compaction_root_only`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L166) |
| 压缩时保留图片预算 | [`compaction_image_budget`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L167) |
| 远程压缩 v2 | [`remote_compaction_v2`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L168) |
| 会话记录 v2 | [`transcript_v2`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L169) |
| 本地会话库压缩 | [`local_thread_store_compression`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L170) |
| 本地会话库共享压缩 | [`local_thread_store_shared_compression`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L171) |
| 后台分页迁移会话记录 | [`background_paginated_rollout_migration`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L172) |
| 模型目录进上下文 | [`model_catalog_in_context`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L173) |
| 按步骤切模型 | [`step_model_switching`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L174) |
| 覆盖推理强度 | [`reasoning_effort_override`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L175) |
| 屏蔽模型切换提示 | [`suppress_model_change_announcements`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L176) |
| 本地守护进程自动启动 | [`daemon_auto_start`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L179) |
| 守护进程自动更新 | [`daemon_updates`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L180) |
| Bedrock 配置向导 | [`bedrock_setup_wizard`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L181) |
| GCP 配置向导 | [`gcp_setup_wizard`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L182) |
| Gateway 配置向导 | [`gateway_setup_wizard`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L183) |
| 网络代理限制 | [`network_proxy`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L184) |
| 跟随系统代理 | [`respect_system_proxy`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L185) |
| 系统代理回退 | [`system_proxy_fallback`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L186) |
| 请求压缩 | [`enable_request_compression`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L187) |
| 无限重连 | [`unbounded_connection_retries`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L188) |
| 凭据打码 | [`credential_masking`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L189) |
| 密钥库存储 | [`secret_auth_storage`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L190) |
| CLI 恢复会话校验账号 | [`cli_resume_account_check`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L191) |
| 替我审批 | [`guardian_approval`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L194) |
| 审批时附带更多上下文 | [`guardian_include_additional_context`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L195) |
| 审批复用父会话压缩 | [`guardian_reuse_parent_compaction`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L196) |
| 审批助手可查对话历史 | [`guardian_conversation_history_tools`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L197) |
| 审批拒绝后可复议 | [`guardian_denial_reconsideration`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L198) |
| 审批读取多代理历史 | [`guardian_native_multi_agent_history`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L199) |
| 嵌套审批上下文 | [`guardian_nested_approval_context`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L200) |
| 审批附带根任务交接上下文 | [`guardian_root_handoff_context`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L201) |
| 审批信任编排器连接器 | [`guardian_trust_orchestrator_connectors`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L202) |
| 审批助手 v2 | [`guardianv2`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L203) |
| 审批决策对比 | [`guardianv2_decisions_comparison`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L204) |
| 审批助手 v3 | [`guardianv3`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L205) |
| 命令执行走审批 | [`exec_permission_approvals`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L206) |
| 权限申请工具 | [`request_permissions_tool`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L207) |
| 写 stdin 需审批 | [`write_stdin_approval`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L208) |
| TUI 自定义状态栏 | [`tui_extensions_statusline`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L211) |
| TUI 工作区模式 | [`tui_workspace`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L212) |
| TUI 多后端切换 | [`tui_multi_backend`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L213) |
| 终端可视化提示指令 | [`terminal_visualization_instructions`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L214) |
| 会话目标 | [`goals`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L215) |
| Hooks | [`hooks`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L216) |
| Worktree | [`worktrees`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L217) |
| 撤销 | [`undo`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L218) |
| 运行中纠偏 | [`steer`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L219) |
| Computer history | [`chronicle`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L220) |
| Artifact | [`artifact`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L221) |
| 生成图片 | [`image_generation`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L222) |
| 延迟生图工具暴露 | [`defer_image_generation`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L223) |
| 图片生成动画 | [`image_generation_animation`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L224) |
| 图片缩放提示 | [`image_resize_notice`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L225) |
| 统一缩放图片 | [`resize_all_images`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L226) |
| 安全图片解码器 | [`safe_image_decoder`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L227) |
| 统一图片预算 | [`unified_image_budget`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L228) |
| 文件型工具音频传递 | [`file_backed_tool_audio`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L229) |
| 本地实时帧采集 | [`realtime_frames_local`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L230) |
| 提及 v2 | [`mentions_v2`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L231) |
| 技能检索 | [`skill_search`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L232) |
| 技能目录增量 | [`skill_catalog_deltas`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L233) |
| 自动装技能依赖 | [`skill_mcp_dependency_install`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L234) |
| 跳过宿主技能扫描 | [`skip_host_skill_discovery`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L235) |
| 插件 | [`plugins`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L236) |
| 插件分享 | [`plugin_sharing`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L237) |
| 插件 hooks | [`plugin_hooks`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L238) |
| 推荐插件 | [`recommended_plugins`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L239) |
| 远程插件 | [`remote_plugin`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L240) |
| 连接器 | [`apps`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L241) |
| 启用 MCP Apps | [`enable_mcp_apps`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L242) |
| 连接器资源提前发现 | [`apps_early_resource_discovery`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L243) |
| 连接器目录使用指令 | [`catalog_apps_instructions`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L244) |
| 连接器结果透传 | [`connector_tool_result_passthrough`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L245) |
| 应用内浏览器 | [`in_app_browser`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L246) |
| 应用内对话 | [`in_app_chat`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L247) |
| 应用内语音 | [`in_app_voice`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L248) |
| 应用内听写 | [`in_app_dictation`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L249) |
| 本地定时任务 | [`in_app_local_automation`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L250) |
| 应用内更新 | [`in_app_updates`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L251) |
| 电脑操控 | [`computer_use`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L252) |
| 浏览器操控 | [`browser_use`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L253) |
| 浏览器完整 CDP 权限 | [`browser_use_full_cdp_access`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L254) |
| 外部浏览器 | [`browser_use_external`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L255) |
| 浏览器标注 API | [`browser_annotation_api`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L256) |
| 实时语音对话 | [`realtime_conversation`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L257) |
| 终端缩放重排 | [`terminal_resize_reflow`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L260) |
| shell 快照 | [`shell_snapshot`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L261) |
| shell 快照 v2 | [`shell_snapshot_v2`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L262) |
| zsh fork 优化 | [`shell_zsh_fork`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L263) |
| 统一 exec 用 zsh fork | [`unified_exec_zsh_fork`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L264) |
| 保留登录 shell 的工具 | [`login_shell_package_path`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L265) |
| 检测 PowerShell 版本 | [`powershell_shell_version`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L266) |
| Linux 用 bwrap 沙箱 | [`use_linux_sandbox_bwrap`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L267) |
| 旧版 Landlock | [`use_legacy_landlock`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L268) |
| Windows 沙箱服务 | [`windows_sandbox_service`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L269) |
| PSP | [`psp`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L270) |
| 工作区依赖 | [`workspace_dependencies`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L271) |
| 工作区用量提醒 | [`workspace_owner_usage_nudge`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L272) |
| 跨环境复制文件 | [`multi_env_copy_file`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L273) |
| 按环境隔离上下文 | [`per_environment_context`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L274) |
| 稳定的环境工具 | [`stable_environment_tools`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L275) |
| 执行器能力探测 | [`executor_capability_discovery`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L276) |
| 执行器能力探测 v2 | [`executor_capability_discovery_v2`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L277) |
| Fast 模式 | [`fast_mode`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L280) |
| Ultrafast 模式 | [`ultrafast_mode`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L281) |
| 运行时不休眠 | [`prevent_idle_sleep`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L282) |
| 额度历史 | [`analytics_plan_history`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L283) |
| 关键路径计时 | [`critical_path_timing`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L284) |
| 运行时指标 | [`runtime_metrics`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L285) |
| 并发推理摘要 | [`concurrent_reasoning_summaries`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L286) |
| 输出 token 回放 | [`output_token_replay`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L287) |
| app-server 帧压缩 | [`app_server_websocket_compression`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L288) |
| 通知里不带媒体 | [`omit_app_server_notification_media`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L289) |
| 省略技能描述 | [`omit_skill_descriptions`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L290) |
| CLI 侧 Statsig 开关 | [`statsig_gates`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L291) |
| 人格 | [`personality`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L294) |
| 协作模式 | [`collaboration_modes`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L295) |
| 默认模式可主动提问 | [`default_mode_request_user_input`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L296) |
| 预测保留父会话工具 | [`prediction_preserve_parent_tools`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L297) |
| 保留客户端工具输出 | [`retain_client_tool_outputs`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L298) |
| 保留开发者消息 | [`retain_client_developer_messages`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L299) |
| 工具建议 | [`tool_suggest`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L300) |
| 工具调用触发追问 | [`tool_call_mcp_elicitation`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L301) |
| 共享 MCP 连接 | [`mcp_connection_sharing`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L302) |
| MCP 共享 REPL 工作目录 | [`mcp_shared_repl_cwd`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L303) |
| 响应 MCP 工具列表变更 | [`mcp_tool_list_changed`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L304) |
| 多环境 MCP 支持 | [`multi_environment_mcp`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L305) |
| 无前缀 MCP 工具名 | [`non_prefixed_mcp_tool_names`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L306) |
| MCP 懒启动 | [`mcp_lazy_stdio_startup`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L307) |
| MCP OAuth 刷新协调 | [`mcp_oauth_refresh_coordination`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L308) |
| 鉴权追问 | [`auth_elicitation`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L309) |
| API Key 模式发现模型 | [`api_key_model_discovery`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L310) |

## 客户端隐藏设置

24 项。各项是否可用还取决于客户端、操作系统及依赖。

| 名称 | 标识 |
| --- | --- |
| 模型滑块显示 Ultra 档位 | [`show-ultra-in-model-picker-slider`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L329) |
| 可用推理强度档位 | [`enabled-reasoning-efforts`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L337) |
| 非 Plan 模式允许主动提问 | [`default-mode-request-user-input-enabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L345) |
| Mini 浮窗常驻策略 | [`pet-visibility`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L354) |
| Mini 控制栏显示智能伙伴 | [`avatar-overlay-pet-visible`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L366) |
| 全局截图优先发给 Mini | [`appshotAlwaysSendToMini`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L374) |
| 始终隐藏电脑操控画中画 | [`computerUseAlwaysHidePictureInPicture`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L382) |
| 侧边栏音频频谱动效 | [`toys-audio-visualizer-enabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L391) |
| 彩带炮庆祝特效 | [`toys-confetti-enabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L400) |
| 新会话默认工作区全视图 | [`default-workspace-full-view`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L409) |
| 最近列表同时显示项目会话 | [`sidebar-show-projects-in-recents`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L417) |
| 内置 LSP 代码导航 | [`code-navigation-enabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L426) |
| 自动清理旧 Worktree | [`worktree-auto-cleanup-enabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L434) |
| 保留最近 Worktree 数量 | [`worktree-keep-count`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L442) |
| 本地会话自动归档天数 | [`autoArchiveAfterDays`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L456) |
| LaTeX 编辑时自动编译 | [`latex-auto-compile`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L472) |
| 阅读辅助模式（Learning Mode） | [`learningModeEnabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L480) |
| 段落阅读引导线 | [`learningModeReadingGuide`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L488) |
| 回复划词解释 | [`replyExplainSelection`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L496) |
| 内置浏览器新标签页显示设备栏 | [`browser-show-device-toolbar-in-new-tabs`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L504) |
| 内置浏览器书签栏显示 | [`browser-bookmarks-bar-visibility`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L512) |
| 内置浏览器固定扩展按钮 | [`browser-extensions-toolbar-visible`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L525) |
| 显示网页批注标记 | [`browser-annotation-markers-visible`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L533) |
| 网页批注附带截图策略 | [`browser-annotation-screenshots-mode`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L541) |

## 客户端插件套件

11 项。各项是否可用还取决于客户端、操作系统及依赖。

| 名称 | 标识 |
| --- | --- |
| Record & Replay（录屏生成 Skill） | [`record-and-replay`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L561) |
| Computer History / Chronicle（电脑活动历史） | [`computer-history`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L569) |
| Visualize（交互式图表与 3D 可视化） | [`visualize`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L577) |
| LaTeX（内置 Tectonic 编译） | [`latex`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L585) |
| Deep Research（多轮深度研究报告） | [`deep-research`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L593) |
| Browser（内置浏览器操控 + 网页批注） | [`browser`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L601) |
| Chrome（操控本机 Chrome 浏览器） | [`chrome`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L609) |
| Computer Use（原生桌面操控） | [`computer-use`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L617) |
| Plan（官方规划技能） | [`plan`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L625) |
| Messages（macOS 信息集成） | [`messages`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L633) |
| Codex App Tools（跨会话操控 MCP） | [`codex-app-tools`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/96-feature-lab.js#L641) |

## Statsig 本地目录

43 项。列出上游维护的标识，供排查桌面版本差异。仅有本地选项无法证明相应服务可用。

| 界面名称 | 上游风险标记 | 开关 ID |
| --- | --- | --- |
| 隐藏升级 / 额度推销 | low | [`1174206456`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L5) |
| 会话忙时排队追问 | low | [`2120612410`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L12) |
| 云端会话排队追问 | low | [`1189013788`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L19) |
| 会话时间线历史 | low | [`1079089693`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L26) |
| 侧聊 attach 到源会话 | low | [`1450837220`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L33) |
| 会话内权限刷新 | low | [`4226282475`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L40) |
| 长会话话题导航轨 | low | [`2631421850`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L47) |
| Toys 彩蛋套件（音频频谱 + 彩带炮） | low | [`1485025891`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L54) |
| 统一项目视图 | low | [`2880010779`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L61) |
| 关联 Worktree 自动挂载 | low | [`505458`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L68) |
| 多窗口模式 | low | [`459748632`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L75) |
| Artifact 模板选择器 | low | [`183803860`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L82) |
| 首页情境建议 | low | [`2425897452`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L89) |
| 安全面板（Security） | low | [`1598376`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L96) |
| 原生电脑操控（Computer Use） | medium | [`1506311413`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L103) |
| Record & Replay（录屏生成 Skill） | medium | [`2791276931`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L111) |
| Computer History / Chronicle（电脑活动历史） | medium | [`3488289778`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L119) |
| 电脑操控附带系统音频 | medium | [`1826263232`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L127) |
| 电脑操控画中画浮窗（CUA PiP） | low | [`188145323`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L134) |
| Deep Research 内置插件 | low | [`1529702798`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L141) |
| Plan 内置技能插件 | low | [`876710843`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L148) |
| macOS Messages 内置插件 | medium | [`419294242`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L155) |
| 直连 Codex App Tools MCP | medium | [`3917895912`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L162) |
| 内置浏览器操控（In-App Browser） | low | [`410262010`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L169) |
| 外部 Chrome 操控 | medium | [`410065390`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L176) |
| 内置浏览器网页批注 API | low | [`1126370259`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L183) |
| 内置浏览器历史记录 | low | [`4131705479`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L190) |
| 浏览器活动卡片 | low | [`2871250183`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L197) |
| WebMCP 网页工具接入 | low | [`1256703444`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L204) |
| Mini 浮窗按需自动恢复 | low | [`2635985366`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L211) |
| 原生听写入口 | low | [`4100906017`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L218) |
| 全局快捷键听写 | low | [`1244621283`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L225) |
| 语音与刘海面板快捷键 | medium | [`2380644311`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L232) |
| 原生 Gateway 登录向导 | low | [`2670279775`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L240) |
| 原生 GCP 登录向导 | low | [`2301084207`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L247) |
| 截图选区命令 | low | [`983842163`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L254) |
| Spotlight 命令 | low | [`3009531526`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L261) |
| 快捷键唤出窗口 | medium | [`1372061905`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L268) |
| 设置里的「模型提供商」页 | high | [`623263923`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L275) |
| 把 git 状态带给模型 | medium | [`4259148646`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L283) |
| 出错时的诊断报告 | low | [`140487509`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L291) |
| 编辑更早的消息 | medium | [`1937538638`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L299) |
| 设置里的「导入」页 | low | [`3278809559`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/assets/statsig-gates.json#L307) |

## 扩展开发手册

57 项。从生命周期到分发，按文档顺序列出。

| 层级 | 原文位置 |
| --- | --- |
| 章 | [目录](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L17) |
| 章 | [快速上手](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L36) |
| 章 | [脚本放在哪、怎么生效](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L77) |
| 章 | [生命周期契约（最重要的一节）](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L92) |
| 章 | [拓展实例与拓展包：codexPlus.extension](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L131) |
| 节 | [界面插槽](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L179) |
| 节 | [消息插槽与侧边面板](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L213) |
| 节 | [Codex 会话事件与请求中间件](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L237) |
| 节 | [步骤准入与模型请求](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L285) |
| 节 | [拓展配置](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L319) |
| 节 | [给模型加工具](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L361) |
| 节 | [Codex 钩子](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L390) |
| 节 | [网关请求中间件](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L430) |
| 节 | [网关响应流中间件](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L515) |
| 节 | [网关失败重试](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L542) |
| 节 | [工具管道](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L559) |
| 节 | [会话历史（只读）](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L592) |
| 节 | [会话写入（分叉、追加、发起一轮）](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L641) |
| 节 | [模型供应商](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L672) |
| 节 | [拓展调模型](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L696) |
| 节 | [技能、子 agent、MCP 服务器与全局指令](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L713) |
| 节 | [提示词与资源](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L738) |
| 节 | [HTTP 路由与定时任务](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L750) |
| 节 | [输入触发、快捷键、主题与提问](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L778) |
| 节 | [内置拓展与顶替](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L809) |
| 节 | [页面最早期脚本与启动前后](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L869) |
| 节 | [悬浮球页签、工具调用视图、设置页分区](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L894) |
| 节 | [按事件找写法](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L917) |
| 节 | [拓展间服务](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L946) |
| 节 | [多语言](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1014) |
| 节 | [常驻后台](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1039) |
| 节 | [管理器面板](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1071) |
| 节 | [资源文件](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1162) |
| 节 | [拓展包](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1177) |
| 节 | [在 Codex 对话里造拓展](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1224) |
| 节 | [发布到社区拓展](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1251) |
| 节 | [精选与官方拓展](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1283) |
| 章 | [API 参考](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1313) |
| 节 | [`codexPlus.version` / `codexPlus.apiVersion`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1315) |
| 节 | [`codexPlus.script`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1326) |
| 节 | [`codexPlus.toast(message, options?)`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1330) |
| 节 | [`codexPlus.call(route, payload?, options?)`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1342) |
| 节 | [`codexPlus.registerRowAction(definition, options?)`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1362) |
| 节 | [`codexPlus.currentSessionId()`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1382) |
| 节 | [`codexPlus.currentSession()`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1387) |
| 节 | [`codexPlus.registerNavEntry(definition, options?)`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1392) |
| 节 | [`codexPlus.registerPage(definition, options?)`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1404) |
| 节 | [`codexPlus.registerMenuItem(definition, options?)`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1423) |
| 节 | [`codexPlus.onCleanup(fn)`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1459) |
| 节 | [`codexPlus.fail(error)`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1465) |
| 章 | [后端调用与路由白名单](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1478) |
| 章 | [类名与属性契约](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1539) |
| 章 | [样式](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1560) |
| 章 | [限制](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1587) |
| 章 | [排查](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1599) |
| 章 | [尚未开放的接口](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1618) |
| 章 | [附：完整可运行示例](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1629) |

## 界面插槽

21 项。使用 registerSlot 挂载。不同位置得到的上下文参数不同，挂载函数可以返回清理函数。

| 插槽名 | 位置 |
| --- | --- |
| [`composer.above`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L385) | 输入框上部 |
| [`composer.below`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L385) | 输入框下部 |
| [`composer.left`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L385) | 输入框左侧 |
| [`composer.right`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L385) | 输入框右侧 |
| [`composer.model`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L385) | 模型区 |
| [`home.above`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L385) | 首页上方 |
| [`settings.nav`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L385) | 设置导航 |
| [`thread.top`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L386) | 会话顶部 |
| [`thread.bottom`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L386) | 会话底部 |
| [`turn.after`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L386) | 每个回合之后 |
| [`activity.after`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L386) | 活动条目之后 |
| [`header.title`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L386) | 顶部标题 |
| [`titlebar`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L386) | 标题栏 |
| [`approval`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L386) | 审批区域 |
| [`sidebar.top`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L387) | 侧栏上方 |
| [`sidebar.bottom`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L387) | 侧栏下方 |
| [`sidebar.section`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L387) | 侧栏分区 |
| [`sessionRow.prefix`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L387) | 会话行开头 |
| [`sessionRow.suffix`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L387) | 会话行末尾 |
| [`projectRow.suffix`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L387) | 项目行末尾 |
| [`overlay`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L388) | 浮层 |

## 扩展 API

10 项。名称省略 CodexPlus 前缀，同名重载合并。ctx.backend 另有 call 和 on，注入服务需等待相应依赖就绪。

| 类型简称 | 顶层成员及签名 |
| --- | --- |
| `ExtensionApi` | [`version`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L185) [`apiVersion`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L187) [`host`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L192) [`supports`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L198) [`script`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L200) [`extension`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L206) [`services`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L212) [`currentSessionId`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L214) [`currentSession`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L216) [`builtins`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L218) [`plugin`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L221) [`constants`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L224) [`toast`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L236) [`call`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L239) [`registerComposerAction`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L246) [`registerCommand`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L252) [`registerMessageAction`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L255) [`registerMessageDecoration`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L258) [`registerSidePanel`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L261) [`registerSlot`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L263) [`registerInputTrigger`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L264) [`registerShortcut`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L265) [`registerTheme`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L266) [`ask`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L267) [`registerFloatingTab`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L268) [`registerToolView`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L269) [`registerSettingsSection`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L270) [`registerSettingsPanel`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L272) [`registerRowAction`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L275) [`registerNavEntry`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L281) [`registerMenuItem`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L287) [`registerPage`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L290) [`onCleanup`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L301) [`fail`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L309) |
| `ExtensionContext` | [`id`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L695) [`scriptKey`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L696) [`manifest`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L697) [`disposed`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L698) [`storage`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L699) [`backend`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L701) [`config`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L708) [`instance`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L710) [`onConfigUpdate`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L715) [`asset`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L717) [`locale`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L719) [`sessionQuery`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L721) [`sessions`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L723) [`sessionContext`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L725) [`llm`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L727) [`themes`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L729) [`fiber`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L731) [`provide`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L734) [`get`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L737) [`inject`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L739) [`effect`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L742) [`registerRowAction`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L744) [`registerNavEntry`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L745) [`registerMenuItem`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L747) [`registerPage`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L748) [`registerComposerAction`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L749) [`registerCommand`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L750) [`registerMessageAction`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L751) [`registerMessageDecoration`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L752) [`registerSidePanel`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L753) [`registerSlot`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L755) [`registerInputTrigger`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L756) [`registerShortcut`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L757) [`registerTheme`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L758) [`ask`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L760) [`registerFloatingTab`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L761) [`registerToolView`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L762) [`registerSettingsSection`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L763) [`registerSettingsPanel`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L764) [`currentSessionId`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L766) [`on`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L769) [`emit`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L770) [`intercept`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L773) [`waterfall`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L775) [`listen`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L777) [`setTimeout`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L778) [`setInterval`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L779) [`onScan`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L784) [`call`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L787) [`toast`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L788) [`fail`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L789) [`dispose`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L791) |
| `ExtensionStorage` | [`get`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L462) [`set`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L463) [`remove`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L464) [`keys`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L465) |
| `SessionQuery` | [`listSessions`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L557) [`filterSessions`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L558) [`readSession`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L559) [`readTitle`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L561) [`listEvents`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L562) [`filterEvents`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L563) [`readEvent`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L564) [`searchSessions`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L565) [`searchEvents`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L566) [`readEventsSince`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L568) [`project`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L570) [`observeSession`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L572) [`observeAll`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L574) |
| `Sessions` | [`list`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L587) [`fork`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L588) [`append`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L589) [`startTurn`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L590) [`interrupt`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L591) [`create`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L593) [`rename`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L594) [`steer`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L596) [`compact`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L597) |
| `SessionContext` | [`read`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L688) [`refresh`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L689) [`set`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L691) |
| `Llm` | [`complete`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L602) [`listModels`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L606) |
| `Themes` | [`list`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L641) [`current`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L642) [`apply`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L644) |
| `Locale` | [`current`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L659) [`register`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L661) [`bind`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L662) [`t`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L664) [`resolve`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L666) |
| `ManagerPanelApi` | [`config`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L840) [`backend`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L846) [`asset`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L851) [`toast`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L852) [`theme`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L853) [`onTheme`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L854) [`data`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L857) [`navigate`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L859) [`call`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/types/codex-plus-extensions.d.ts#L861) |

## 生命周期钩子

12 项。不同事件支持的返回值有区别，不能据此假定可以改写请求。

| 事件 | 时点 |
| --- | --- |
| [`SessionStart`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2293) | 会话开始 |
| [`UserPromptSubmit`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2294) | 提交用户消息 |
| [`PreToolUse`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2295) | 使用工具前 |
| [`PermissionRequest`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2296) | 请求许可 |
| [`PostToolUse`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2297) | 使用工具后 |
| [`PreCompact`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2298) | 压缩前 |
| [`PostCompact`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2299) | 压缩后 |
| [`SubagentStart`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2300) | 子任务开始 |
| [`SubagentStop`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2301) | 子任务结束 |
| [`Stop`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2302) | 回合停止 |
| [`PreModelRequest`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2303) | 模型请求前，只观察 |
| [`PostModelRequest`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2304) | 模型请求后，只观察 |

## 请求中间件

16 项。属于 gateway.replaces 的内置环节。调度器依赖原有请求记录，本方案没有替换任何环节。

| 内置环节 | 作用 |
| --- | --- |
| [`builtin:local-compaction`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2060) | 本地压缩 |
| [`builtin:reasoning-collapse`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2061) | 推理折叠 |
| [`builtin:exec-adapt`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2062) | 执行工具适配 |
| [`builtin:relay-rotation`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2063) | 中转轮换 |
| [`builtin:gateway-failover`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2064) | 网关候选切换 |
| [`builtin:auto-retry`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2066) | 请求避震 |
| [`builtin:foreign-reasoning`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2067) | 跨模型推理兼容 |
| [`builtin:unlisted-model-mapping`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2068) | 未登记模型映射 |
| [`builtin:key-cooldown`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2070) | Key 冷却 |
| [`builtin:key-breaker`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2071) | 供应商熔断 |
| [`builtin:local-rate-limit`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2072) | 本地速率与并发 |
| [`builtin:title-model`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2073) | 标题模型 |
| [`builtin:request-conversion`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2075) | 协议转换 |
| [`builtin:auth-headers`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2076) | 上游认证头 |
| [`builtin:official-shaping`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2077) | 官方请求整形 |
| [`builtin:request-log`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/user_scripts.rs#L2078) | 请求记录 |

## 后端白名单

28 项。TypeScript 声明与渲染层运行时集合已互校。扩展包还需声明 permissions.routes，部分数据另有独立开关。

| 调用路径 | 用途 |
| --- | --- |
| [`/diagnostics/log`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L41) | 诊断日志 |
| [`/thread-usage-history`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L42) | 线程用量历史 |
| [`/usage/history`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L43) | 用量汇总 |
| [`/usage/executions`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L44) | 执行列表 |
| [`/usage/execution-detail`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L45) | 执行详情 |
| [`/usage/archive`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L47) | 独立用量归档 |
| [`/archived-thread`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L48) | 归档会话 |
| [`/export-markdown`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L49) | 导出 Markdown |
| [`/user-scripts/list`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L50) | 脚本清单 |
| [`/cdp/targets`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L52) | 允许的页面目标 |
| [`/cdp/evaluate`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L53) | 限定页面执行 |
| [`/system/cursor-position`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L55) | 系统指针位置 |
| [`/request-log/recent`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L57) | 近期完成请求 |
| [`/proxy-status`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L59) | 进行中请求 |
| [`/thread-usage-live`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L61) | 当前线程用量 |
| [`/backend/status`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L63) | 后端状态 |
| [`/settings/public`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L65) | 公开设置子集 |
| [`/provider-prices/public`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L67) | 配置价格 |
| [`/model-catalog/public`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L69) | 模型目录 |
| [`/agent-pet/catalog`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L72) | 桌宠目录 |
| [`/agent-pet/image`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L73) | 图片 |
| [`/agent-pet/sound`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L74) | 音效 |
| [`/agent-pet/import-sound`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L75) | 导入音效 |
| [`/whale/media`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L76) | 媒体资源 |
| [`/whale/full`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L77) | 完整数据 |
| [`/whale/history`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L78) | 历史数据 |
| [`/whale/session`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L79) | 会话数据 |
| [`/image-overlay/image`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/assets/inject/renderer-inject/91-extension-api.js#L81) | 已配置背景图片 |

## 管理器面板数据

11 项。在 manager.data 声明后由 iframe 使用。独立于上表，数据有缓存和时效限制。

| 名称 | 内容 |
| --- | --- |
| [`requestFlow`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1126) | 近期流量 |
| [`requestLogs`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1127) | 请求记录 |
| [`gatewayUsage`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1120) | 分时用量 |
| [`localSessions`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1128) | 本机会话 |
| [`gatewayProviders`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1120) | 网关供应商的公开字段 |
| [`gatewayRouting`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1120) | 手动组和自动组 |
| [`gatewayHealth`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1139) | 管理器进程的健康统计 |
| [`gatewayQuota`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1140) | 缓存额度窗口 |
| [`installedSkills`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1141) | 已装技能 |
| [`installedPlugins`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1142) | 已装插件 |
| [`agentCollaboration`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/EXTENSIONS.md#L1122) | 协作状态快照，省略任务内容 |

## 对话开发工具

10 项。用于扩展开发，与负责委派的协作 MCP 各自独立。

| 名字 | 作用 |
| --- | --- |
| [`codexpp_extension_guide`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/extension_creator.rs#L284) | 开发指南 |
| [`codexpp_extension_list`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/extension_creator.rs#L290) | 已有扩展 |
| [`codexpp_extension_read`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/extension_creator.rs#L296) | 读取文件 |
| [`codexpp_extension_inspect`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/extension_creator.rs#L309) | 界面检查 |
| [`codexpp_extension_screenshot`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/extension_creator.rs#L325) | 截图 |
| [`codexpp_extension_publish_check`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/extension_creator.rs#L340) | 发布检查 |
| [`codexpp_extension_write`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/extension_creator.rs#L352) | 写入扩展 |
| [`codexpp_extension_set_enabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/extension_creator.rs#L411) | 切换启用 |
| [`codexpp_extension_configure`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/extension_creator.rs#L422) | 更改配置 |
| [`codexpp_extension_reload`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/extension_creator.rs#L433) | 重新加载 |

## 管理器内部命令

360 项。按注册顺序列出内部 Tauri 命令，便于定位 UI 到后端的实现。部分 request 命令内还有多个操作。此表不代表第三方接口授权范围。

| 注册模块 | 入口 |
| --- | --- |
| `agent_collaboration_commands` | [`agent_collaboration_request`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L406) |
| `dsh_plugin_commands` | [`dsh_plugins_request`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L407) |
| `extension_community_commands` | [`extension_community_request`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L408) |
| `extension_publish_commands` | [`extension_publish_request`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L409) |
| `extension_curation_commands` | [`extension_curation_request`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L410) |
| `extension_creator_commands` | [`extension_creator_request`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L411) |
| `deepseek_tools_commands` | [`deepseek_tools_request`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L412) |
| `image_mcp_commands` | [`image_mcp_request`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L413) |
| `commands` | [`backend_version`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L414) |
| `commands` | [`startup_options`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L415) |
| `commands` | [`consume_pending_manager_navigation`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L416) |
| `commands` | [`load_overview`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L417) |
| `commands` | [`codex_app_running`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L418) |
| `commands` | [`launch_codex_plus`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L419) |
| `commands` | [`launch_codex_multi_instance`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L420) |
| `commands` | [`list_codex_multi_instances`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L421) |
| `commands` | [`stop_codex_multi_instance`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L422) |
| `commands` | [`restart_codex_multi_instance`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L423) |
| `commands` | [`list_codex_multi_instance_options`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L424) |
| `commands` | [`set_codex_multi_instance_windows_sandbox`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L425) |
| `commands` | [`get_full_access_lock_status`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L426) |
| `commands` | [`set_full_access_lock`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L427) |
| `commands` | [`restart_codex_plus`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L428) |
| `commands` | [`stop_codex_plus`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L429) |
| `commands` | [`load_settings`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L430) |
| `config_doctor_commands` | [`config_doctor_request`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L431) |
| `codex_wsl_sync_commands` | [`codex_wsl_sync_request`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L432) |
| `remote_control_commands` | [`remote_control_request`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L433) |
| `remote_control_commands` | [`chat_robot_request`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L434) |
| `commands` | [`load_request_logs`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L435) |
| `commands` | [`load_request_flow`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L436) |
| `commands` | [`clear_request_logs`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L437) |
| `commands` | [`reveal_log_file`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L438) |
| `commands` | [`cancel_request_log_live`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L439) |
| `commands` | [`dictation_local_model_status`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L440) |
| `commands` | [`enable_local_sensevoice_for_claude`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L441) |
| `commands` | [`download_dictation_local_model`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L442) |
| `commands` | [`load_global_dictation_hotkey`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L443) |
| `commands` | [`set_global_dictation_hotkey`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L444) |
| `commands` | [`claude_local_status`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L445) |
| `commands` | [`claude_local_configure`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L446) |
| `commands` | [`claude_local_action`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L447) |
| `commands` | [`claude_localization_status`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L448) |
| `commands` | [`claude_localization_bash_timeout_status`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L449) |
| `commands` | [`claude_localization_action`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L450) |
| `commands` | [`claude_localization_set_voice_input`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L451) |
| `commands` | [`claude_localization_set_extensions`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L452) |
| `commands` | [`claude_localization_set_localization`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L453) |
| `commands` | [`claude_localization_set_computer_use`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L454) |
| `commands` | [`claude_localization_set_bash_timeout`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L455) |
| `commands` | [`claude_enhance_status`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L456) |
| `commands` | [`claude_enhance_set_delivery`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L457) |
| `commands` | [`claude_enhance_set_bash_timeout`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L458) |
| `commands` | [`claude_page_extensions`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L459) |
| `commands` | [`claude_page_extension_enable`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L460) |
| `commands` | [`claude_page_extension_import`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L461) |
| `commands` | [`claude_page_extension_remove`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L462) |
| `commands` | [`claude_page_extension_config`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L463) |
| `commands` | [`claude_page_extension_open_folder`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L464) |
| `commands` | [`claude_page_extension_market`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L465) |
| `commands` | [`claude_page_extension_install`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L466) |
| `computer_use_commands` | [`computer_use_status`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L467) |
| `computer_use_commands` | [`computer_use_install`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L468) |
| `computer_use_commands` | [`computer_use_uninstall`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L469) |
| `computer_use_commands` | [`computer_use_custom_add`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L470) |
| `computer_use_commands` | [`computer_use_custom_rename`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L471) |
| `computer_use_commands` | [`computer_use_mode_set`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L472) |
| `computer_use_commands` | [`computer_use_package_set`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L473) |
| `computer_use_commands` | [`computer_use_claude_mode_set`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L474) |
| `computer_use_commands` | [`computer_use_pip_set`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L475) |
| `cu_pip` | [`cu_pip_target`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L476) |
| `cu_pip` | [`cu_pip_dismiss`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L477) |
| `cu_pip` | [`cu_pip_activate`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L478) |
| `computer_use_commands` | [`computer_use_custom_remove`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L479) |
| `computer_use_commands` | [`computer_use_check`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L480) |
| `computer_use_commands` | [`computer_use_open_app`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L481) |
| `computer_use_commands` | [`computer_use_browser_extension_status`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L482) |
| `computer_use_commands` | [`computer_use_open_extension_store`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L483) |
| `computer_use_commands` | [`computer_use_approval_get`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L484) |
| `computer_use_commands` | [`computer_use_approval_set`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L485) |
| `computer_use_commands` | [`computer_use_approval_forget`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L486) |
| `computer_use_commands` | [`computer_use_approval_clear`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L487) |
| `computer_use_commands` | [`computer_use_preview_windows`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L488) |
| `computer_use_commands` | [`computer_use_preview_request_permission`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L489) |
| `computer_use_commands` | [`computer_use_preview_start`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L490) |
| `computer_use_commands` | [`computer_use_preview_stop`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L491) |
| `commands` | [`native_browser_status`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L492) |
| `commands` | [`save_settings`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L493) |
| `commands` | [`save_imported_settings`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L494) |
| `commands` | [`set_manager_agent_focus`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L495) |
| `commands` | [`list_tools`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L496) |
| `commands` | [`test_vlm`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L497) |
| `provider_lookup_commands` | [`fetch_provider_models`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L498) |
| `provider_lookup_commands` | [`lookup_model_prices`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L499) |
| `agent_launch_commands` | [`open_agent_terminal`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L500) |
| `agent_mcp_commands` | [`load_agent_mcp`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L501) |
| `agent_mcp_commands` | [`save_agent_mcp`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L502) |
| `gateway_commands` | [`load_gateway`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L503) |
| `gateway_commands` | [`save_gateway_binding`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L504) |
| `gateway_commands` | [`preview_gateway_disconnect`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L505) |
| `gateway_commands` | [`disable_gateway_binding`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L506) |
| `gateway_commands` | [`disable_gateway_binding_full_switch`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L507) |
| `gateway_commands` | [`use_gateway_own_model`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L508) |
| `gateway_commands` | [`use_claude_code_pool_provider`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L509) |
| `gateway_commands` | [`save_gateway_own_models_shown`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L510) |
| `gateway_commands` | [`set_gateway_pool_member`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L511) |
| `gateway_commands` | [`rotate_gateway_token`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L512) |
| `gateway_commands` | [`reset_gateway_model_selections`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L513) |
| `gateway_commands` | [`save_gateway_model_suffix`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L514) |
| `gateway_commands` | [`save_gateway_local_login_discovery`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L515) |
| `gateway_commands` | [`save_gateway_responses_websocket`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L516) |
| `gateway_commands` | [`save_gateway_redaction`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L517) |
| `gateway_commands` | [`scan_gateway_local_logins`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L518) |
| `gateway_commands` | [`save_gateway_auto_group`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L519) |
| `gateway_commands` | [`save_gateway_auto_group_settings`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L520) |
| `gateway_commands` | [`reorder_gateway_auto_group_members`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L521) |
| `gateway_commands` | [`set_gateway_auto_group_enabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L522) |
| `gateway_commands` | [`save_gateway_auto_models`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L523) |
| `gateway_commands` | [`save_gateway_favorites`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L524) |
| `gateway_commands` | [`save_gateway_options`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L525) |
| `gateway_commands` | [`load_gateway_port`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L526) |
| `gateway_commands` | [`save_gateway_port`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L527) |
| `gateway_commands` | [`save_gateway_subagent_model_policy`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L528) |
| `gateway_commands` | [`reset_gateway_key_health`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L529) |
| `gateway_commands` | [`create_gateway_provider`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L530) |
| `gateway_commands` | [`update_gateway_provider`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L531) |
| `gateway_commands` | [`get_native_auth_state`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L532) |
| `gateway_commands` | [`set_native_auth_account`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L533) |
| `gateway_commands` | [`set_codex_login_identity`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L534) |
| `gateway_commands` | [`add_gateway_provider_key`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L535) |
| `gateway_commands` | [`remove_gateway_provider_account`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L536) |
| `gateway_commands` | [`set_gateway_provider_rotation`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L537) |
| `gateway_commands` | [`set_gateway_credential_settings`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L538) |
| `gateway_commands` | [`set_gateway_credential_order`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L539) |
| `gateway_commands` | [`replace_gateway_provider_key`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L540) |
| `gateway_commands` | [`delete_gateway_provider_key`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L541) |
| `gateway_commands` | [`test_gateway_provider`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L542) |
| `gateway_commands` | [`cancel_gateway_provider_test`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L543) |
| `gateway_commands` | [`probe_gateway_model_reasoning_levels`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L544) |
| `gateway_commands` | [`cancel_gateway_model_reasoning_probe`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L545) |
| `gateway_commands` | [`refresh_gateway_reset_credits`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L546) |
| `gateway_commands` | [`consume_gateway_reset_card`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L547) |
| `gateway_commands` | [`abandon_gateway_reset_operation`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L548) |
| `gateway_commands` | [`delete_gateway_provider`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L549) |
| `gateway_commands` | [`preview_gateway_provider_models_sync`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L550) |
| `gateway_commands` | [`apply_gateway_provider_models_sync`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L551) |
| `gateway_commands` | [`preview_gateway_provider_meta_sync`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L552) |
| `gateway_commands` | [`apply_gateway_provider_windows_sync`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L553) |
| `gateway_commands` | [`apply_gateway_provider_reasoning_sync`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L554) |
| `gateway_commands` | [`save_gateway_provider_models`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L555) |
| `gateway_commands` | [`refresh_gateway_quota`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L556) |
| `gateway_commands` | [`load_gateway_quota_history`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L557) |
| `gateway_commands` | [`load_gateway_quota_value`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L558) |
| `gateway_commands` | [`sync_gateway_provider_prices`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L559) |
| `gateway_commands` | [`set_gateway_provider_enabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L560) |
| `gateway_commands` | [`reorder_gateway_providers`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L561) |
| `gateway_commands` | [`save_gateway_group`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L562) |
| `gateway_commands` | [`save_gateway_group_settings`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L563) |
| `gateway_commands` | [`reorder_gateway_group_members`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L564) |
| `gateway_commands` | [`set_gateway_group_enabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L565) |
| `gateway_commands` | [`delete_gateway_group`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L566) |
| `gateway_commands` | [`reveal_gateway_agent_config`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L567) |
| `gateway_commands` | [`read_agent_config`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L568) |
| `gateway_commands` | [`save_agent_config`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L569) |
| `gateway_commands` | [`read_relay_common_config`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L570) |
| `gateway_commands` | [`load_gateway_usage`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L571) |
| `gateway_commands` | [`clear_gateway_usage`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L572) |
| `gateway_commands` | [`load_gateway_balances`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L573) |
| `gateway_commands` | [`probe_gateway_provider_billing`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L574) |
| `gateway_commands` | [`list_agent_sessions`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L575) |
| `gateway_commands` | [`resume_agent_session`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L576) |
| `gateway_commands` | [`delete_agent_session`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L577) |
| `gateway_commands` | [`login_gateway_chatgpt`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L578) |
| `gateway_commands` | [`import_gateway_chatgpt_auth_json`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L579) |
| `gateway_commands` | [`copy_gateway_provider_to_direct`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L580) |
| `gateway_commands` | [`start_gateway_copilot_login`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L581) |
| `gateway_commands` | [`finish_gateway_copilot_login`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L582) |
| `gateway_commands` | [`login_gateway_grok`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L583) |
| `gateway_commands` | [`start_gateway_subscription_login`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L584) |
| `gateway_commands` | [`finish_gateway_subscription_login`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L585) |
| `gateway_commands` | [`login_gateway_chatgpt_api`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L586) |
| `gateway_commands` | [`cancel_gateway_login`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L587) |
| `gateway_commands` | [`gateway_login_url`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L588) |
| `gateway_commands` | [`import_gateway_providers`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L589) |
| `gateway_commands` | [`save_gateway_provider_extras`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L590) |
| `gateway_commands` | [`save_gateway_provider_limits`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L591) |
| `gateway_commands` | [`save_gateway_provider_newapi_access`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L592) |
| `gateway_commands` | [`save_gateway_provider_windows`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L593) |
| `gateway_commands` | [`save_gateway_provider_metadata`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L594) |
| `gateway_commands` | [`gateway_provider_reasoning`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L595) |
| `gateway_commands` | [`save_gateway_image_model`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L596) |
| `gateway_commands` | [`save_gateway_image_inline`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L597) |
| `tray_panel` | [`tray_panel_action`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L598) |
| `tray_panel` | [`tray_panel_enabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L599) |
| `tray_panel` | [`set_tray_panel_enabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L600) |
| `tray_panel` | [`refresh_tray_mode`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L601) |
| `lightweight` | [`lightweight_mode_enabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L602) |
| `lightweight` | [`set_lightweight_mode_enabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L603) |
| `lightweight` | [`main_window_prepare`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L604) |
| `lightweight` | [`main_window_release_when_hidden`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L605) |
| `commands` | [`weixin_connect_qr_start`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L606) |
| `commands` | [`weixin_connect_qr_status`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L607) |
| `commands` | [`weixin_connect_catalog`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L608) |
| `commands` | [`weixin_connect_projects`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L609) |
| `commands` | [`weixin_connect_reset_session`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L610) |
| `commands` | [`weixin_connect_status`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L611) |
| `commands` | [`weixin_connect_start`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L612) |
| `commands` | [`weixin_connect_stop`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L613) |
| `commands` | [`find_desktop_codex_cli`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L614) |
| `commands` | [`query_builtin_model_metadata`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L615) |
| `commands` | [`builtin_model_metadata_index`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L616) |
| `commands` | [`restore_dream_skin`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L617) |
| `commands` | [`load_pending_dream_skin_community`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L618) |
| `commands` | [`confirm_pending_dream_skin_community`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L619) |
| `commands` | [`dismiss_pending_dream_skin_community`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L620) |
| `dream_skin_bridge` | [`activate_installed_dream_skin_theme`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L621) |
| `commands` | [`load_ccs_providers`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L622) |
| `commands` | [`import_ccs_providers`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L623) |
| `commands` | [`load_magpie_providers`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L624) |
| `commands` | [`import_magpie_providers`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L625) |
| `commands` | [`load_pending_provider_import`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L626) |
| `commands` | [`confirm_pending_provider_import`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L627) |
| `commands` | [`dismiss_pending_provider_import`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L628) |
| `commands` | [`list_local_sessions`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L629) |
| `commands` | [`list_project_sessions`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L630) |
| `commands` | [`list_source_group_sessions`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L631) |
| `commands` | [`save_session_source_rules`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L632) |
| `commands` | [`save_session_retention_policy`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L633) |
| `commands` | [`get_session_retention_status`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L634) |
| `commands` | [`inspect_session_retention_undo`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L635) |
| `commands` | [`undo_session_retention`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L636) |
| `commands` | [`delete_local_session`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L637) |
| `commands` | [`delete_local_sessions`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L638) |
| `commands` | [`undo_delete_local_sessions`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L639) |
| `commands` | [`archive_local_sessions`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L640) |
| `commands` | [`preview_session_relocation`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L641) |
| `commands` | [`apply_session_relocation`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L642) |
| `commands` | [`load_provider_sync_targets`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L643) |
| `commands` | [`repair_session_index`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L644) |
| `commands` | [`load_session_index_repair_report`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L645) |
| `commands` | [`preview_session_index_cleanup`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L646) |
| `commands` | [`preview_provider_sync`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L647) |
| `commands` | [`apply_session_index_cleanup`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L648) |
| `commands` | [`sync_providers_now`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L649) |
| `commands` | [`load_provider_sync_recovery`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L650) |
| `commands` | [`recover_provider_sync`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L651) |
| `commands` | [`load_ads`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L652) |
| `commands` | [`refresh_script_market`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L653) |
| `commands` | [`list_native_installed_plugins`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L654) |
| `commands` | [`refresh_plugin_market`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L655) |
| `commands` | [`install_plugin_market_item`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L656) |
| `commands` | [`uninstall_plugin_market_item`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L657) |
| `commands` | [`plugin_market_install_status`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L658) |
| `commands` | [`refresh_user_script_inventory`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L659) |
| `commands` | [`reload_user_scripts`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L660) |
| `commands` | [`install_market_script`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L661) |
| `commands` | [`set_user_scripts_enabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L662) |
| `commands` | [`set_user_scripts_skip_next_start`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L663) |
| `commands` | [`set_user_script_enabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L664) |
| `commands` | [`set_extension_config`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L665) |
| `commands` | [`update_extension_config_live`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L666) |
| `commands` | [`extension_manager_page`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L667) |
| `commands` | [`extension_manager_asset`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L668) |
| `commands` | [`extension_page_call`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L669) |
| `commands` | [`extension_manager_backend_call`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L670) |
| `commands` | [`extension_manager_data`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L671) |
| `commands` | [`delete_user_script`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L672) |
| `commands` | [`refresh_skill_catalog`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L673) |
| `commands` | [`list_installed_skills`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L674) |
| `commands` | [`list_skill_versions`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L675) |
| `commands` | [`manage_skill_version`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L676) |
| `commands` | [`list_skill_file_times`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L677) |
| `commands` | [`find_skill_repository_matches`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L678) |
| `commands` | [`apply_skill_repository_matches`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L679) |
| `commands` | [`discover_skill_source_evidence`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L680) |
| `commands` | [`preview_skill_duplicates`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L681) |
| `commands` | [`archive_skill_duplicate`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L682) |
| `commands` | [`preview_skill_in_place_update`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L683) |
| `commands` | [`discard_skill_in_place_update_preview`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L684) |
| `commands` | [`execute_skill_in_place_update`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L685) |
| `commands` | [`import_ccs_skills`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L686) |
| `commands` | [`import_local_skills`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L687) |
| `commands` | [`export_skill_bundle`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L688) |
| `commands` | [`import_skill_bundle`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L689) |
| `commands` | [`install_skill`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L690) |
| `commands` | [`update_skill`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L691) |
| `commands` | [`set_skill_enabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L692) |
| `commands` | [`set_skill_enabled_for`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L693) |
| `commands` | [`uninstall_skill`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L694) |
| `commands` | [`restore_skill_backup`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L695) |
| `commands` | [`delete_skill_backup`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L696) |
| `skill_backup_usage` | [`skill_backup_usage`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L697) |
| `commands` | [`upsert_skill_repo`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L698) |
| `commands` | [`inspect_skill_repo`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L699) |
| `commands` | [`delete_skill_repo`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L700) |
| `commands` | [`open_external_url`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L701) |
| `commands` | [`repair_shortcuts`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L702) |
| `commands` | [`check_update`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L703) |
| `commands` | [`skip_update_version`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L704) |
| `commands` | [`perform_update`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L705) |
| `commands` | [`download_update`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L706) |
| `commands` | [`load_watcher_state`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L707) |
| `commands` | [`set_watcher_enabled`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L708) |
| `commands` | [`set_watcher_start_minimized`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L709) |
| `commands` | [`set_watcher_start_codex`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L710) |
| `commands` | [`set_watcher_start_codex_on_open`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L711) |
| `commands` | [`load_relay_proxy`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L712) |
| `commands` | [`load_relay_proxies`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L713) |
| `commands` | [`set_relay_proxy`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L714) |
| `commands` | [`load_relay_feature`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L715) |
| `commands` | [`set_relay_feature`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L716) |
| `commands` | [`load_auto_takeover_state`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L719) |
| `commands` | [`take_over_codex_now`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L720) |
| `commands` | [`pause_auto_takeover_for_instance`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L721) |
| `commands` | [`load_claude_auto_takeover_state`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L723) |
| `commands` | [`set_claude_auto_takeover`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L724) |
| `commands` | [`take_over_claude_now`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L725) |
| `commands` | [`pause_claude_auto_takeover_for_instance`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L726) |
| `commands` | [`read_latest_logs`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L727) |
| `commands` | [`clear_logs`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L728) |
| `commands` | [`scan_agent_cache`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L729) |
| `commands` | [`clean_agent_cache`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L730) |
| `commands` | [`copy_diagnostics`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L731) |
| `commands` | [`export_settings`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L732) |
| `commands` | [`preview_import_settings`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L733) |
| `commands` | [`set_settings_path`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L734) |
| `commands` | [`reset_settings_path`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L735) |
| `commands` | [`reset_settings`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L736) |
| `commands` | [`relay_status`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L737) |
| `commands` | [`read_relay_files`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L738) |
| `commands` | [`check_env_conflicts`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L739) |
| `commands` | [`check_relay_environment`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L740) |
| `commands` | [`remove_env_conflicts`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L741) |
| `commands` | [`save_relay_file`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L742) |
| `commands` | [`write_diagnostic_event`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L743) |
| `commands` | [`backfill_relay_profile_from_live`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L744) |
| `commands` | [`list_context_entries`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L745) |
| `commands` | [`read_live_context_entries`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L746) |
| `commands` | [`sync_live_context_entries`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L747) |
| `commands` | [`upsert_context_entry`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L748) |
| `commands` | [`apply_context_entry`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L749) |
| `commands` | [`delete_context_entry`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L750) |
| `commands` | [`parse_mcp_entry`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L751) |
| `commands` | [`inspect_mcp_startup`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L752) |
| `commands` | [`build_mcp_entry`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L753) |
| `commands` | [`preview_mcp_servers_json`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L754) |
| `commands` | [`import_mcp_servers_json`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L755) |
| `commands` | [`extract_relay_common_config`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L756) |
| `commands` | [`test_relay_profile`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L757) |
| `commands` | [`diagnose_relay_profile`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L758) |
| `commands` | [`test_stepwise_settings`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L759) |
| `commands` | [`fetch_relay_profile_models`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L760) |
| `commands` | [`probe_relay_billing`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L761) |
| `commands` | [`switch_relay_profile`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L762) |
| `commands` | [`apply_relay_injection`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L763) |
| `commands` | [`apply_pure_api_injection`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L764) |
| `commands` | [`clear_relay_injection`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L765) |
| `lib` | [`manager_exit_app`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L766) |
| `lib` | [`manager_hide_to_tray`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L767) |
| `lib` | [`update_tray_labels`](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src-tauri/src/lib.rs#L768) |

## 复查方法

使用 Node.js 22 以上，在本目录运行下面的命令。第二个参数指向含 v2.9.12 标签的官方仓库本地副本。脚本只读取上游 Git 对象，校验提交与多组注册表后重新生成本页。

```powershell
node .\build-index.mjs "D:\path\to\CodexPlusPlus"
```

资料来自 [CodexPlusPlus](https://github.com/BigPizzaV3/CodexPlusPlus) 的公开源代码与项目文档。标识、标题和页面说明归上游项目，遵循其 [许可证](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/LICENSE)。本页不包含本机请求正文、账号、Key 和端点。
