---
name: motion-recipes
description: "反呆板配方库——HyperFrames 场景的'菜谱层'，专治产出视频像 PPT：文字堆砌、动效贫乏、转场生硬。提供五步场景工序（选型路由器→美学原型→骨架选型→动效预算→接缝选型）、四大美学原型（曜石科技/清透商业/温暖杂志/硬核工业）、十类可直接复制的场景骨架代码（照片/数据/对比/收尾/视频背景/粗野大字报/流程拓扑/数据趋势/2.5D架构/漫游微观）、画幅双轨平权（9:16与16:9）、'平滑'转场的正确做法（主力=同世界 re-layout；morph-kit 共享元素飞行仅限三前提全满足）、视线接力与明暗调光引导、每场动效最低预算表、量化反呆板审计。凡用 HyperFrames 写任何场景/composition、或用户反馈'像PPT/呆板/平淡/不高级/转场生硬/想要平滑或Morph转场'时必须加载。与 motion-doctrine（法条：禁止什么）互补——本 skill 给'照抄就能对的起点'。法规条管不住呆板，配方才能。"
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
| 📏 门槛 | 违反 = 人因/审美必然翻车(像 PPT/看不清/来不及看) | 照片层/图解层 ≥50%、停留保底公式、字号下限（竖屏34/30px，横屏24/18px）、无静帧、单屏 ≤3 组 | 是**下限不是上限**——它只管"不难看"，不管"多好看" |
| 🎨 默认 | 大概率好的选项，省掉每次都重新决策 | SlowMo 缓动、左对齐、词块遮罩入场、转场词汇 ≤3、双段进站 | **可打破，带理由**——打破后把新做法回写变体(见 variation.md) |
| ✨ 创作区 | 规则没覆盖的维度 | 骨架组合、新转场词汇、新贯穿载体、新信息形态 | 鼓励发明——发明通过渲染验证后回写，成为新默认 |

**用法三条**：
1. 本库给的是**起点不是终点**：骨架/配方是"照抄就能对的开头"，抄完骨架，画面怎么发展是你的创作——规则只保证你不从烂开头起步；
2. **门槛与默认的区分是自由度**：看到"必须/一律"先问"这是机器翻车还是审美偏好？"——前者查铁律，后者大概率是可打破的默认；
3. **打破默认的验收**：带理由 + 过三道门禁 + 渲染看效果——成立就回写 variation.md 变体库，让后来者多一个选项而不是少一个。

## 呆板的四个成因 → 对应解法

| 成因（每次都犯） | 本 skill 的解法 |
| --- | --- |
| 裸 div + 文字起步，想到哪写到哪 | **五步工序**，第一步就从骨架抄起（下文 Step 1） |
| 没有真实像素素材，纯 CSS 图形+文字必然平 | **真实照片 / 动态图解置换规则**（Step 2）——有实物用照片，抽象内容用动态拓扑，图形是主角 |
| 动效只有"入场淡入 + 出场淡出"，中间全静止 | **每场动效预算**（Step 4）+ **明暗调光视线引导**——不达标不许进 G5 |
| 转场只有淡入淡出/硬切，场景彼此孤立 | **接缝选型表**（Step 5）+ **视线接力（Focus Relay）** |

---

## 场景五步工序（每场都必须走完，顺序固定）

### Step 0 — 30 秒意图转译与差异化设计（G1 分镜前必过）

根据用户 Brief，执行 **30 秒意图转译**，直接锁死最佳美学与骨架路线：

