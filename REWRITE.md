# REWRITE — 从「配方库」到「生成器」的系统性重写方案

> 状态：**方案待验收**（第一阶段交付物之一）
> 日期：2026-09-12
> 目标读者：项目维护者（你）与后续任何接手的 Agent
> 配套交付：`kit/`（可跑最小内核）+ `cli/vmk.mjs`（命令行入口）

---

## 0. 一句话结论

**本仓库的病不在"例子多"，在于「examples 和 skeletons 就是生产原料」。**

Agent 做视频的当前路径是：读一部件 example → 照抄它的编排 → 从 11 份 skeleton md 里复制一段 HTML。
所以它的产出空间 ≈ `11 骨架 × 7 例子` 的排列组合——**不是"为这个内容发明一个画面"，是"挑一个最像的模板改字"**。
这就是"过拟合"的真正机制，跟模型能力无关，是工作流决定的。

重写要做的事只有一件：

> **把"可复制的原料"换成"必须调用的运行时"**，并把多样性从"要求 Agent 自觉"变成"生成器在结构上做不到重复"。

---

## 1. 诊断（全部有实测证据）

### 1.1 体积与重复

| 事实 | 实测值 |
|---|---|
| 仓库总大小 | 23.2 MB（其中 **examples 占 23.2 MB、snapshots 截图占 20.55 MB**） |
| 7 部 `index.html` 中逐字重复的脚手架 | 30–45% |
| `window.__timelines` 三行启动代码 | **7/7 逐字相同** |
| `.clip` 显隐契约 | 6/7 相同 |
| `cyber-neural-terminal` ↔ `precision-tech-hardware` | **归一化后 JS 51% 逐位相同**，且在同一行号 |
| `examples/*/assets/` 里的 4 个 JS | 与 `skills/motion-recipes/assets/` **SHA-256 完全一致**（纯冗余副本 12.7 KB） |
| `morph-kit.js`（36 KB） | **从未被任何 example 引用** |

### 1.2 门禁系统实际处于失修状态

| 问题 | 证据 |
|---|---|
| **CI 现在是红的** | `ci.yml:92` grep 字符串 `"HyperFrames Web Player"` —— 该字符串在 `make-preview.mjs` 与 7 个 `preview.html` 中**命中数均为 0**（已实测）。`grep -q` 无匹配即 exit 1 → `smoke-snapshot` 必失败 → `full-render`（`needs: [smoke-snapshot]`）永远不可达。 |
| **G5 运动连续性门禁在所有例子上平凡通过** | `velocity-gate` 默认抓 `.ph img`，而 7 个 example 中 `class="ph` **命中 0 次**（已实测）→ 6 部走"逐 clip"分支直接放行。 |
| 脚本利用率 | 17 个 `.mjs` / 3254 行，**CI 只触达 6 个**；12 个 CLI 无人调用。 |
| 逐字节重复的基础设施 | `findBrowser()`（`make-shots` ≡ `shot-diff`）、ffmpeg 包装器（`audit` ≡ `saliency-audit`）、`opt()` 参数解析器 **12 份**。 |
| 文档指向不存在的路径 | `PIPELINE.md` / `ROADMAP.md` / `audio-pacing.md` 共 6 处写 `node scripts/<x>.mjs`，而根 `scripts/` 只有 2 个文件。 |
| 文档与代码漂移 | `PIPELINE.md:63` 说 0.8.30+ 渲染必须用 `-o`；`ci.yml:119` 仍用旧的定位参数写法。 |
| 文档与事实不符 | `README.md` / `SKILL.md` / `ledger-seed.json` 都写"五部旗舰"，实际 7 个目录；`aerospace-countdown` 与 `four-seasons-letter` 在两份索引里 **0 次提及**。 |
| 自我豁免 | `diversity.config.json` 有 `"exempt": ["examples/"]` —— **反重复系统从第一天起把自己的样板房排除在外**。所以那 5 部"旗舰"才会 51% 雷同。 |

### 1.3 契约层已过时（本次实测确认）

本方案的探针实验（`hf-contract-probe`，hyperframes 0.8.33）结论：

**`data-start` / `data-duration` 由框架接管 clip 显隐，composition 不需要自己写任何隐藏逻辑。**

