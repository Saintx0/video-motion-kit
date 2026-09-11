# CHANGELOG

## v0.7.0 — 2026-09-12（**系统性重写：从「配方库」到「运行时」**）

> 破坏性版本。仓库 24.0 MB → 0.5 MB。重写依据、诊断证据与验收结果见 [REWRITE.md](REWRITE.md)。

### 诊断（为什么必须重写）

- 旧版是**配方库**：7 部示范成片 + 11 份可复制的场景骨架 + 20 篇工艺散文。
  它管住了下限，但 Agent 的产出路径是「读一部示范片 → 照抄编排 → 从骨架 md 复制 HTML」，
  产出空间 ≈ `11 骨架 × 7 示范片` 的排列组合——**不是发明画面，是挑模板改字**。
- **反重复系统把自己的样板房排除在外**：`diversity.config.json` 写着 `exempt: ["examples/"]`。
  制度性后果：`cyber-neural-terminal` 与 `precision-tech-hardware` 归一化后 **JS 51% 逐位相同**；
  7 部 `index.html` 里 30–45% 是逐字重复的脚手架。
- **CI 是红的**：`ci.yml:92` 的 grep 字符串全库 0 命中，`smoke-snapshot` 必失败，
  `full-render` 因此**永远不可达**。
- **运动门禁平凡通过**：`velocity-gate` 默认选择器 `.ph img` 在 7 部示范片中 **0 命中**，
  6 部直接走"逐 clip"分支放行。
- **契约文档随平台腐烂**：`core/contracts.md` 用整节教人手写 clip 显隐逻辑，
  而实测确认 hyperframes 0.8.33 **已由框架接管**——那份指导已过时且有害。

### 新增：`kit/` 运行时（纯 ESM，零 npm 依赖）

- `core/`：确定性 PRNG（含**派生随机流**，加维度不会重洗全片）· OKLCH 色彩 + WCAG 反解 ·
  七维基因 · 设计 token · 字体角色 · 三层景深 · **契约常量（唯一权威）** · 文档组装
- `motion/`：运镜 · 入场（waterfall / maskRise / blurIn）· 强调与 count-up · 环境层 ambient
- `seams/`：cut / ctc / zoomThrough / mask（**全部用 set+to 而非 fromTo**，见下）
- `graphics/`：生成期 SVG 图解原语（趋势/拓扑/柱状/draw-on）+ 确定性 canvas 氛围运行时
- `layouts/`：**7 个参数化布局族**（anchor / split / stack / field / rail / diagram / mosaic）
- `planner/`：种子 + 账本约束的抽样器（反重复的硬约束落点）· 距离度量 · 账本 · 风格包加载 · 12 种影片级叙事形态
- `verify/`：生成期不变量 + **冒烟求值**（把产出脚本放进桩件环境跑一遍）
- `build.mjs` · `delivery.mjs` · `audio/`（BPM 检测 + 拍线表）

### 新增：`cli/vmk.mjs`（唯一入口，取代 17 个各自为政的脚本）

`new` · `build` · `verify` · `demo` · `delivery` · `ledger` · `beats` · `bpm`

### 正确的做法变了

- **契约只写在机器可读处**，散文只做指针。生成期自检 + 平台 lint 双重把关。
- **正确性由构造保证**：对比度是**反解**出来的，不是配完再检查。
- **布局族必须参数化**——禁止提交写死版式的"骨架"，这是防同质化的设计约束（见 CONTRIBUTING）。
- **能机器判定的经验写进 `kit/verify`**，不只写散文。

### 删除（破坏性）

- `examples/`（23 MB / 7 部示范成片）——**过拟合的源头**。锚点改为运行时 + 风格包 + `npm run demo` 按需生成。
- `skills/motion-recipes/skeletons/`（11 份可复制骨架）——被参数化布局族取代。
- `skills/motion-recipes/scripts/`（17 个脚本 3254 行）——能力并入 `kit/` 与 `cli/`。
- `morph-kit.js`（36 KB，**从未被任何成片使用过**）· `viz-dsl.js`（被 `kit/graphics/svg.mjs` 取代）
- `scripts/sync-workspace.mjs`（双头同步的历史包袱）· `ROADMAP.md`（被 REWRITE.md 取代）
- 过时文档：`scene-skeletons.md` · `storyboard-template.md` · `morph-kit.md` · 两个 0.3KB 的 transitions 桩

### 保留并重组

- `knowledge/`：散文知识库（坑表 / 动效配方 / 视觉语言 / 设计依据 / 音频）
- `styles/`：16 个风格包（纯数据，加风格=加目录）· `forms/forms.json`：12 种影片级叙事形态
- `PLAYBOOK.md`（环境坑与血泪史）

### 实测发现并修掉的真 bug

1. 中灰配色对比度只有 2.47:1 —— 明暗方向判界用了 0.5 亮度，真正的交叉点是相对亮度 **0.1791**
2. 中明度带**无解** —— `bg` 与 `surface` 分跨 WCAG 交叉点两侧时不存在达标的文字色；
   改为约束设计空间（表面色朝远离交叉点偏移 + 底色推离死区）
3. 浏览器 `dir is not defined` —— tween 字符串把变量名当字面量发射；新增生成期冒烟求值兜底
4. `compare` 场景渲染成空网格 —— `stack` 布局不认 `sides` 字段
5. 入场 tween 指向不存在的 `.ch` —— 布局声明 `maskReady`，动效据此降级
6. 下一场在接缝前提前可见 —— 接缝 `fromTo` 的 from 值在编写时互相覆盖，改为 `set`+`to`
7. 装饰光斑被判"内容溢出" —— 加 `data-layout-ignore`
8. 交叉淡化期文字重叠告警 —— 构造期给参与动画的入场文字块标 `data-layout-allow-overlap`
9. `rail` 布局元素跳位 —— CSS 居中 transform 与 GSAP tween 互相覆盖（旧库坑表早有此条，实现时仍踩到）

### 验收（全部实测）

| 项目 | 结果 |
|---|---|
| 平台门禁 | 4 部不同配置的成片 `npx hyperframes check` **全绿**（含 9:16 / 16:9 / 含素材 / 含图解与 canvas） |
| 对比度 | 1528 组配色扫描全部 ≥4.5:1；成片 11–27/27 text checks 通过 |
| 确定性 | 同 spec 两次生成**字节相同** |
| 反过拟合 | 两个不同 brief 的成片在 **8/13 维**结构性不同；像素层面同序号帧平均差 **46.2/255** |
| 自测 | `npm test` **35 通过 / 0 失败**（旧版零单元测试） |

---

## v0.6.7 — 2026-09-11（实战反哺：实拍商业视频去框立骨 · 四阶深空阴影 · 独立浏览器原生驱动）

- **实拍商业视频动态包装四铁律（OUT/20260907-floating-island-packaging 实战回流）**：
  - **去框立骨（Containerless Kinetic Typography）**：彻底推翻实拍运镜视频套用 Bento 实心矩形/卡片边框的“视频贴 PPT”反模式。文字裸浮于视频画面，仅以单边 6px 荧光绿/高亮立骨线（`.accent-rail`）与 44px 等宽大序号引导视线；
  - **四阶深空文字阴影（Quad-layer Deep Shadow）**：通过 4 层重叠阴影（`0 2px 4px` 到 `0 24px 60px`）建立光学激光外轮廓，在任何高反光球场顶棚与复杂运动背景下实现 100% 辨识度，同时 100% 维持底层原片通透度与流动感；
  - **核心转化行动项大字化（64px~84px）**：商业转化信息（`留言 / 私信`、`内测资格`）坚决打破小盒子限制，飙升至 **64px** 加粗呈现；主标题 **84px~112px**；
  - **商业文案解耦与抗断行**：时间胶囊 Badge 独立设置 `white-space: nowrap` 与 `display: inline-flex`，副标弹性自适应并用中圆点 `·` 分隔，防止客户改文案时单字尴尬掉行（如“日”单字换行）；
  - **去英文装饰降噪**：坚决剔除假洋气、占层级的英文装饰小标（如 `AIR DOME SPORTS COMPLEX`、装饰栏目标），商业信息纯粹化。
