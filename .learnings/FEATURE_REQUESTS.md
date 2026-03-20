# Feature Requests Log

User-requested capabilities and enhancements.

---

## [FEAT-20260320-001] dual-output-and-split-weekly-report-skills

**Logged**: 2026-03-20T08:14:23+08:00
**Priority**: medium
**Status**: resolved
**Area**: docs

### Requested Capability
在现有周报 skill 基础上，同时产出一版可直接微信转发的短版；并新增两个拆分版 skill，分别只关注 AI 前沿对业务影响、教育前沿资讯对业务影响。

### User Context
用户已经有一个较完整的 K-12 周报 skill，但在真实传播场景里既需要长版沉淀，也需要短版快速转发；同时希望把“AI 前沿”和“教育前沿”拆成两个独立技能，方便按主题快速复用。

### Complexity Estimate
medium

### Suggested Implementation
1. 升级现有 `k12-edtech-ai-weekly-report`，默认双版本交付：标准版 + 微信转发短版。
2. 新建 `ai-frontier-business-weekly-report` 和 `education-frontier-business-weekly-report` 两个项目级 skill。
3. 统一约定输出结构、默认保存路径和微信短版长度规则。

### Metadata
- Frequency: first_time
- Related Features: k12-edtech-ai-weekly-report

### Resolution
- **Resolved**: 2026-03-20T08:17:29+08:00
- **Commit/PR**: none
- **Notes**: 已完成主 skill 双版本升级，并新增两个项目级周报 skill

---