实测（未写任何 `autoAlpha` set）：

| 采样时刻 | 采样像素 | 判定 |
|---|---|---|
| 0 / 1.28 / 2.56 s | `rgb(18,58,26)`（场景一底色） | 只显示场景一 |
| 3.84 / 5.12 s | `rgb(58,18,48)`（场景二底色） | 只显示场景二 |
| 6.208 s（超过 root `data-duration=6`） | `rgb(0,0,0)` | 正确黑场，符合半开区间 `[start, start+duration)` |

**因此 `core/contracts.md` 的「场景 DOM 契约三件套」和坑表 A 中至少 5 行，描述的是一个已经不存在的问题。**
旧库花大量篇幅教 Agent 手写 `CSS opacity:0;visibility:hidden` + `tl.set(clip,{autoAlpha:1})`——
在 0.8.33 上这是**纯粹的有害复杂度**（还会撞上 `lint` 的 "never tween visibility on a clip element"）。

> 教训：把平台契约抄进自己的文档，就会随平台版本腐烂。**契约应该由运行时表达，而不是由散文描述。**

---

## 2. 根因：三层语义被压成了一个"Skeleton"

旧库的 11 份 skeleton 把三件本质不同的事捆在一个文件里：

```
skeleton = 空间编排（怎么摆） + 信息形态（说什么） + 动效配置（怎么动）
```

后果：
- 想换个摆法 → 只能换 skeleton → 连带换了信息形态与动效 → **换汤不换药的五种固定组合**；
- 每个 skeleton 自带一套写死的动效 → 动效与内容无关地重复；
- 组合空间被"一骨架一文件"锁死，Agent 只能"选"，不能"组合"。

**这就是 Step 0 那张 `题材 → 原型 → 骨架组合` 查表能成立的原因**——因为维度太少，只能查表。

---

## 3. 目标架构：三维正交 + 一个生成器

把压在 skeleton 里的三层拆开，各自成为**带连续参数的维度**：

```
                         ┌──────────────────────────────┐
   内容（Agent 写）  ──▶  │  semantic form  说什么        │  stat / compare / sequence /
                         │                              │  topology / timeline / quote /
                         │                              │  gallery / statement
                         └──────────────┬───────────────┘
                                        │  形态约束合法布局
                         ┌──────────────▼───────────────┐
   种子 + 账本      ──▶  │  spatial layout  怎么摆       │  anchor / split / stack /
   （生成器抽样）         │  连续参数：              │  field / rail
                         │  对齐·分割比·密度·景深·重心    │
                         └──────────────┬───────────────┘
                                        │
                         ┌──────────────▼───────────────┐
                         │  kinetic  怎么动              │  camera × entrance ×
                         │  连续参数：幅度·缓动·节拍·方向 │  ambient × emphasis
                         └──────────────┬───────────────┘
                                        │
                         ┌──────────────▼───────────────┐
                         │  seam  怎么接                 │  cut / ctc / zoom-through /
                         └──────────────┬───────────────┘  mask / relayout / morph
                                        │
                         ┌──────────────▼───────────────┐
                         │  runtime codegen  → index.html│  正确性由构造保证
                         └──────────────────────────────┘
```

**关键差异**：

| | 旧 | 新 |
|---|---|---|
| Agent 产出 | ~300 行 HTML（抄来的） | 一份 ~40 行 spec（内容 + 意图） |
| 结构来源 | 从 skeleton 复制 | 运行时按 spec + 种子生成 |
| 多样性保证 | 散文要求 Agent "至少 4 维不同" | 生成器在约束空间中抽样，**结构上无法重复** |
| 契约正确性 | Agent 记规矩 | 由构造保证（不满足就生成不出来） |
| 坑表 | 散文，靠自觉 | 能机器判定的部分进入 `verify`，执行而非提醒 |
| 单次产出量 | 十几 KB HTML | spec 几十行，HTML 按需生成 |

### 3.1 为什么这不等于"模板化"

这是本方案最关键的自辩。**声明式 spec → 生成器** 通常是"模板化"的同义词，会让人担心"更同质"。
本方案用三个机制避免它：

