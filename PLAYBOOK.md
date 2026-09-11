# 视频生产经验手册（PLAYBOOK）

> **角色声明**：本文件 = 血泪叙事 + 本机环境坑（§四）。规范与配方不在本文件维护——
> 视觉规范→design-language.md、骨架坑→scene-skeletons.md 坑表 A/B、流程→PIPELINE.md、
> 索引→SKILL.md 文件路由表、反哺规则→CONTRIBUTING.md。发现本文件出现"规范正文"，
> 请 PR 移到权威文件并留指针（防"哪个文件都有"）。
> 来源：20260820 起各实战项目的持续复盘（美网/咖啡/城市夜/茶/睡眠/滚动相机/跑鞋/转场实验等），越往后越新。
> 工作区 AGENTS.md 的 7-Gate 流水线是强制框架，本手册是 gate 之间的血泪细节。**做视频前必读。**

## 一、流程层（最重要）

1. **禁止跳过美术指导直接写代码**。v1 美网项目教训：check 全绿但"像PPT"，整片重做。
   铁序：moodboard 三方向样张（用户选）→ design.md → 资产清单 → 才许写一行代码。
2. **真实素材与动态图解是反 PPT 第一杠杆**。纯 CSS 静态方块+文字必然平。实拍题材 ≥50% 场景带照片或视频层；抽象/算法/SaaS 题材严禁硬配无关实拍图，采用四大图解骨架（管道拓扑/趋势/2.5D/微观漫游）以能量流动与空间景深等价置换。
3. **风格试点协议**：先精做 3 场（钩子/数据场/收尾）给用户定调 ✓，再批量铺开。
   避免 11 场做完才发现方向错的整片返工。
4. **Skill 加载 ≠ 会用**：SKILL.md 正文只是索引，`references/` 里才是干货。
   权威文件路由见 `skills/motion-recipes/SKILL.md` 的文件路由表（视觉规范→design-language.md、
   坑表与骨架索引→scene-skeletons.md（骨架代码在 skeletons/ 一骨架一文件）、转场→references/transitions.md，按需加载不一次读完）。
5. **事实纪律**：屏显数据只能来自用户文案或可查证事实，禁止编造填充
   （"夜场 23:00 灯光"是编的，被用户抓包）。
6. **审美自检独立于技术校验**：npm run check 全绿 ≠ 好看。渲染前关键帧 vs moodboard 逐场比，
   自己先以"用户会骂什么"的视角过一遍（网球像不像、歪不歪、简不简陋）。
7. **反呆板配方库 `motion-recipes`**（20260828 新增，20260903 v0.2.0 升维，G4/G6 强制）：写场景从十大骨架抄起（禁裸 div）、
   每场过动效预算（视线接力+明暗调光）；"平滑"转场优先同世界 re-layout——morph-kit 有"清场飞行"前科
   （20260826 demo 实测效果差），三前提缺一不可；渲染前跑反呆板 22 条审计（anti-flat-audit.md）。
8. **渲染授权门（2026-09-01 起强制，取代旧"两步生成法则"）**：无 `preview.html` 人工确认禁止导出 MP4——
   ① preview 与 index 同版 ② 用户本会话明确满意 ③ 三道门禁绿。完整条款见 PIPELINE.md「渲染授权门」。
9. **高端片圆角与胶囊美学（2026-08-31 实测）**：深色极奢/高端发布会禁止 0px 直角或 4~6px 生硬方框（观感像工控表格）。
   所有标签/Badge 统一胶囊 Pill（`border-radius: 40px`，`white-space: nowrap`，顶部 1px Specular 高光），
   卡片统一大圆角（`border-radius: 20~24px`），配合细金/细白微光描边。
10. **文案软化（技术参数 → 感知价值，2026-08-31 实测）**：高端生活/空间展示类片子避免冷硬工程参数轰炸（如冷硬数字值、系统内部工程代码），
    转换为生活体验与感知价值词汇（如“恒温舒适”、“自然温润”、“从容自在”），将物理参数升华为高维生活方式。
11. **真实视频背景双轨架构（2026-08-31 架构规范）**：真实航拍/动态视频背景 `<video class="bg-video">` 必须直挂舞台根节点（Track 0），
    独立声明 `data-start` 与 `data-duration`。严禁嵌套进已带 `data-start` 的场景容器内（会触发 `video_nested_in_timed_element` 报错）；
    UI 卡片与文字挂在 Track 1（`z-index: 10`），层级分明。