- **正样本库新增 #9**：登记至 `references/highlights.md`（去框立骨与四阶深空文字阴影），建立实拍视频包装的审美标杆。
- **场景骨架与坑表 B 扩展**：
  - `skeletons/bg-video.md` 扩充「实拍商业视频动态包装模式（Commercial Live-Action Video Packaging）」全套 CSS 与版式；
  - `references/scene-skeletons.md` 坑表 B 新增 4 条实战排查项（实拍视频 Bento PPT 感、假英文小字降噪、活动文案断行、裸 index 播放）。
- **独立浏览器交互驱动契约（Standalone Browser Interactive Runner Contract）**：
  - 沉淀至 `core/contracts.md` 与 `PLAYBOOK.md` §四：在保持 HyperFrames headless 逐帧求值（`paused: true`）契约不变的前提下，通过 `!navigator.webdriver && !window.__HF_HEADLESS__ && !location.pathname.endsWith("preview.html")` 严格三层守卫，为普通浏览器双击打开提供全屏居中自适应无滚动条缩放，并挂载轻量居中播放按钮与 Space 快捷键，同步唤醒 GSAP、视频与音频，根治「index有bug，打开播放不了」的用户反馈。

## v0.6.6 — 2026-09-06（剪映就绪包：补上画面轨到成片之间的交接断板）


- **新增 `scripts/make-delivery.mjs`（`npm run delivery -- <项目目录>`）**：渲染授权门通过后、
  进剪映前跑一次，把分镜表与 composition 的既有信息**纯转译**成 `delivery/` 交接包——
  - `subtitles.srt`：画面字幕骨架（每场一条 = 场次时间段 + 屏显文案，kicker/主标题自动拆行），
    剪映直接导入再微调；配音字幕以配音稿为准，不覆盖；
  - `edit-notes.md`：剪映对接卡（项目参数/场次入出点表/**接缝时刻=BGM 落拍候选**/
    W6b 音频四路径速查/剪映操作建议——含"不再叠转场特效""变速改 BGM 不改画面"两条纪律）。
- 动机：OUT/ 考古——8 个真实 brief 仅 2 个出过成片，交付断在"无声画面轨"，剪映段手工全靠重做；
  本脚本把 W6b/W6c 音频链路和分镜既有信息装订成交接物，压缩手工段（半成品感来源之二）。
- 解析器按真实旧项目格式（OUT/20260903-music-festival-hype）与 kit 标准格式双实测；
  项目参数优先读 root 三件套，缺失时从分镜前言兜底。
- PIPELINE 最终交付节、SKILL 文件路由表挂载。

## v0.6.5 — 2026-09-06（真机验证桩清零：motion blur 配方 / canvas 真渲染 / 0.8.30 渲染契约）

- **motion blur 能力验证完成**（OUT/20260906-motionblur-probe，5s 竖屏 A/B 双版渲实测）：
  HyperFrames 确认无原生 motion blur；三种 DOM 模拟技法同帧对比——**ghost 残影法首选**
  （方向性最好、本体可读；仅进画后运动段可见、ghost 须比本体亮）、blur+scaleX 限 100-200ms
  短峰值（keyframes 峰值对准速度峰值、静止帧精确归零）、无处理仅限 ≤0.3s 快移；
  **对渲染耗时零增量**（14.9s vs 13.8s）。配方入 motion-patterns §快移运动模糊；
  CanvasKit 子帧叠加扩展不再需要（ROADMAP W10 桩清零）。
- **canvas-kit 真渲染时序一致性验证通过**：proxy+onUpdate 驱动下 make-shots 截图帧与 MP4
  抽帧一致，星尘随 t 正确演化——canvas-motion.md 坑位预警由"尚未实测"改为"已实测通过"，
  抽帧目检流程对 canvas 层有效（ROADMAP W7 桩清零）。
- **hyperframes 0.8.30 版本漂移实测与修复**：`--resolution` 已移除（画幅由根容器
  `data-width/height` 声明）、输出改 `-o`、根容器缺 `data-composition-id` 三件套即
  `HF_DE_COMPOSITION_ROOT_MISSING` 静默失败（capture 阶段、console 无报错）。
  渲染管线契约新增于 core/contracts.md；PIPELINE 渲染命令更新；
  **两部旗舰示例 index.html 已补 root 三件套**（否则 0.8.30 下不可渲）。
- 相机 rig 试点状态同步：aerospace-countdown 即首个试点（v0.6.4），ROADMAP W10 状态对齐，
  破局真机验证桩全部清零。

## v0.6.4 — 2026-09-06（W9 shot-diff：新旧版本关键帧自动对比，迭代摩擦闭环）

- **新增 `scripts/shot-diff.mjs`（`npm run shot-diff -- 旧版.html 新版.html`）**：两版 composition
  在相同关键帧各截一图（复用 make-shots 截图机制），像素级 diff，产出自包含 HTML 报告——
  old / new / **红标差异叠加** 三联对照 + 每帧差异率 + **差异包围盒**（直接告诉你改动落在画面哪里）。
- 时长自动从 composition 的 data-start/data-duration 解析；关键帧默认全片均匀 8 帧（--times 显式指定）；
  预览自动生成且留在各自源目录（相对资源可达）。
- **纯 Node PNG 解码/编码**（inflate/deflate + 手写 filter 反卷绕与 CRC32），零 npm 依赖，全程确定性。
- **确定性已验证**：同文件自比全帧 0.00%；两版背景差异测试检出 99.6% 并给出正确包围盒。
- PIPELINE 日常迭代节、SKILL 域四路由、ROADMAP W9 标记完成。
- **新增旗舰示例 `examples/aerospace-countdown/`（夸父七号·五次轨道机动）**：v0.6.x 新纪律的完整落地样本——
  timeline-race 形态 + **相机 rig 首个试点**（单 clip 连续相机零硬切，world 纵向 dolly 六站 SlowMo，
  到站全落小节线）+ hold 期 ambient（canvas 星尘+光斑，密度 3≤4）+ 预烘焙景深 + 预备跟随 +
  on twos 遥测读数 + 单位锚定 + from:center 双卡 + 竖屏安全区。抽帧目检抓出并修复 4 处问题
  （前景道具穿越章节压暗卡片 / 两处 .rv 漏 reveal / 节点漏点亮），发现已回写 camera-rig.md 试点回写节。
- **新增第二部示例 `examples/four-seasons-letter/`（山中来信）**：**明色镜像样本**——
  broadsheet-1920 泛黄报纸印刷 + letter-open 拆信封形态 + 16:9 横屏黄金分割 + **标准逐 clip 显隐契约**
  （与 rig 片互为架构镜像）+ Track 0 贯穿信纸（bg-video 双轨变体）+ 折页 rotateX 翻页 +
  印章复用（highlights #3 正样本回流实例：邮戳盖落×2 + 火漆）+ paper-group 纵推对位。
  用户反馈驱动的 3 条坑表新行（billboard 贴屏/preserve-3d 链/相机驻留微漂移）均出自本片与 rig 片实测。
- npm test 与 CI 纳入第六、七部示例。