1. **抽样的是参数，不是菜单**。空间布局不是"从 5 个布局里选 1 个"，而是 `anchor` 家族内部的连续参数（对齐位置、留白比、层深比、元素数、缩放阶梯）被独立抽样。
   即使两次都抽到 `anchor`，产出的画面也不同——**这是旧库"选骨架"做不到的**。
2. **语义形态约束合法解，而非锁死解**。`compare` 形态不能落在单元素 `anchor` 上，但可以在 `split`/`rail`/`stack` 里自由抽样；约束是"哪些解非法"，不是"答案是哪个"。
3. **逃生舱始终开着**。生成的是**普通 HTML**。Agent 任何时候可以对产物做手改，或直接用运行时原语手写一个场景——生成器是起点，不是牢笼。

---

## 4. 目标目录结构

```
video-motion-kit/
├── package.json              bin: vmk · scripts: check/build/demo
├── cli/vmk.mjs               new / build / verify / demo
│
├── kit/                      运行时 + 生成器（纯 ESM，零 npm 依赖）
│   ├── core/
│   │   ├── rng.mjs           确定性 PRNG（fnv1a + mulberry32）
│   │   ├── genome.mjs        (L,C,R,T,D,G,N) 七维基因 → 派生
│   │   ├── tokens.mjs        基因 + 色相 → OKLCH CSS token
│   │   ├── type.mjs          字体角色 + 按画幅的字号下限
│   │   ├── layers.mjs        三层景深 + grade/scrim/grain/dither
│   │   ├── contract.mjs      HyperFrames 契约常量（唯一权威）
│   │   └── emit.mjs          HTML/CSS/JS 生成器
│   ├── motion/               camera · entrance · emphasis · ambient
│   ├── seams/                转场库
│   ├── forms/                语义形态（说什么）
│   ├── layouts/              空间语法（怎么摆，参数化）
│   ├── planner/              种子 + 账本 → 计划（反重复在这里被强制）
│   └── verify/               可执行的不变量（坑表的机器化部分）
│
├── styles/                   16 风格包（纯数据，保留）
├── knowledge/                散文护城河（重组，去重，更新过时项）
│   ├── pits.md              坑表（A+B 合并去重）
│   ├── motion.md            动效配方
│   ├── design.md            视觉语言
│   ├── diversity.md         形态池 + 差异化
│   └── research.md          美学研究依据
└── skills/motion-recipes/SKILL.md   极薄路由层
```

**删除**：`examples/`（23.2 MB）、17 个 ad-hoc 脚本（能力并入 `kit/verify` + `cli`）、`scripts/sync-workspace.mjs`（双头同步的历史包袱）。

---

## 5. 反过拟合机制（具体到算法）

### 5.1 抽样维度

生成器对每部片、每场戏抽样以下维度，全部进入"与历史成片的距离"计算：

| 层 | 维度 |
|---|---|
| 影片级 | 叙事形态 form、节奏结构 rhythm、画幅 aspect |
| 视觉 | 美学族 family、变体 variant、色相 hue、网格 G、密度 N |
| 空间 | 布局家族 layout、对齐 anchor、分割比 ratio、景深分配 depth |
| 动效 | 镜头运动 camera、入场语法 entrance、环境层 ambient、强调 emphasis |
| 时间 | 接缝 seam、贯穿载体 carrier |

### 5.2 强制距离

`kit/planner` 在抽样时读用户级账本（`~/.video-motion-kit/ledger.json`），要求与最近 1–2 部成片：

- 叙事形态不同、美学族不同、变体不同；
- 色相差 ≥ 60°；
- 布局家族 + 参数组成的特征向量做 **Jaccard / 距离** 判定；
- 接缝词表重叠 ≤ 1；
- 载体、节奏、版式重心各自不同。

满足不了就**在约束空间内重新抽样**（不是放宽约束、也不是报错），最多 N 次后退化并按顺序放宽，同时在产物里记录「放宽记录」。

> 旧库已经有 `style-genome.mjs` 的 `diffDimensions` / `pick-style` 抽样。**本方案把它从"给 Agent 的建议票"提升为"生成器的硬约束"**——
> 这是关键升级：旧库是"建议你别重复"，新库是"生成不出重复的"。

