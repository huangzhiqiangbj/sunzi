# Learnings Log

Corrections, knowledge gaps, and reusable best practices.

---

## [LRN-20260320-006] correction

**Logged**: 2026-03-20T16:18:00+08:00
**Priority**: high
**Status**: resolved
**Area**: docs

### Summary
K-12 AI 周报技能中的 Word 排版规则必须把“无项目符号、段首空两格、表格四号单倍行距”写成硬约束，并同步到导出脚本

### Details
用户指出当前 Word 文档存在三类明确偏差：一是 `事件`、`思考与启发` 等标签行前不应再出现项目符号或 `-`；二是“空两格”应理解为整段段首空两格，也就是标签前空两格，而不是标签后的正文再补空格；三是 Word 表格没有按要求使用 `仿宋`、`四号` 和 `1.0` 单倍行距。复盘后发现，问题不仅在 `SKILL.md` 的表达不够刚性，也在 `examples.md` 仍保留旧骨架，且 `scripts/export_frontier_report_docx.py` 会把 Markdown 的 `-` 渲染成 Word 项目符号，并把表格继续按正文 `28磅` 行距处理。

### Suggested Action
后续维护这类“Markdown + Word 导出”的周报技能时，必须同时更新三处：`SKILL.md` 写清硬规则，`examples.md` 改掉旧模板，导出脚本同步去掉项目符号并单独设置表格字体与行距；不要只改技能文字而忽略渲染实现。

### Metadata
- Source: user_feedback
- Related Files: .cursor/skills/k12-ai-education-frontier-weekly-report/SKILL.md, .cursor/skills/k12-ai-education-frontier-weekly-report/examples.md, scripts/export_frontier_report_docx.py
- Tags: correction, word-format, indentation, table-format, skill-update
- See Also: LRN-20260320-005

### Resolution
- **Resolved**: 2026-03-20T16:18:00+08:00
- **Commit/PR**: none
- **Notes**: 已同步更新技能说明、示例骨架和 Word 导出脚本，后续生成会默认避免项目符号、按段首缩进处理标签行，并把表格导出为四号单倍行距

---

## [LRN-20260320-005] correction

**Logged**: 2026-03-20T14:28:00+08:00
**Priority**: high
**Status**: resolved
**Area**: docs

### Summary
生成 K-12 AI 教育前沿周报 skill 时，表格、标题层级、重点案例编号、核心数据筛选和 Word 字体规则都需要更明确地收紧

### Details
用户对本次生成结果提出 5 点结构性修正：表格内容过满，应明显短于正文；Word 文档标题需使用黑体加粗、正文需使用仿宋；不应强行保留 `一、`、`1.1`、`3.2` 这类编号，尤其不能出现缺失同级标题时的孤立编号；重点案例部分应使用 `1、2、……` 进行分隔；`数据/证据` 应只保留事件中最值得关注的教育或 AI 核心数据，而不是把次要数字也一并写入。复盘后发现，现有 skill 对“正文句式”约束较强，但对“表格压缩度”“标题编号策略”“Word 样式”和“核心数据筛选优先级”的约束仍不够具体，因此模型容易沿用偏满、偏机械的旧骨架。

### Suggested Action
后续维护这类周报或简讯 skill 时，应同时在 `SKILL.md` 与 `examples.md` 中写清以下默认规则：表格只保留摘要信息，单元格写成短语或短句；标题默认不编号，缺失小节时不保留孤立编号；重点案例默认使用 `1. 2. 3.` 分隔；`数据/证据` 只写 `1-3` 个最值得关注的教育或 AI 核心数据；若导出 Word，标题用黑体加粗，正文和表格正文用仿宋

### Metadata
- Source: user_feedback
- Related Files: .cursor/skills/k12-ai-education-frontier-weekly-report/SKILL.md, .cursor/skills/k12-ai-education-frontier-weekly-report/examples.md
- Tags: skill-update, weekly-brief, word-format, table-design, heading-structure, correction
- See Also: LRN-20260320-004

### Resolution
- **Resolved**: 2026-03-20T14:28:00+08:00
- **Commit/PR**: none
- **Notes**: 已更新 `SKILL.md` 与 `examples.md`，补充表格简写、标题去编号、重点案例编号、核心数据筛选和 Word 字体规则

---

## [LRN-20260320-004] correction

**Logged**: 2026-03-20T13:59:48+08:00
**Priority**: high
**Status**: resolved
**Area**: docs