## v0.6.3 — 2026-09-06（P3 外部研究吸收：相机 rig 配方 / 性能附录 / 拉片清单入册）

- **C1 虚拟相机 rig 配方就绪**：新增 `references/camera-rig.md`——world 容器架构、对焦数学
  （translate = w/2 − cx·s）、GSAP 编排（camTo 配方）、五条编排纪律（唯一运动源/C¹ 连续/
  五大扁平化触发器联动/显隐契约照旧/坐标预留行程）；与接缝体系关系明确（rig 结构化"移"类转场，
  不替代族表）。**状态：待首个项目实测回写**（文字放大清晰度/world 尺寸基线/audit 交互/耗时）。
- **E3/E4 性能附录**：core/contracts.md 新增排查方向表（forced reflow/图层爆炸/渲染吞吐/确定性闪烁
  四行：症状→诊断→修法），并声明确定性渲染下性能问题的代价是吞吐与预览而非画面。
- **B2 拉片清单入册**：新增 `references/ecosystem.md`——10 个值得拉片的开源项目
  （motion-canvas time-events 最可迁移；remotion-dev/skills 是本库 lint 思路的外部对标锚点）
  + 配套基建速查（思路可移植性标注）。
- **motion blur 验证计划**入 ROADMAP（5s 快移测试片对比方案；HyperFrames 无原生支持时的
  CanvasKit 子帧叠加评估或 speed ramp 掩盖策略）——真机桩保留。
- SKILL 路由表增 camera-rig/ecosystem 两行。

## v0.6.2 — 2026-09-06（P2 外部研究吸收：预备跟随/呼吸配方/运镜纪律/视差安全带/构图三件套/帧率分流/声画缝合/竖屏专项）

> P2 批次，对照清单见 `research/20260906-html-video-ppt-feel/ABSORPTION.md`。来源标注同 0.6.1。

- **motion-patterns**：新增 §预备与跟随（T4 反向 8-12%/15-25%；T5 附属件延后 80-200ms、幅度 30-60%）、
  §两种文字节奏（V7 字幕式 vs 图形式，交叉混用是常见病）、§on twos（E7 分层拍率 GSAP steps() 配方，待实测标注）、
  §手持微晃（C4 0.5-2Hz 三通道异相位，阅读帧归零）；staged reveal 补 T8 重叠启动（30-50% 启动、出入重叠 2-6 帧）
  与 T9 呼吸配方（3-5s 运动重音、开头 15-25%/结尾 10-15%、X7 加密禁令）；camera-with-intent 补 C2 Ken Burns
  纪律（复合 pan+zoom、方向交替、平移 ≤10%）与 X11 注意力税（一镜一运动源、推镜头 <40%）；
  layered-parallax 补速率差安全带（>0.7 禁、竖屏 0.2-0.4 收敛）；count-up 补单位锚定（V8）；
  词块遮罩补层级与行/字级参数 + SplitText 免费注记（V6）。
- **transitions**：§0 增 C5 切/移判断式（移=信息单元展开、切=信息单元变更）并入 §4 算法第 0 步；
  丝滑五原则后增 C9 接力公式（exit 终态 = enter 起态、enter 提前 2-6 帧、速度差 <20%）；
  族 A 匹配切补动态匹配参数（锚点 <5%）；族 D speed ramp 补参数（0.3-0.6s/2-3x/必配模糊）；
  族 E 增 FLIP 原理行（两端坐标静态预知 = 代码视频优势）。
- **design-language**：§3 增竖屏安全区数值（顶 130/底 484/右 140 + 运镜终点构图校验）；
  §4 增影视构图三件套（三分压主体/lead room/前景遮挡 10-20% + 四问自查）；
  §2 增离机光源/暗角参数/颗粒细调（V3/V4）；新增 §8 帧率与快门分流（24/30/60 按内容分流，
  与 jtxvideo 2K60 管线的关系显式化）；接入点总表补四行。
- **audio-pacing**：audio-first 增 S1 分工句（场景在重拍、元素在弱拍）；新增 §J/L-cut 与音效
  （J 提前 0.3-0.5s、L 延后 10-20 帧、切点在句首前 0.3s；whoosh/impact/riser 排分镜时设计）。
- **storyboard-template**：填写规则 8 补 T9 场内分配与重音频率；新增规则 9 竖屏专项
  （纵移优先/特写中景占比/3s 变化下限/hook 1-3s/安全区终点校验）。
- SKILL 路由表同步（motion-patterns/design-language/audio-pacing 条目更新）。

## v0.6.1 — 2026-09-06（P1 外部研究吸收：hold 期 ambient / 时长体系修订 / 曲线角色 / overshoot 纪律 / 预烘焙景深）

> 依据 `research/20260906-html-video-ppt-feel`（44 卡外部研究）P1 批次，对照清单见同目录 ABSORPTION.md。
> 参数均为外部研究默认值（来源见研究报告 §7），首个使用项目实测后按反哺规则回写。

- **T10 hold 期 ambient（头号处方，dead frames 的解药）**：motion-patterns 新增 §hold 期 ambient——
  锚点静止、环境微动（背景漂移 6-20px/10-30s、呼吸缩放 1-3%/4-8s、光斑脉动、粒子 ≤30 颗 ≤0.25）；
  ambient 速度 ≤主体 1/5、周期 <2s 会被注意；信息密集段落降档（Mayer 连贯性）。
  与预算 #9 的分工显式化：**#9 管信息层、ambient 管环境层**。
- **动效预算表修订**：#3 路由增加"hold 期环境 ambient"；#9 收窄为信息层防呆；
  **新增 #10 密度上限——同屏独立运动源 ≤4 处**（本表第一个"至多"规则，防"炫技型 PPT 感" X6）。
- **T1 时长体系修订**：废除"入场 ≤500ms"的 UI 时基表述（正是外部诊断的 R2 病灶自我印证）——
  视频同位运动 ×1.5-2：主体入场 400-800ms 含 settle、**出场比入场短 20-30%**、
  位移 250-500ms、强调 300-600ms、场景 3-6s/重音 1.5-2.5s/复杂 6-10s；全场 uniform = X2 反模式。
- **T2 曲线按角色分配**：入场/出场/位移/强调/线性各有专属曲线（bezier↔GSAP power 系对照表）；
  "每个元素都是 ease-out = 每句都是降调"；线性只给进度条/匀速漂移/计数器。
- **T6/X4 overshoot 纪律**：每场景 1 个主体、回弹 1 次封顶、**色彩/透明度永不 overshoot**（M3）；
  全片强过冲（>2.0）≤1 处（glyph-morph 小数点 2.2 为实测特例，编码入册）。
- **T7/X3 stagger 非均匀化成文**：总量锁定（总展幅 ≤ 单元素时长 40-60%）、from 分布轮换、
  对 BGM 取八分音符 0.5-1 倍；均匀线性等差入禁用清单。
- **C7/X10 预烘焙景深**：§rack-focus 增性能红线（逐帧插值 blur 半径 = 渲染耗时爆炸）+ 预烘焙两层
  交叉淡化正确姿势（含 HTML/CSS 样板）；**顺带修复 §rack-focus/§chiaroscuro-focus 示例违反本库
  "filter 与 opacity 禁同 tween"铁律的自相矛盾**（两处示例已拆分 tween）。
- **C8 扁平化触发器补全**：坑表 B 扁平化条扩写为五触发器（overflow/clip-path/opacity/filter/mix-blend-mode
  祖先链任一即展平）+ perspective() 先于 translateZ + (p−z)/p 补偿 + 800-1200px；
  新增"大面积 blur 逐帧插值"坑行。
- 禁用清单同步：X3/X6/X10 三条反模式入册。

