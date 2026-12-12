---
title: "社区最好的 Claude 仓库教了什么，以及本站从中吸收了什么"
---

# 社区

**我是如何挑选的。** 我从一份按星标数排列的 Claude 相关 GitHub 仓库前 100 名公开榜单开始（[Github-Ranking-AI](https://github.com/yuxiaopeng/Github-Ranking-AI/blob/main/Top100/Claude.md)，2026 年 11 月 8 日快照），保留那些持续更新、讲解 Claude 如何工作或如何用它构建的仓库，并逐一阅读。星标数来自该快照。这些是社区项目，不是 Anthropic 的，其中一些数据是项目方自己报告的。

**我刻意排除了什么。** 榜单前列有几个仓库公开泄露的系统提示词。我没有使用它们。它们不是本站应有的来源；本站的内容来自 Claude 能第一手展示的东西，以及 Anthropic 和社区公开发布的资料。

## 仓库列表

| 仓库 | 星标 | 它教什么 | 模块 |
|---|---|---|---|
| [anthropics/claude-code](https://github.com/anthropics/claude-code) | 15.5 万 | 官方更新日志：演化页面的来源 | 全部 |
| [shareAI-lab/learn-claude-code](https://github.com/shareAI-lab/learn-claude-code) | 8 万 | 用 17 课从零构建一个类似 Claude Code 的框架，每课围绕一个不变的循环增加一种机制。提供英文、中文和日文。 | 1–11 |
| [multica-ai/andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills) | 23.1 万 | 一份简短的 CLAUDE.md，四条原则：先思考再写代码、简单优先、外科手术式修改、目标驱动执行 | 9、7 |
| [shanraisshan/claude-code-best-practice](https://github.com/shanraisshan/claude-code-best-practice) | 6.9 万 | 命令 → 智能体 → 技能 的编排模式，以及 84 条技巧 | 6、4 |
| [garrytan/gstack](https://github.com/garrytan/gstack) | 14.1 万 | 把完整的生产循环做成技能：设计文档、计划评审、构建、代码审查、QA、发布。由一个协调者指挥并行小组（他们报告 PR 数量提升到 3.0 倍） | 6、7、11 |
| [affaan-m/ECC](https://github.com/affaan-m/ECC) | 29.9 万 | 框架优化：带置信度评分学习\"直觉\"，再聚合成技能 | 10、4 |
| [thedotmack/claude-mem](https://github.com/thedotmack/claude-mem) | 11.5 万 | 基于钩子的记忆：捕获每次工具调用、压缩，并在下个会话注入相关部分 | 5、8 |
| [NousResearch/hermes-agent](https://github.com/NousResearch/hermes-agent) | 26.2 万 | 闭环学习：智能体在完成困难任务后自己写新技能，并在使用中不断改进 | 10、4 |
| [luongnv89/claude-howto](https://github.com/luongnv89/claude-howto) | 4.7 万 | 一条可视化、可直接复制的路线，周末学会 Claude Code | 4、5 |
| [anthropics/claude-cookbooks](https://github.com/anthropics/claude-cookbooks) | 5.4 万 | 官方笔记本：可运行的 API 用法示例 | 2、3 |
| [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official) | 4.6 万 | Anthropic 审核过的插件目录 | 4 |
| Graphify、codegraph、Understand-Anything | 7.7 万–14.4 万 | 把代码库或文档变成智能体可以查询的知识图谱 | 3、5 |

## 审视：本站缺了什么

1. **没有\"自己动手构建\"。** learn-claude-code 的洞见是：循环从不改变，每一项能力都是围绕它添加的一种机制。本站讲解了构建模块，却从没让你亲手搭一个。**已新增：**[自己动手构建](./build)页面，包含一个最小循环和逐课对应表。
2. **没有端到端的生产工作流。** gstack 和 best-practice 展示了从想法到发布 PR 的完整路径。本站有构建模块，却没有装配线。**已新增：**[生产手册](./playbook)页面。
3. **自我进化只有 Anthropic 的视角。** 社区有三种行之有效的做法，对比见下文。
4. **\"按需加载\"缺少知识图谱。** 前 30 名中有三个仓库把资料变成可查询的图谱，这和 BrainBank 的 2000 多个关联是同一个思路。这是连接你两个网站的直接桥梁。

## 社区让智能体自我进化的三种方式

| 方式 | 如何运作 | 例子 | 对应的 Anthropic 思路 |
|---|---|---|---|
| 先全部记录，再压缩 | 钩子记录每次工具调用；后台程序压缩，并在下个会话注入相关内容 | claude-mem | 对话记录加记忆笔记 |
| 小处学习，大处升级 | 小的\"直觉\"随时间积累置信度；强的被聚合成技能 | ECC | 通过\"做梦\"把笔记向上提升 |
| 自己写技能 | 完成困难任务后，智能体写一个新技能，并在每次使用时改进 | Hermes | 技能即打包的专业知识 |

**顿悟：** 三种方式都让注入层保持很小，把细节推到按需加载的文件里。这与 Anthropic 削减 80% 提示词的原则一致，是各自独立得出的。