12. **HTML5 视频网页满帧播放 vs 频繁 Seek 避坑（2026-08-31 性能铁律）**：
    严禁用 GSAP 逐帧修改 `video.currentTime`（会造成显卡硬件解码器频繁排队重寻关键帧，导致帧率骤降至 5~10fps 发生灾难级卡顿）。
    播放时必须由浏览器原生硬件解码驱动（`video.play()`/`pause()`），网页播放器（`make-preview.mjs`）自动调度当前活跃视频播放并暂停后台视频，
    仅在用户手动拖拽滑杆或逐帧步进时触发单次精确 Seek。
13. **跨场景同源素材同世界长镜头（2026-08-31 运镜铁律）**：
    相邻场景（如数据场 → 硬件生态 Bento）若共用同一环境机位素材，禁止拆分为两个独立视频从头重播（会导致切场时画面突变倒带）；
    应将高帧率（60fps）素材做 0.8x 电影级慢动作延伸，合并为一个长时长的单视频轨道（如 11s 贯穿两场），场景接缝处视频不切断、不停顿，
    仅前景 UI 换血，呈现极致丝滑的电影级同世界长镜头。
14-18. **2026-09-01 视觉规范四则**（详情与代码都在权威文件里，此处不再复述）：
   先锋海报展信息架构 → design-language.md §5；粗野主义大字报与 15%~20% 微压字 → design-language.md §6
   + skeletons/brutalist-poster.md（骨架六）；品牌角标顶层解耦 / 反空洞死区紧凑咬合 / 文案降噪
   与 88-96px 标题 → design-language.md §6-7 + scene-skeletons.md 坑表；版本记录见 CHANGELOG。

## 二、视觉层（"方向 A 转播包装"已验证，体育/知识类可复用）

- 三层景深每场强制：**L0** 照片（saturate .5-.75 / brightness .6-.9 + 方向性 scrim + grain 6-9%）
  → **L1** 金色图形层（角框 ticks / 斜切条 / 记分牌芯片 / 金线）→ **L2** 象牙白大字+金强调
- 照片上压文字必须加 scrim（scrim-left 左暗或 scrim-up 下暗），否则对比度必挂
- 版式**左对齐为主**，禁连续 3 场居中构图；单屏元素组 ≤3
- 低角度仰拍照片会"显歪"：`object-position` 裁下部 + 把 zoom 烘进 GSAP（scale 1.18→1.24）压平透视
  （注意：CSS transform 与 GSAP tween 同属性冲突，zoom 一律走 GSAP）
- 视频素材多轨道实战经验（20260831）：
  - 两步交付已升级为渲染授权门（见一.8）；
  - 纯粹悬浮 Baton 系统（Keynote 级极简）：3px 悬空微光立骨 + 古典中圆点 `·` + 0.22em 宽字距，0 下划线通透呼吸，去 AI 菱形同质化；
  - 文案与卡片去重分工：大标题承载情感主张，卡片承载稀缺定标，同一屏严禁重复相同信息；
  - 跨场景长镜头连续运镜：多场景共享背景时，单个视频元素连续跨场播放，消除卡顿与首帧重播；
  - W3C CLReq §3.2.2：中西文/数字交界处精确引入 0.22em 四分之一全角空格（.en-gap），对齐字谷；
  - 字符级物理重组（Glyph-Level Kinetic Morph）：总价到单价蜕变时，逗号折叠、小数点破土生长、末尾 0 缩回、单位展开，绝对锁定坐标同世界原位蜕变。
- 实物道具（网球等）：分层 SVG（径向受光渐变+白缝线+AO 椭圆+drop-shadow）能过眯眼测试；
  AI 实拍抠图更佳（需 OPENAI_API_KEY）
- 图标级简陋元素（线稿奖杯类）→ 升级为渐变填充+描边+高光的"伪 3D"SVG
- **实拍商业视频动态包装四铁律（2026-09-11 实测，20260907-floating-island-packaging）**：
  - **去框立骨（Containerless Kinetic Typography）**：实拍动态画面（航拍/运镜/场馆）上严禁套用 Bento 实心矩形或封闭卡片底色（会导致强烈的“视频上贴 PPT”廉价感，并压扁字号）。文字直接裸浮在画面上，仅以单边 6px 荧光绿/高亮立骨线（`.accent-rail`）与 44px 等宽大序号建立视线导轨；
  - **四阶深空文字阴影（Quad-layer Deep Shadow）**：0 实心框、0 遮光 scrim 依赖——文字直接浮动于实景之上，采用四阶深度阴影堆栈（`text-shadow: 0 2px 4px rgba(0,0,0,0.9), 0 6px 16px rgba(0,0,0,0.8), 0 16px 36px rgba(0,0,0,0.7), 0 24px 60px rgba(0,0,0,0.6);`），在任何高亮球场顶棚、复杂背景反光下均达到 100% 激光级文字辨识度，同时底层原片 100% 通透流动；
  - **核心转化行动项大字化（64px~84px）**：商业核心转化项（`留言 / 私信`、`内测资格`）绝不缩在 28-34px 小盒子里，直接拉大到 **64px** 加粗呈现，主标题 **84px~112px**，形成不可忽视的第一视觉冲力；
  - **去英文装饰降噪**：坚决剔除假洋气、占层级的英文装饰小标（如 `AIR DOME SPORTS COMPLEX`、装饰栏目标），避免稀释核心商业号召；
  - **商业文案解耦与抗断行**：时间标签与状态文案物理拆分，胶囊 Badge 强制 `white-space: nowrap` 与 `display: inline-flex`，副标弹性自适应并用中圆点 `·` 分隔，防止客户改文案时单字掉行（如“日”单独换行）。


