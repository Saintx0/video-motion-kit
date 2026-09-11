# 场景骨架配方（scene skeletons）—— 索引 · 规格 · 坑表

> **域声明**：管：骨架索引与选型、规格适配、坑表 A(transform/布局/工具)与坑表 B(视频/大字报/发布会)。不管：骨架代码（→../skeletons/，一骨架一文件）、合成契约与公共件（→../core/contracts.md）、动效配方(→motion-patterns.md)、视觉 token(→design-language.md)

> 用法：开始写任何一个场景前，从 `skeletons/<骨架id>.md` **复制对应骨架的完整代码**，再替换内容和颜色 token（公共件抄自 [../core/contracts.md](../core/contracts.md)）。
> 为什么：v1 美网项目"裸 div + 大字 + 淡入"起步，产出即 PPT。骨架自带三层景深和动效挂点，
> 从第一步就锁住下限。所有代码 transform/opacity-only，确定性，可直接放进 paused timeline。

### 骨架速查索引（11 骨架 + 1 接缝配方，2026-09-06 起一骨架一文件）

| 骨架 | 代码文件 | 适用形态 | 反 PPT / 影视感核心 |
|---|---|---|---|
| 骨架一 `hero-photo` | [skeletons/hero-photo.md](../skeletons/hero-photo.md) | 开场钩子、地点、氛围介绍 | 全出血照片 + scrim + 图形层 + 左对齐大字 |
| 骨架二 `data-hero` | [skeletons/data-hero.md](../skeletons/data-hero.md) | 单一统计、关键数据、指标披露 | 记分牌/HUD 图形容器包裹，数字必须 count-up |
| 骨架三 `split-compare` | [skeletons/split-compare.md](../skeletons/split-compare.md) | A vs B、前后对比、多方案 | 上下/左右不对称分屏，中缝金线，对峙运镜 |
| 骨架四 `closer` | [skeletons/closer.md](../skeletons/closer.md) | 结尾金句、Payoff、大落板 | 居中大字 + 抵达转场 + 保持收束静止 |
| 骨架五 `bg-video` | [skeletons/bg-video.md](../skeletons/bg-video.md) | 跨场长镜头、极奢实景漫游 | Track 0 全画幅慢动作跨场视频 + Track 1 晶体卡片 |
| 骨架六 `brutalist-poster` | [skeletons/brutalist-poster.md](../skeletons/brutalist-poster.md) | 空间发布、概念揭幕、先锋大字 | 220px+ 巨幅纯白特黑大字 + 3D模型微压字15%~20% |
| **骨架七 `process-flow`** | [skeletons/process-flow.md](../skeletons/process-flow.md) | 业务闭环、时序流程、因果演进 | SVG 能量管道流动（strokeDashoffset）+ 节点激活脉冲 |
| **骨架八 `diagram-reveal`** | [skeletons/diagram-reveal.md](../skeletons/diagram-reveal.md) | 趋势走势、模型指标评测、收敛 | 折线/面积图动态生长 + 游标与 HUD 数值精确跟随 |
| **骨架九 `isometric-stack`** | [skeletons/isometric-stack.md](../skeletons/isometric-stack.md) | 系统架构、软硬件拆解、多层协议 | 2.5D 斜二测视角 + 沿 Z 轴抽拉悬浮爆炸 + 明暗聚光 |
| **骨架十 `focus-pan`** | [skeletons/focus-pan.md](../skeletons/focus-pan.md) | 代码走读、全景图深潜、微观细节 | 2.5x 宽幅画卷 + 摄影机极速俯冲聚焦 + 景深虚化与引线 |
| **骨架十一 `perspective-mockup`** | [skeletons/perspective-mockup.md](../skeletons/perspective-mockup.md) | SaaS 走读、3D 空间漫游、倾斜长网页 | 3D 大透视画卷 + 自主下滚 + Z 轴悬浮视差 |
| **接缝配方 `re-layout`** | [skeletons/relayout.md](../skeletons/relayout.md) | "PPT 平滑"的主力方案（同世界重排） | 容器换血 / 元素挪位 / 聚拢-长出 / 元素接力时机铁律 |

> 配套：clip 显隐三件套与三层景深公共件 → [../core/contracts.md](../core/contracts.md)；"平滑"转场怎么选 → [transitions.md](transitions.md)；动效配方 → [motion-patterns.md](motion-patterns.md)。