### Summary
生成 K-12 AI 教育周报简讯时，摘要、事件长度、启发展开和 `数据/证据` 的句式都要更明确约束，不能沿用过度简写的骨架

### Details
用户基于已生成的 `K-12教育科技与AI前沿周报简讯_20260312_20260320.md` 提出 5 点修正：`一、摘要部分` 只保留 `本期核心判断`，不再写 `1.2 关键数据速览`；各个事件介绍不能只写 1 句，默认应写成 2 句；`思考与启发` 不能只写 1 句，默认应展开为 2-3 句；不再单独设置 `风险边界` 字段；`数据/证据` 不能写成数字和名词堆砌的词组，必须写成能让读者直接看懂的完整句子。复盘后发现，原 skill 的正式骨架虽然没有写 `1.2 关键数据速览`，但示例文件仍保留了该结构，同时多个占位符仍使用“量化信息”“启发”等过于简短的提示，容易把输出拉回“短句堆砌”的旧风格。

### Suggested Action
后续凡是维护这类周报或简讯 skill，都应把篇幅、句式和字段形态直接写进 `SKILL.md` 和 `examples.md`：摘要只保留 `本期核心判断`；`事件/内容提炼` 默认 2 句；`思考与启发` 默认 2-3 句；`数据/证据` 默认 1-2 句完整句子；去掉独立 `风险边界` 字段，改用 `限制条件` 或 `待跟踪问题` 融入正文

### Metadata
- Source: user_feedback
- Related Files: .cursor/skills/k12-ai-education-frontier-weekly-report/SKILL.md, .cursor/skills/k12-ai-education-frontier-weekly-report/examples.md
- Tags: skill-update, weekly-brief, writing-structure, correction
- See Also: LRN-20260320-003

### Resolution
- **Resolved**: 2026-03-20T13:59:48+08:00
- **Commit/PR**: none
- **Notes**: 已同步更新 `SKILL.md` 与 `examples.md`，加入摘要简化、事件与启发句数、`数据/证据` 完整句要求，并移除独立 `风险边界` 字段

---

## [LRN-20260320-002] correction

**Logged**: 2026-03-20T11:18:32+08:00
**Priority**: high
**Status**: resolved
**Area**: docs

### Summary
生成中国区 K-12 教育科技与 AI 周报时，不能只围绕 `AI`、`中小学` 和地方教育局关键词建池，还要补扫中央顶层教育改革会议信号

### Details
用户指出“中央教育工作领导小组秘书组、教育部召开教育强国建设三年行动计划综合改革试点一周年座谈会”未进入抓取范围。复盘后发现，上一轮检索逻辑偏向 `K-12 + AI + 地方教育局/学校/产品落地`，更容易召回课程、教师培训、地方试点和产品更新类内容；而这类中央顶层会议往往使用 `教育强国`、`三年行动计划`、`综合改革试点`、`部署推进会`、`调研座谈会`、`阶段总结` 等表述，不一定携带明显的 `AI` 或 `中小学` 关键词，因此即使它会影响 K-12 的治理、资源配置和区域试点节奏，也可能在建池阶段被漏掉。

### Suggested Action
后续凡是中国区 K-12 教育科技与 AI 周报，除地方教育局补扫外，还必须增加一轮中央顶层教育改革信号补扫，重点覆盖 `中央教育工作领导小组秘书组`、`教育部党组`、`教育强国建设规划纲要`、`教育强国建设三年行动计划`、`综合改革试点`、`国家智慧教育平台`、`县中振兴`、`教师队伍建设` 等；对于不带 `AI` 明显关键词的中央会议，也要先入候选池再判断是否纳入

### Metadata
- Source: user_feedback
- Related Files: .cursor/skills/k12-edtech-ai-weekly-report/SKILL.md
- Tags: k12-weekly, central-policy-scan, correction, source-coverage
- See Also: LRN-20260319-003, LRN-20260319-002

### Resolution
- **Resolved**: 2026-03-20T11:18:32+08:00
- **Commit/PR**: none
- **Notes**: 已在 `.cursor/skills/k12-edtech-ai-weekly-report/SKILL.md` 中加入中央顶层教育改革信号补扫、用户点名条目优先核验和成稿前漏项回查规则

---

## [LRN-20260319-003] correction

**Logged**: 2026-03-19T21:23:47+08:00
**Priority**: high
**Status**: resolved
**Area**: docs

### Summary
生成时间窗内的 K-12 AI 周报时，不能只扫国家部委和国际官方信源，还要定向覆盖东莞等强信号地方教育局

