---
name: codexpp-swarm-status
description: "只读查看 CodeXPP 蜂群正在并行调用的供应商和模型、子任务交接及回执。适用于谁在跑、任务卡在哪里、状态不对或怀疑蜂群拖慢 Codex 时；不发起新任务。"
---

# 蜂群任务状态

在当前 Codex 线程的命令工具中，用 Python 3.11+ 运行本 Skill 下的 `scripts/status.py` 一次。例：`py -3.15 -I -B -X utf8 "$root/scripts/status.py"`，`$root` 为本 Skill 目录。依赖宿主的 `CODEX_THREAD_ID`，没有或不合法时停止，不能用最近的对话代替。只读本线程最近六批，不输出回答正文。不要启动 `run`、`--demo`、新 Agent 或改动网关。

- 先报告 `active` 中实际在途的请求数、品牌、请求型号和阶段。相同型号的两个请求算两路；同一品牌的多个入口不算多家。区分 JOJO 的 GPT 与 Anthropic 两个入口。未知品牌保留网关原名。`observed` 表示本次已取样，`unknown` 表示无法确认，不能当作零。`idle` 仅表示没有可核对的本线程在途子请求，不能代表全局。
- 再按需列出 `runs` 的批次、任务与 `needs`。`requested` 是计划，`verified` 是已完成的真实路由回执。`simulation` 不计真实调用。`running` 可能在准备或验收；`stale` 是超过有效期仍未更新，不能断言已失败或仍在计费。`blocked` 顺着依赖指出最早失败者，不要自行重发。用户要看回答时，引导至输入框下方「蜂群任务」或 `/swarmboard` 打开具体任务。
- 排查卡顿时，区分空闲 UI、正在运行的 CLI 和宿主渲染开销。按相同时间窗取进程 CPU 增量，记录当时操作；静态内存占用和累计 CPU 不能单独证明因果。无授权不停止进程、不改全局设置。状态命令不是监控服务，用户没要求持续监控就不轮询。
