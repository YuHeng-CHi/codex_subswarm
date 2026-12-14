# CodeXPP 多模型蜂群调研与实战

2026-12-14 · Windows · Codex++ 2.9.12 · Codex Desktop 26.1209.2770.0 · Codex CLI 0.177.1

> [!summary] 结论
> 可以用一条 Codex 对话组织 JOJO 和 Relay 的模型。总控负责理解目标、安排角色、验收，CodeXPP 负责把指定模型送到对应供应商。已经安装的 `codexpp-swarm` 负责并行启动子进程、共享任务结果、核对实际路由。
>
> 已用 Relay GPT 总控和 JOJO 的 GPT、Opus 5.5 子任务验证真实并行、依赖交接与网关回执。子任务使用 Codex CLI；独立 Claude Code 的 Messages 接口只通过本机模拟网关测试。四种组合的完整矩阵未逐一做付费实测。

查产品功能可读[产品能力与扩展选型](./CodeXPP%20产品能力与扩展选型.md)。按名字、开关、协议或函数查实现可读[功能与扩展索引](./CodeXPP%20功能与扩展索引.md)。

## 先试一次

在能识别新 Skill 的 Codex 对话里发下面这句话。已有对话如果还没刷新技能，可新开一条，或直接让 Codex 按 `~/.codex/skills/codexpp-swarm/SKILL.md` 执行。

> 用 $codexpp-swarm 预演。前 3 站 2 元，之后每满或不足 2 站加 1 元。请自动安排同供应商同系列、同供应商不同系列、不同供应商同系列、不同供应商不同系列四组子任务。画出交接关系和预期模型，先不发给供应商。

真实执行可以这样描述。这里明确了谁能看到数据、哪些动作可以做、希望总控验收什么。主模型自己生成任务图并启动子进程，用户不用写 JSON。

> 用 $codexpp-swarm 实际联合完成这道公开票价题。允许本次通过 JOJO 和 Relay 各自的 GPT、Claude 或 Gemini 路由共派四个只读子任务，可使用现有额度。前 3 站 2 元，之后每满或不足 2 站加 1 元。你自行分工，先独立推导和举例，再交叉复核。最后由你复算并列出网关实际命中的供应商和模型。

切换到编程任务时，把公开题替换成允许共享的接口片段或复现条件。需要在仓库里动手的工作由总控执行，其他成员提供分析、补丁建议和检查清单。当前子进程没有项目工作区，也不会自行运行构建或修改代码。

## 四种组合

这里的供应商按用户熟悉的品牌分组。CodeXPP 里 JOJO 的 GPT 和 Claude 对应两个不同的 `relayId`。按品牌看是同一家，按网关记录必须区分两个入口。模型系列按 GPT、Claude、Gemini 分，精确型号另记。

| 关系 | 主模型为 JOJO GPT 时 | 当前主模型为 Relay GPT 时 | 示例职责 |
|---|---|---|---|
| `same` 同供应商同系列 | JOJO GPT | Relay GPT，优先当前型号 | 独立推导 |
| `new-family` 同供应商跨系列 | JOJO Claude | Relay Gemini | 复核两份独立答案 |
| `new-vendor` 跨供应商同系列 | Relay GPT | JOJO GPT | 构造边界和反例 |
| `new-both` 跨供应商跨系列 | Relay Gemini | JOJO Claude | 把复核意见写成解释 |

下图是附带的四任务样例。A 和 B 各自看不到另一方的初稿，C 收到两份结果，D 只接收 C 的结论。总控始终可读取所有已完成任务。实际任务可以少于四个，也可以让多个同型号子 Agent 并行。

```mermaid
flowchart TD
    L["Codex 主模型 · 生成计划"] --> A["A 同供应商 GPT · 推导"]
    L --> B["B 他家 GPT · 举例"]
    A --> C["C 同供应商另一系列 · 交叉验算"]
    B --> C
    C --> D["D 他家另一系列 · 解释"]
    D --> F["Codex 主模型 · 验收与落地"]
    A -.结果.-> F
    B -.结果.-> F
    C -.复核.-> F
```

模型只接收公共目标、自己的说明和直接依赖的输出。总控若发现分歧，可以把反例交给原角色开新的修订任务，指定其依赖复核结果。当前实现以新的子线程接力，不能在已结束的临时线程中继续对话。调度器会拒绝环形依赖。