### 5.3 验收标准（可机器判定）

一次 demo 必须同时证明：

1. **确定性**：同 slug + 同 brief 跑两次，`index.html` **字节相同**；
2. **差异性**：两个不同 brief 生成的成片，在 ≥6 个维度上不同（自动出差异报告）；
3. **合规性**：`npx hyperframes check` → **0 error**；
4. **无 examples 依赖**：全程不读 `examples/`（该目录将被删除）。

---

## 6. 分阶段执行

| 阶段 | 内容 | 破坏性 | 状态 |
|---|---|---|---|
| **P0** | 契约实测（clip 显隐归属） | 无 | ✅ |
| **P1** | 本方案文档 | 无 | ✅ |
| **P2** | 最小内核：runtime + 4 布局族 + 规划器 + CLI + 自测，产出通过 check | 仅新增 | ✅ |
| **P3** | 图形原语 · 7 布局族 · 媒体支持 · 12 叙事形态 · canvas 氛围层 | 仅新增 | ✅ |
| **P4** | 门禁收敛：17 个脚本 → `kit/verify` + `cli`；保留独有能力（BPM/拍线/交付包） | 修改脚本 | ✅ |
| **P5** | 删除 `examples/` 与 `skills/`、`references/`→`knowledge/`、重写全部文档 | **破坏性** | ✅ |
| **P6** | 重写 CI（含新增反重复/确定性断言）、提交 main | 修改 CI | ✅ |

**P2 的验收点**：你能跑一条命令看到一部**由生成器产出、通过全部平台门禁**的成片；
再用两个不同 brief 跑两次，看到输出在结构上确实不同。→ 见 §10。

---

## 9.5 P3–P6 完成情况（2026-09-12）

### P3 表达力扩展（全部经平台门禁实测）

| 新增 | 说明 |
|---|---|
| `kit/graphics/svg.mjs` | **生成期**构造 SVG（趋势/拓扑/柱状/draw-on/网格线），取代旧库只有一部 example 用过的浏览器侧 `viz-dsl.js`。坐标在 Node 里算好直接写进 HTML → 图形是静态 DOM，可被布局审计、可被 Studio 编辑，不需要额外浏览器运行时 |
| 布局族 4 → **7** | 新增 `rail`（沿轨道的序列）· `diagram`（数据图解，三种子类型）· `mosaic`（网格罗列）。加上原有 anchor/split/stack/field，覆盖了旧库 11 份骨架的表达范围 |
| 媒体支持 | `field`/`mosaic` 走真实照片层；`vmk build` 校验引用资源是否存在（缺图在浏览器里只表现为空白，肉眼极易漏） |
| 影片级叙事形态 | 12 种形态接入规划器，作为**被抽样且参与冷却**的维度；差异度量增至 **13 维** |
| 确定性 canvas 氛围层 | 旧库 `canvas-kit.js` 收进 `kit/graphics/canvas-runtime.js`，按需内联；`draw(t)` 纯函数 + 时间轴驱动 |
| 独立浏览器播放层 | 旧库解决"双击 index.html 不动"的方案，改为**可选**（`"standalone": true`）——默认关闭，因为它有挡住 Studio 的风险 |

### P4 门禁收敛

- **删除** 17 个脚本（3254 行）与根 `scripts/sync-workspace.mjs`；
- **保留独有能力**并搬进 kit：BPM 检测 → `kit/audio/bpm.mjs`、拍线表 → `kit/audio/beat-grid.mjs`、
  剪映交付包 → `kit/delivery.mjs`（**且改为从合成时间轴生成**，不再靠正则+固定列下标解析分镜表——那样分镜换一列就静默错位）；
- **门禁只剩两层**，但都比旧版强：`vmk verify`（生成期，含冒烟求值）+ `npx hyperframes check`（平台全量）。

### P5 破坏性重组

- 删除 `examples/`（23 MB）与 `skills/`；`references/` → `knowledge/`；`styles/` 与 `forms/` 提到根目录；
- 新增 `knowledge/pits.md`（旧坑表 A+B 合并，**删掉已不成立的行**、标注哪些已被运行时拦下、补上本次新踩的 9 个坑）
  与 `knowledge/contracts.md`（按 0.8.33 实测重写）；