### Details
用户指出“东莞率先发布‘人工智能+教育’先导计划”为何未进入 3 月 12 日以来的周报。复核后发现，该条至少在 3 月 18 日已有明确公开传播，且与 K-12 直接相关，内容涉及 AI 通识课全覆盖、教师培养、微认证体系、三元融智课堂和鸿蒙智慧校园试点，具备较高业务价值。上一版周报漏收，主要不是因为它不重要，而是检索策略偏向国家部委、海外官方机构和已知国际来源，对重点地方教育局的定向扫描不够；同时东莞教育网正文抓取受限，导致候选池未完整建立。

### Suggested Action
后续凡是中国区 K-12 AI 周报，除教育部和全国性媒体外，至少追加一轮对重点城市/区域教育局的定向检索，优先覆盖北京、上海、深圳、广州、东莞、重庆、杭州、成都等 AI 教育活跃地区；若地方教育官网抓取失败，也应保留媒体首发和官微线索进入人工复核清单

### Metadata
- Source: user_feedback
- Related Files: .learnings/LEARNINGS.md
- Tags: k12-weekly, local-education-bureaus, correction, source-coverage
- See Also: LRN-20260319-002

### Resolution
- **Resolved**: 2026-03-19T21:29:30+08:00
- **Commit/PR**: none
- **Notes**: 已在 `.cursor/skills/k12-edtech-ai-weekly-report/SKILL.md` 中加入中国区地方教育局补扫规则、候选池台账要求和成稿前漏项回查

---

## [LRN-20260319-002] best_practice

**Logged**: 2026-03-19T19:15:26+08:00
**Priority**: high
**Status**: resolved
**Area**: docs

### Summary
做时间窗明确的行业周报时，`WebSearch` 命中的候选项必须逐条用原文页面核对发布日期，不能直接按搜索摘要入稿

### Details
在生成“3 月 12 日以来”的 K-12 AI 教育周报时，若只看 `WebSearch` 返回结果，容易把时间窗外的旧文误当作本周动态，例如搜索命中了 2025 年 9 月的江门市教育局文章、2025 年 3 月的北京市文件、以及 2026 年 2 月 23 日的 Google/ISTE 教师 AI 培训合作。后续逐条使用 `WebFetch` 核验正文日期后，才确认这些条目不应纳入本周简讯。对时间敏感型研究任务，搜索结果只能作为线索池，不能直接作为事实依据。

### Suggested Action
所有带明确时间窗的周报任务都应采用“两步法”：先用 `WebSearch` 建候选池，再用 `WebFetch` 或官方正文页逐条核验发布日期、机构主体和 K-12 相关性；对无法核验日期的条目宁可舍弃，也不要写入正式结论

### Metadata
- Source: conversation
- Related Files: .learnings/LEARNINGS.md
- Tags: weekly-report, source-validation, date-window, web-research
- See Also: LRN-20260319-001
- Pattern-Key: harden.time_bounded_report_source_validation
- Recurrence-Count: 1
- First-Seen: 2026-03-19
- Last-Seen: 2026-03-19

### Resolution
- **Resolved**: 2026-03-19T21:29:30+08:00
- **Commit/PR**: none
- **Notes**: 已在 `.cursor/skills/k12-edtech-ai-weekly-report/SKILL.md` 中加入时间窗核验、信源降级和官网抓取失败后的二次核验规则

---

## [LRN-20260319-001] correction

**Logged**: 2026-03-19T15:10:00+08:00
**Priority**: high
**Status**: resolved
**Area**: config

### Summary
在当前 Cursor 工作区里，仅创建到 `~/.cursor/skills/` 的 skill 可能无法被用户立即发现；需要优先补到项目级 `.cursor/skills/`

### Details
用户要求创建一个名为 `k12-edtech-ai-weekly-report` 的 skill。最初将其创建在个人目录 `~/.cursor/skills/` 下，文件存在，但用户反馈“未找到”。随后检查发现该项目已经使用项目级 `.cursor/skills/` 管理 skills，而当前工作区中用户更容易直接发现项目级 skills。将同一 skill 补到 `.cursor/skills/k12-edtech-ai-weekly-report/` 后，目录结构与现有项目技能保持一致。

### Suggested Action
当用户要求“创建 skill”且当前项目已经存在 `.cursor/skills/` 时，默认优先创建项目级 skill；若用户明确要求个人级 skill，可同时说明可能需要重新加载或额外确认是否会被当前工作区识别。

