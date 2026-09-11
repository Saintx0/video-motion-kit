# Video Motion Kit

**给 AI Agent 的视频动效运行时。** 你写内容与意图，运行时生成结构正确的 HyperFrames 合成。

- 技术栈：HyperFrames（HTML 时间轴 → 确定性逐帧渲染）+ GSAP，Node 侧零 npm 依赖
- 版本：**v0.7.0** · 变更见 [CHANGELOG.md](CHANGELOG.md) · 重写方案与依据见 [REWRITE.md](REWRITE.md)
- 许可：MIT

```bash
git clone https://github.com/Saintx0/video-motion-kit.git
cd video-motion-kit
npm run demo          # 生成两部不同题材的成片 + 差异报告
```

---

## 这个工具解决什么问题

上一版（v0.6.x）是一套**配方库**：7 部示范成片 + 11 份可复制的场景骨架 + 20 篇工艺文档。
它管住了下限，但付出了两个代价，而且互相加剧：

**一、重。** 仓库 23.2 MB，其中 20.5 MB 是示范成片的截图。7 部 `index.html` 里 30–45% 是逐字重复的脚手架，
`cyber-neural-terminal` 与 `precision-tech-hardware` 归一化后 **JS 有 51% 逐位相同**。

**二、同质化——而且这是工作流决定的，不是模型能力问题。**
Agent 的产出路径是「读一部示范片 → 照抄它的编排 → 从骨架 md 里复制一段 HTML」，
于是它的产出空间约等于 `11 骨架 × 7 示范片` 的排列组合：**不是"为这个内容发明一个画面"，是"挑一个最像的模板改字"。**

更要命的是，那套反重复系统写着 `exempt: ["examples/"]`——**它从第一天起就把自己的样板房排除在检查之外**。
所以那 5 部"旗舰"才会 51% 雷同。

## 这一版换了什么

**把"可复制的原料"换成"必须调用的运行时"，并把多样性从"要求 Agent 自觉"变成"生成器在结构上做不到重复"。**

旧版把三件本质不同的事捆在一个"骨架"文件里：*怎么摆* + *说什么* + *怎么动*。
换布局就得换骨架，换骨架就顺带换了信息形态与动效——维度太少，只能查表。

这一版把三层拆成三个**带连续参数**的维度，各自正交：

```
内容（你写）      →  语义形态   说什么     stat / compare / sequence / quote / trend / topology …
种子 + 账本       →  空间布局   怎么摆     anchor / split / stack / field / rail / diagram / mosaic
（生成器抽样）        连续参数：对齐·分割比·密度·景深·图表高度·轨道站位
                     动能       怎么动     camera × entrance × ambient × emphasis
                     接缝       怎么接     cut / ctc / zoomThrough / mask
                     影片级形态 按什么顺序讲  12 种叙事形态（倒计时 / 卷宗 / 逆时序 …）
```

**抽样的是参数，不是菜单。** 所以两次都抽到 `anchor` 也不会产出同一个画面——
这是旧版"选骨架"做不到的，也是"会不会更同质化"的答案。

## 三条可验证的保证

| 保证 | 怎么验证 |
|---|---|
| **产出通过平台全量门禁** | `npx hyperframes check` → lint / runtime / layout / motion / contrast 全绿 |
| **同输入字节相同** | `npm run test:kernel` 断言同一 spec 两次生成的 `index.html` 完全一致 |
| **不同题材不会长一样** | `npm run demo` 打印差异报告，两个 brief 在 **8/13 个维度**上结构性不同 |

对比旧版：它的 CI 是**红的**（一个全库 0 命中的 grep 断言让渲染任务永远不可达），
它的运动门禁在全部 7 部示范片上**平凡通过**（默认选择器一个都匹配不到）。

## 快速开始

```bash
# 1. 生成一份 spec（你只写内容，不写结构）
node cli/vmk.mjs new my-film --brief "秋季硬件发布会" --aspect portrait --scenes 5

# 2. 编辑 my-film/spec.json —— 改内容字段，别碰结构

# 3. 生成 + 自检
node cli/vmk.mjs build my-film

# 4. 平台门禁（真正的验收）
cd my-film && npx hyperframes check

# 5. 满意后再渲染
npx hyperframes render . -o renders/final.mp4
```

也可以 `npm link` 之后直接用 `vmk new / build / verify / demo / delivery / ledger / beats / bpm`。

### spec 长什么样

```json
{
  "slug": "autumn-chip",
  "title": "秋季硬件发布",
  "brief": "硬件 发布会 科技 产品 高端",
  "aspect": "portrait",
  "scenes": [
    { "form": "statement", "content": {
        "eyebrow": "秋季发布",
        "headline": "{{一块更冷的芯片}}",
        "kicker": "把功耗压到上一代的 62%。",
        "media": "assets/hero.jpg" } },
    { "form": "stat", "content": {
        "stat": { "value": 43.2, "unit": "TOPS", "label": "{{端侧算力}}", "decimals": 1 } } },
    { "form": "compare", "content": {
        "sides": [ { "heading": "上一代", "body": "18.6 TOPS / 12W" },
                   { "heading": "本代",   "body": "43.2 TOPS / 7.4W" } ] } },
    { "form": "trend", "content": {
        "headline": "{{三年，十七倍}}",
        "series": [4, 6, 9, 14, 21, 32, 43, 61], "unit": "TOPS" } },
    { "form": "quote", "content": { "headline": "{{算力应该被浪费在体验上。}}" } }
  ]
}
```

`{{...}}` 包住的部分会用强调色。`form` 可省略（由内容自动推断）；
`layout` 也可显式指定作为建议（合法就采纳，不合法则忽略并照常抽样，绝不死锁）。