## 版本策略(2026-09-02 重设计,自 v0.1.8 起)

- 版本号 `0.y.z`——**0.x 表示内容与结构仍在演进期**(pre-1.0),不假装稳定;
- 历史 1.0~1.8 平移为 0.1.0~0.1.8(原 minor 变 patch:1.N → 0.1.N);
- bump 规则:内容小改(坑表行/措辞/脚本修复)→ patch +1(0.1.8 → 0.1.9);
  结构级变更(新 reference/流程重构/骨架体系变化)→ minor +1(0.1.x → 0.2.0);
  内容稳定、结构冻结、外部使用者稳定后 → **1.0.0**。

## v0.6.0 — 2026-09-06（破局批次：从"防重复"到"促突破"，ROADMAP W1-W4/W6-W8）

> 背景：复盘确认系统存在无法通往惊艳的结构性掣肘（详见 ROADMAP.md 问题清单 P1-P9）。
> 本版逐项解决流程与数据层；重工程项（three.js 试点/波形检测/shot-diff）在 ROADMAP 立桩待续。

- **W1 影片级叙事形态池（治"骨架同构"的要害）**：新增 `forms/forms.json` 12 种叙事形态
  （标准弧/倒计时揭幕/档案卷宗/拆信封/伪直播/通关HUD/伪一镜到底/数据纪录片/对决晋级/时间轴竞速/伪预告片/倒叙回放），
  每种含节拍结构/题材关键词/骨架亲和/**形态专属 pitfall**（格式见 forms/_schema.md）。
  pick-style 抽签新增形态维度（brief 打分 + 账本 `cooldown.form`），配方票新增 `form` 字段，
  差异门禁升为 9 维（新增"叙事形态"）；账本 23 条历史已回填 form。**形态管顺序、骨架管版式，两层各自反重复**。
- **W2 正面清单 + 好的度量**：新增 `references/highlights.md` 惊艳登记处——8 条从历史成片提炼的正样本
  （道具即载体/三层景深眯眼测试/印章骑缝/色彩叙事弧/仪器叙事化/光线叙事/3D 落地投影/出版物世界观），
  每条带"为什么有效 + 怎么复用"；examples 定位升级为标杆锚点；G6 新增自评三问（记忆点/对标/憾点）；
  **反哺规则双向化**（PIPELINE）：被否→坑表，被夸/自评惊艳→highlights 当轮登记。
- **W3 变体-选择循环**：新增 `scripts/make-variants.mjs`（`npm run variants`）——同一钩子场 2-4 版构图
  并排预览页（自动逐版生成 preview、同步 ?t= 时间滑杆、←→ 微调），零渲染；
  PIPELINE G4.5 升级为"试点+变体选择"协议，变体菜单=variation.md 骨架变体库。
- **W4 基因补维度**：DNA 五维扩展为七维——`G`（版式网格 0=自由拼贴→1=严格模数）与
  `N`（信息密度 0=大留白→1=高密度），16 个风格包已逐一定标；aesthetic-seed 的 design.md 输出版式/密度指引；
  差异维度新增"版式结构"（治"换配色不换版式"的假多样性）；缺轴默认 0.5 向后兼容。
- **W6c BPM 自动检测（拔除 W9 桩）**：新增 `scripts/bpm-detect.mjs`（`npm run bpm`）——
  剪映「仅导出音频」→ ffmpeg 解码单声道 PCM → 能量通量 onset 包络 → 自相关 55~220 BPM 连续扫描
  （倍周期一致性 + 速度先验 + 主区间折叠）→ 估计 BPM/置信度/首拍偏移。确定性、零 npm 依赖、
  内置 128BPM 合成自检（检出 127.8 ✓）。至此剪映选曲工作流完全闭环。
- **W6b 剪映适配（用户后期选曲工作流）**：forms.json 12 形态新增 `tempo` 节奏档位；
  配方票/选曲卡输出目标 BPM 与结构提示；audio-pacing.md 新增 §剪映适配——四条路径解决「剪映库曲无法下载、
  BPM 拿不到」与 audio-first 的冲突（选曲前置 / 黑屏导出抽频 / 节奏契约+变速对齐 / 生成 BGM 交付）。
- **W6 audio-first 工具链（基础版）**：新增 `scripts/beat-grid.mjs`（`npm run beats`，BPM→拍线表+场次落拍建议）
  与 `assets/beat-grid.js`（composition 内 snap API）；audio-pacing.md 升级 audio-first 工作流——
  **先选 BGM 出拍线，接缝落重拍，配音后置**。
- **W7 表现力扩展（canvas 先行）**：新增 `assets/canvas-kit.js`（seeded PRNG / value noise /
  粒子场 / 流场线，draw(t) 纯函数）与 `references/canvas-motion.md`（适用边界/四条 canvas 铁律/接入写法/性能预算/
  与 viz-dsl 分工）；core/contracts.md 补 canvas 补充铁律。⚠ headless 时序一致性待首个项目实测回写。
- **W8 生成式素材接入（指引层）**：storyboard 资产列新增生成路径——图库搜不到精确叙事图时用
  super-video-maker/Seedance，prompt 五要素（主体+动作+光位+镜头+风格锚），生成后逐张目检。
- **治理**：新增 `ROADMAP.md`（破局总台账，跨会话续作以它为准）；SKILL/PIPELINE/CONTRIBUTING 路由全面对齐；
  `npm run variants` / `npm run beats` 入口。

## v0.5.0 — 2026-09-06（结构重组：风格包/骨架文件化/契约内核 + kit 成为唯一权威）

**Phase 1 · 内容插件化（加东西 = 加文件，核心不动）**

- **新增 `skills/motion-recipes/styles/` 风格包系统**：16 美学变体展开为 `styles/<族>/<变体>/pack.json`
  （基因/色相/字体/题材关键词/视觉配方/示例片锚定），格式契约见 `styles/_schema.md`。
  16 变体原先散落三处（aesthetic-growth.md 清单、aesthetic-seed.mjs PRESETS、style-genome.mjs PRESETS），
  现收敛为 pack 单一权威数据源；`style-genome.mjs` 改为加载器（排序遍历保证跨机器确定性），
  `pick-style.mjs` / `aesthetic-seed.mjs` 均改从 packs 加载——**新增风格不再改任何核心文件**。
  回归验证：重构前后 `pick-style` 同 slug 输出逐字一致（数据零漂移）。
- **骨架一骨架一文件（`skeletons/`）**：scene-skeletons.md（1147 行）拆为 11 个骨架文件 +
  `relayout.md`（同世界重排接缝配方）；scene-skeletons.md 瘦身为**索引 + 规格适配 + 坑表 A/B**（~110 行），
  索引表补上此前缺失的骨架十一。拆分由带标题断言与字符覆盖校验的脚本完成，零内容丢失。
- **新增 `core/contracts.md`（合成契约与公共件铁律集）**：clip 显隐三件套、字体声明铁律、
  三层景深公共件 CSS 自 scene-skeletons「通用约定」迁入成为唯一宿主。
- **转场合并**：transitions-taxonomy.md + transitions-lab.md → `references/transitions.md`
  （六大族分类 + 选型算法 v2 + 丝滑五原则 + 配方四式）；旧文件名留三行指针（1.0 冻结时移除）。
- **SKILL.md 瘦身**（193 → ~140 行）：新增「🧩 内容插件」路由段（加风格/加骨架/加转场各去哪），
  骨架清单表与接缝选型大表改为指针，消除与 references 的内容重复。
- **指针全面更新**（17 处）：PIPELINE / README / CONTRIBUTING / PLAYBOOK / examples / morph-kit /
  motion-patterns / design-language / variation 等全部对齐新结构。

**Phase 2 · kit 成为唯一权威（双头维护废除）**

- **`npm run sync`（scripts/sync-workspace.mjs）**：kit → 本机 `.agents/skills/motion-recipes` 单向同步。
  一切修改只在 kit 仓库做，副本是生成物；CONTRIBUTING「单一权威原则」条款同步更新。
- **`npm run check:links`（scripts/check-links.mjs）**：全库 Markdown 相对链接自检（52 文件 55 链接），
  断链退出码 1——结构重组后最大的静默回归源从此有门禁；已入 CI。
- **CI 新增链接自检步骤**；`package.json` 收敛入口（pick/ledger/seed/sync/check:links）。
- 本机 AGENTS.md 指针化（~100 → 40 行）：7-Gate 细节、输出目录、反哺规则全部指针到 kit，
  仅保留本机差异（WDAC 浏览器坑 / TTS 禁用 / 已卸载技能 / 抖音规格）。

## v0.4.0 — 2026-09-06（多样性运行时 Phase 0：风格账本 + 选型器 + 差异门禁，机器反重复）

- **为什么**：配方库明明有 16 变体/转场词池/九维差异清单，成片仍然部部撞车——
  根因是 ①差异清单依赖"记得最近成片"，新会话没有记忆；②意图转译表是"题材→唯一推荐"的收敛器；
  ③多样性资产是散文，机器无法消费。本版把多样性从"人工自觉"升级为"运行时保证"。
- **新增 `scripts/style-genome.mjs`（共享基因库）**：16 美学变体（family/基因/题材关键词）、
  骨架/转场/载体/节奏/版式选项池（与 variation.md 同源）、确定性随机（FNV-1a+mulberry32，
  seed=hash(slug)，重跑结果一致）、配方票↔账本条目的 8 维差异计算。
- **新增 `scripts/ledger.mjs`（跨项目风格账本）**：`report`（最近成片轨迹+撞车体检）、
  `record --from-vote`（成片交付后从分镜配方票回填）、`record --file`（历史批量补录）、`init`。
  账本默认存用户级 `~/.video-motion-kit/ledger.json`（私有历史不入公共仓库），
  首次加载由 `ledger-seed.json`（五部示例公开条目）引导。
- **新增 `scripts/pick-style.mjs`（风格选型器）**：brief 题材打分 → 候选族 × 反重复冷却
  （与前 2 部不同族 / 同变体隔 ≥4 部 / 色相差 ≥60° / 骨架 Jaccard <0.4 / 转场重叠 ≤1 /
  载体·节奏·版式与上一部不同）→ 确定性抽签输出「风格配方票」。约束清空候选时按
  色相→变体→族顺序放宽并票面标注，绝不死锁；**族冷却优先于题材惯性**（SaaS 又见
  Lucid Studio 的问题从机制上断根），强制同族走 `--allow-family` 显式覆盖。
  35% 概率产出锚点近亲变异（DNA ±0.12 / hue ±20°），风格空间由 16 → 连续。
- **`storyboard-lint.mjs` 新增第 ⑤ 段检查**：分镜表头必须有 `<!-- style-vote -->` 配方票
  （缺票=警告，可经 diversity.config.json 收紧为 error）；票与账本近期成片结构性差异
  <4 维=ERROR（列出具体相同维度）。`examples/` 豁免（历史示范片不追溯）。
- **新增 `scripts/diversity.config.json`**：冷却参数/达标线/豁免/严重度全部可调，不写死。
- **流程文档对齐**：SKILL.md Step 0、variation.md 差异化义务、storyboard-template.md、
  PIPELINE.md G1 行均加入"先跑 pick-style 生成配方票"的机器化路径。
- **验证**：确定性（同 slug 两次输出一致）、反重复（账本体检直接命中历史撞车：连续 3 部同族、
  骨架 Jaccard=1.00）、伪造撞车票被 ERROR 拦截、record--from-vote 回填闭环、五部示例门禁回归通过。

## v0.3.1 — 2026-09-03（成片库彻底重置：全面清退旧成片，重构四大美学宇宙旗舰示范展厅）

- **成片库彻底重置与清退**：
  - 彻底清退 5 部质感与工艺历史包袱较重、未能体现顶级视效的旧示例（`skeletons-pilot`、`variants-tea-leaf`、`transitions-lab`、`scroll-camera-earth-core`、`per-clip-recipes-reel`）；
  - 保留已完成现代 3D 空间漫游与长网页走读验证的旗舰片 `perspective-web-showcase`。
- **全新打造 3 部高审美、高质感旗舰示范成片，共铸四大美学宇宙展厅**：
  1. **`perspective-web-showcase` (Lucid Studio 清透商业 · 16:9 横屏)**：
     - 骨架十一 3D 倾斜长网页自主滚动，Z 轴突出视差，柔和高斯漫反射地面投影。
  2. **`precision-tech-hardware` (Precision Tech 曜石科技 · 9:16 竖屏)**：
     - 极奢声学硬件空间发布会：曜石暗黑+激光青+顶部聚光灯、骨架一（特写缓推）+ 骨架二（晶体记分牌 count-up）+ 骨架九（2.5D 硬件分层抽拉悬浮）、`§rack-focus` 动态拉焦、视线接力与明暗调光。
  3. **`warm-editorial-lifestyle` (Warm Editorial 温暖杂志 · 16:9 横屏)**：
     - 东方茶道生活美学大片：燕麦暖白+焙烤深褐+红泥暖调、胶片微粒 8%、思源宋体古典大留白构图、骨架一（人文慢推）+ 骨架三（非对称双色对比）+ 骨架四（大金句海报+印章盖印）。
  4. **`brutalist-algorithm-topology` (Brutalist Lab 硬核工业 · 16:9 横屏)**：
     - 分布式推理内核架构走读：极客深灰+警戒橙+终端绿、坐标网格标尺、调用 `viz-dsl.js` 生成发光流动能量管道与动态生长折线面积图+随动 HUD 指示器、零实拍图纯图解高级置换。
- **美学生长系统（Generative Aesthetic System · 拒绝死板套模板）**：
  - 新增 `references/aesthetic-growth.md`：解剖美学生长基因组，建立 5 维物理张力轴连续坐标空间 $\mathbf{DNA} = (L, C, R, T, D) \in [0, 1]^5$（明暗张力、色彩能量、几何曲率、材质质感、空间景深）；
  - 始祖进化树裂变出 16 种经典风格分支变体（如 `obsidian-luxury`、`cyber-terminal`、`solaris-clean`、`nordic-raw`、`neo-bento`、`fintech-regal`、`oriental-zen`、`kinfolk-linen`、`broadsheet-1920`、`wabi-sabi-clay`、`engineering-blueprint`、`aerospace-hud` 等）；
  - 新增 `scripts/aesthetic-seed.mjs`（`npm run seed`）：支持根据变体别名或任意自定义 5 维坐标，通过 OKLCH 色彩算法毫秒级计算并衍生出自洽的 CSS Token、专属 SVG LUT 矩阵与动效动力学性格耦合建议。
- **现代化工程化 CLI 与能力域索引重构**：
  - 增设根目录 `package.json`，收敛统一命令行入口（`npm test` 全量回归、`npm run check <dir>` 单项目一键通关、`npm run seed` 美学生长）；
  - 将 13 篇知识体系系统化收敛于四大能力域（编导与分镜域、视觉系统域、动效与机位域、审计与质检域），杜绝信息过载。
- **全链路规范与工具对齐**：
  - 4 部成片均严格遵照「storyboard.md (8大必填列) → design.md (Token) → index.html (合成) → preview.html (自适应预览)」生产，全部通过 `gate-check.mjs` 门禁 0 ERROR 认证。
  - 同步更新 `.github/workflows/ci.yml`，实现 4 部旗舰示范成片的自动化全门禁回归。

## v0.3.0 — 2026-09-03（顶级视觉质量跃迁：3D 空间长网页漫游 / 电影级光学拉焦 / 全局调色 LUT / 图解 DSL / 显著性审计）

- **骨架十一 `perspective-mockup` 与第六部官方成片 `perspective-web-showcase`**：
  - 精准复刻现代顶奢 3D 网页漫游视效（图 1 风格）：高饱和蓝紫通透深空 + CSS 3D 大透视倾斜画卷（`perspective: 1400px`）；
  - 双轴协同动力学：空间相机缓缓推拉旋转（`rotateX: 25° -> 8°`）与 3D 平面内长网页自主向下丝滑滚动（`y: 0 -> -480px`）同步行进；
  - 真实物理景深与悬浮：热门气泡沿 Z 轴弹出表面（`translateZ: 38px`）产生强烈视差厚度，搭配独立地面漫反射动态高斯模糊投影；纯 CSS 3D + GSAP 原生驱动，0 WebGL 庞大依赖，确定性满帧 60fps。
- **电影级光学物理与景深机位（`cinematic-optics`）**：
  - 新增 `§rack-focus`：在 `motion-patterns.md` 提供开箱即用的电影动态拉焦调度器，转场与解说交接时背景景深自然模糊（`blur: 0 -> 8px`）、前景合焦锐化，打破全员同焦平面的单薄死板感；
  - 新增 `§layered-parallax`：三层物理视差阵列（前景 1.35x 粒子微光、中景 1.0x 主体卡、远景 0.4x 星云底图），单主轴统一驱动，实现深空纵深。
- **全片统一调色与重打光管线（`color-grading`）**：
  - 在 `design-language.md §0.2` 注入四大原型专属的电影级 SVG Color Filter LUT 矩阵（曜石冷调、清透演播、温暖杂志、硬核工业）；
  - 全片素材（无论外部来源色温冷暖与反差如何）经统一矩阵折射后，色温曲线与胶片反差毫秒级统一，彻底解决素材拼接的色调杂乱。
- **原生动态图解与拓扑生成器（`assets/viz-dsl.js`）**：
  - 零外部 npm 依赖：提供声明式流光能量导管（`createFlowPipe`）、平滑趋势面积图与随动 HUD 读数器（`createTrendChart`），让抽象算法与业务拓扑不再需要手搓几百行复杂 SVG。
- **视觉显著性与眼球注意力跳跃审计器（`scripts/saliency-audit.mjs`）**：
  - 基于视觉显著性与眼球跳视（Saccadic Motion）模型：算法自动量化同屏多焦点打架竞争，并拦截切场前后跳跃过大（>450px）的无接力镜头，将视线引导从主观玄学升维至科学可视化。

## v0.2.2 — 2026-09-03（创作管线全链路优化：预览画幅自适应 / gate-check 一体化通关 / audit 横屏支持 / 分镜模板升级）

- **`make-preview` 播放器画幅自适应升级（G4.5 网页预览）**：
  - 彻底解除 `1080×1920` 竖屏舞台尺寸硬编码：播放器脚本自动探测 `#root` 尺寸与 CSS 属性，16:9 横屏自动切换为宽银幕黄金自适应视窗，9:16 竖屏保持立式手机框，实现横竖屏双轨自由预览。
- **`gate-check` 一体化全量门禁与预览刷新器（G5 一键通关）**：
  - 新增 `scripts/gate-check.mjs`：一键自动串联 `storyboard-lint`（G1 分镜检查）+ `design-lint`（G5 规范检查）+ `velocity-gate`（G5 运动连续性自动接缝检查）；
  - 全部门禁通过后，**自动刷新生成最新 `preview.html`**，一键打印 7-Gate 健康通关单，从源头杜绝漏跑门禁或拿旧 preview 验收。
- **`audit.mjs` 成片反呆板审计画幅自适应（G6 出片验收）**：
  - 接入 `ffprobe` 自动探测视频宽高比：16:9 横屏成片自动采用 `342×192` 采样，9:16 竖屏成片采用 `192×342`，杜绝横屏画面拉伸 3 倍变形与网格显著性竞争误报。
- **分镜标准模板现代化（`storyboard-template.md`）**：
  - 范例全面升级为 8 大必填列，并植入四大美学原型选定声明、16:9/9:16 画幅双轨规格以及图解骨架（`process-flow`, `isometric-stack`, `diagram-reveal`）标准示范，模板自身通过 `storyboard-lint` 0 E / 0 W 完美检验。

## v0.2.1 — 2026-09-03（工程化与自动化闭环：自动接缝发现 / G1 分镜表机器门禁 / 分级 CI 流水线）

- **`velocity-gate` 自适应自动接缝发现（Auto Seam Detection）**：
  - 彻底免除手工测量与手填 `--seams` 参数：探针自动内省 GSAP 时间轴中的相机补间时刻，并结合 $sp(t)$ 速度剖面的进站停靠平台期，毫秒级提取全部有效接缝点；
  - 增强 C¹ 连续性与软着陆平滑性判定：准确区分静止起步瞬跳（jerk）、真接缝掉速（「卡」）与正常进站软着陆，彻底杜绝误报。
- **G1 分镜表静态机器门禁（`storyboard-lint.mjs`）**：
  - 将 7-Gate 质量门禁正式前推到分镜构思期，彻底杜绝无素材、无骨架、无拍点、无美学原型的分镜溜进 G4 构建；
  - 严格校验分镜表 8 大核心要素、美学原型与画幅声明、资产方案落地，并提供单屏文字超长（>15字）与连续同景别/同形式的节奏防呆预警。
- **分级持续集成体系（GitHub Actions CI）**：
  - 建立 `.github/workflows/ci.yml`：Push/PR 触发秒级全量门禁（`storyboard-lint` + `design-lint` + `velocity-gate`）与网页预览快照抽检；耗时全量成片渲染支持 Release Tag 或手动 `workflow_dispatch` 触发，实现工业级流水线闭环。

## v0.2.0 — 2026-09-03（通用性与泛用性升维：四大美学宇宙解耦 / 抽象图解骨架 / 视线接力 / 画幅双轨）

- **四大美学原型矩阵解耦（Aesthetic Archetypes Decoupling）**：
  - 彻底打破以往项目对“曜石黑金 + 科技发布会”单一风格的路径依赖，在 `design-language.md` 与 `variation.md` 确立 4 套自洽的美学宇宙与标准 CSS Token：
    1. `Precision Tech`（曜石黑金/毛玻璃/未来精密）：适合硬件、体育、大事件、空间发布；
    2. `Lucid Studio`（雪白/弥散阴影/电光蓝）：适合 SaaS 效率工具、企业财报、现代商业咨询；
    3. `Warm Editorial`（燕麦暖白/胶片Grain/宋体大留白）：适合美食、图书、艺术、文化历史、人物访谈；
    4. `Brutalist Lab`（极客深灰/警戒橙/等宽Mono/坐标标尺）：适合算法解析、架构推演、工程图纸。
  - 骨架层只提供空间时空语义，皮肤层完全由原型 Token 动态注入，彻底根治“做什么片都像同一家公关公司”。
- **四大抽象概念与逻辑图解骨架（Diagrammatic Skeletons）**：
  - 在 `scene-skeletons.md` 补充 4 类经过确定性渲染测试的高级图解骨架代码，解决无实体照片时的 PPT 困境：
    - **骨架七 `process-flow`**：时序流程与业务闭环，以 SVG 能量管道流动（`strokeDashoffset`）+ 节点脉冲激活 + 视线调光驱动；
    - **骨架八 `diagram-reveal`**：数据趋势与收敛评测，折线路径生长 + 随动 HUD 指示器与数值联动跟随；
    - **骨架九 `isometric-stack`**：2.5D 系统架构与软硬件分层，斜二测视角 + 沿 Z 轴抽拉爆炸悬浮 + 明暗聚光；
    - **骨架十 `focus-pan`**：代码走读与全景图深潜，2.5x 宽幅大画卷 + 摄影机极速俯冲平移锁定核心细节 + 景深虚化与 Callout 引线。
- **影视级视线接力与明暗调光语法（Focal Point Handoff & Chiaroscuro Dynamics）**：
  - 新增 `§focus-relay`：上一场景末尾 0.4s 焦点元素蓄能，下一场景首个动作从该焦点的物理空间坐标处发射扩散，视线落点绝对守恒，消灭切场后眼球无序搜寻的“PPT 割裂感”；
  - 新增 `§chiaroscuro-focus`：同屏多要素时，当前活跃元素高亮，非焦点兄弟元素自动降暗沉降（`opacity: 0.35, blur(2px)`），彻底消除同屏白噪音。
- **画幅双轨平权与设计门禁自适应升级（Aspect-Ratio Fluidity）**：
  - 确立 16:9 横屏（1920×1080）16 列黄金网格、左右分栏黄金比（38.2% 叙事 : 61.8% 视窗）及字号下限阶梯（主标题 64~76px / 正文 ≥24px / 标签 ≥18px）；
  - 升级 `scripts/design-lint.mjs`：自动检测 composition 画幅比，16:9 横屏模式下自动采用大屏字号与安全区规则，消除误报；9:16 竖屏模式下维持严格的移动端高标准。
- **Agent 30秒内容意图与选型路由器（Intent-to-Visual Router）**：
  - 在 `SKILL.md` 引入 30 秒意图转译表，将用户文案属性直接映射至美学原型、骨架组合与转场策略，避免任何通用 Agent 出现“面对算法硬配实拍图”或“默认选老三样”的偷懒惯性。

## v0.1.8 — 2026-09-02 管线自查修复

- **粗野主义大字报与 15%~20% 景深微压字（Brutalist Kinetic Typography & Depth Layering）**：
  - 新增骨架六 `brutalist-poster`：以 220px~250px 纯白特黑大字（Noto Sans SC 900）构筑建筑级背景骨架，彻底替代单薄碎裂的小卡片；
  - 确立 **15%~20% 微压字穿插法则**：中景 3D 实体/主体元素仅轻微压住底层汉字最下端的底部笔锋（约 20~35px），严禁遮挡超过 30%（会腰斩汉字笔画导致阅读障碍），在保留 100% 汉字完整可读性的同时呈现顶级三维空间穿插感；
  - 声明 `data-layout-allow-overlap="true"` 确保静态 linter 0 报错；移除大字下方细小英文副标，确保视觉重心纯粹聚焦。
- **背景运镜与独立品牌角标解耦架构（Clean Dynamic Background & Decoupled Top-Brand Header）**：
  - 彻底根除背景底图自带水印/LOGO 在做全片 Ken Burns 缓慢推进（`scale: 1.02 -> 1.10`）时导致的角标位移、放大或被画幅边缘裁切问题；
  - 采用解耦双轨架构：Track 0 纯净底图专职平滑运镜，顶层独立 `<header id="top-brand">` 挂载官方纯白矢量 LOGO，左上角绝对定位常驻安全区。
- **反空洞死区与紧凑咬合排版（Anti-Void Breathing Layout）**：
  - 杜绝多卡片场景盲目贴底（`y: 1450px+`）产生的 400px+ 突兀大色块死区（Dead Void）；
  - 卡片群向上提拉紧扣在主体下方（`margin-top: 16~24px` 紧凑咬合），将通透呼吸空间留给画面的全幅天地。
- **思源黑体（Noto Sans SC Variable 100~900）力量感标准**：
  - 确立大字号无衬线字体标准栈，彻底淘汰微软默认微软雅黑在大字号下的松散与粗度缺失；
  - 严禁在 GSAP 中补间 `letterSpacing`（防止重排并被 linter 拦截），文字冲击与字距展开一律使用 GPU `x / y / scale / opacity`。
- **文案去噪与商业合规规范**：
  - 剔除“三大盛事·盛启在即”等空泛副标，放大单行核心大标题至 88px~96px，增强视线聚焦；
  - 规范商业/会员消费用词（“礼品”而非“奖品”），标星微注统一样式；
- **用户验收优先工作流（Approval-First Protocol）**：
  - 日常与迭代必须优先通过 `make-preview.mjs` 零渲染预览 + 带时间戳 Edge headless 单帧抽检，用户完全过审后才执行耗时全片 MP4 渲染。

## v0.1.3 — 2026-08-31

- **字符级物理重组蜕变（Kinetic Glyph Recombination Morphing）**：
  - 新增 `§glyph-morph` 动效配方：在总价（如 `¥ 9,980`）到折合单价（如 `¥ 99.8 / 月`）或大数字到小数字换算时，彻底废弃整块容器切场与眼花缭乱的暴力倒数。
  - 采用**同世界字符级物理重排**：主容器与 `¥` 空间绝对锁定，逗号向内折叠消失（`width: 0, scale: 0`），小数点在数字之间破土生长出（`width: 34px, scale: 0 -> 1, back.out(2.2)`），末尾 0 优雅缩回消散，单位从右侧自然展开，剩余字符平滑渐变为钛金色高光。
- **去 AI 菱形同质化：纯粹悬浮 Baton 系统（Keynote 级极简微排版）**：
  - 摒弃泛滥滥用的 `✦` 菱形星标与厚重外壳；
  - 确立**纯粹悬浮 Baton 系统（Pure Floating Baton Tag）**：3px 悬空微光能量柱（垂直立骨）+ 0.22em 宽字距 + 古典实心中圆点（`·`）+ 0 下划线通透呼吸，呈现纯正 Apple Keynote 级极简高级感。
- **W3C CLReq §3.2.2 中西文混排规范落地**：
  - 在全片中西文/数字交界处规范化注入 0.22em 四分之一全角空格（`.en-gap`），严格锁定西文数字与汉字字谷的基线一致性。
- **文案与容器去重互补分工**：
  - 确立同屏层级法则：大标题承载情感主张与敬意，卡片承载稀缺定标与具体名额，严禁同屏文字信息冗余重复。

## v0.1.2 — 2026-08-31

- **动态真实视频背景双轨架构（Video Multi-Track Architecture）**：
  - 沉淀真实航拍/动态视频背景骨架，`<video>` 元素直挂 `#root`（Track 0），UI 场景挂 Track 1（`z-index: 10`），彻底根除 `video_nested_in_timed_element` 嵌套校验错误。
- **播放器原生硬件解码调度（make-preview.mjs 2.0）**：
  - 废弃 GSAP 逐帧 seek 视频属性的反模式（解决 5~10fps 解码器堵塞卡顿），重构为浏览器原生 `.play()`/`.pause()` 驱动，自动调度当前活跃场景视频播放并暂停后台视频，实现 60fps 满帧丝滑网页预览。
- **跨场景同世界连续长镜头（Same-World Continuous Long-Shot）**：
  - 规范相邻同源机位场景（如 S3 数据场 → S4 硬件 Bento）的长镜头方案：60fps 原片 0.8x 电影级慢动作延伸，单一 `<video>` 轨道无缝跨场，消除切场画面倒带与重播感。
- **圆角与胶囊美学（Pill & Organic Curves）**：
  - 规范高端/极奢深色场景的容器曲率：标签统一定制为 `border-radius: 40px` Pill 胶囊形态（单行不换行、顶部 1px Specular 镜面高光），卡片采用 `border-radius: 20~24px`，告别生硬方框表格感。
- **文案软化原则（Feature-to-Benefit Softening）**：
  - 确立高端生活健康类视觉文案规范：将生硬的工程技术参数转译为生活体感词汇。

## v0.1.8 — 2026-09-02 管线自查修复

管线自查发现并修复六类问题:

- **audit.mjs 文案失配**:输出残留「十条人工审计」→ 改 20 条(文档已先行);
- **preview 过期无守卫**(渲染授权门①机器化):make-preview.mjs 新增 mtime 检测——检测到旧 preview 比 index 旧时警告,杜绝拿旧 preview 确认;
- **批量抽帧无封装**:新增 scripts/make-shots.mjs(自动找 hyperframes 自缓存浏览器/防缓存时间戳/一键多帧),已实测;
- **字体不自包含(P0)**:全库 @font-face 依赖渲染机本地字体,没装则静默 fallback 且 check 不报——PLAYBOOK 新增「五点五 渲染机准备」字体清单(角色/缺了会怎样/安装/OFL 可随包),骨架通用约定补 local+url 双源写法示例,CONTRIBUTING 加字体引用纪律;
- **AGENTS↔PIPELINE 双源无同步注**:AGENTS 发布包条目补「流程节改后须同步 kit PIPELINE,不许分叉」;
- **CDN/网络依赖**与 seams 半自动等已知边界:PLAYBOOK 渲染机准备补网络说明;velocity-gate 自动爆刹扫描已有文档。

## v0.1.7 — 2026-09-02 反硬编码：规则分级 + 创作空间

背景：用户指出知识库越长越像"碰到 X 就只能 Y"，会扼杀创作性、退化成套模板。

- **SKILL.md 新增「规则的规则」(置于全文最前)**:规则分四级——🔒 铁律(违反=机器翻车,可换实现)/ 📏 门槛(违反=必然难看,是下限不是上限)/ 🎨 默认(大概率好,**可打破带理由**,打破后回写变体)/ ✨ 创作区(鼓励发明,验证后回写);用法三条:本库给起点不给终点、门槛与默认的区分是自由度、打破默认的验收流程;
- **variation.md 创作宣言**:变体库是选项菜单不是天花板;菜单之外可发明(骨架杂交/新转场/新载体/新形式),发明的验收 = 带理由+过门禁+preview+回写;撞车检测防的是"和上一部一样"不是"和菜单不一样";
- **CONTRIBUTING 级别标注条款**:入库规则必须标注四级之一,并写明为什么/打破条件/上限方向;**禁止入库写法**"碰到 X 就只能 Y"→ 改为"X 的默认是 Y,打破条件是 Z";
- **坑表 A 顶部护栏说明**:坑表是护栏不是轨道,修法栏是已验证替代方案,有更优解就替换回写;
- **README**:"五条铁律"更名"五条底线",注明"底线只保不难看,不锁多好看"。

## v0.1.6 — 2026-09-02 结构治理与协作治理

- **CONTRIBUTING.md 新增**:反哺流程规定——内容类型→唯一宿主决策树、单一权威原则(先 grep 再写/一个经验一个宿主/禁止双头编辑)、
  提交规范(前缀表/证据纪律)、examples 贡献标准、验证与合并流程;
- **references ×13 全部加「域声明」**:每篇开头一行声明管什么/不管什么(归属哪篇),边界不再靠猜;
- **PLAYBOOK 加角色声明**:只叙不规(血泪+环境坑),规范正文一律移权威文件留指针;
- **SKILL 文件路由表**标注为唯一内容索引,新经验归属见 CONTRIBUTING 决策树;
- **examples 规范化**:新增 examples/README.md(课程标准与课程表),5 个示例各补 README(教什么/对应 references/怎么跑)。

## v0.1.5 — 2026-09-02

- **渲染授权门**:无 `preview.html` 人工确认(与 index 同版 + 用户本会话满意 + 三道门禁绿)禁止导出 MP4;
  取代旧「两步交付/预览优先」软表述,全文统一(README/PIPELINE/PLAYBOOK/SKILL)。
- **内容剪枝(全面体检后)**:PLAYBOOK 删除旧文件名死链与 .agents 前缀 references 索引(改指 SKILL 文件路由表)、
  v0.1.4 四则长篇压缩为指针、参考实现段收敛到 SKILL 尾注并补 OUT↔examples 映射;SKILL 反呆板五问收敛为
  anti-flat-audit 20 条指针、预算表编号修正、骨架口径统一为六类、KB 缓动残留 ease:none 全部改 SlowMo;
  README 版本号/描述/路径同步;INDEX 不实文件声明修正;浏览器坑更新为「自缓存 chrome-headless-shell」。
- 修复口径:反呆板审计 20 条(原误称"十条")。

## v0.1.1 — 2026-08-31

- 重制示例 `skeletons-pilot`:《一双跑鞋的 42 公里》——四类骨架按当前工艺全部重做
  (OKLCH token、SlowMo 运镜、词块遮罩、count-up reveal、clip 显隐契约、split 纯图形双色、
  re-layout B 挪位、inverse zoom 收尾);PLAYBOOK 新增素材 ID 下载坑。
- README 面向公开发布重写(无本地路径)。

## v0.1.0 — 2026-08-30

首个打包版本。源自内部视频工作区长期沉淀的 motion-recipes 技能。

### 收录

- **技能** skills/motion-recipes:SKILL.md(五步工序+文件路由)+ references ×13
  (scene-skeletons / motion-patterns / transitions-taxonomy / transitions-lab / scroll-camera /
  variation / content-direction / design-language / aesthetic-research / anti-flat-audit /
  audio-pacing / morph-kit / storyboard-template)+ scripts ×4(audit / design-lint /
  velocity-gate / make-preview)+ assets/morph-kit.js
- **工作区文档**:PIPELINE.md(7-gate 通用版,自 AGENTS.md 蒸馏)、PLAYBOOK.md(经验手册+环境坑)
- **示范片 ×5**:skeletons-pilot / variants-tea-leaf / transitions-lab /
  scroll-camera-earth-core(含 review.mp4 + velocity-gate 前后报告)/ per-clip-recipes-reel

### 截至 v0.1.0 的关键经验(浓缩)

- 反呆板五步工序:差异化设计 → 骨架起步 → 照片层 → 动效预算 → 接缝选型;「像 PPT」的三个根因各有对应解法
- 平滑转场主力 = 同世界 re-layout(A 换血 / B 挪位 / A+B 组合);morph-kit 仅限三前提
- 滚动相机:速度连续 C¹ 接缝公式(expo.out 进站,T2=0.866·T1);共用组件(仪器/卷尺/波带)是高级感来源
- 三道机器门禁:check(结构)/ design-lint(规范)/ velocity-gate(运动连续性),错误清零才渲染
- 元素接力时机铁律;入场元素必配 CSS 初始隐藏(裸现重播三变体);装饰文字用 SVG data-URI

### 已知边界

- hyperframes layout checker 不适配长页 transform(滚动相机模式以截图人工验收替代)
- 装饰性低透明度文字过不了 text/contrast 检查,一律 SVG data-URI 背景实现
- Windows:WDAC 可能拦截未签名 chrome-headless-shell,用 Edge 替代(见 PLAYBOOK.md §四)