### Metadata
- Source: user_feedback
- Related Files: .cursor/skills/k12-edtech-ai-weekly-report/SKILL.md
- Tags: cursor-skills, discovery, correction
- See Also:

### Resolution
- **Resolved**: 2026-03-19T15:12:00+08:00
- **Commit/PR**: none
- **Notes**: 已将 `k12-edtech-ai-weekly-report` 同步创建到项目级 `.cursor/skills/` 目录

---

## [LRN-20260320-003] best_practice

**Logged**: 2026-03-20T12:05:00+08:00
**Priority**: medium
**Status**: resolved
**Area**: docs

### Summary
当同一主题的 skill 需要面向明显不同读者和输出框架时，优先新建并列 skill，而不是直接覆盖已有 skill

### Details
本次用户需要的是面向中国教育官员、学校校长和教育研究者的 K-12 教育科技与 AI 前沿周报 skill，重点结构是“摘要、国际动态、技术与报告、国内探索”，且强调数据、表格和文字并用。工作区中已经存在 `k12-edtech-ai-weekly-report`，但其核心定位更偏“业务汇报、机会风险、微信转发短版”。如果直接覆盖旧 skill，会改变既有触发词、默认交付形态和写作口径，影响之前围绕业务团队使用形成的稳定预期。更稳妥的做法是保留旧 skill，再新增一个面向不同读者和不同产出目标的并列 skill。

### Suggested Action
后续在创建新 skill 时，如果发现现有 skill 与新需求只是在主题上相近，但在目标读者、默认交付格式、写作口径或结构模板上有明显差异，应优先创建新的项目级 sibling skill，并在 description 中写清触发场景，避免一个 skill 同时承载过多互相冲突的默认行为。

### Metadata
- Source: conversation
- Related Files: .cursor/skills/k12-edtech-ai-weekly-report/SKILL.md, .cursor/skills/k12-ai-education-frontier-weekly-report/SKILL.md
- Tags: cursor-skills, best_practice, audience-segmentation, weekly-report
- Pattern-Key: create_skill.preserve_existing_by_adding_sibling_variant
- Recurrence-Count: 1
- First-Seen: 2026-03-20
- Last-Seen: 2026-03-20

### Resolution
- **Resolved**: 2026-03-20T12:05:00+08:00
- **Commit/PR**: none
- **Notes**: 已保留原有业务导向 skill，并新增面向教育治理与研究读者的新 skill `k12-ai-education-frontier-weekly-report`

---

## [LRN-20260320-006] correction

**Logged**: 2026-03-20T16:10:00+08:00
**Priority**: high
**Status**: resolved
**Area**: docs

### Summary
执行 `k12-ai-education-frontier-weekly-report` 时，默认就应主动落盘 Markdown 和 Word；若目标文件已存在，必须整文件覆盖，不能把新旧两版内容拼在一起

### Details
本次用户指出两个连续问题：第一，首次调用 `/k12-ai-education-frontier-weekly-report` 后，我先只在对话里给出了正文，没有按该 skill 的默认要求立即写入 `docs/` 并同步导出 `.docx`；第二，在随后补落盘时，目标 Markdown 文件里混入了前一版完整周报文本，导致文件内同时出现“前沿周报简讯”和“前沿周报”两套内容，Word 导出脚本又按整份 Markdown 全量转换，于是重复被同步带入 `.docx`。这说明对该 skill 的默认交付流程执行不完整，同时在写入已存在报告文件时没有先确保“整文件覆盖”。

### Suggested Action
后续凡是调用该 skill 生成正式周报，只要用户未明确要求“只在对话中展示”，都应直接完成两步：1）先把正式 Markdown 写入 `docs/`；2）再同步导出同名 `.docx`。若目标文件已存在，必须先读取并确认后使用整文件替换或重写，不能以追加或混合方式保留旧稿残留内容。

### Metadata
- Source: user_feedback
- Related Files: docs/K-12教育科技与AI前沿周报_20260312_20260320.md, docs/K-12教育科技与AI前沿周报_20260312_20260320.docx, scripts/export_frontier_report_docx.py
- Tags: weekly-report, docx-export, overwrite-safety, correction

### Resolution
- **Resolved**: 2026-03-20T16:10:00+08:00
- **Commit/PR**: none
- **Notes**: 已清理重复 Markdown 内容，重导 `.docx`，并更新导出脚本以匹配新的版式与字段要求

---
