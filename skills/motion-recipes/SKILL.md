---
name: motion-recipes
description: "反呆板配方库——HyperFrames 场景的'菜谱层'，专治产出视频像 PPT：文字堆砌、动效贫乏、转场生硬。提供五步场景工序（意图转译+风格选型→骨架选型→动效预算→接缝选型）、风格包系统（styles/ 16 变体+自由基因，pick-style 读账本反重复）、十一类可直接复制的场景骨架代码（skeletons/ 一骨架一文件）、画幅双轨平权（9:16与16:9）、'平滑'转场的正确做法（主力=同世界 re-layout；morph-kit 共享元素飞行仅限三前提全满足）、视线接力与明暗调光引导、每场动效最低预算表、量化反呆板审计。凡用 HyperFrames 写任何场景/composition、或用户反馈'像PPT/呆板/平淡/不高级/转场生硬/想要平滑或Morph转场'时必须加载。与 motion-doctrine（法条：禁止什么）互补——本 skill 给'照抄就能对的起点'。法规条管不住呆板，配方才能。"
---

# Motion Recipes — 反呆板配方库

法条层（`motion-doctrine`）告诉你什么不能做；本 skill 给你从零到好看的固定工序和可复制配方。
**为什么需要它**：v1 美网项目 check 全绿但"像 PPT"整片重做——法条管不住保守默认值
（裸 div + 大字 + 淡入），只有"第一步就抄对的骨架"才管得住。三个项目的复盘全部沉淀在这里。

## 规则的规则：护栏不是轨道（先读这段，防止把本库用成模板）

本库的一切规范分四级，读任何一条规则前先判它的级：

| 级 | 是什么 | 典型 | 能否打破 |
|---|---|---|---|
| 🔒 铁律 | 违反 = 机器报错/渲染必然翻车 | transform+opacity-only、`@font-face` 声明、确定性渲染(禁 Date.now)、clip 显隐契约、CSS 预隐藏 | 不可破，但**可换实现**——理解"为什么"后找等价做法（全文见 [core/contracts.md](core/contracts.md)） |
| 📏 门槛 | 违反 = 人因/审美必然翻车(像 PPT/看不清/来不及看) | 照片层/图解层 ≥50%、停留保底公式、字号下限（竖屏34/30px，横屏24/18px）、无静帧、单屏 ≤3 组 | 是**下限不是上限**——它只管"不难看"，不管"多好看" |
| 🎨 默认 | 大概率好的选项，省掉每次都重新决策 | SlowMo 缓动、左对齐、词块遮罩入场、转场词汇 ≤3、双段进站 | **可打破，带理由**——打破后把新做法回写变体(见 variation.md) |
| ✨ 创作区 | 规则没覆盖的维度 | 骨架组合、新转场词汇、新贯穿载体、新信息形态、新风格包 | 鼓励发明——发明通过渲染验证后回写，成为新默认 |

**用法三条**：
1. 本库给的是**起点不是终点**：骨架/配方是"照抄就能对的开头"，抄完骨架，画面怎么发展是你的创作——规则只保证你不从烂开头起步；
2. **门槛与默认的区分是自由度**：看到"必须/一律"先问"这是机器翻车还是审美偏好？"——前者查铁律，后者大概率是可打破的默认；
3. **打破默认的验收**：带理由 + 过三道门禁 + 渲染看效果——成立就回写 variation.md 变体库，让后来者多一个选项而不是少一个。

## 呆板的四个成因 → 本库解法

裸 div 起步 → Step 1 骨架；纯 CSS 无像素 → Step 2 置换规则；只有淡入淡出 → Step 4 动效预算；
转场生硬场景孤立 → Step 5 接缝选型 + 视线接力。（细节都在下文工序里，不再重复。）

---

## 场景五步工序（每场都必须走完，顺序固定）

### Step 0 — 30 秒意图转译与差异化选型（G1 分镜前必过）

根据用户 Brief，执行 **30 秒意图转译**，锁定美学与骨架路线（下表是默认推荐，非宿命——多样性由选型器保证）：

