---
name: motion-recipes
description: "反呆板配方库——HyperFrames 场景的'菜谱层'，专治产出视频像 PPT：文字堆砌、动效贫乏、转场生硬。提供五步场景工序（骨架→照片层→运镜→动效预算→接缝选型）、六类可直接复制的场景骨架代码（照片场/数据场/对比场/收尾场/视频背景场/粗野主义大字报场）、'平滑'转场的正确做法（主力=同世界 re-layout；morph-kit 共享元素飞行仅限三前提全满足，20260826 demo 实测效果差、有清场飞行前科）、每场动效最低预算表、量化反呆板审计。凡用 HyperFrames 写任何场景/composition、或用户反馈'像PPT/呆板/平淡/不高级/转场生硬/想要平滑或Morph转场'时必须加载。与 motion-doctrine（法条：禁止什么）互补——本 skill 给'照抄就能对的起点'。法规条管不住呆板，配方才能。"
---

# Motion Recipes — 反呆板配方库

法条层（`motion-doctrine`）告诉你什么不能做；本 skill 给你从零到好看的固定工序和可复制配方。
**为什么需要它**：v1 美网项目 check 全绿但"像 PPT"整片重做——法条管不住保守默认值
（裸 div + 大字 + 淡入），只有"第一步就抄对的骨架"才管得住。三个项目的复盘全部沉淀在这里。

## 规则的规则：护栏不是轨道（先读这段，防止把本库用成模板）

本库的一切规范分四级，读任何一条规则前先判它的级：

| 级 | 是什么 | 典型 | 能否打破 |
|---|---|---|---|
| 🔒 铁律 | 违反 = 机器报错/渲染必然翻车 | transform+opacity-only、`@font-face` 声明、确定性渲染(禁 Date.now)、clip 显隐契约、CSS 预隐藏 | 不可破，但**可换实现**——理解"为什么"后找等价做法 |
| 📏 门槛 | 违反 = 人因/审美必然翻车(像 PPT/看不清/来不及看) | 照片层 ≥50%、停留保底公式、字号下限、无静帧、单屏 ≤3 组 | 是**下限不是上限**——它只管"不难看"，不管"多好看" |
| 🎨 默认 | 大概率好的选项，省掉每次都重新决策 | SlowMo 缓动、左对齐、词块遮罩入场、转场词汇 ≤3、双段进站 | **可打破，带理由**——打破后把新做法回写变体(见 variation.md) |
| ✨ 创作区 | 规则没覆盖的维度 | 骨架组合、新转场词汇、新贯穿载体、新信息形态 | 鼓励发明——发明通过渲染验证后回写，成为新默认 |

**用法三条**：
1. 本库给的是**起点不是终点**：骨架/配方是"照抄就能对的开头"，抄完骨架，画面怎么发展是你的创作——规则只保证你不从烂开头起步；
2. **门槛与默认的区分是自由度**：看到"必须/一律"先问"这是机器翻车还是审美偏好？"——前者查铁律，后者大概率是可打破的默认；
3. **打破默认的验收**：带理由 + 过三道门禁 + 渲染看效果——成立就回写 variation.md 变体库，让后来者多一个选项而不是少一个。

## 呆板的三个成因 → 对应解法

| 成因（每次都犯） | 本 skill 的解法 |
| --- | --- |
| 裸 div + 文字起步，想到哪写到哪 | **五步工序**，第一步就从骨架抄起（下文 Step 1） |
| 没有真实像素素材，纯 CSS 图形+文字必然平 | **照片层规则**（Step 2）——照片是主角，不是压暗的纹理 |
| 动效只有"入场淡入 + 出场淡出"，中间全静止 | **每场动效预算**（Step 4）——不达标不许进 G5 |
| 转场只有淡入淡出/硬切 | **接缝选型表**（Step 5）+ `morph-kit` 平滑转场 |

---

## 场景五步工序（每场都必须走完，顺序固定）

### Step 0 — 差异化设计（防"部部一样"，G1 分镜前执行）

读 `references/variation.md`：对照最近成片列**差异清单**（骨架组合/转场词汇/贯穿载体/节奏结构/
版式重心，≥3 处结构性不同），骨架从**变体库**里选而非照抄参考实现，贯穿载体与转场词汇**重新挑选**。
参考实现只许抄配方代码段，不许抄结构编排。雷同 = 打回重设计。