| 内容题材属性 | 推荐美学原型（Archetype） | 推荐核心骨架组合 | 运镜与视线语法 | 典型题材 |
|---|---|---|---|---|
| **A. 硬件/空间/运动/大事件** | **Precision Tech** (曜石黑金/毛玻璃) | `hero-photo` + `brutalist-poster` + `closer` | Ken Burns 缓推 + 视差 ctc | 跑鞋、汽车、美网、地标 |
| **B. SaaS软件/业务闭环/数据** | **Lucid Studio** (雪白/亚光卡/电光蓝) | `process-flow` + `diagram-reveal` + `split-compare` | 管道能量灌注 + 随动 HUD 游标 | 效率工具、金融财报、云架构 |
| **C. 美食/文化/手作/情感叙事** | **Warm Editorial** (暖燕麦/胶片Grain/宋体) | `hero-photo` + `split-compare` + `closer` | 柔和单侧暗角 + 不对称大留白 | 茶饮、咖啡、图书、人物随笔 |
| **D. 算法/架构/工程/源码解析** | **Brutalist Lab** (极客深灰/警戒橙/Mono) | `isometric-stack` + `focus-pan` + `process-flow` | 2.5D Z轴爆炸 + 摄影机极速俯冲 | 系统架构、微服务、算法推演 |

对照最近成片列**九维差异清单**（原型/画幅/骨架/转场/载体/节奏/重心/景别/形式，≥4 处不同），写进分镜表头。

### Step 1 — 选骨架，禁止裸 div 起步

打开 `references/scene-skeletons.md` **复制对应骨架的完整代码**，再替换内容。十一类骨架覆盖所有形态：

| 骨架 | 何时用 | 反 PPT 的关键 |
| --- | --- | --- |
| `hero-photo` 照片主角场 | 开场钩子、地点/事件/氛围 | 全出血照片 + scrim + 图形层 + 左对齐大字 |
| `data-hero` 数据场 | 任何数字/统计/排名 | 数字必须有**图形容器**（记分牌芯片/进度条/迷你图），数字一律 count-up |
| `split-compare` 对比场 | A vs B、前后、两选项 | 左右/上下分屏，天然是 morph 转场的搭档 |
| `closer` 收尾金句场 | 结尾、payoff | 大金句 + 道具/照片 + inverse zoom 落点 |
| `bg-video` 真实视频背景场 | 极奢实景、长镜头跨场漫游 | Track 0 跨场视频长镜头 + 顶层 HUD/Baton 晶体卡片 |
| `brutalist-poster` 粗野大字报 | 空间发布、先锋概念揭幕 | 220px+ 纯白特黑巨幕大字 + 3D模型 15%~20% 微压字穿插景深 |
| **`process-flow` 拓扑流动场** | 业务闭环、时序流程、因果链 | SVG 能量管道流动（strokeDashoffset）+ 节点激活脉冲 |
| **`diagram-reveal` 趋势拓扑场** | 财经走向、模型跑分评测、收敛 | 折线/面积图动态生长 + 游标与 HUD 数值精确跟随 |
| **`isometric-stack` 2.5D架构场** | 系统架构、软硬件拆解、分层协议 | 2.5D 斜二测视角 + 沿 Z 轴抽拉悬浮爆炸 + 明暗聚光 |
| **`focus-pan` 画卷漫游放大场** | 代码走读、全景图深潜、微观细节 | 2.5x 宽幅画卷 + 摄影机极速俯冲聚焦 + 景深虚化与引线 |
| **`perspective-mockup` 3D长页漫游场** | SaaS走读、长网页展示、热榜资讯 | 3D倾斜大透视 + 漫反射地面投影 + 内部自主下滚 + Z轴悬浮视差 |

单场骨架内**信息组 ≤3**（一个主角 + 最多两个辅助组）。想放第 4 组 → 拆成两场或用 staged reveal 分拍进场（见 `references/motion-patterns.md` §节拍）。

### Step 2 — 素材与图解置换规则（真实像素/动态拓扑是反 PPT 第一杠杆）