## 规格适配（竖屏=手机观看，字号是可读性生命线）

竖屏 1080×1920 的字号下限（20260829 用户反馈「太小的字没人看得到」后定为硬规范，低于即打回）：

| 层级 | 最小字号 | 说明 |
|------|----------|------|
| 主标题/大数字 | 84px | 已有骨架默认 |
| 次级正文/小注/浮窗注解 | **34px** | 原 26~28px 全部不合格 |
| 标签/chip/eyebrow HUD | **30px** | 原 26px 不合格 |
| 任何文字 | **<30px 禁止出现** | 手机上 ≈1.4mm，不可读 |

横屏 1920×1080（投屏/网页）：下限可降一档（正文 28px/标签 24px），位移 travel 按短边 12% 换算，
信息组上限可放宽到 4。**竖横不是缩放关系，是两套排版决策**——开工先定规格，字号表跟着规格走。

刻意出血例外：满屏背景字等设计变体允许出画，元素加 `data-layout-allow-overflow` 标记，且必须对称居中。

---

## 坑表 A — transform/布局/工具坑（20260829-0902 多项目实测：pilot/coffee/tea/earth-core/recipes-reel，写码前过一遍）

> **坑表是护栏，不是轨道**：每行是"翻车模式→避免"，不是"只能这么做"。
> 读法 = 症状对照 + 理解根因；修法栏给的是**已验证的替代方案**，
> 你有更优解就替换它并回写（同样的坑，不同的绕法，欢迎上表）。

> 视频背景/大字报/发布会排版类坑 → 文末「坑表 B」。