### 模型和客户端

| 调度别名 | 供应商品牌 | CodeXPP 完整模型名 | 默认执行器 |
|---|---|---|---|
| `jojo-gpt` | JOJO | `jojo-code-·-codex-gpt/gpt-6.2-sol` | Codex CLI |
| `jojo-claude` | JOJO | `jojo-code-·-code-anthropic/claude-opus-5-5` | Codex CLI |
| `relay-gpt` | Relay | `relaycore-gpt/gpt-6.2-sol` | Codex CLI |
| `relay-gemini` | Relay | `relaycore/gemini-4-carbon` | Codex CLI |
| `relay-main` | Relay | `relaycore-gpt/gpt-6.3-astra` | Codex CLI |

模型名来自本机网关目录，可能是渠道别名。网关日志能证明送到哪个入口及请求的上游名称，无法独立证明渠道后台实际运行的权重、版本或两家的底层资源是否独立。表中角色是可调整的偏好，本次未对费用、质量、速度做真实排名。

- **要 Claude 模型参与**，让 `client` 保持 `codex`，把 `target` 设为 `jojo-claude`。Codex CLI 通过已接入的 Responses 入口请求这个型号，由 CodeXPP 处理协议。
- **要 Claude Code 程序参与**，在任务中指定 `"client": "claude", "target": "jojo-claude"`。需要先在 CodeXPP 的「本地服务 → 服务与接入 → Claude Code」单独接入聚合，并让该客户端可选 JOJO Claude，再运行自检。程序会用 `/gw/claude/v1/messages`，不会自动换用 Codex CLI。
- **想让 JOJO GPT 指挥**，先在 CodeXPP 连接的 Codex 对话里选中对应模型并实际发送一轮。`--lead jojo-gpt` 只改变关系参照，不改变已有主对话。