## 三、运镜层

- **ledger.json（vector ledger）先于时间轴**；用 motion-doctrine 的 seam-stamp 盖章，
  盖章接缝天然过 gate；手写接缝用 seam-gate verify 数值验证
- 每场 **camera-with-intent**：照片层 `scale 1.06→1.13` 推轨缓推——**缓动用 SlowMo（`slow(0.75,0.5,false)`，需 EasePack）：
  起手加速→匀速→收手减速；6s 匀速=数控感（web.dev：linear motion feels robotic）**。文字入场后静止；
  信息性运动（进度线/计数条）保持匀速——静帧入场视同失败
- 转场词汇全片 ≤3 种并重复使用：cut-the-curve LEFT（默认 current）/ zoom-through（深入）
  / inverse zoom-through（收尾抵达）；相邻接缝不同型
- 改动触及任何场景首尾 ~1s → 必须重跑 seam-gate verify（改图片 src/纯文案除外）

## 四、技术坑速查（本机 Windows）

| 坑 | 解法 |
|---|---|
| 渲染/截图浏览器启动失败（pptr "Failed to launch… Code: 0"，2026-09-01 实测 Edge 命令行实例静默退出） | **不设 `HYPERFRAMES_BROWSER_PATH`**，用 hyperframes 自缓存浏览器：先 `npx hyperframes browser ensure`（下载到 ~/.cache/hyperframes/chrome/），渲染直接用。旧环境若 WDAC 拦截未签名 shell（报 4551），才退回 Edge（`HYPERFRAMES_BROWSER_PATH`=Edge） |
| seam-gate 脚本报 spawn sh ENOENT | 先 `preview --background`，再 `seam-gate --url http://localhost:3002` 复用 |
| Edge 命令行实例静默退出（连 --version 都无输出） | Edge 已更新导致命令行/headless 实例不可靠；headless 截图与渲染一律改用 hyperframes 自缓存 chrome-headless-shell（上一条），或 Chrome for Testing |
| JS 空参数解析：`"".split(",")` 得 `[""]` 且 `Number("")===0` | audit 的 seams/scenes 解析把空参数当 [0]，节奏剖面静默失效 | split 后先 `filter(Boolean)` 再 Number（audit.mjs 已修，新脚本照抄该模式） |
| renders/ 多版本并存 | `ls renders/2*.mp4 | head -1` 取字典序**最旧**——audit/交付用带 bug 的旧版（两部片中招） | 一律 `ls -t | head -1`（mtime 最新）；渲染后先 cp review 再清理旧版 |
| headless 截图对相同 file:// URL 走磁盘缓存 | 改了 index/preview 但截图"纹丝不动"（tea 印章三连坑） | URL 加时间戳参数：`preview.html?ts=<毫秒>&t=3` 或 `--disable-application-cache`；截图浏览器 = hyperframes 自缓存 chrome-headless-shell |
| Edge headless `--screenshot` 写相对路径 | 报 0x5 拒绝访问——headless 进程 CWD 不是 shell CWD | `--screenshot` 一律给绝对 Windows 路径（`D:\...\k3.png`） |
| 凭记忆拼 Unsplash 图片 ID | CDN 返回 29 字节 `<html><body>404</body></html>`,文件存在但全黑 | 搜索摘要里的 ID 必须**整串复制**;下载后先 `stat` 体积(<1KB 即 404)再目检 |
| preview / check 会向 index.html 注入 `data-hf-id` | **每次编辑前重读文件**，oldString 必须含注入后的属性 |
| preview 服务与编辑并发改 index.html | 编辑前 `preview --stop` |
| 终端窗口/进程关不掉 | `preview --stop` + 杀 chrome-headless-shell 与 hyperframes 的 node（别杀用户自己的 msedge） |
| Wikimedia/Commons 国内超时；Unsplash napi 401 | Unsplash/Pexels **CDN 直链**可用（需已知图片 ID，下载小图拼 contact sheet 一次审）；用户供图最稳 |
| OPENAI_API_KEY 未配置 | super-video-maker 的 AI 生图/Seedance 不可用；先图库+用户供图，key 到位后升级 |
| check 的对比度警告 | 照片场景加 scrim / 压 brightness，别调文字颜色迁就 |
| 双击 index.html 在普通浏览器静止/无声无法播放（2026-09-11 实测） | HyperFrames 时间轴默认 `paused: true`（供 headless 逐帧求值），且普通浏览器禁止未交互音频自动播放（Autoplay Policy） | 注入独立浏览器交互驱动（Standalone Browser Interactive Runner）：以 `!navigator.webdriver && !window.__HF_HEADLESS__ && !location.pathname.endsWith("preview.html")` 严格隔离 headless CLI 渲染；自适应居中缩放窗口；居中提供轻量播放按钮与 Space 键监听，一键同步唤醒 GSAP timeline、video 与 audio（详见 core/contracts.md） |