## 仓库结构

```
video-motion-kit/
├── cli/vmk.mjs            命令行入口（唯一）
├── kit/                   运行时 + 规划器（纯 ESM，零 npm 依赖）
│   ├── core/              rng · color(OKLCH+WCAG) · genome · tokens · type · layers · contract · emit
│   ├── motion/            camera · entrance · emphasis · ambient
│   ├── seams/             接缝库
│   ├── graphics/          SVG 图解原语 + 确定性 canvas 运行时
│   ├── forms/             场次级语义形态
│   ├── layouts/           7 个参数化布局族
│   ├── planner/           种子 + 账本约束抽样（反重复在这里被强制）
│   ├── audio/             BPM 检测 + 拍线表
│   ├── verify/            生成期不变量 + 冒烟求值
│   └── build.mjs, delivery.mjs, index.mjs
├── forms/forms.json       12 种影片级叙事形态（纯数据）
├── styles/                16 个风格包（纯数据，加风格=加目录）
├── knowledge/             散文知识库（坑表 / 动效配方 / 视觉语言 / 设计依据）
├── test/kernel.test.mjs   运行时自测（35 项）
└── scripts/check-links.mjs
```

**没有 `examples/`**——这是刻意的。锚点不再是需要人工维护的成片副本，
而是「运行时 + 风格包 + `npm run demo` 按需生成」。产出本身就是最好的示例。

## 反过拟合是怎么被强制的

规划器读用户级账本（`~/.video-motion-kit/ledger.json`，首次运行自动从旧库的 5 部旗舰片冷启动——
**删掉 examples 但不丢记忆**），对每部新片强制要求与最近成片在多个维度上不同：

| 维度 | 约束 |
|---|---|
| 影片级叙事形态 | 与最近 2 部不同 |
| 美学族 | 与最近 2 部不同（**族冷却优先于题材惯性**） |
| 风格变体 | 与最近 4 部不同 |
| 色相 | 与上一部相差 ≥60° |
| 基因 | 七维加权距离 ≥0.16 |
| 布局序列 | 逐位置同序率 <0.5 |
| 入场语法 / 运镜 / 接缝 | 词汇表取**子集**并轮转，与近期重叠 ≤1 |
| 贯穿载体 / 节奏 | 与上一部不同 |

不满足就在约束空间内**重新抽样**（不是打印一行提醒、也不是放宽了事），最多 80 轮，
全部失败才按 色相 → 变体 → 族 的顺序放宽，并在产物里记录「放宽记录」。

> 每个维度用**独立派生随机流**（`rng.derive(label)`），所以给某个维度加一次抽样
> 不会让整部片重新洗牌——增量迭代才有可能。

## 正确性由构造保证

不是"先写再让门禁抓错"，而是让错误生成不出来：

- **对比度**：文字色是**反解**出来的，不是配完再检查。实测 1528 组配色全部 ≥4.5:1。
  中明度带（相对亮度 ≈0.18）是 WCAG 死区——那里连纯黑纯白都只有 ~4.6:1，
  若卡片表面与底色分跨交叉点两侧则**无解**；运行时因此约束设计空间（表面色朝远离交叉点的方向偏移，
  必要时把底色推离死区）。判界用交叉点 0.1791，不是 0.5 亮度。
- **合成契约**：`kit/core/contract.mjs` 生成期自检。
- **脚本可执行性**：产出的时间轴脚本会被放进桩件环境**跑一遍**，`ReferenceError`／语法错误当场失败。
- **素材**：`vmk build` 校验引用的本地资源是否存在（缺图在浏览器里只表现为一块空白，肉眼极容易漏）。
- **反呆板**：相邻场不同布局、入场语法与运镜不得全片只有一种、每场必须有持续运动源。

## 文档地图

| 想了解 | 去看 |
|---|---|
| **为什么这么设计、旧版错在哪** | [REWRITE.md](REWRITE.md) |
| **生产流程** | [PIPELINE.md](PIPELINE.md) |
| **契约现状与平台须知** | [knowledge/contracts.md](knowledge/contracts.md) |
| **踩过的坑（症状→根因→修法）** | [knowledge/pits.md](knowledge/pits.md) |
| 动效配方 | [knowledge/motion-patterns.md](knowledge/motion-patterns.md) |
| 视觉语言与设计依据 | [knowledge/design-language.md](knowledge/design-language.md) |
| 风格包怎么加 | [styles/_schema.md](styles/_schema.md) |
| 叙事形态怎么加 | [forms/_schema.md](forms/_schema.md) |
| 怎么反哺经验 | [CONTRIBUTING.md](CONTRIBUTING.md) |
| 环境坑与血泪史 | [PLAYBOOK.md](PLAYBOOK.md) |

## 已知边界（刻意留下的）

诚实清单——这些是**故意没做**的，不是遗漏：

- **共享元素飞行（morph 转场）未实现**。旧库有一个 36 KB 的 `morph-kit.js`，**从未被任何成片使用过**，
  且其文档自述有三个前提、失败模式是"闪空"。已删除；接缝改用 cut-the-curve / mask / zoomThrough / re-layout。
- **three.js 未接入**。旧库也只是立了桩。
- **接缝尚未自动吸附到音乐重拍**。`vmk beats` 能出拍线表、`vmk delivery` 会给出建议，
  但自动吸附需要 audio-first 的完整工作流，未做。
- **独立浏览器播放层默认关闭**。原因见 [knowledge/contracts.md](knowledge/contracts.md) §四——
  它可能挡住 Studio，在没有可靠信号区分二者的前提下不敢默认开。spec 里写 `"standalone": true` 可启用。

## License

[MIT](LICENSE)。