- **真实素材优先**：实物/生活/空间/运动题材，**≥50% 的场景必须带真实照片层或视频背景**。照片是主角不是纹理：`filter: saturate(.65) brightness(.6~.9)` + 方向性 scrim。
- **抽象/纯逻辑题材图解置换**：算法推演、SaaS 业务流、系统架构等无实体题材，**严禁硬插不相干的实拍图**（最典型的烂 PPT 操作）。直接选用骨架七至十（`process-flow` / `diagram-reveal` / `isometric-stack` / `focus-pan`），以**矢量管道能量流动、2.5D 透视抽拉、动态曲线与俯冲漫游**等价置换照片层。
- 仰拍透视显歪：`object-position` 裁掉下部 + 把 zoom 烘进 GSAP（scale 1.18→1.24）压平。zoom 一律走 GSAP。

### Step 3 — 运镜必配：camera-with-intent

**静帧入场视同失败。** 每场照片层或 2.5D 画布挂全场持续微动（Ken Burns / 3D 缓慢自旋），一行都不能省：

```js
/* 缓动用 SlowMo(需 EasePack):起手加速→匀速→收手减速;ease:none 匀速=数控感(web.dev: linear feels robotic) */
tl.fromTo("#s1-photo img", { scale: 1.06 }, { scale: 1.13, duration: <场长>, ease: "slow(0.75, 0.5, false)", immediateRender: false }, <场start>);
```

⚠ 滚动相机模式：照片滑行途中即入画，缓推 fromTo **去掉 immediateRender:false**（from 态预应用，否则到站帧 scale 突跳 8%）；文字入场完成后**保持静止**——持续运动由照片层、管道流动或明暗调光负责，禁止文字 idle 呼吸/漂浮。

### Step 4 — 每场动效预算（不达标不许进 G5）

每场对照下表清点，**任何一条不满足就回工序补**：