| 坑 | 症状 | 规则 |
| --- | --- | --- |
| hero 分组容器不定位 | 给 `.hero` 加 transform 后，它成为 absolute 后代的包含块，0×0 盒让子元素百分比定位全部爆炸 | 分组容器一律 `position:absolute; inset:0` |
| CSS transform 居中 + 入场 tween 同元素 | `translateY(-50%)` 被 GSAP 的 y tween 整体覆盖，元素跳位 | 垂直居中用 `top:calc(50% - 半高px)`，CSS 不写 transform；transform 初始态归 timeline |
| `tl.set(el,{autoAlpha:0},0)` 当初始隐藏 | 第 0 帧不渲染 set，frame0 闪现未隐藏态（check 警告 `gsap_timeline_set_initial_hide`） | 隐藏写 CSS（入场元素挂 `.rv{opacity:0}`；clip 写 `opacity:0;visibility:hidden`），timeline 只做位移初值与 reveal |
| CSS `transform:scaleX(0)` + GSAP tween scaleX | check **error** `gsap_css_transform_conflict`（GSAP 将覆盖整条 transform） | 初始 transform 一律 `tl.set(...,0)`，CSS 不写 |
| 大数字行与相邻行间距 <44px | layout checker 报 `content_overlap`（大字号 metrics bbox 溢出 line box 20px+） | 数字（≥96px）与相邻行的 margin ≥44px |
| 两个元素共用同一个定位类 | 改布局时漏改副本 → 元素完全同位叠放（pilot 的 tagA/tagB） | 复制定位类后**逐个改 top/left**，check 的 overlap error 会兜底 |
| 同一张图被多个 `<img>` 引用 | check 警告 duplicated media nodes | 需要复用时 `cp` 改名成独立文件 |
| 接缝结束 → 下一拍进场之间留死区 | 转场落定后画面停滞数秒（demo 12.3–13.0s 被 audit.mjs 抓出） | 分镜拍点表保证接缝后 ≤1s 内有下一拍；渲染后跑 `scripts/audit.mjs` 验证 |
| 本地字体只写 font-family 不写 @font-face | 渲染器 fallback 通用字体，质感全毁（check `font_family_without_font_face`） | 每个字体族声明 `@font-face { src: local("…") }`（见通用约定） |
| tween letterSpacing 等布局属性 | 逐帧 seek 捕获下取整抖动（check `gsap_non_transform_motion` **error**） | 文字"收紧感"用 scale 1.05→1（origin left bottom）替代字距收缩 |
| 分组容器是 static 盒且被 GSAP 写 transform（哪怕归零成 identity） | absolute 子元素整体塌缩到 0×0——探针实测 `opacity=1` 但照片层全消失 | **凡会被 GSAP 碰 transform 的分组容器一律 `position:absolute; inset:0`**（.hero/.world 同规）；症状隐蔽，探针法排查（截图页内输出 computed style） |
| clipPath 揭示入场但元素残留 `.rv` | opacity 永远 0，揭示动画"看不到" | 揭示类入场（clip-path/mask 升起）**移除 rv**；初始裁切态用 `tl.set(...,0)`，不靠 opacity |
| eyebrow/标签贴 top:0 | 顶部被裁半行 | 顶部栏目条给 top:12~14% |
| absolute 无宽父容器 + overflow:hidden | 父宽=0（absolute 子不参与 shrink-to-fit），子元素全部被裁（探针 width:0） | 揭示用子级 clipPath；父容器不给 overflow:hidden，或显式给宽 |
| 场内挪位（re-layout B）目标区撞常驻 HUD/进度线 | layout content_overlap；视觉穿帮 | 排挪位目标时核对该场 HUD/进度线占用区，水平或垂直完全错开（coffee：挪右上避开顶部 HUD） |
| 同元素 transform tween 时间窗重叠（含 += 相对值漂移） | 主移动被漂移拉回——「平滑走的元素又回去」 | 主移动 tween 生命周期内禁止叠加同属性 tween；漂移/微动排在主移动完成之后（`+=` 在首渲染时解析，重叠即竞争） |
| scale 位移预算按平移前算 | scale 围绕中心缩放，x+y 平移后再缩——预算错 150px 出画（coffee 实测） | 挪位+缩放二合一 tween：先算缩后半宽（原宽×scale/2），中心 = 原中心+(x,y)，四缘 = 中心±半宽高，全部留在画内 |
| renders/ 多版本并存时 `ls | head -1` 取文件 | 拿到字典序最旧的 mp4——audit/交付用了带 bug 的旧版 | 一律 `ls -t | head -1`（mtime 最新）；交付前 `ls renders/` 确认只剩 review.mp4 或核对时间戳 |
| 竖排水印大字（writing-mode vertical） | 200px×12 字符实际高 ~3100px，溢出容器撞相邻块遮罩层（check 报 text_occluded） | 间隔带水印用横向巨型数字 + 容器 overflow:hidden 裁切（earth-core 实测） |
| 装饰性文字（transparent+描边 / 低 alpha） | check 双杀：透明填充→`text_not_painted` error；低 alpha→contrast error。低透明度水印文字在检查器里是死路 | 装饰文字改 SVG data-URI 背景（非 DOM 文本，两类检查全豁免）；fill-opacity/stroke-opacity 都写在 SVG 里 |
| fromTo(immediateRender:false) 入场元素无 CSS 初始隐藏 | tween 生效前元素处于原生可见态——滚动相机滑行途中下一屏文字提前裸露，逐 clip 模式则首帧闪现 | 入场元素一律 `style="opacity:0"`（或 .rv）；earth-core v2 批修 18 处。停点截图看不出来，必须抽「滑行途中」帧验证 |
| 给入场元素补 CSS 隐藏时 fromTo 不同步补 autoAlpha | 元素永久隐身（v3 金句回归：CSS opacity:0 + fromTo 只有 yPercent → 永远 0） | 加 CSS 隐藏的同时，fromTo 的 from/to 都带上 autoAlpha 0→1 |
| count-up 大数字的预设"0"态 | 滑行途中下一屏露出 "0m"/"0℃" 空数字态 | 预隐藏 + countUp 内置 reveal（startAt 处 autoAlpha 0→1 0.12s）；首屏钩子数字可豁免 |
| 逐 clip 片忘写显隐契约 | 预览/裸文件里所有场景堆叠同屏（runtime 不做窗口裁切，显隐是 composition 自己的责任） | 见上方「场景 DOM 契约」三件套：id 在前 + data-track-index + CSS 默认隐藏+时间轴 set 显隐（20260830 recipes-reel 实测） |
| fromTo(immediateRender:false) 挂在**滑行途中已可见**的元素上（滚动相机 KB 照片） | 元素滑入时是原生态（scale 1.0），tween 起始帧瞬跳到 from 态（1.08）——「一划到那总卡一下」，6 站 6 跳 | 缓推/常驻元素的 fromTo **不写 immediateRender:false**（默认 true 即构建时预应用 from 态，到站从 from 连续起步）；该坑仅限"入场前可见"的元素——隐藏入场元素仍必须写。velocity-gate 的 snap 检测（默认 `.ph img`）抓一帧 |Δscale|>0.02 |
| fromTo 入场元素无 CSS 初始隐藏（逐 clip 变体） | clip 窗口一开元素就裸现，之后 fromTo 把它藏掉再重播入场——「内容出现一次，又重新出现一次」（recipes-reel bento 格子/落版标题实测） | **凡有 fromTo/to-autoAlpha 入场的元素，CSS 一律先隐藏**——不管所在 clip 是否窗口隐藏；自查口令：每个入场 tween 对应一行 CSS opacity:0 |
| 3D卡牌翻转序列到独立问答场景生硬跳变 | 3D翻牌（翻翻翻）结束时生硬裁切切场，用户感觉割裂、没有平滑过渡到第一问 | 3D翻牌序列终点卡（目标卡）在切点前完成减速锁死，其尺寸/几何在切点时刻与下一场首帧目标卡实现**像素级对齐（同坐标/同盒模型）**；由 3D 舞台平滑推轨后无缝转交，再展开附属标签与高亮条 |