### Step 1 — 选骨架，禁止裸 div 起步

先判断本场属于哪一类，打开 `references/scene-skeletons.md` **复制对应骨架的完整代码**，
再替换内容。六类骨架（基础四类 + 两个实战扩展）覆盖绝大多数场景：

| 骨架 | 何时用 | 反 PPT 的关键 |
| --- | --- | --- |
| `hero-photo` 照片主角场 | 开场钩子、地点/事件/氛围 | 全出血照片 + scrim + 图形层 + 左对齐大字 |
| `data-hero` 数据场 | 任何数字/统计/排名 | 数字必须有**图形容器**（记分牌芯片/进度条/迷你图），数字一律 count-up |
| `split-compare` 对比场 | A vs B、前后、两选项 | 左右/上下分屏，天然是 morph 转场的搭档 |
| `closer` 收尾金句场 | 结尾、payoff | 大金句 + 道具/照片 + inverse zoom 落点 |
| `bg-video` 真实视频背景场 | 极奢实景、长镜头跨场漫游 | Track 0 跨场视频长镜头 + 顶层 HUD/Baton 晶体卡片 |
| `brutalist-poster` 粗野主义大字报场 | 空间发布、先锋概念揭幕 | 220px+ 纯白特黑巨幕大字 + 3D模型 15%~20% 微压字穿插景深 |

单场骨架内**信息组 ≤3**（一个主角 + 最多两个辅助组）。想放第 4 组 → 拆成两场或用
staged reveal 分拍进场（见 `references/motion-patterns.md` §节拍）。

### Step 2 — 照片层规则（真实像素是反 PPT 第一杠杆）

- **≥50% 的场景必须带真实照片层**（图库 CDN 直链 / 用户供图 / AI 生图）。纯图形场（图表/图示）不超过一半。
- **照片是主角，不是纹理**——这是 v2 之后最常见的退化：把 brightness 压到 0.3 变成"黑底花纹"，
  等于没有照片。基线：`filter: saturate(.65) brightness(.6~.9)`，文字落点处加方向性 scrim
  （`scrim-left` / `scrim-up`），全屏 grain 6~9%。让照片的亮部、光影、透视**可被看见**。
- 照片主题必须验证（v1 教训：S3 放了足球场照片）。下载小图拼 contact sheet 先审一遍。
- 仰拍透视显歪：`object-position` 裁掉下部 + 把 zoom 烘进 GSAP（scale 1.18→1.24）压平。
  CSS transform 与 GSAP tween 同属性冲突，**zoom 一律走 GSAP**。
- 完整处理规范（唯一权威）：`media-use/references/media-treatments.md`。

### Step 3 — 运镜必配：camera-with-intent

**静帧入场视同失败。** 每场照片层挂全场线性缓推（Ken Burns），一行都不能省：

```js
/* 缓动用 SlowMo(需 EasePack):起手加速→匀速→收手减速;ease:none 匀速=数控感(web.dev: linear feels robotic) */
tl.fromTo("#s1-photo img", { scale: 1.06 }, { scale: 1.13, duration: <场长>, ease: "slow(0.75, 0.5, false)", immediateRender: false }, <场start>);
```

⚠ 滚动相机模式：照片滑行途中即入画，缓推 fromTo **去掉 immediateRender:false**（from 态预应用，否则到站帧 scale 突跳 8%——「到站卡一下」，snap 检测必抓）；
变体：`transformOrigin` 从远到近推（establish wide → arrive on subject）、横移版
（scale 微增 + x 位移）。法条细节见 `motion-doctrine` Part 2。文字入场完成后**保持静止**——
持续运动由照片层和 Step 4 的动效路由负责，禁止文字 idle 呼吸/漂浮。

### Step 4 — 每场动效预算（不达标不许进 G5）

每场对照下表清点，**任何一条不满足就回工序补**：