## 五、可复用资产

- `design.md`：转播包装全套 token（夜蓝黑 #0A0E1A + 香槟金 #D8B45A + 象牙白 #F5F2E9 +
  信号红 #FF5470 仅警示）——体育/知识类新项目直接抄
- `index.html` 头部广播组件库：`.bpanel` `.ticks` `.eyebrow2` `.scrim-left/up` `.grain`
  `.hl-gold` + 斜切字幕条
- moodboard 方法：3 个方向各一块 1620×1080 HTML 样张（真实照片占位+该方向版式语法），
  chrome-headless-shell `--screenshot` 出图，1 小时内让用户定调
- 参考实现（含 OUT↔examples 映射）以 `skills/motion-recipes/SKILL.md` 尾注为唯一权威，此处不重复；
- references 逐篇索引与用法 → `skills/motion-recipes/SKILL.md` 的文件路由表（本手册不再重复维护，防双头漂移）；
- 深色渐变抗 banding：stage 渐变叠 `.dither` 层（1~2% 细噪声打断 8-bit 压缩色带；grain 是质感层、dither 是技术层，两者并存）；

## 五点五、渲染机准备(跨机器跑本库先过一遍)

1. **字体(最大隐性坑)**:本库全部 `@font-face { src:local(...) }`——渲染机**必须本地安装**标准字体,
   否则静默 fallback,check 不报但质感全毁。清单:
   | 角色 | 字体 | 缺了会怎样 |
   |---|---|---|
   | 中文显示标题 | Noto Serif SC / Source Han Serif SC(900) | 标题变黑体/宋体 fallback,杂志感消失 |
   | 数字 | Bahnschrift(或 Segoe UI) | 无 tabular 等宽感,计数跳动 |
   | 标签 | DengXian Light / DengXian | 疏排标签感消失 |
   | mono 标注 | Consolas | 规格标注变普通体 |
   | 黑体大字 | Noto Sans SC 900(brutalist 骨架) | 粗野主义消失 |
   安装:Google Fonts 下载(Noto Serif SC/Noto Sans SC 为 OFL,可随包分发);验证:`fc-list` 或渲染前抽一帧目检。
   双源写法(渲染机没装时用):`@font-face { font-family:"Noto Serif SC"; src:local("Noto Serif SC"), url("fonts/NotoSerifSC-Black.otf"); }`
2. **浏览器**:先 `npx hyperframes browser ensure`(自缓存 chrome-headless-shell);勿设 HYPERFRAMES_BROWSER_PATH(见 §四);
3. **网络**:渲染编译需内联 CDN 的 GSAP(jsdelivr)——渲染机需能访问,否则预先把 gsap 存本地替换 script src。

## 六、渲染与交付

- **渲染授权门（2026-09-01 强制）**：日常看片/定调/验收一律 preview.html（make-preview.mjs 生成，零渲染）；
  无 preview 人工确认禁止渲染，完整条款见 PIPELINE.md。无渲染抽帧：chrome-headless-shell `--screenshot` + `preview.html?t=秒`
- 渲染前停 preview（防并发改文件 + 让出 CPU）
- ffprobe 验收：无声片=单 h264 轨即正确；有声片必须 h264+aac 双轨、时长匹配
- 交付命名 `renders/review.mp4`；渲染命令 `npx hyperframes render <项目目录> <输出.mp4> --resolution portrait`（最新版，勿 pin 旧版；2× 超采样档位以当版 CLI 支持为准）
- 交付后小改：snapshot compare 局部验证，不整片重渲