| 内容题材属性 | 推荐美学原型（Archetype） | 推荐核心骨架组合 | 运镜与视线语法 | 典型题材 |
|---|---|---|---|---|
| **A. 硬件/空间/运动/大事件** | **Precision Tech** (曜石黑金/毛玻璃) | `hero-photo` + `brutalist-poster` + `closer` | Ken Burns 缓推 + 视差 ctc | 跑鞋、汽车、美网、地标 |
| **B. SaaS软件/业务闭环/数据** | **Lucid Studio** (雪白/亚光卡/电光蓝) | `process-flow` + `diagram-reveal` + `split-compare` | 管道能量灌注 + 随动 HUD 游标 | 效率工具、金融财报、云架构 |
| **C. 美食/文化/手作/情感叙事** | **Warm Editorial** (暖燕麦/胶片Grain/宋体) | `hero-photo` + `split-compare` + `closer` | 柔和单侧暗角 + 不对称大留白 | 茶饮、咖啡、图书、人物随笔 |
| **D. 算法/架构/工程/源码解析** | **Brutalist Lab** (极客深灰/警戒橙/Mono) | `isometric-stack` + `focus-pan` + `process-flow` | 2.5D Z轴爆炸 + 摄影机极速俯冲 | 系统架构、微服务、算法推演 |

**差异化由多样性运行时机器化（2026-09-06 起，优先走这条路）**：
`node scripts/pick-style.mjs --slug <项目slug> --brief "<题材关键词>" [--aspect portrait|landscape]`
——读取用户级风格账本（`~/.video-motion-kit/ledger.json`），自动避开近期用过的美学族/变体/骨架组合/转场词/载体/节奏
（族冷却优先于题材惯性：brief 命中的族在冷却中会自动换族），输出「风格配方票」贴进分镜表头，
`storyboard-lint` 自动校验与近期成片结构性差异 ≥4 维。成片交付后回填账本：
`node scripts/ledger.mjs record --from-vote workflow/storyboard.md`。
无账本环境退回人工对照：列**九维差异清单**（原型/画幅/骨架/转场/载体/节奏/重心/景别/形式，≥4 处不同），写进分镜表头。

配方票同时给出**影片级叙事形态**（`form` 字段，池见 [forms/forms.json](forms/forms.json)）——**形态管顺序（按其 beats 铺场次结构），骨架管版式**，两层各自反重复。这是 v0.6.0 治"骨架同构"的核心：一部片先像它该像的那种"片"，再谈每屏怎么摆。

### Step 1 — 选骨架，禁止裸 div 起步

打开 [references/scene-skeletons.md](references/scene-skeletons.md) 查**速查索引**（11 骨架 + re-layout 接缝配方各适配什么形态），
到 `skeletons/<骨架id>.md` **复制完整代码**，再替换内容；clip 显隐契约与三层景深公共件抄自 [core/contracts.md](core/contracts.md)。
骨架清单：`hero-photo`（照片主角）/ `data-hero`（数据记分牌）/ `split-compare`（对比）/ `closer`（金句收尾）/
`bg-video`（视频背景）/ `brutalist-poster`（粗野大字报）/ `process-flow`（拓扑流动）/ `diagram-reveal`（趋势生长）/
`isometric-stack`（2.5D 架构）/ `focus-pan`（俯冲漫游）/ `perspective-mockup`（3D 长页漫游）。

单场骨架内**信息组 ≤3**（一个主角 + 最多两个辅助组）。想放第 4 组 → 拆成两场或用 staged reveal 分拍进场（见 `references/motion-patterns.md` §节拍）。

### Step 2 — 素材与图解置换规则（真实像素/动态拓扑是反 PPT 第一杠杆）