- 重写 README / PIPELINE / CONTRIBUTING / 新增根 `SKILL.md`。

### P6 CI

旧 CI 是**红的**（一个全库 0 命中的 grep 断言让 `full-render` 永远不可达）。新 CI 三层，每层都可失败：

1. **不需要浏览器**：`npm test`（35 项）+ 链接自检 + 端到端生成 + **反重复断言**（`assert-diversity.mjs`，
   要求同批两部片 ≥6 维不同）+ **确定性断言**（`assert-determinism.mjs`，逐字节比对并定位首个差异点）；
2. **需要浏览器**：平台 `hyperframes check`（竖屏与横屏各一部）；
3. **可选渲染**：手动触发，渲染后 `ffprobe` 验轨。

> 那两个断言脚本是这次重写的一个直接产物：旧库的反重复系统把自己的样板房写进了免检名单
> （`exempt: ["examples/"]`），结果是 5 部"旗舰"互相 51% 逐位相同而**没有任何东西报警**。
> 现在这件事有独立的 CI 断言盯着。

---

## 10. 验收结果（全部实测，2026-09-12）

### 10.1 产物通过平台全量门禁

```
$ node cli/vmk.mjs demo
$ cd demo-out/demo-hardware-launch && npx hyperframes check     # 9:16 竖屏
  Lint      0 error(s), 0 warning(s)
  Runtime   0 error(s), 0 warning(s)
  Layout    0 issues across 9 sample(s)
  Motion    0 errors, 0 warnings
  Contrast  15/15 text checks pass WCAG AA
  ◇ Check passed

$ cd demo-out/demo-tea-ritual && npx hyperframes check          # 16:9 横屏
  Lint      0 error(s), 0 warning(s)
  Runtime   0 error(s), 0 warning(s)
  Layout    0 issues across 9 sample(s)
  Contrast  21/21 text checks pass WCAG AA
  ◇ Check passed
```

对照：旧库 7 部 example 的 CI 是**红的**（`ci.yml:92` 的 grep 断言永远失败），
且 G5 运动门禁在全部 7 部上**平凡通过**。

### 10.2 确定性

同一 spec 连跑两次，`index.html` **字节相同**（`test/kernel.test.mjs` 断言）。

### 10.3 反过拟合：两部片在结构上确实不同

两个不同 brief（"硬件 发布会 科技" vs "美食 文化 手作 东方"）生成的成片：

| 维度 | 结果 |
|---|---|
| 美学族 | editorial → lab |
| 风格变体 | kinfolk-linen → concrete-brutal |
| 画幅 | portrait → landscape |
| 色相 | Δ65° |
| 布局序列 | `[field,anchor,stack,field]` vs `[field,stack,split,field]` |
| 镜头运动 | 重叠 0 |
| 贯穿载体 | progress-rail → camera-language |
| 节奏结构 | accelerate → impact |

**8/12 维不同**。像素层面同序号帧平均差 **46.2 / 255** —— 视觉上确实是两部不同的片。

### 10.4 运行时自测

`node test/kernel.test.mjs` → **23 通过 / 0 失败**，覆盖：
rng 确定性、对比度广域扫描（含中明度死区）、形态×布局约束、
冒烟求值正反例、端到端生成、契约一致性、时间轴一致性、确定性、反重复、内容校验。
（对照：旧库**零单元测试**。）

### 10.5 本次实测发现并修掉的真 bug（都是旧架构会漏到渲染才暴露的）