| # | 预算项 | 最低标准 |
| --- | --- | --- |
| 1 | 相机运动 | ≥1 个全场持续的缓推/横移/3D自旋（Step 3） |
| 2 | 入场 | ≥2 组错峰进场（waterfall entry，按 weight 分档），**禁止全队同步淡入** |
| 3 | 场内持续运动 | ≥1 条持续路由：staged reveal / 管道能量灌注 / 动态图表生长 / 明暗调光聚焦（`§chiaroscuro-focus`） |
| 4 | 数字 | 一律 count-up（tabular-nums），禁止静态数字 |
| 5 | 强调 | ≥1 处关键词变色（`.hl`）或图形强调（下划线 draw / 节点脉冲） |
| 6 | 静帧 | 任意 0.5s 窗口内画面必须有变化；掐表自查入场结束→出场开始之间；**接缝落定→下一拍之间不留死区**（渲染后跑 `scripts/audit.mjs` 验证，ERROR=0 才算过） |
| 7 | 链接感与视线接力 | 全片 ≥1 个贯穿载体；相邻场景严格执行**视线接力（`§focus-relay`）**，上一场焦点即下一场起点 |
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
| G1 分镜阶段 | `references/storyboard-template.md`（分镜表强制列）＋ `references/content-direction.md`（**内容导演**：文案三刀/信息形式决策树/景别五型）＋ `references/variation.md`（**Step 0 差异化设计**）＋ `node scripts/storyboard-lint.mjs`（**G1 机器门禁**：必须 8 大要素/美学原型/画幅声明/资产方案，E 阻塞） |
| 开始写任何一个场景 | `references/scene-skeletons.md`（骨架代码 + **落地坑表**，先读坑表） |
| 场里有数字/入场/强调/节拍需求 | `references/motion-patterns.md`（GSAP 配方） |
| 关键帧抽帧(渲染前目检/交付截图) | `node <SKILL_DIR>/scripts/make-shots.mjs preview.html 2.5,8,13.5 --out snapshots/v2`(自动找浏览器/防缓存,替代手写 Edge for) |
| 日常看片 / 给用户定调 | `node <SKILL_DIR>/scripts/make-preview.mjs` → 打开 preview.html（零渲染网页预览：Space/←→/场景chips，`?t=秒` 直达；渲染仍用原 index.html）。逐 clip 片注意场景 DOM 契约三件套（见 scene-skeletons），否则预览全叠 |
| **渲染前(强制 gate)** | **渲染授权门**:①`preview.html` 存在且与当前 index.html 同版(make-preview.mjs 重新生成过)②用户本会话明确满意③三道门禁绿——三项齐备才允许 `render`;缺 preview/缺用户确认 → 先出 preview 等确认,禁止直接开渲(2026-09-01 起) |
| 结构选择：逐 clip vs 滚动相机 | `references/scroll-camera.md`（长页结构：相机 y 分段 tween、连续铺满三要求、工具边界——连续叙事/一镜到底首选）；滚动片 G5 加跑 `scripts/velocity-gate.mjs`（**自适应自动接缝发现**，免手填 --seams；接缝掉速/回滑/爆刹/起步 jerk，exit 1 阻塞） |
| 任何接缝（转场总纲） | `references/transitions-taxonomy.md`（**六大族分类学/20+ 总索引/选型算法 v2**）＋ `references/transitions-lab.md`（丝滑五原则）＋ `references/morph-kit.md`＋ `references/scene-skeletons.md` §同世界 re-layout |
| G4 写完场景 / G5 校验 | `node scripts/design-lint.mjs index.html`（设计规范静态检查：自适应横竖屏画幅比；字号/间距/安全区/层级/双规则冲突，E 阻塞） |
| **动态图解/复杂拓扑/数据趋势** | `assets/viz-dsl.js`（**声明式动态图解 DSL**：流动能量导管/平滑折线面积图/神经网络拓扑，免手搓复杂 SVG） |
| **G5 一键通关与刷新预览** | `node scripts/gate-check.mjs`（**一体化全量门禁**：一键自动串联 G1 分镜/G5 设计/G5 运动连续性并在全绿后自动刷新生成 preview.html，防漏跑） |
| **全片统一调色与重打光** | `references/design-language.md` §0.2（**全局 SVG LUT 滤镜矩阵**：四大原型专属电影胶片调色，素材色温毫秒级统一） |
| G6 渲染前/后审计 | 先跑 `scripts/audit.mjs <成片> --seams ...`，再跑 `scripts/saliency-audit.mjs <成片>`（**视线显著性与眼球跳视距离量化**），再按 `references/anti-flat-audit.md` 过人工条目 |
| 配 BGM / 音乐节奏对齐 / 混音 | `references/audio-pacing.md`（BPM 网格=接缝对齐拍线、音乐结构↔情绪弧、ffmpeg 混音与 ducking、无声片附 BPM 标注） |
| 视觉设计决策（配色/材质/版式） | `references/design-language.md`（OKLCH 派生表/材质层级表/12 列网格/行长与竖排） |
| 想知道规范为什么是这样 / 校准参数 | `references/aesthetic-research.md`（美学研究依据：流畅性/Mayer/时长人因/阅读速率/峰终/显著性/安全区） |

四大美学宇宙官方旗舰参考实现（见 `video-motion-kit/examples/`）：
1. `perspective-web-showcase/`（Lucid Studio · 16:9 横屏）：3D 空间漫游与倾斜长网页走读、Z 轴突出与柔和漫反射投影；
2. `precision-tech-hardware/`（Precision Tech · 9:16 竖屏）：极奢硬件空间发布会、2.5D 硬件分层抽拉、`§rack-focus` 动态拉焦、晶体记分牌 count-up；
3. `warm-editorial-lifestyle/`（Warm Editorial · 16:9 横屏）：东方茶道生活美学、宋体古典大留白排版、暖调胶片 LUT、双色非对称对比与金句印章；
4. `brutalist-algorithm-topology/`（Brutalist Lab · 16:9 横屏）：分布式推理内核架构、调用 `viz-dsl.js` 生成发光流动能量管道与动态生长折线面积图、零实拍图高级图解置换。
四部作品均为 7-Gate 全量门禁全绿验证工程（含分镜、规范、合成源码与 preview.html）。

资产：`assets/morph-kit.js` —— 已在 20260826-morph-kit-demo 渲染验证的成品库，
复制到项目 `assets/` 即用，不要重写。