- **真实素材优先**：实物/生活/空间/运动题材，**≥50% 的场景必须带真实照片层或视频背景**。照片是主角不是纹理：`filter: saturate(.65) brightness(.6~.9)` + 方向性 scrim。图库搜不到精确叙事图时用**生成式素材**（super-video-maker/Seedance，prompt 五要素：主体+动作+光位+镜头+风格锚），生成后逐张目检。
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
| 3 | 场内持续运动 | ≥1 条持续路由：staged reveal / 管道能量灌注 / 动态图表生长 / 明暗调光聚焦（`§chiaroscuro-focus`）/ **hold 期环境 ambient（`§hold 期 ambient`，dead frames 头号处方）** |
| 4 | 数字 | 一律 count-up（tabular-nums），禁止静态数字 |
| 5 | 强调 | ≥1 处关键词变色（`.hl`）或图形强调（下划线 draw / 节点脉冲） |
| 6 | 静帧 | 任意 0.5s 窗口内画面必须有变化；掐表自查入场结束→出场开始之间；**接缝落定→下一拍之间不留死区**（渲染后跑 `scripts/audit.mjs` 验证，ERROR=0 才算过） |
| 7 | 链接感与视线接力 | 全片 ≥1 个贯穿载体；相邻场景严格执行**视线接力（`§focus-relay`）**，上一场焦点即下一场起点 |
| 8 | 停留保底 | 每个信息组"清晰完成 → 离场开始" ≥1.3s（数字按 count-up 落定算；长标题 ≥2s）。来不及看 = 排点失败，加场长，不许砍停留 |
| 9 | 防呆（信息层） | 文字/卡片/数字等**信息元素**禁 idle 呼吸/漂浮/发光脉冲——用预算 3 的"有意义的运动"填，不用抖动填（环境层的阈下 ambient 是义务，见 #3 与 §hold 期 ambient） |
| 10 | 密度上限（20260906 新增） | **同屏独立运动源 ≤4 处**（相机算 1；超过即"炫技型 PPT 感"——本表唯一的"至多"规则） |

配方代码：`references/motion-patterns.md`（count-up / waterfall entry / 金句强调 / staged reveal 节拍，
全部 transform+opacity-only，seek-safe）。

### Step 5 — 接缝选型（转场词汇全片 ≤3 种，相邻接缝不同型）

用户想要 PPT"平滑"时的**正确等价物**（**20260829 起平滑 = 默认首选**——普通边界只要两场共享世界就先考虑平滑，iris/ctc 留给真正的新世界）：
**同世界 re-layout**——根本不切场景，在一场之内把两套布局补间过去，背景与 KB 不动，元素各自滑到新位（代码：`skeletons/relayout.md`）。
两场真有同一个实体元素且配对 ≥3 组才考虑 `morph-kit` 共享元素飞行（三个前提缺一不可）；
其余按「什么在连续」选族 → **六大族 20+ 转场总索引、选型算法 v2、丝滑五原则与参数速查见 [references/transitions.md](references/transitions.md)**。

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

## 文件路由（按能力域索引；新经验归属见 CONTRIBUTING.md 决策树）

### 🧩 内容插件：加东西 = 加文件，核心不动
| 想加什么 | 去哪 | 怎么做 |
|---|---|---|
| 新美学风格 | `styles/<族>/<变体>/pack.json` | 格式与校验见 [styles/_schema.md](styles/_schema.md)；pick/seed 自动发现 |
| 新场景骨架 | `skeletons/<id>.md` | 复制最接近的骨架改写；在 references/scene-skeletons.md 索引表加一行 |
| 新转场 | `references/transitions.md` | 对应族表格加成员行；实装后把「未实现」改 ✓ |

### 🎬 域一：编导与分镜域 (Content & Storyboard)
| 阶段与任务 | 核心参考文档 / 门禁脚本 | 解决什么问题 |
|---|---|---|
| G1 分镜起步 | `references/storyboard-template.md` ＋ `scripts/storyboard-lint.mjs` | 标准 8 大必填列分镜模板，机器门禁自动拦截无素材/无拍点/无原型分镜 |
| 文案三刀与景别决策 | `references/content-direction.md` | 内容导演法：字数削至 ≤14 字、景别五型避免连续同景别、信息形式决策树 |
| 意图转译与差异化 | `references/variation.md` ＋ `scripts/pick-style.mjs` ＋ `scripts/ledger.mjs` | Step 0 差异化设计：选型器读风格账本生成配方票（机器反重复），账本 record/report 跨项目记忆 |
| 影片级叙事形态 | `forms/forms.json` ＋ `forms/_schema.md` | 12 种叙事形态池（节拍结构/骨架亲和/题材关键词/形态坑），配方票 form 字段——治"骨架同构"的影片级选项空间 |