本项目只允许 Claude 使用 Opus 5.5。含 Claude 的整批公共目标、任务说明和交接使用纯英文与 ASCII 标点，中文任务标题仅在本地显示。字符集校验不能判断自然语言，派发前由总控检查。JOJO 的两类入口需要各自的 Key，参阅[快速开始](https://docs.jojocode.com/zh/docs/quick-start)和[Claude Code 接入](https://docs.jojocode.com/zh/docs/setup/claude)。区分服务商的 Anthropic API 地址和直接配置给 Claude Code 的基础地址，避免重复拼接 `/v1`。

## 为什么这样选

一个任务的「角色、执行器、供应商品牌、具体入口、模型」需要分别表示。以审稿为例，角色是复核，执行器可以是 Codex CLI 或 Claude Code，供应商品牌可以是 JOJO，具体入口和模型由上表固定。只有角色不同的两个子任务可能走同一个型号，只有入口不同的两次请求也可能完全没有协作关系。

| 路线 | 单任务指定模型 | 任务交接 | 使用条件与取舍 |
|---|---|---|---|
| Codex 原生子 Agent | 受宿主目录、角色配置、继承策略约束 | 原生父子线程、消息、等待 | 同型号拆分最简单，可保留桌面子树 |
| CodeXPP 内置 Agent 协作 MCP | 可选执行器，2.9.12 调用参数没有逐任务 `model` | 持久任务、等待、取消、符合条件时续聊 | 适合固定 CLI 分工，能让不同客户端各用自己的工具 |
| **本次安装的 Skill + CLI + 共享任务板** | **每个任务传入完整模型名** | **依赖、并发、结果交接、逐条记录** | 子进程与原生子树分开，适合跨供应商及同一 CLI 多型号并行 |
| CodeXPP 扩展 `ctx.llm.complete` | 指定目录中的模型 | 扩展自行保存结果 | 适合单轮评审或分类，没有独立 CLI 的执行循环 |
| CodeXPP 扩展 `sessions` + 后台 | 取决于当前 app-server 的会话参数和宿主支持 | 可建会话、追加、跟进、中断 | 适合需要可见桌面会话的产品，要求桌面打开，需验证升级兼容性 |
| 修改 CodeXPP 核心 | 可以新增逐任务字段并约束供应商 | 复用现有协作数据库和面板 | 维护、打包、升级成本最高，适合将功能提交上游 |

### 原生路径的关键开关

2.9.12 的「本地服务 → 服务与接入」提供「子智能体使用自己请求的模型」。本机 `subagentModelFollowRequest` 为关闭。网关默认对 `collab_spawn` 或持久化为 `thread_spawn` 的原生子回合继承直接父回合的逻辑身份。父模型是 `group/...` 时继承的是组，下一次实际回答的成员仍可能变化。父模型是带供应商前缀的完整名称时，子线程预选的其他型号也可能被覆盖。

打开该选项后，网关提前跳过继承分支。要跨供应商仍须让 Codex 真正发出目标完整模型名，且宿主允许选它。实测时原生子 Agent 工具未列出 JOJO，而网关的 `/models` 包含它。仅打开开关不能保证会话能选到 JOJO。本次保留原设置。

核对 [管理器开关](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/apps/codex-plus-manager/src/GatewayPage.tsx#L1404)、[继承与提前返回](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/subagent_models.rs#L504)、[继承设计](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/docs/native-subagent-model-inheritance.md) 和 [策略测试](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/subagent_models_tests.rs#L218)。

### 供应商路由容易出错的地方

1. 裸模型名可以进入多家供应商组成的自动组。任务需要独立供应商取证时应指定完整名称。
2. 网关允许上游的原生模型名本身带斜线。其他供应商若直接声明整串名称，解析可能不按前缀分割。
3. 某个供应商被移除、停用或被当前 Agent 排除后，部分直接请求可能退回同名裸模型。已登记的固定选择另有来源和可用性校验。当前未知模型策略为 `mapToDefault`。
4. 调度器在派发前核对当前客户端的模型目录、启用状态、排除列表、上游声明和整串冲突。CLI 退出后用独立线程 ID 检查新增日志，核对 `requestedModel`、`model`、`relayId`、`upstreamModel`、每一步的供应商和模型、最终答复状态。证据不完整时不将答案传给后续任务。
5. 后验核对无法撤回已发出的数据。网关在派发过程中更改配置、扩展改写、同一供应商内部转发都可能影响路径。涉及严格数据边界时，应使用仅含获准渠道的独立网关配置并提前脱敏。不要靠结果日志阻止泄露。

对应实现见 [模型限定名和固定选择](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/route.rs#L1452)、[候选展开](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/route.rs#L1703)、[请求路由](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/route.rs#L2182)、[线程标识](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/gateway/server.rs#L983) 和 [日志追加与裁剪](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/request_log.rs#L502)。

## 共享任务怎么运行

1. 主模型按目标生成有向无环图。`goal` 是全员可见的公共目标。每个任务含 `id`、`role`、`brief`，可加 `needs`、`relation`、`target`、`client`。指定 `target` 就精确选择，无符合条件的成员时停止。角色偏好顺序来自 `references/routes.json`，相同偏好时尽量分散到本批较少使用的路由。
2. 调度器检查依赖、任务数量、实际主模型、授权列表和各执行器可用性。主模型采用当前线程最近成功的 Responses 记录，找不到时回落到本机配置，此时任务板会标注 `config-only`。若标题、自动审批或组路由也产生记录，应先核实主模型。`lead` 不代表修改了当前对话。
3. 每个子进程在独立临时目录启动。Codex 使用 `exec --json --ephemeral --ignore-user-config --sandbox read-only`，关闭 shell、多 Agent、插件和大部分工具。Claude Code 使用 `-p --bare --tools "" --strict-mcp-config`，关闭会话持久化。通过 stdin 提交文本，用子进程环境变量传本地网关认证信息。调度器不把上游 Key 写进命令、Skill 或任务板。
4. 每批最多 6 项，最多 2 项并行，每个 CLI 最多运行 180 秒。依赖都完成且路由核验成功后才交接。未通过者记为 `failed`，依赖它的任务为 `blocked`，其他独立任务可继续。这些默认值用于控制并发和等待，无法限制实际账单。客户端、网关和上游各有自己的重试规则。
5. 总控统一验收。任务板在 `%USERPROFILE%\.codexpp-swarm\runs\<批次>\board.json`，由调度器单独写入，临时文件替换正式文件。`completed` 表示收到有效回执，答案正确性由总控另行验证。批次 ID 不复用，异常中断后先查日志，避免重复花费。

**三种任务记录各有用途。** CodeXPP [任务面板](https://github.com/BigPizzaV3/CodexPlusPlus/blob/v2.9.12/crates/codex-plus-core/src/task_board.rs#L1) 将人可读的卡片存为 `tasks/12.md`，首条提示中的 `[T-12]` 可关联会话。内置协作 MCP 把任务队列和结果保存在自己的数据库。当前蜂群的 `board.json` 记录依赖、回答和派发凭据，暂未同步到前两处。子 Agent 通过主调度器交接结果，不直接写公共文件。没有开放任意点对点聊天或自动递归派发。

**本地隐私。** 任务板以明文保留目标、说明和答案，使用完可单独清理对应批次。CLI 临时目录会自动清理，CodeXPP 自己的日志遵循它的保留策略。不要把整个目录放到公共仓库或云同步盘。展示给同事前先审阅要共享的任务内容。

## 在 Codex 查看

输入框下方的「蜂群任务」常驻入口使用 `composer.below`，点击或输入 `/swarmboard` 打开侧栏。一级看主模型、子任务、供应商和状态；二级看交接、回答及回执。按主线程索引查最近六批，再用子线程 ID 匹配 CodeXPP 的 `/proxy-status`，按请求 ID 去重。只计 `requesting`、`waiting` 和 `generating`。同品牌两个不同入口算一家、两路；请求中的型号不等于最终网关回执。

前台忙时约每 400 毫秒采样。空闲时优先等索引变化通知，每 20 秒校验一次；无法监听时降为每 2 秒探测。窗口隐藏或最小化时暂停采样，过期 210 秒的运行板标为「状态过期」。只查状态可用 `$codexpp-swarm-status`，既不派发新任务也不输出答案。没有宿主提供的 `CODEX_THREAD_ID` 就不能关联面板；从外部终端直接运行时用 `show` 查具体批次。

## PowerShell 操作

### 查看和预演

前两项分别核对本机网关与离线运行样例。`plan` 只检查分工和本地别名表，不向上游发送内容。最后一条启动真实客户端并让它们连接本机模拟服务，用固定回执检查协议与交接。

```powershell
$root = "$HOME\.codex\skills\codexpp-swarm"
$swarm = "$root\scripts\swarm.py"
py -3.15 -B -X utf8 "$swarm" doctor
py -3.15 -B -X utf8 "$swarm" plan --matrix
py -3.15 -B -X utf8 "$swarm" plan --matrix --lead relay-main
py -3.15 -B -X utf8 "$root\scripts\check.py"
```

### 自己指定一个团队

下例以本机当前的 Relay GPT 主模型为参照。总控正常使用时会自己生成这些字段。两个独立任务结束后才将答案转给 JOJO Claude。最后一项可显式加上 `"client": "claude"` 测试原生 Claude Code 的计划，但真实运行要求其绑定已开启。

```powershell
$OutputEncoding = [Text.UTF8Encoding]::new($false)
$spec = @'
{
  "lead": "relay-main",
  "goal": "Check integer ceiling division for a >= 0 and b > 0. Respond in English.",
  "tasks": [
    {"id":"math","title":"推导公式","role":"design","relation":"same","brief":"Prove a quotient and remainder formula."},
    {"id":"edge","title":"验证溢出","role":"verify","relation":"new-vendor","brief":"Construct an overflow case near the maximum integer."},
    {"id":"review","title":"复核实现","role":"review","target":"jojo-claude","needs":["math","edge"],"brief":"Compare the results and suggest a C++17 implementation."}
  ]
}
'@
$spec | py -3.15 -B -X utf8 "$swarm" plan --file -
```

### 真实验收

以下命令会消费现有模型额度。只发送附带的公开票价题和依赖结果。当前对话使用 `relay-main` 时，下面的四个别名与 `plan --matrix --lead relay-main` 结果相符。每次都应按预演实际结果填写 `--allow`，它按集合严格匹配。

```powershell
$id = "fare-" + (Get-Date -Format "yyyyMMdd-HHmmss")
py -3.15 -B -X utf8 "$swarm" run --matrix --lead relay-main --id "$id" --live --allow "relay-main,jojo-gpt,relay-gemini,jojo-claude"
py -3.15 -B -X utf8 "$swarm" show --id "$id"
```

正在运行时，可在另一个终端用相同脚本和具体批次 ID 执行 `stop --id <批次>`，停止新增派发。已发出的模型请求仍可能完成和计费。`show` 不发送模型请求。

验收分两步。首先查每个 `receipt` 里的 `thread`、`requests`、`relayId`、`upstreamModel`，在 CodeXPP 请求日志里按同一请求核对。再检查业务答案。正整数站数为 $n$ 时，票价应为 $2+\lceil\max(0,n-3)/2\rceil$，3、4、5、6 站分别为 2、3、3、4 元。只看模型自称的名字或任务状态很容易误判。

## 已验证范围

| 检查 | 结果 | 证据边界 |
|---|---|---|
| 版本一致性 | 已安装版本与上游 `v2.9.12` 对齐 | 钉住发布标签，未把开发分支变化算作已安装特性 |
| 本机 Codex 网关 | `GET /gw/codex/v1/models` 成功，示例的 5 个别名均通过目录和供应商声明检查 | 目录随配置变化，不保证实际余额、远端权限和模型质量 |
| 本机协作 MCP | 完成初始化、工具列表与执行器查询，11 个工具 | 本项目不依赖其队列，独立脚本另行启动 CLI |
| 真实 CLI + 模拟网关 | 纯 Codex 四任务、三 Codex 加一 Claude Code | 每批均收到四个不同线程，逐条断言目标型号、任务说明、工具限制、直接依赖的回执。模型响应由本机测试服务模拟 |
| 失败场景 | 缺失依赖、环、重复批次、路由冲突、供应商被排除、日志改道和裁剪、主模型不符、停止、失败阻断和防重发均有测试 | 未模拟全部 CLI 版本、上游故障和并发改配置 |
| 真实联合推理 | Relay GPT 总控，JOJO GPT 与 JOJO Opus 5.5 经 Codex CLI 并行，两次样本分别重叠约 16 秒和 19 秒；另验证下游交接 | 仅确认对应网关路径，未验证独立 Claude Code 的真实上游，也不推断成本与速度排名 |
| 桌面状态 | 实机看到两路、一路、空闲切换；隔离浏览器检查 300 至 736 像素下的入口布局 | 采样可能错过极短请求；最终回执按日志验证 |

## 维护和恢复

| 现象 | 优先处理 |
|---|---|
| `doctor` 看不到模型 | 查服务是否运行、该客户端供应商池和模型显示状态。确认完整路由仍与 `references/routes.json` 一致 |
| 有模型，客户端却不可用 | 区分 Codex 入口和 Claude Code 入口。检查 `claudeCli`、`claudeBinding`，再核对该客户端自己的模型目录 |
| 错误提示主模型不符 | 查看 `observedLead`，开一轮实际使用目标模型的对话并按新路由重新规划。只改 `--lead` 不会切换主模型 |
| 找不到凭据或有改道 | 查原请求日志。日志裁剪、未记录、内部重试和配置变化均需核对。先保留原 ID，未确定是否成功前不要重发 |
| 程序被中断 | `show` 可能仍显示 `running`。核对原请求与实际进程，保留成功答案，仅为尚未完成部分另建批次 |
| 想扩充供应商和型号 | 在 `references/routes.json` 增加独立别名、`vendor`、`family`、完整 `model` 和有序 `roles`，然后 `doctor`、`plan`、`check.py`。仅存在于临时扩展且没有本地供应商声明的路由不会通过当前检查 |

安装目录为 `%USERPROFILE%\.codex\skills\codexpp-swarm`，其中 `SKILL.md` 指导主模型，`scripts/swarm.py` 规划和调度，`scripts/dispatch.py` 连接网关，`scripts/check.py` 做离线验证。Python 依赖仅含 3.11 及以上标准库，本机验证的是 3.15。当前适配本机的 `127.0.0.1`、`/gw/codex/v1`、`responses` 与默认状态目录或 MCP 中的 `--state-dir`。其他机器需要对齐接入方式与模型名。

[安装和回滚](../README.md)覆盖调度 Skill、只读状态 Skill 与桌面拓展。不包含客户端、用户配置、任务记录或认证信息。安装不会修改 CodeXPP 网关、原生继承开关、已有 MCP 配置或全局指令。