| # | 预算项 | 最低标准 |
| --- | --- | --- |
| 1 | 相机运动 | ≥1 个全场持续的缓推/横移（Step 3） |
| 2 | 入场 | ≥2 组错峰进场（waterfall entry，按 weight 分档），**禁止全队同步淡入** |
| 3 | 场内持续运动 | ≥1 条 motion-doctrine 的持续路由：staged reveal（每 1.5~2.5s 放出一个新信息组）/ UI life（进度走、数字跳）/ 元素演一场戏 |
| 4 | 数字 | 一律 count-up（tabular-nums），禁止静态数字 |
| 5 | 强调 | ≥1 处关键词变色（`.hl` 金色）或图形强调（下划线 draw / 圆点钉） |
| 6 | 静帧 | 任意 0.5s 窗口内画面必须有变化；掐表自查入场结束→出场开始之间；**接缝落定→下一拍之间不留死区**（渲染后跑 `scripts/audit.mjs` 验证，ERROR=0 才算过） |
| 7 | 链接感 | 全片 ≥1 个贯穿载体（进度线/常驻 HUD/延续 KB），接缝 world 流动（视差版 ctc）而非硬切——观众要感到"这是一部片，不是一堆片段" |
| 8 | 停留保底 | 每个信息组"清晰完成 → 离场开始" ≥1.3s（数字按 count-up 落定算；长标题 ≥2s）。来不及看 = 排点失败，加场长，不许砍停留 |
| 9 | 仍要防呆 | 静场内禁止 idle 呼吸/漂浮/发光脉冲——用预算 3 的"有意义的运动"填，不用抖动填 |

配方代码：`references/motion-patterns.md`（count-up / waterfall entry / 金句强调 / staged reveal 节拍，
全部 transform+opacity-only，seek-safe）。

### Step 5 — 接缝选型（转场词汇全片 ≤3 种，相邻接缝不同型）

用户想要 PPT"平滑"时的**正确等价物**（**20260829 起平滑 = 默认首选**——普通边界只要两场共享世界就先考虑平滑， iris/ctc 留给真正的新世界）：

| 信号 | 用哪种 | 出处 |
| --- | --- | --- |
| 同一个"世界"换布局（背景延续、元素挪位换内容）——**平滑感的主力方案** | **同世界 re-layout**：根本不切场景，在一场之内把两套布局补间过去，背景与 KB 不动，元素各自滑到新位 | `references/scene-skeletons.md` §同世界 re-layout |
| 两场**真有同一个实体元素**且环境延续（照片从缩略图飞成主图、卡片换位），配对 ≥3 组 | `morph-kit` 共享元素飞行——**条件苛刻，三个前提缺一不可**，否则必翻车 | `references/morph-kit.md` |
| 普通场景边界（默认） | cut-the-curve，走全片 current 方向 | `cut-the-curve` §3 |
| payoff / 大结论落地 | inverse zoom-through | `cut-the-curve` §2 |
| 大字文本 → 大字文本 | waterfall cut（逐词接力） | `cut-the-curve` §4 |
| 同一面内的状态切换、偶发亮点 | rack-focus blur-cut（≤1 次/8s） | `cut-the-curve` §5 |

**morph-kit 的血泪教训（20260826 demo 实测）**：布局差异大 + 配对少 + worldFade 清场 =
飞行中后段整个画面只剩孤儿飞行物，"闪空"比生硬更糟。**分镜阶段（G1）就问每条接缝：
这是"同一世界重排"还是"换了新世界"？前者用 re-layout，后者老实 cut-the-curve。
拿不准 = 不够格 morph。**详读 `references/morph-kit.md` 的失败模式一节再动手。

---

## 反呆板审计（G6 渲染前必过）

关键帧 contact sheet 拉出来，按 `references/anti-flat-audit.md` 的 **20 条机器+人工清单**逐条过
（含"删掉照片层还成立吗/信息组超 3 个/相邻帧雷同/连续 3 场同构图/捂住文字剩什么"五问的完整展开
与 audit.mjs 自动化项）。**npm run check 全绿 ≠ 好看**——审计是最后一道人工门。

---

## 文件路由（唯一内容索引；**新经验归属见仓库根 CONTRIBUTING.md 决策树**）

