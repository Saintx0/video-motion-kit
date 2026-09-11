# 反哺指南 CONTRIBUTING —— 你的实战经验如何回到本仓库

本仓库的全部内容都来自**实战反哺**：每条坑、每个不变量、每个布局参数都始于一次真实返工。

**这一版新增的一条硬规矩**（也是这次重写最贵的一课）：

> **能机器判定的经验，不要只写进散文——写进 `kit/verify` 当作不变量。**
> 散文靠自觉，代码靠强制。旧库把大量可判定规则写成散文，结果 5 部"旗舰"互相 51% 雷同，
> 而它自己的反重复配置里写着 `exempt: ["examples/"]`——**规则管不住自己**。

## 反哺决策树（第一问：这是什么类型的经验？）

```
用户反馈 / 实战翻车 / 新做法见效
  │
  ├─ 是"会出错的"?（渲染翻车/契约违反/脚本报错）
  │     → ✅ 能写成检查吗？
  │          能  → kit/verify/invariants.mjs（加不变量）
  │          不能 → knowledge/pits.md（症状 → 根因 → 修法 三列，必填）
  │
  ├─ 是"长什么样"的经验？（配色/字体/版式/材质/景深/构图）
  │     → 能参数化吗？
  │          能  → kit/layouts/ 或 kit/core/tokens.mjs（变成可抽样的参数）
  │          不能 → knowledge/design-language.md
  │
  ├─ 是"动效怎么做"？（配方/缓动/节拍/镜头）
  │     → kit/motion/*.mjs（变成原语） 或 knowledge/motion-patterns.md（配方）
  │
  ├─ 是"接缝/转场"？        → kit/seams/index.mjs + knowledge/transitions.md
  ├─ 是"新风格"？           → styles/<族>/<变体>/pack.json（纯数据，见 _schema.md）
  ├─ 是"新叙事形态"？       → forms/forms.json（见 _schema.md）
  ├─ 是"新信息形态"？       → kit/forms/index.mjs（场次级语义形态）
  ├─ 是"新布局"？           → kit/layouts/index.mjs（**必须参数化**，见下）
  ├─ 是"被夸的/惊艳的手法"？ → knowledge/highlights.md（写不出"为什么有效"不予登记）
  ├─ 是"环境/机器问题"？     → PLAYBOOK.md
  ├─ 是"流程问题"？         → PIPELINE.md
  └─ 是"版本记录"？         → CHANGELOG.md
```

## 加一个布局族：必须参数化

**唯一的硬性设计约束。** 旧库的 11 份"骨架"是 11 段可以直接复制的完整 HTML——
Agent 复制的就是版式本身，这就是同质化的机制。所以：

> **禁止**提交一个写死版式的布局族。新增的族必须暴露**连续参数**，
> 让同样的内容在不同抽样下产出不同画面。

对照现有族的做法：

| 族 | 连续参数 |
|---|---|
| `anchor` | 锚点位置 `ax/ay`、宽度比、对齐方式、遮罩方向 |
| `split` | 轴向、分割比、间隙、分隔线样式 |
| `stack` | 列数、间隙、卡片风格、单元上限 |
| `field` | 压角方位、文案宽度、遮罩方向 |
| `rail` | 轴向、轨道站位、单元上限 |
| `diagram` | 图解种类、图表高度比 |
| `mosaic` | 列数、行数、间隙 |

同时，族必须**声明自己的能力**而不是让动效去猜：

- `normal` / `mask`：入场目标（按先后排列，带 weight）
- `maskReady`：是否真的产出了 `.msk>.ch` 结构（否则 `build` 会把 maskRise 降级为 waterfall）
- `camera` / `ambient`：运镜与环境层的作用对象
- `emphasis` / `countUp`：强调与数据挂点

**加了新族之后**，在 `test/kernel.test.mjs` 的 `LAYOUT_FIXTURES` 里补一个夹具——
覆盖测试会自动验证它能生成且自检通过。

## 单一权威原则

1. **先 grep 再写**：经验已存在 → **更新原处**，禁止另起炉灶；
2. **一个经验只有一个宿主**：宿主处的完整表述是权威，其他地方最多一句指针；
3. **契约只写在机器可读处**（`kit/core/contract.mjs`），散文只做指针。
   这条是这次重写最贵的教训：旧文档把平台契约抄进散文，平台一升级它就变成**有害的**指导；
4. **改完跑**：
   ```bash
   node test/kernel.test.mjs     # 运行时自测
   node scripts/check-links.mjs  # 断链是最大的静默回归源
   node cli/vmk.mjs demo         # 端到端 + 差异报告
   ```

## 级别标注

每条入库的规则必须标注属于哪一级：

| 标注 | 含义 | 入库要求 |
|---|---|---|
| 🔒 运行时已拦 | 违反 = 生成期/平台直接报错 | 写进 `kit/verify`，散文处标注即可 |
| ⚠️ 门禁抓不到 | 违反 = 人眼可见的缺陷 | 必须写清"怎么自查" |
| 🧭 流程习惯 | 与代码无关 | 写进 PIPELINE / PLAYBOOK |

**禁止的写法**："碰到 X 就只能 Y" → 一律改成"X 的默认是 Y，打破条件是 Z"。
默认值的意义是省决策，不是消灭决策。

## 提交规范

- **分支**：本仓库只保留 `main`（维护者单人维护）。改动直接提交 `main`，但**一次提交只做一件事**；
- **commit 前缀**：
  - `feat(kit):` 运行时新能力（布局族/动效原语/接缝/规划器维度）
  - `fix(pits):` 坑表行或不变量（**必须带症状与证据**）
  - `gate(verify):` 不变量增删（必须能自测跑通）
  - `docs(knowledge):` 知识与文档
  - `chore(release):` 版本与 CHANGELOG
- **证据纪律**：坑与规范必须写来源（哪个项目/哪次反馈）。无源条目无法验证，会被拒；
- **改完自查**：`git status` 确认没有把 `demo-out/`、`delivery/`、`snapshots/` 等产物提交进去。

## 合并前检查三件事

1. 决策树命中正确宿主；
2. 无重复（grep 过）；
3. 有实测来源，且 `node test/kernel.test.mjs` 全绿。

## 结构总览

| 你想找 | 去 |
|--------|-----|
| 快速开始 / 设计理由 | README.md · REWRITE.md |
| 流程怎么走 | PIPELINE.md |
| 契约现状与平台须知 | knowledge/contracts.md |
| 踩过的坑 | knowledge/pits.md |
| 动效配方 | knowledge/motion-patterns.md |
| 视觉规范 | knowledge/design-language.md |
| 转场 | knowledge/transitions.md |
| 布局族代码 | kit/layouts/index.mjs |
| 规划器与反重复 | kit/planner/ |
| 生成期不变量 | kit/verify/invariants.mjs |
| 运行时自测 | test/kernel.test.mjs |
| 环境坑 / 血泪史 | PLAYBOOK.md |
