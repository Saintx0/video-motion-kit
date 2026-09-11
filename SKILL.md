---
name: motion-recipes
description: "AI Agent 的视频动效运行时——把内容 spec 编译成结构正确的 HyperFrames 合成，专治产出视频像 PPT 与『每部片都长一样』。用于任何要用 HyperFrames 做视频/动画/动效的场景，以及用户反馈『像PPT/呆板/平淡/不高级/转场生硬/想要平滑转场』时。核心是 kit/ 运行时（7 个参数化布局族 + 动效原语 + 接缝库 + 种子账本约束的规划器），不是模板库：你写内容与意图，结构由运行时生成，且生成器在结构上做不到与近期成片重复。"
---

# Motion Recipes — 视频动效运行时

## 这个技能的核心主张

**你写内容与意图，结构交给运行时。** 不要手写 HTML、不要抄现成的成片、
不要复制粘贴版式代码——那些正是导致"每部片都长一样"的原因。

```
你的输入（spec.json）  →  规划器抽样结构  →  运行时生成 index.html  →  平台门禁  →  渲染
   内容 + 意图              反重复硬约束         正确性由构造保证          机器验收
```

## 主流程（照做）

```bash
# 1. 建 spec
node cli/vmk.mjs new <slug> --brief "<题材关键词>" --aspect portrait|landscape --scenes N

# 2. 编辑 <slug>/spec.json —— 只改内容字段，不要写结构
#    （form 可省略；layout 可写但只是建议）

# 3. 生成 + 生成期自检（契约/对比度/脚本可执行性/反呆板/反重复/素材）
node cli/vmk.mjs build <slug>

# 4. 给人看（零渲染成本迭代）
npx hyperframes preview
npx hyperframes check --snapshots

# 5. 平台全量门禁，必须 0 error
npx hyperframes check

# 6. 用户明确满意后才渲染
npx hyperframes render . -o renders/final.mp4
```

**渲染授权门（强制）**：没有用户在本会话明确说满意，不许导出 MP4。
日常迭代一律走 `preview` / `check --snapshots`，渲染只留给点头后的交付。

## 写 spec 的规矩

| 内容是什么 | 用哪个 form | 布局会从哪些族里抽 |
|---|---|---|
| 一句主张 / 钩子 / 金句 | `statement` / `quote` | anchor · field · split |
| 一个数字 | `stat` | field · anchor · diagram |
| A/B 对比 | `compare` | split · stack · diagram |
| 有序步骤 / 清单 | `sequence` | stack · rail |
| 并列罗列（带图） | `gallery` | mosaic · stack · field |
| 曲线 / 走势 | `trend` | diagram · anchor |
| 系统 / 链路结构 | `topology` | diagram · stack |

- 标题 ≤14 字；一场 ≤3 个信息组，第 4 组拆场；
- `{{...}}` 包住的部分会变成强调色；
- 无实体题材（算法/业务流/架构）走 `trend`/`topology`/`sequence` 图解，
  **严禁硬插不相干的实拍图**——这是最典型的烂 PPT 操作；
- 图库搜不到"精确叙事的图"时用生成式素材（主体+动作+光位+镜头+风格锚）。

## 需要深入时按需加载

**不要一次读完。** 遇到具体问题再读对应文件：

| 遇到什么 | 读 |
|---|---|
| 不确定某个动效/转场怎么做 | `knowledge/motion-patterns.md` · `knowledge/transitions.md` |
| 画面不像样、说不出哪里怪 | `knowledge/pits.md`（症状→根因→修法） |
| 配色/字体/版式/构图要决策 | `knowledge/design-language.md` |
| 文案怎么写、景别怎么排 | `knowledge/content-direction.md` |
| 要接音乐/拍点 | `knowledge/audio-pacing.md` · `node cli/vmk.mjs beats` |
| 平台报了个看不懂的 finding | `knowledge/contracts.md` |
| 为什么要这么设计 | `REWRITE.md` |

## 三条纪律

1. **不要手写结构。** 想改画面 → 改 spec、换 form、或显式指定 `layout`；
   实在要发明新布局，就在 `kit/layouts/index.mjs` 里加一个**参数化**的族（加完回写文档），
   而不是在某个项目里手搓一份 HTML 复制来复制去。
2. **门禁不是可选项。** `vmk build` 报 error 就不要往下走；
   `npx hyperframes check` 必须 0 error 才算过。
3. **反馈要回流。** 用户否掉的效果 → `knowledge/pits.md`；
   用户夸的手法 → `knowledge/highlights.md`。
   **能写成机器检查的，就写进 `kit/verify`**——散文靠自觉，代码靠强制。

## 反重复是自动的

规划器读 `~/.video-motion-kit/ledger.json`（首次运行自动从旧库 5 部旗舰片冷启动），
强制新片与最近成片在 ≥5 个维度上不同（形态/族/变体/色相/基因/布局序列/入场/运镜/接缝/载体/节奏）。
不满足就重新抽样，不是提醒你。

`node cli/vmk.mjs ledger` 可查看历史。**不要绕过它**——绕过它就等于放弃了这套工具最主要的价值。