| 何时 | 读 |
| --- | --- |
| G1 分镜阶段 | `references/storyboard-template.md`（分镜表强制列）＋ `references/content-direction.md`（**内容导演**：文案三刀/信息形式决策树/景别五型）＋ `references/variation.md`（**Step 0 差异化设计**） |
| 开始写任何一个场景 | `references/scene-skeletons.md`（骨架代码 + **落地坑表**，先读坑表） |
| 场里有数字/入场/强调/节拍需求 | `references/motion-patterns.md`（GSAP 配方） |
| 关键帧抽帧(渲染前目检/交付截图) | `node <SKILL_DIR>/scripts/make-shots.mjs preview.html 2.5,8,13.5 --out snapshots/v2`(自动找浏览器/防缓存,替代手写 Edge for) |
| 日常看片 / 给用户定调 | `node <SKILL_DIR>/scripts/make-preview.mjs` → 打开 preview.html（零渲染网页预览：Space/←→/场景chips，`?t=秒` 直达；渲染仍用原 index.html）。逐 clip 片注意场景 DOM 契约三件套（见 scene-skeletons），否则预览全叠 |
| **渲染前(强制 gate)** | **渲染授权门**:①`preview.html` 存在且与当前 index.html 同版(make-preview.mjs 重新生成过)②用户本会话明确满意③三道门禁绿——三项齐备才允许 `render`;缺 preview/缺用户确认 → 先出 preview 等确认,禁止直接开渲(2026-09-01 起) |
| 结构选择：逐 clip vs 滚动相机 | `references/scroll-camera.md`（长页结构：相机 y 分段 tween、连续铺满三要求、工具边界——连续叙事/一镜到底首选）；滚动片 G5 加跑 `scripts/velocity-gate.mjs --seams ...`（接缝掉速/回滑/爆刹，exit 1 阻塞） |
| 任何接缝（转场总纲） | `references/transitions-taxonomy.md`（**六大族分类学/20+ 总索引/选型算法 v2**）＋ `references/transitions-lab.md`（丝滑五原则）＋ `references/morph-kit.md`＋ `references/scene-skeletons.md` §同世界 re-layout |
| G4 写完场景 / G5 校验 | `node scripts/design-lint.mjs index.html`（设计规范静态检查：字号/间距/安全区/层级/双规则冲突，E 阻塞） |
| G6 渲染前 | 先跑 `scripts/audit.mjs <成片> --seams ...`，再按 `references/anti-flat-audit.md` 过人工条目 |
| 配 BGM / 音乐节奏对齐 / 混音 | `references/audio-pacing.md`（BPM 网格=接缝对齐拍线、音乐结构↔情绪弧、ffmpeg 混音与 ducking、无声片附 BPM 标注） |
| 视觉设计决策（配色/材质/版式） | `references/design-language.md`（OKLCH 派生表/材质层级表/12 列网格/行长与竖排） |
| 想知道规范为什么是这样 / 校准参数 | `references/aesthetic-research.md`（美学研究依据：流畅性/Mayer/时长人因/阅读速率/峰终/显著性/安全区） |

参考实现:`OUT/20260830-pilot-v2/`(《一双跑鞋的 42 公里》,四类骨架的**当前工艺标准**示范——OKLCH/SlowMo 运镜/词块遮罩/count-up reveal/显隐契约/re-layout B/inverse zoom,入门首选)、`OUT/20260829-recipes-pilot/`(历史版本,仅作新旧对照)、
`OUT/20260829-coffee-ritual/`（暖调实战：双载体/缓动性格/接缝节奏）与
`OUT/20260829-city-night/`（**反模板实战**：变体库全部换新，零结构重合）、
`OUT/20260830-earth-core/`（**滚动相机正式作品**：双段到达+节拍滚、深度 HUD 三体同步、间隔带 SVG 水印——滚动相机结构以它为参考实现）——
三片均为已验证渲染（含接缝逐帧与审计产物样例，preview.html 即预览播放器实例），配方代码以它们为准。
**注意：参考实现是"配方代码"的出处，不是"结构编排"的出处——新片结构走 Step 0 差异化设计。**

**OUT↔本包 examples 映射**：`OUT/20260830-pilot-v2` = `examples/skeletons-pilot`；`OUT/20260830-earth-core` = `examples/scroll-camera-earth-core`。
`recipes-pilot / coffee-ritual / city-night` 为早期项目，仅作为结构对照，源码不在本包（需要时从源头工作区取）。

资产：`assets/morph-kit.js` —— 已在 20260826-morph-kit-demo 渲染验证的成品库，
复制到项目 `assets/` 即用，不要重写。
