---
title: "自己动手构建：一个循环，然后一次加一种机制"
---

# 自己动手构建

**顿悟点。** 智能体 = 模型 + 框架。模型做决定；框架给它双手、眼睛和边界。中心的循环永远不变。本站的每一个构建模块，都是你在这个循环*周围*添加的一样东西。

## 循环，大约 20 行

```python
import anthropic, subprocess

client = anthropic.Anthropic()
MODEL = "claude-sonnet-5-5"
TOOLS = [{
    "name": "bash",
    "description": "Run a shell command and return its output. Use it to read files, list folders and run tests.",
    "input_schema": {"type": "object", "properties": {"command": {"type": "string"}}, "required": ["command"]},
}]

def run(tool, args):
    if tool == "bash":
        out = subprocess.run(args["command"], shell=True, capture_output=True, text=True, timeout=60)
        return (out.stdout + out.stderr)[-4000:]

def agent(goal):
    messages = [{"role": "user", "content": goal}]
    while True:                                   # 模块 1：循环
        reply = client.messages.create(model=MODEL, max_tokens=4000, tools=TOOLS, messages=messages)
        messages.append({"role": "assistant", "content": reply.content})
        calls = [b for b in reply.content if b.type == "tool_use"]
        if not calls:                             # 由模型决定何时完成
            return reply.content[-1].text
        messages.append({"role": "user", "content": [
            {"type": "tool_result", "tool_use_id": c.id, "content": run(c.name, c.input)} for c in calls
        ]})

print(agent("How many Python files are in this folder, and which is largest?"))
```

在一个临时文件夹里运行它。它之所以能工作，是因为决定下一步做什么的是模型，而不是你的代码。注意：一个工具加一段好的描述就足以起步，这和 Claude 3.5 Sonnet 仅凭 bash 和编辑器就在 SWE-bench 上达到 49% 是同一个道理。

## 然后一次添加一种机制

每一行都是对上面循环的一次添加。\"课程\"一栏指向 [learn-claude-code](https://github.com/shareAI-lab/learn-claude-code)，每一步都有可运行的代码，提供中英文。

| 添加什么 | 循环中改变了什么 | 模块 | 课程 |
|---|---|---|---|
| 更多工具 | 在 `TOOLS` 中加一项，在 `run` 中加一个分支 | 2 | s02 |
| 权限检查 | 在 `run` 之前问\"这可逆吗？\"，不可逆就停下等人 | 8 | s03 |
| 钩子 | 在每次工具调用前后调用你自己的函数，不改动循环本身 | 8 | s04 |
| 待办清单 | 给模型一个工具，用来写下并更新它的计划 | 11 | s05 |
| 子智能体 | 一个工具，用全新的 `messages` 列表启动新的 `agent()`，只返回它的答案 | 6 | s06 |
| 技能 | 一开始只列出技能名称和描述；模型需要时才加载技能文件 | 4 | s07 |
| 压缩 | 当 `messages` 变长时，总结较早的轮次 | 3 | s08 |
| 记忆 | 启动时读取记忆文件；给模型一个写记忆的工具 | 5 | s09 |
| 任务系统 | 带状态和依赖关系的任务，存放在对话之外 | 6、11 | s10 |
| 后台工作 | 慢的工具在后台运行；循环稍后回来查看 | 1 | s11 |
| 定时 | 按计时器启动 `agent()` | 1 | s12 |
| 团队 | 多个智能体共享任务板和信箱 | 6 | s13 |
| MCP | 从外部服务器发现工具，而不是写死在代码里 | 2 | s14 |
| 检查者 | 在停止之前，由第二个智能体判断目标是否真的达成 | 7、10 | s17 |

## 三个能带来顿悟的练习
1. **删掉描述。** 把 bash 工具的描述改成只有\"bash\"，再跑同一个目标。看它变差。*工具即接口（模块 2）。*
2. **加一个子智能体。** 写一个工具，用 `agent()` 处理一个子问题。对比有无子智能体时主 `messages` 列表的长度。*上下文预算（模块 3 和 6）。*
3. **加一个检查者。** 返回之前，再调用一次问\"这个答案经过验证了吗？是或否，并说明原因\"。统计它抓到错误的次数。*验证（模块 7）。*