---

## 坑表 B — 视频背景/大字报/发布会排版坑（20260831-0901 实测）

| 现象 / 坑 | 根因 | 修法 |
| :--- | :--- | :--- |
| **网页预览视频极卡（5~10fps）** | 用 GSAP 在时间轴里逐帧对 `video.currentTime` 赋值，强行打断浏览器硬件解码流水线，导致解码器反复排队重寻关键帧 | 严禁 GSAP 补间 `currentTime`；播放时使用原生 `.play()` 驱动显卡硬件解码，由 `make-preview.mjs` 自动调度当前激活视频播放，仅在拖拽/单帧步进时 Seek |
| **视频嵌套报错 `video_nested_in_timed_element`** | `<video data-start>` 放进了带有 `data-start` 的场景 wrapper div 内 | 采用双轨架构：`<video>` 直挂 `#root`（Track 0），UI 场景挂 Track 1，同级并列 |
| **相邻场景视频画面倒带突变** | 两个场景引用同一视频素材，却用了两个独立 `<video>` 标签，切场时第二段从 0 重播 | 60fps 原片用 ffmpeg 0.8x 慢动作延伸时长（`setpts=1.22*PTS`），合并为一个单视频标签（如 `duration="11"`）贯穿两场，视频不切断 |
| **视频背景文字辨识度不足** | 动态波光和高光干扰文字对比度 | 保留三层景深体系：视频上层必须覆盖电影级渐变遮罩（`.scrim-left` 或 `.scrim-up`）+ 统一调色滤镜 `.grade`，确保文字对比度通过 WCAG AA 36/36 全绿 |
| **画面缺乏发布会高级感 / 像社交贴文** | 使用 Emoji 表情符号充当图标、背景过度饱和且平铺、卡片缺乏发布会聚光灯与引线呼应 | 严禁 Emoji（由 `design-lint` E3 静态拦截）；背景采用曜石暗场 + Top-down 椭圆聚光灯（Spotlight）+ 地面镜面力场反射；3D 产品/建筑采用引线 Callout 标注组件；文字采用金属流光渐变（`-webkit-background-clip:text`）与 Baton 悬浮微标 |
| **9:16 竖屏文字偏小/留白失衡（上挤下空）** | 卡片全挤在上半部分（<900px），下半部分大面积空置，为了塞进小卡片把字号缩到 30px 边缘 | 重新做全画幅垂直平衡流（Vertical Breathing Flow）：将核心卡片纵向拉伸扩容（高 520~600px），内容分为上/中/下三段式分布，正文字号提升至 36px~44px，小标题 48px~54px，利用整张 1920 高度自然呼吸 |
| **暖色背景上纯黑卡片突兀生硬** | 在亮色/暖橙底色上直接套用深黑 HUD 科技卡（rgba(6,16,32,0.85)），造成画面色调撕裂、像突兀贴片 | 亮暖背景下禁用重黑卡片：改用高透晶白/天蓝毛玻璃微发光卡片（rgba(255,255,255,0.92) + 白金/淡青描边 + 柔和彩色投影），3D 模型增加微光展台光晕，浑然一体 |
| **画面被上下横线夹紧 / 装饰过多导致廉价杂乱** | 在顶部和底部添加生硬的横线（border-bottom/top），导致内容贴线拥挤；滥用星号★、圆点•、碎胶囊药丸等碎片装饰，导致画面像传单缺乏高级感；过度拉伸又导致元素过于松散 | (1) 彻底移除顶部与底部的死板横分割线，释放上下呼吸空间；(2) 坚决去除星号★、圆点•与多重嵌套微胶囊，改用瑞士国际主义/Apple Keynote 排版（大字阶梯、规整网格、字重与色彩对比）；(3) 继承 S2/S3 紧凑精炼的卡片体系，内容聚集在视线黄金区，保持紧致有力的结构感 |
| **粗野主义压字过多导致字形被遮挡** | 3D 实体下移过多，遮挡了大字下半部 40%~50%，导致关键汉字笔画被腰斩，产生阅读障碍 | 严格控制压字重叠比例在 **15%~20%**：仅压住汉字最下端的底部笔锋（约 30px），大字 80%+ 完整露出，既有强烈 3D 穿插感，又确保 100% 清晰可辨；同时移除大字下方干扰性的小英文，突出纯粹大字报力量 |
| **背景运镜缩放导致品牌角标位移/被裁切** | 背景图自带 LOGO 角标，当背景做 Ken Burns 缓慢推进（scale 1.02→1.10）时，角标随之放大甚至被画幅边缘裁切 | 架构解耦：背景层使用 `clean` 无角标纯背景底图做运镜；顶层通过独立 `<header id="top-brand">` 挂载官方纯白矢量 LOGO，常驻安全区左上角，彻底杜绝位移 |
| **多卡片贴底拉伸导致中间产生大面积空洞死区（Dead Void）** | 底部卡片群设置 `margin-top: auto` 或贴在 `y: 1450px` 底部，导致与主体之间产生 400px+ 的大面积纯色死区 | 紧凑咬合布局：将卡片上提至主体下方（`margin-top: 16~24px`），保持卡片群与主体的紧密视觉联结，将通透的呼吸空间留给画面的全幅天地 |
| **口号副标堆叠导致视觉焦点涣散** | 在主标题下方堆砌“三大盛事·盛启在即”、“运动特权向”等空洞口号与冗余修饰词 | 标题与文案降噪：删除空洞口号，放大单行核心大标题至 88px~96px；标签直奔主题（如直接保留「A 礼包」）；统一规范商业用词（如服务行业用「礼品」而非「奖品」） |
| **Headless Edge 截图对本地 `file:///` 走磁盘缓存** | 修改了 index/preview 后用 headless 截图，截图依然显示修改前的内容，误以为代码未生效 | 截图命令必须在 URL 后追加毫秒级时间戳参数（如 `preview.html?t=12.0&_ts=1725200000000`），强制浏览器读取最新 DOM |
| **SVG 路径动画 `strokeDashoffset` 初始闪烁** | 在 CSS 或 GSAP 初始阶段未显式设置 `stroke-dasharray`，第 0 帧整条路径瞬间全显 | SVG 路径一律在 HTML 属性中直接硬编码 `stroke-dasharray="L" stroke-dashoffset="L"`（L 预先量出或设安全上限），GSAP 仅补间 offset 到 0 |
| **2.5D/3D 透视层丢失三维深度（被扁平化）** | 3D 子树扁平化**五大触发器**——祖先链上任一容器出现 ①`overflow`(hidden/auto) ②`clip-path` ③`opacity<1` ④`filter` ⑤`mix-blend-mode` 任一项，即强制 `transform-style` 展平为 flat（相机/舞台容器上 overflow:hidden 是头号坑）；或 3D 容器没显式声明 `transform-style: preserve-3d` | 凡包含 3D 倾斜/Z 轴抽拉的容器及其直接父级，一律声明 `transform-style: preserve-3d`；**五大触发器属性禁止出现在 3D 祖先链上**（需要裁切就仿照 `.mockup-scroll-window` 在 3D 叶子内嵌独立视窗）；`perspective()` 函数必须写在 translateZ 之前；拉远 z 需 scale 补偿 `(p−z)/p`；`perspective: 800-1200px` 近中焦观感（20260906 外部研究 C8 补全） |
| **3D 板面文字直接跟随板面倾斜（不可读 + 朝向错乱）** | 板面同时面内旋转 45° + 俯仰 55°：文字被双向变形（面内斜排 + 竖向压缩至 cos55°≈0.57），竖屏字号下完全不可读；且容器用 50% 锚点定位后又在 GSAP 里 x/y 二次校位，双重偏移把组件推出画面 | **板面倾斜只给几何，文字 billboard 贴屏**：文字包一层 `.iso-label`，GSAP set 取反板面旋转（rotationX/rotationZ 各取负值）+ xPercent/yPercent −50 居中；**板面元素自身也要 `transform-style: preserve-3d`**——否则子级 billboard 被压平回板面内（实测踩坑）；定位一次到位（层以容器中心对称排布，严禁 50% 锚点后再 GSAP x/y 校位）；多层抽拉后标签投影易重叠，用 z+板内 y 双向让位扩大分离（aerospace-countdown 20260906 用户反馈） |
| **rig 相机到站即停死（驻留 2-3s 全静止）** | stop-and-go 电梯节奏：travel 急走→驻留全静止→再急走，观感生硬一顿一顿；驻留期只剩 ≤0.25 透明度的粒子微动撑 0.5s 窗口 | **到站不停死**：驻留期接一段线性微漂移（y ±30px / 2.8s ≈ 11px/s）再进入下一段 travel，速度阶跃 <0.5px/帧 不可感知；线性匀速漂移属 T2 豁免项（镜头漂移合法）（aerospace-countdown 20260906 用户反馈） |
| **大面积 blur/阴影/渐变参与逐帧插值** | blur 代价 ≈ 面积×半径，每帧重采样；阴影/渐变同罪——preview 实时掉帧，渲染吞吐暴跌（输出质量不降但耗时爆炸，X10） | 大面积景深用**预烘焙**：sharp 层 + 静态 blur 层两层交叉淡化（0.3-0.8s，见 motion-patterns §rack-focus）；blur/阴影一律静态声明；素材预降采样（4K 素材进 1080p 片先降 2K 内）（20260906 外部研究 C7/E4） |
| **3D 倾斜面板内部长网页下滚溢出破坏外轮廓** | 长网页直接在 3D 板内绝对位移，导致文字图片溢出冲出卡片圆角与阴影边界 | 必须在 3D 面板与长网页之间嵌套一层独立视窗 `.mockup-scroll-window`，显式设置 `border-radius` 与 `overflow: hidden`，牢牢锁住内部滚动内容 |
| **3D 空间悬浮投影生硬、像贴皮假平面** | 仅使用简单的 `box-shadow`，无法还原三维空间中光线斜射到虚拟地面的深空漫反射扩散 | 采用独立投影层架构：在 3D 面板背后放置 `.mockup-shadow`，赋予独立 `translateZ(-80px)`、相同方向的 `rotateX/rotateY` 并结合 `filter: blur(50px)`，伴随相机运动同步缓动变形 |
| **漫游画卷（focus-pan）极速俯冲时画面模糊失真** | 对低分辨率 DOM 或普通位图执行 2x+ 缩放，文字和矢量边缘锯齿模糊 | 漫游画卷的文本与矢量必须原生绘制在 1.5~2x 的容器中（如 1400×900），缩小放进舞台（初始 scale: 0.95~1.0），俯冲放大时只是恢复自然高分渲染，绝不发虚 |
| **多图解元素同屏时各自运动，导致视线混乱（视觉雪崩）** | 3 个节点或曲线与数字同时高烈度变化，观众不知道看哪，感知极度疲劳 | 严格执行**明暗调光视线引导（Chiaroscuro Focus）**：当前活跃节点/游标保持 100% 不透明与高亮，非活跃或已完成节点通过 GSAP 压至 `opacity: 0.35`，视线永远锁定单点 |
| **连续成片结构严重同质化（克隆式排版与纯CSS抽象假大空）** | Agent 陷入固定思维定势：每片必是「S1胶囊Pill+左线大字报 → S2大卡片+countup大数字 → S3/S4 3D倾斜卡片+长条CTA」，换色不换骨；且违反 PLAYBOOK 第2条，空间/实景题材零真实照片，观感全是假界面和PPT | (1) 强制执行 variation.md 九维差异清单：相邻片骨架排列必须重组（引入 split-compare 拼贴、hero-photo 满版实景、多列画廊折页等）；(2) 实景/探店/空间题材 ≥50% 场景必须带真实照片层（三层景深 L0 照片 + scrim 遮罩）；(3) 彻底废除千篇一律的居中 3D 通行卡套路，依据题材定制视觉载体（如真实场地全景透视、球馆平面走读、实拍人物动态剪影） |
| **问答卡片充斥假标签/切场生硬顿挫（20260904 实测）** | (1) AI 惯性在问答卡片上下堆砌“真实社交原声直击”、“ORIGINAL COMMENT”、“官方即将解答”、“EP.01 独家档案”等模板化假修饰，喧宾夺主；(2) 切场采用退场后再进场或粗暴 1080px 推拉，背景突变打断连续性 | (1) 实施**极简原声原则**：卡片内部坚决移除所有无意义的 header/footer 碎片标签，纯粹呈现真实截图卡片本体 + 顶部问题胶囊 + 底部核心疑问高亮横幅；(2) **同世界长镜头 + 前景 UI 换血（Fore-UI Re-layout）**：全场共用连续缓慢推近的背景层，场景交接处保持 0.25~0.35s 双场重叠与 Focus-Pull 景深推入，彻底消除黑场、白闪与位移断点 |
| **同世界卡片接缝处几帧跳动（20260904 实测）** | 旧场景与新场景中虽然展示同一卡片，但旧场景卡片被嵌套进多层 3D 舞台与 flex 流中，而新场景卡片采用绝对定位，导致补间未归零且两场景计算出的 DOM 物理 top 产生数百像素偏差；切场时背景仍在跨场渐变 | (1) **同构同级**：交接卡片在上一场与下一场必须采用完全一致的 DOM 层次结构与类名（直接挂在 `.scene-inner` 下），严禁嵌套在多层 flex 流中；(2) **终点归零律**：动画补间终点严格收敛到 `y: 0, scale: 1.0`，保证切换帧坐标 0.0px 绝对重合；(3) **背景先定**：背景渐变在接缝到达前提前 0.3s 完全落定，确保切缝瞬时画面完全静定 |
| **实拍视频包装套用 Bento 实心框导致 PPT 廉价感（20260911 实测）** | 实拍运镜视频有丰富的空间流动与复杂高光（如球馆顶棚），初级写法套用封闭实心卡片框/重黑底色，形成严重“在视频上贴 PPT 贴纸”的割裂拼贴感，并压扁字号 | 实施**去框立骨（Containerless Kinetic Typography）**：彻底去除封闭卡片框与遮挡视线的遮罩，文字裸浮于原片上；采用**四阶深空文字阴影**（`0 2px 4px` 到 `0 24px 60px`）建立光学激光轮廓；改用单边 6px 荧光立骨线（`.accent-rail`）与 44px 等宽大序号引导视线 |
| **过度堆砌英文装饰小字导致商业信息层级淹没（20260911 实测）** | 习惯性在顶栏/标题旁塞满无意义的假洋气英文（如 `AIR DOME SPORTS COMPLEX`、装饰栏目标），不仅在快速运镜下不可读，还分散对核心行动的关注 | **商业信息坚决降噪**：彻底剔除假装饰英文小字，只留权威极简官方品牌名（`｜万声浮空岛`）；核心转化行动项（`留言 / 私信`、`内测资格`）直接放大至 **64px** 加粗展示，主标题 **84px~112px** |
| **商业营销文案突变导致单字断行破版（20260911 实测）** | 客户经常变更活动日期与规则（从区间日期变为“9月9日开始·即将开放”），卡片定宽或文字混排导致单个汉字（如“日”）尴尬折行 | **文案解耦与弹性流**：时间胶囊 Badge 与状态副标物理解耦，Badge 强制声明 `white-space: nowrap; display: inline-flex`；副标题采用自适应弹性容器与中圆点 `·` 分隔，任意文案突变均单行平滑呼吸 |
| **双击 index.html 在普通浏览器静止/无声无法播放（20260911 实测）** | HyperFrames 时间轴契约默认 `paused: true`（逐帧截帧需要），普通浏览器中无 headless 驱动，且 Autoplay Policy 禁止未交互音频起播 | 注入**独立浏览器交互驱动（Standalone Browser Interactive Runner）**：以 `!navigator.webdriver && !window.__HF_HEADLESS__ && !location.pathname.endsWith("preview.html")` 严格隔离 headless 渲染；自动居中缩放视口无滚动条；居中提供轻量播放按钮与 Space 键监听，一键唤醒 timeline + video + audio（详见 core/contracts.md） |

