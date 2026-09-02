# CHANGELOG

## 版本策略(2026-09-02 重设计,自 v0.1.8 起)

- 版本号 `0.y.z`——**0.x 表示内容与结构仍在演进期**(pre-1.0),不假装稳定;
- 历史 1.0~1.8 平移为 0.1.0~0.1.8(原 minor 变 patch:1.N → 0.1.N);
- bump 规则:内容小改(坑表行/措辞/脚本修复)→ patch +1(0.1.8 → 0.1.9);
  结构级变更(新 reference/流程重构/骨架体系变化)→ minor +1(0.1.x → 0.2.0);
  内容稳定、结构冻结、外部使用者稳定后 → **1.0.0**。


## v0.1.4 — 2026-09-02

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