### 🎨 域二：视觉系统域 (Design System, Optics & Generative Aesthetics)
| 阶段与任务 | 核心参考文档 / 门禁脚本 | 解决什么问题 |
|---|---|---|
| **★ 美学生长与无限风格** | `styles/` 风格包 ＋ `references/aesthetic-growth.md` ＋ `scripts/aesthetic-seed.mjs`（`npm run seed`） | 拒绝死板套模板：16 变体 pack + 5 维基因坐标 $(L,C,R,T,D)$，参数化生长自洽 Token、专属 SVG LUT 与动效性格 |
| 原型选型与 Token | `references/design-language.md` §0 | 四大美学原型 Token 派生（曜石科技/清透商业/温暖杂志/硬核工业） |
| 全片调色与重打光 | `references/design-language.md` §0.2 | 四大原型专属全局 SVG Color Filter LUT 矩阵，毫秒级统一全片素材冷暖色温 |
| 美学理论人因校准 | `references/aesthetic-research.md` | 认知流畅性、Mayer 双重编码、时长人因、视觉显著性研究依据 |
| 帧率与快门分流 | `references/design-language.md` §8 | 叙事 24/30 vs UI 60 按内容分流；on twos 分层拍率 |
| 生态对标与拉片清单 | `references/ecosystem.md` | 10 个值得拉片的开源项目（motion-canvas time-events/remotion skills…）+ 配套基建速查 |
| 影视构图与竖屏安全区 | `references/design-language.md` §3/§4 | 三分/lead room/前景遮挡；抖音安全区数值（顶 130/底 484/右 140） |
| G5 设计静态检查 | `scripts/design-lint.mjs`（或 `npm run lint:design`） | 横竖屏画幅比自适应；字号/间距模数/安全区/层级静态门禁，E 阻塞 |

### ⚡ 域三：动效与机位域 (Motion, Camera & Perspective)
| 阶段与任务 | 核心参考文档 / 门禁脚本 | 解决什么问题 |
|---|---|---|
| 场景骨架选型 | `references/scene-skeletons.md`（索引+坑表）＋ `skeletons/<id>.md`（代码） | 十一类场景骨架一骨架一文件（含 3D 长页漫游与抽象图解骨架）＋ 落地避坑指南表 |
| 合成契约与公共件 | `core/contracts.md` | clip 显隐三件套、字体声明铁律、三层景深公共件 CSS——写码前先抄 |
| 电影级光学与机位 | `references/motion-patterns.md` | 分层时长与角色曲线 `§分层时长体系`、hold 期 ambient、预备与跟随、手持微晃、节奏与呼吸（3-5s 重音）、动态拉焦 `§rack-focus`（预烘焙）、三层视差 `§layered-parallax`（速率差安全带）、视线接力 `§focus-relay`、明暗调光 `§chiaroscuro-focus`、count-up、on twos |
| 原生动态图解 DSL | `assets/viz-dsl.js` | 声明式流光能量导管、动态生长面积趋势图与随动 HUD，免手搓复杂 SVG |
| 确定性 canvas 动效 | `assets/canvas-kit.js` ＋ `references/canvas-motion.md` | 粒子场/流场线等氛围层（draw(t) 纯函数，seeded noise），突破 CSS/SVG 表现力天花板 |
| 拍线与 on-beat 动效 | `scripts/beat-grid.mjs` ＋ `assets/beat-grid.js` | BPM→拍线表与接缝吸附 API，audio-first：接缝落在重拍上 |
| 转场分类学与工艺 | `references/transitions.md` | 六大族分类、20+ 转场总索引、选型算法 v2、丝滑五原则与参数速查 |
| 同世界重排与元素飞行 | `skeletons/relayout.md` ＋ `references/morph-kit.md` | 平滑主力首选同世界重排；共享元素飞行（morph-kit）三前提与防闪空避坑 |
| 滚动长页结构 | `references/scroll-camera.md` ＋ `scripts/velocity-gate.mjs` | 长页连续滚动相机、双段到达；速度门禁自适应提取接缝，拦截掉速/回滑/爆刹 |
| 全片虚拟相机 rig | `references/camera-rig.md` | world 容器 + 对焦数学——场景切换退化为推拉摇移（配方就绪，待项目实测） |