| # | 症状 | 根因 | 修法 |
|---|---|---|---|
| 1 | 中灰配色对比度只有 2.47:1 | 明暗方向判界用了 0.5 亮度，而真正的交叉点是相对亮度 0.1791 | 用交叉点判界；见 `color.mjs` |
| 2 | 同上，仍有一批中明度配色无解 | `bg` 与 `surface` 分跨 WCAG 交叉点两侧，**不存在**同时达标的文字色 | `surface` 一律朝远离交叉点的方向偏移 + 底色推离死区；见 `tokens.mjs` |
| 3 | 浏览器报 `dir is not defined` | ambient 的 tween 字符串把 `dir`/`a` 当字面量发射，没做生成期插值 | 修正插值，并新增**生成期冒烟求值**（`smokeEval`），此类 bug 不再可能流到 check |
| 4 | `compare` 场景渲染出空网格 | `stack` 布局只读 `items`/`support`，不认 `sides` | 补 `sides` 映射链 |
| 5 | 入场 tween 指向不存在的 `.ch` | `maskRise` 被用到没有 `.msk>.ch` 结构的布局上 | 布局声明 `maskReady`，动效据此降级为 waterfall |
| 6 | 下一场在接缝前提前可见 | 接缝用 `fromTo`，而中间场景既是入场方又是出场方；GSAP 在编写时就写入 from 值，后者覆盖前者 | 接缝全部改为 `set`+`to`（可见窗口本来就由框架保证） |
| 7 | 装饰光斑被判"内容溢出" | 装饰元素位置在画面外 | 加 `data-layout-ignore`（而非关掉整棵子树的审计） |
| 8 | 交叉淡化期文字重叠告警 | 重叠接缝双场同渲，文字几何上必然重叠 | 构造期给**参与动画的入场文字块**标 `data-layout-allow-overlap`（窄范围，不标场景容器） |

### 10.6 结论

**"不用 examples 也能做好"成立**：内核全程不读 `examples/`，产出通过平台全量门禁；
"会不会更同质化"的答案也成立——多样性不再靠自觉，而是规划器的硬约束，
且已用双 brief 实测证明结构差异 ≥8 维。

---

## 7. 风险与对策

| 风险 | 对策 |
|---|---|
| 生成器过度抽象把画面做"平" | 布局族参数保留大范围；`escape hatch`：生成的 HTML 可手改，也可直接用原语手写场景 |
| 迁移期知识丢失 | `knowledge/` 全量保留散文护城河，只做去重与过时修正（不在 P2 删任何 reference） |
| 运行时成为新的单点 | 运行时零依赖、纯函数、可单测；输出是普通 HTML，不引入私有运行时锁死 |
| CDN 依赖 | GSAP 仍走 CDN（与现状一致）；P4 评估改为随包本地 vendored，消除渲染机网络依赖 |
| 破坏性阶段误删 | P5 之前所有改动**只新增**；`examples/` 在 P5 由单独 commit 删除，可 revert |

---

## 8. 与旧库的资产处置对照

| 旧资产 | 处置 | 理由 |
|---|---|---|
| `examples/`（23.2 MB） | **删除** | 过拟合源头；改为 `vmk demo` 按需生成 + 少量关键帧锚点 |
| 11 份 `skeletons/*.md` | **溶解** | 拆成 `forms`（语义）+ `layouts`（空间参数），不再有可复制的整段 HTML |
| `references/*.md` 工艺散文 | **保留并重组** | 这是真正的护城河，价值在被验证过的经验，不在代码 |
| `styles/*/pack.json`（16 包） | **保留** | 已是纯数据 + 数据算法分离的良好设计 |
| `forms/forms.json`（12 形态） | **保留并复用** | 影片级形态池是正确的抽象，直接进 planner |
| `assets/*.js` | **保留并入 runtime** | canvas-kit / viz-dsl 作为原语被运行时调用，而非被复制 |
| 17 个 CLI 脚本 | **收敛为 `kit/verify` + 4 个 vmk 子命令** | 消除逐字节重复；修掉平凡通过与永远 exit 0 的问题 |
| `morph-kit.js`（36 KB，从未被用） | **降级为可选原语** | 未被任何成片验证过，不进默认路径 |
| `scripts/sync-workspace.mjs` | **删除** | 双头同步是"唯一权威"原则确立前的历史包袱 |

---

## 9. 附：本次实测留下的方法论

1. **平台契约要实测，不要抄文档**——本次探针 20 分钟就推翻了旧库 5 行坑表 + 一整个契约章节；
2. **门禁会静默腐烂**——CI 里的字符串断言、默认选择器失配，都不会报错，只会"永远通过"或"永远失败"；
3. **反重复系统必须先自查**——`exempt: ["examples/"]` 让样板房免检，是这次同质化的直接制度原因。
