# PIPELINE — 生产流水线

> 上一版的流水线有 7 道 gate、每道要读 2–4 篇散文，且大量 gate 是"提醒你自己别犯错"。
> 这一版把能交给机器的都交给了机器：**人只做两件事——写内容、看片子。**

## 总览

```
 G0 意图        人/Agent 与用户确认：题材 · 时长 · 画幅 · 调性
      │
 G1 spec        写 spec.json —— 只写内容与意图，不写结构        ← 唯一的创作输入
      │
 G2 build       规划器抽样结构 + 运行时生成 index.html
      │            · 自动避开近期用过的手法（硬约束，不是建议）
      │            · 生成期不变量 + 冒烟求值 + 素材校验
      ├── ✗ 有 error → 改 spec 或内容，回到 G2
      ▼
 G3 看片        npx hyperframes preview   或   npx hyperframes check --snapshots
      │            · 这一步是给人看的：构图、节奏、有没有记忆点
      ├── ✗ 不满意 → 改 spec 重新 build（零渲染成本）
      ▼
 G4 门禁        npx hyperframes check      ← 平台全量门禁，必须全绿
      │            lint / runtime / layout / motion / contrast
      ▼
 G5 交接        vmk delivery → delivery/（subtitles.srt + edit-notes.md）
      │            · 选曲 / 拍线 / 接缝落拍的对接卡
      ▼
 G6 渲染        【渲染授权门】用户明确满意后才允许
      │            npx hyperframes render . -o renders/final.mp4
      ▼
   反馈回流      被否 → knowledge/pits.md      被夸 → knowledge/highlights.md
```

## 每一道 gate

### G0 意图
确认四件事：**题材**（决定 brief 关键词 → 风格族候选）、**时长**（决定场数与停留保底）、
**画幅**（竖屏/横屏是两套排版决策，不是缩放关系）、**调性**。
不确定就先问，别猜——猜错要整片重做。

### G1 spec
```bash
node cli/vmk.mjs new <slug> --brief "<题材关键词>" --aspect portrait|landscape --scenes N
```
然后编辑 `spec.json` 的**内容字段**。

内容规则（来自 [knowledge/content-direction.md](knowledge/content-direction.md)）：
- 标题字数削到 ≤14 字，长标题拆成标题+副题；
- 一场 ≤3 个信息组，第 4 组拆场；
- 数字放 `stat`，曲线放 `series`，对比放 `sides`，清单放 `items`——**形态选对，布局才有得抽**；
- 无实体题材（算法/业务流/架构）用 `trend`/`topology`/`sequence` 走图解，**不要硬插不相干的实拍图**。

**你可以显式写 `layout`**，那是建议：合法就采纳，不合法会被忽略并照常抽样（不会死锁）。

### G2 build
```bash
node cli/vmk.mjs build <slug>
```
这一步会：
1. 读账本，在约束空间内抽样（叙事形态 / 族 / 变体 / 色相 / 基因 / 布局序列 / 动效词汇 / 接缝 / 载体 / 节奏）；
2. 生成 `index.html`；
3. 跑生成期自检（契约 / 对比度 / 脚本可执行性 / 反呆板 / 反重复）；
4. 校验素材文件是否都存在。

**有 error 就不要往下走**——平台门禁会在同一个地方失败，只是更慢。

### G3 看片
```bash
npx hyperframes preview            # Studio，可拖时间轴
npx hyperframes check --snapshots  # 出关键帧 + 每个 finding 的裁剪图
```
**这一步只能靠眼睛。** 自动化门禁管得住"不难看"，管不住"多好看"。
对照 [knowledge/anti-flat-audit.md](knowledge/anti-flat-audit.md) 自问：
删掉装饰层还成立吗？捂住文字还剩什么？相邻三场是不是同一个构图？

不满意就改 spec 重新 build——**零渲染成本**，这是迭代的主要方式。

### G4 门禁
```bash
npx hyperframes check
```
必须 **0 error**。要点：
- lint 有 error 时布局与对比度审计会被**静默关掉**（报 `0 sample(s)`/`0/0 text checks`），
  看着像干净其实什么都没跑——先清 error；
- 持续出现的 `content_overlap` 是 error，只出现一次的瞬态降级为 info；
- `sweep_static` 表示整片几何零变化——那说明某场没有持续运动源。

### G5 交接
```bash
node cli/vmk.mjs delivery <slug>
```
产出 `delivery/subtitles.srt`（画面字幕骨架）与 `delivery/edit-notes.md`（场次入出点、
接缝时刻、音频四路径速查）。**最终配音字幕以配音稿为准**，这张表是画面轨到成片的对接物。

选曲相关：`node cli/vmk.mjs beats --bpm <N> --dur <秒>` 出拍线表；
`node cli/vmk.mjs bpm <音频>` 从波形估计 BPM。

### G6 渲染（授权门）

**强制，不可绕过。** 导出 MP4 前必须同时满足：

1. `npx hyperframes check` 全绿；
2. 用户在**本会话**中明确表示满意；
3. 改动过的话，满意的是**改动后**的版本。

缺任一条 → 先给人看，等确认。

```bash
npx hyperframes render . -o renders/final.mp4
```
画幅由根元素 `data-width`/`data-height` 决定（旧的 `--resolution` 参数已不存在）。
渲染中断后重跑同样先核对授权。

## 反馈回流（硬规则，双向）

用户**否掉**任何效果（像 PPT / 呆板 / 卡 / 不像）时，当轮完成：

1. 「症状 → 根因 → 修法」三列写进 [knowledge/pits.md](knowledge/pits.md)；
2. **能机器判定的，写成 `kit/verify` 里的不变量**——不要只写进散文，散文靠自觉，代码靠强制；
3. 可复用的手法提升进布局族或动效原语，禁止只留在某个项目文件夹里。

用户**夸赞**任何效果时，当轮登记进 [knowledge/highlights.md](knowledge/highlights.md)
（手法 + 为什么有效 + 怎么复用 + 出处；**写不出"为什么有效"不予登记**）。

正面清单与坑表对称，库才双向生长。

## 目录约定

```
<项目>/
├── spec.json      创作输入（你写的唯一文件）
├── index.html     运行时生成的合成（可手改，但改了就不再自动同步）
├── assets/        素材
├── delivery/      G5 产物
└── renders/       成片（review.mp4 → final-*.mp4）
```

**产物是普通 HTML**，随时可以手改——生成器是起点，不是牢笼。
但请记住：手改之后重新 `vmk build` 会覆盖它。要长期保留的手改，应该回写成 spec 或提进布局族。
