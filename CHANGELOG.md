# CHANGELOG

## 版本策略(2026-09-02 重设计,自 v0.1.8 起)

- 版本号 `0.y.z`——**0.x 表示内容与结构仍在演进期**(pre-1.0),不假装稳定;
- 历史 1.0~1.8 平移为 0.1.0~0.1.8(原 minor 变 patch:1.N → 0.1.N);
- bump 规则:内容小改(坑表行/措辞/脚本修复)→ patch +1(0.1.8 → 0.1.9);
  结构级变更(新 reference/流程重构/骨架体系变化)→ minor +1(0.1.x → 0.2.0);
  内容稳定、结构冻结、外部使用者稳定后 → **1.0.0**。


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
