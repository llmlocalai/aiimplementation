---
title: "Build it yourself: one loop, then one mechanism at a time"
---

# Build it yourself

**The aha.** An agent is a model plus a harness. The model decides; the harness gives it hands, eyes and limits. The loop at the center never changes. Every building block on this site is one thing you add *around* that loop.

## The loop, in about 20 lines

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
    while True:                                   # block 1: the loop
        reply = client.messages.create(model=MODEL, max_tokens=4000, tools=TOOLS, messages=messages)
        messages.append({"role": "assistant", "content": reply.content})
        calls = [b for b in reply.content if b.type == "tool_use"]
        if not calls:                             # the model decides when it's done
            return reply.content[-1].text
        messages.append({"role": "user", "content": [
            {"type": "tool_result", "tool_use_id": c.id, "content": run(c.name, c.input)} for c in calls
        ]})

print(agent("How many Python files are in this folder, and which is largest?"))
```

Run it on a scratch folder. It works because the model, not your code, decides what to do next. Notice one tool and one good description is enough to start, the same lesson as Claude 3.5 Sonnet reaching 49% on SWE-bench with only bash and an editor.

## Then add one mechanism at a time

Each row is one addition to the loop above. The lesson column points to [learn-claude-code](https://github.com/shareAI-lab/learn-claude-code), which has runnable code for each step, in English and Chinese.

| Add this | What changes in the loop | Block | Lesson |
|---|---|---|---|
| More tools | Add an entry to `TOOLS` and a branch in `run` | 2 | s02 |
| A permission check | Before `run`, ask "is this reversible?" and stop for a human if not | 8 | s03 |
| Hooks | Call your own functions before and after each tool, without touching the loop | 8 | s04 |
| A todo list | Give the model a tool to write and update its plan | 11 | s05 |
| Subagents | A tool that starts a new `agent()` with a fresh `messages` list and returns only its answer | 6 | s06 |
| Skills | List skill names and descriptions up front; load a skill's file only when the model asks | 4 | s07 |
| Compaction | When `messages` gets long, summarize older turns | 3 | s08 |
| Memory | Read a memory file at start; give the model a tool to write it | 5 | s09 |
| A task system | Tasks with status and dependencies, stored outside the conversation | 6, 11 | s10 |
| Background work | Slow tools run in the background; the loop checks back later | 1 | s11 |
| Schedules | Start `agent()` on a timer | 1 | s12 |
| Teams | Several agents with a shared task board and mailboxes | 6 | s13 |
| MCP | Discover tools from external servers instead of hard-coding them | 2 | s14 |
| A checker | A second agent decides whether the goal is really met before stopping | 7, 10 | s17 |

## Three exercises that create the aha
1. **Remove the description.** Change the bash tool's description to just "bash" and run the same goal. Watch it get worse. *Tools as interfaces (block 2).*
2. **Add a subagent.** Make a tool that runs `agent()` for a sub-question. Compare how long the main `messages` list gets with and without it. *Context budget (blocks 3 and 6).*
3. **Add a checker.** Before returning, ask a second call "is this answer verified? yes or no, and why." Count how often it catches a mistake. *Verification (block 7).*