### 🔍 域四：审计、质检与预览域 (QA, Audio & Preview)
| 阶段与任务 | 核心参考文档 / 门禁脚本 | 解决什么问题 |
|---|---|---|
| **G5 一键通关与刷新** | `scripts/gate-check.mjs`（或 `npm run check <dir>`） | 一键串联 G1分镜 + G5设计 + G5运动连续性，全绿自动刷新 preview.html |
| G4.5 零渲染网页预览 | `scripts/make-preview.mjs`（或 `npm run preview`） | Space 播放、←→ 逐帧微调、`?t=秒` 直达任意时刻；渲染授权门第一道基准 |
| 构图变体并排选择 | `scripts/make-variants.mjs`（或 `npm run variants`） | 钩子场出 2-4 版构图并排预览 + 同步时间滑杆——变体-选择循环，治"单答案创作" |
| 新旧版本关键帧对比 | `scripts/shot-diff.mjs`（或 `npm run shot-diff`） | 两版 composition 同帧截图 + 像素 diff 报告（差异率/包围盒/红标叠加）——改动回归一眼定位 |
| 剪映就绪包 | `scripts/make-delivery.mjs`（或 `npm run delivery`） | 渲染后从分镜表生成 `delivery/`：subtitles.srt 画面字幕骨架 + edit-notes.md 对接卡（场次入出点/接缝落拍候选/音频四路径速查）——画面轨到成片的交接物 |
| 视觉显著性审计 | `scripts/saliency-audit.mjs`（或 `npm run audit:saliency`） | 算法量化同屏多焦点抢戏，拦截切场前后跳跃过大（>450px）的无接力镜头 |
| 成片反呆板终审 | `scripts/audit.mjs` ＋ `references/anti-flat-audit.md` | 黑场/静帧/对比度量化拦截 ＋ 反呆板二十条人工打钩审查 |
| 惊艳登记与自评 | `references/highlights.md` | 正面清单（与坑表对称）：G6 自评三问、标杆锚点、被夸手法当轮登记——库的另一半记忆 |
| 音乐对齐与混音 | `references/audio-pacing.md` ＋ `scripts/beat-grid.mjs` | audio-first 工作流、BPM 网格对齐拍线、场景在重拍/元素在弱拍、J/L-cut 与音效设计、ffmpeg ducking 混音 |
| 快速抽帧目检 | `scripts/make-shots.mjs`（或 `npm run shots`） | 自动调起无头浏览器毫秒级抽检关键帧，免手工截屏 |

四大美学宇宙官方旗舰参考实现（见仓库 `examples/`，均通过 7-Gate 全量门禁）：
`perspective-web-showcase`（Lucid · 3D 漫游）· `precision-tech-hardware`（曜石 · 硬件发布会）·
`warm-editorial-lifestyle`（茶道 · 东方杂志）· `brutalist-algorithm-topology`(图解 · 架构拓扑) ·
`cyber-neural-terminal`（赛博 · 美学生长实证）。

资产（复制到项目 `assets/` 即用，不要重写）：`morph-kit.js` 共享元素飞行（20260826 实测）·
`viz-dsl.js` 动态图解 · `canvas-kit.js` 确定性粒子/流场 · `beat-grid.js` 拍线 API。
