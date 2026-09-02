# 视频生产经验手册（PLAYBOOK）

> 来源：20260820-comment-reply / 20260821-yundong / 20260825-usopen-trivia 三个项目实战复盘。
> 工作区 AGENTS.md 的 7-Gate 流水线是强制框架，本手册是 gate 之间的血泪细节。**做视频前必读。**

## 一、流程层（最重要）

1. **禁止跳过美术指导直接写代码**。v1 美网项目教训：check 全绿但"像PPT"，整片重做。
   铁序：moodboard 三方向样张（用户选）→ design.md → 资产清单 → 才许写一行代码。
2. **真实像素素材是反 PPT 第一杠杆**。纯 CSS 图形+文字必然平。每片 ≥50% 场景带照片层
   （全出血压暗底 or 侧边出血），图形场（记分牌/时间轴/图示）不超过一半。
3. **风格试点协议**：先精做 3 场（钩子/数据场/收尾）给用户定调 ✓，再批量铺开。
   避免 11 场做完才发现方向错的整片返工。
4. **Skill 加载 ≠ 会用**：SKILL.md 正文只是索引，`references/` 里才是干货。
   必读：premium-motion.md / media-treatments.md / chart-storytelling.md / gsap-implementation.md。
5. **事实纪律**：屏显数据只能来自用户文案或可查证事实，禁止编造填充
   （"夜场 23:00 灯光"是编的，被用户抓包）。
6. **审美自检独立于技术校验**：npm run check 全绿 ≠ 好看。渲染前关键帧 vs moodboard 逐场比，
   自己先以"用户会骂什么"的视角过一遍（网球像不像、歪不歪、简不简陋）。
7. **反呆板配方库 `motion-recipes`**（20260828 新增，G4/G6 强制）：写场景从骨架抄起（禁裸 div）、
   每场过动效预算 7 项；"平滑"转场优先同世界 re-layout——morph-kit 有"清场飞行"前科
   （20260826 demo 实测效果差），三前提缺一不可；渲染前跑反呆板十条审计。
8. **两步生成法则（2026-08-31 铁律）**：日常迭代、样式微调、文案修改一律走 `preview.html` 零渲染预览与
   Edge headless 定点抽帧核对。严禁未确认就反复全片编译 MP4，所有改动改到满意后，交付阶段才编译最终成片。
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
14. **先锋长卷海报展模式与 Coming Soon 期待感构建（2026-09-01 实战经验）**：
    - **信息量丰满化**：多板块综合宣传片严禁单薄泛化，必须挖掘全生态矩阵（业务标尺）、产品明细（价格/有效期限/名额限量/赠送细则）与阶梯权益（A/B双轨礼包/生活定制）；
    - **预告期待感（Anticipation & Spec HUD）**：重大未发布空间/活动（如气膜馆、生态盛事）严禁用呆板文字列表，必须升级为先锋概念解构：空间以去底 3D 浮空图 + 四角 HUD 科技参数标签 + 光环扫描呈现；未来生态企划附带英文代号（UPGRADE/CAMPING/VOYAGE）与高能亮点芯片组；
    - **单屏皆海报与严谨网格**：每一屏严格执行 ≥ 2.8× 字号比、8px 模数网格间距、DIN 极简暗调数字水印（01~06），全片严禁 Emoji 与生硬状态栏，滚动时一镜到底，截帧即高端发布海报。
15. **粗野主义大字报与微压字立体景深（2026-09-01 实操铁律）**：
    - **大字报骨架**：纯白特黑 220px~250px 大字（`Noto Sans SC 900` 思源黑体）充当建筑级背景骨架，彻底替代单薄碎裂的小卡片；
    - **15%~20% 微压字穿插**：3D 实体/主体元素仅微压底层汉字底部 15%~20%（约 20~35px 笔锋），严禁遮挡超过 30%（会腰斩字形导致阅读障碍）；
    - **去噪与合规**：移除大字下方细小密集英文；重叠元素在 DOM 上必须声明 `data-layout-allow-overlap="true"` 确保 linter 0 报错。
16. **背景平滑缩放与品牌角标顶层解耦（2026-09-01 架构铁律）**：
    - **底图 Clean 纯净**：Track 0 背景底图必须无水印角标，以支撑全片 32s 连续平滑缓慢推进（Ken Burns）；
    - **顶层独立常驻**：官方矢量白色 LOGO 独立挂载顶层 `<header id="top-brand">`，在左上角安全区绝对定位常驻，彻底消除因背景运镜缩放导致的角标漂移或裁切。
17. **紧凑咬合布局与反空洞死区（2026-09-01 排版铁律）**：
    - 多卡片场景严禁使用 `margin-top: auto` 或沉底至 `y: 1450px+`，防止在主体与卡片间形成 400px+ 的巨大突兀纯色死区（Dead Void）；
    - 卡片群向上提拉紧扣在主体下方（`margin-top: 16~24px` 紧凑咬合），将通透呼吸空间留给画面的全幅天地。
18. **文案降噪与商业合规用语（2026-09-01 规范）**：
    - 删除空洞口号（如“三大盛事·盛启在即”），放大单行核心标题至 88px~96px，增强视线聚焦；
    - 标签直奔主题（如“A礼包”取代“A礼包·运动特权向”）；
    - 会员/服务行业消费一律使用“礼品”而非“奖品”，并在卡片右下方统一样式标星注明：`*礼品未全部标注，具体咨询客户经理`。

## 二、视觉层（"方向 A 转播包装"已验证，体育/知识类可复用）

- 三层景深每场强制：**L0** 照片（saturate .5-.75 / brightness .6-.9 + 方向性 scrim + grain 6-9%）
  → **L1** 金色图形层（角框 ticks / 斜切条 / 记分牌芯片 / 金线）→ **L2** 象牙白大字+金强调
- 照片上压文字必须加 scrim（scrim-left 左暗或 scrim-up 下暗），否则对比度必挂
- 版式**左对齐为主**，禁连续 3 场居中构图；单屏元素组 ≤3
- 低角度仰拍照片会"显歪"：`object-position` 裁下部 + 把 zoom 烘进 GSAP（scale 1.18→1.24）压平透视
  （注意：CSS transform 与 GSAP tween 同属性冲突，zoom 一律走 GSAP）
- 视频素材多轨道实战经验（20260831）：
  8. 两步交付铁律：先产出 preview.html 多次微调满意，最终才编译 MP4；
  9. 纯粹悬浮 Baton 系统（Keynote 级极简）：3px 悬空微光立骨 + 古典中圆点 `·` + 0.22em 宽字距，0 下划线通透呼吸，彻底去 AI 菱形同质化；
  10. 文案与卡片去重分工：大标题承载情感主张，卡片承载稀缺定标，同一屏严禁重复相同信息；
  11. 跨场景长镜头连续运镜：多场景共享背景时，单个 video 元素连续跨场播放，消除卡顿与首帧重播；
  12. W3C CLReq §3.2.2 规范：中西文/数字交界处精确引入 0.22em 四分之一全角空格（.en-gap），对齐字谷；
  13. 字符级物理重组（Glyph-Level Kinetic Morph）：总价到单价蜕变时，逗号折叠、小数点破土生长、末尾0缩回、单位展开，绝对锁定坐标同世界原位蜕变。
- 实物道具（网球等）：分层 SVG（径向受光渐变+白缝线+AO 椭圆+drop-shadow）能过眯眼测试；
  AI 实拍抠图更佳（需 OPENAI_API_KEY）
- 图标级简陋元素（线稿奖杯类）→ 升级为渐变填充+描边+高光的"伪 3D"SVG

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
| WDAC 拦截未签名 chrome-headless-shell（spawn UNKNOWN / 错误 4551） | `HYPERFRAMES_BROWSER_PATH`=Edge（已设用户级永久变量） |
| seam-gate 脚本报 spawn sh ENOENT | 先 `preview --background`，再 `seam-gate --url http://localhost:3002` 复用 |
| seam-gate 用 Edge 报 "chrome exited:" | 脚本用旧 `--headless` 标志，Edge 已移除；CHROME_PATH 指回 chrome-headless-shell 跑这一次性验证 |
| JS 空参数解析：`"".split(",")` 得 `[""]` 且 `Number("")===0` | audit 的 seams/scenes 解析把空参数当 [0]，节奏剖面静默失效 | split 后先 `filter(Boolean)` 再 Number（audit.mjs 已修，新脚本照抄该模式） |
| renders/ 多版本并存 | `ls renders/2*.mp4 | head -1` 取字典序**最旧**——audit/交付用带 bug 的旧版（两部片中招） | 一律 `ls -t | head -1`（mtime 最新）；渲染后先 cp review 再清理旧版 |
| headless Edge 截图对相同 file:// URL 走磁盘缓存 | 改了 index/preview 但截图"纹丝不动"，以为修复无效（tea 印章三连坑） | URL 加时间戳参数：`preview.html?ts=<毫秒>&t=3` 或 `--disable-application-cache` |
| Edge headless `--screenshot` 写相对路径 | 报 0x5 拒绝访问——headless 进程 CWD 不是 shell CWD | `--screenshot` 一律给绝对 Windows 路径（`D:\...\k3.png`） |
| 凭记忆拼 Unsplash 图片 ID | CDN 返回 29 字节 `<html><body>404</body></html>`,文件存在但全黑 | 搜索摘要里的 ID 必须**整串复制**;下载后先 `stat` 体积(<1KB 即 404)再目检 |
| preview / check 会向 index.html 注入 `data-hf-id` | **每次编辑前重读文件**，oldString 必须含注入后的属性 |
| preview 服务与编辑并发改 index.html | 编辑前 `preview --stop` |
| 终端窗口/进程关不掉 | `preview --stop` + 杀 chrome-headless-shell 与 hyperframes 的 node（别杀用户自己的 msedge） |
| Wikimedia/Commons 国内超时；Unsplash napi 401 | Unsplash/Pexels **CDN 直链**可用（需已知图片 ID，下载小图拼 contact sheet 一次审）；用户供图最稳 |
| OPENAI_API_KEY 未配置 | super-video-maker 的 AI 生图/Seedance 不可用；先图库+用户供图，key 到位后升级 |
| check 的对比度警告 | 照片场景加 scrim / 压 brightness，别调文字颜色迁就 |

## 五、可复用资产（在 20260825-usopen-trivia 项目内）

- `design.md`：转播包装全套 token（夜蓝黑 #0A0E1A + 香槟金 #D8B45A + 象牙白 #F5F2E9 +
  信号红 #FF5470 仅警示）——体育/知识类新项目直接抄
- `index.html` 头部广播组件库：`.bpanel` `.ticks` `.eyebrow2` `.scrim-left/up` `.grain`
  `.hl-gold` + 斜切字幕条
- moodboard 方法：3 个方向各一块 1620×1080 HTML 样张（真实照片占位+该方向版式语法），
  chrome-headless-shell `--screenshot` 出图，1 小时内让用户定调
- 配方参考实现 `OUT/20260829-recipes-pilot/`：五场竖屏微缩片，四骨架 + re-layout 两变体 +
  三种接缝全部渲染验证（check 清零 + 接缝逐帧 + audit 脚本双向校准）——新项目写场景先抄它
- 暖色主题参考实现 `OUT/20260829-coffee-ritual/`：咖啡暖调 token（深咖黑 #120C08 + 焦糖金 #E0A866）、
  双贯穿载体（进度线 + eyebrow HUD 横扫换字）、缓动性格 4 档、接缝节奏 3 档、Unsplash ID 直取素材法
  （候选小图 contact sheet 审图）——"细方向"迭代的最新参考
- 反模板参考实现 `OUT/20260829-city-night/`：夜色氛围片——满屏字钩/三联竖排词组/浮窗移动换血/
  满屏出血背景字，色彩叙事 + 圆点复现载体，对角擦除 + 元素接力 + 颜色场转场，砸场开场快切收尾——
  **变化系统（variation.md）首个实战**，与前两部零结构重合
- 设计语言研究 `.agents/skills/motion-recipes/references/design-language.md`：OKLCH 色板派生
  （强调色组/层次阶梯/底色降彩）、电影调色四杠杆与色彩叙事、材质层级表（玻璃/实心/胶片层/specular 高光边）、
  瑞士网格与排版层级（12 列、8 倍数间距、字号比 ≥2.8×、中文行长 ≤10 字、竖排每片 ≤1 处）——
  视觉设计决策的依据文件
- 滚动相机结构 `.agents/skills/motion-recipes/references/scroll-camera.md`：整片=超长页+相机 y tween
  （转场=相机运动，结构性最丝滑；连续叙事/一镜到底首选）——scrollcam 验证片实测：长页须连续铺满、
  停点=内容块中心、layout checker 不适配（人工截图替代）
- 转场分类学 `.agents/skills/motion-recipes/references/transitions-taxonomy.md`：六大族（硬切/溶解/
  擦除/运镜/世界连续/音频桥）20+ 转场总索引、三种隐藏切换点机制、叙事匹配矩阵、接缝选型算法 v2——
  长程转场研究的体系化成果（whip pan/clock wipe/match cut/speed ramp 为待实装候选）
- 内容导演 `.agents/skills/motion-recipes/references/content-direction.md`：文案三刀（切口语/量化转译/一行一事）、
  信息→形式决策树（数字/排名/趋势/整体/并列/对比/过程/关系/引述→具体形态）、景别五型（定场/主体/特写/插入/动势）
  与景别节奏（连续 2 场同景别=预警；逆向叙事钩子）——「每场都是标题+一句话」的内容层 PPT 感根治
- 音频与节奏 `.agents/skills/motion-recipes/references/audio-pacing.md`：BPM 网格（接缝对齐拍线）、
  音乐结构↔情绪弧映射、ffmpeg 混音/ducking 命令、无声片附 BPM 标注——声音章节的空白已补
- 深色渐变抗 banding：stage 渐变叠 `.dither` 层（1~2% 细噪声打断 8-bit 压缩色带；grain 是质感层、dither 是技术层，两者并存）
- 美学研究依据 `.agents/skills/motion-recipes/references/aesthetic-research.md`：加工流畅性（Reber 2004）、
  Mayer 多媒体 12 原则、动效时长人因（NN/g 100-400ms）、屏读速率（≤5 字/秒→停留公式）、峰终定律、
  显著性竞争（同帧单一动效）、竖屏安全区（底部 25%/顶 12%/右 8%）——规范背后的文献与转译

## 六、渲染与交付

- **预览优先（2026-08-29）**：日常看片/定调/验收用 preview.html（make-preview.mjs 生成，
  零渲染）；成片渲染只留给最终交付。无渲染抽帧：Edge headless `--screenshot` + `preview.html?t=秒`
- 渲染前停 preview（防并发改文件 + 让出 CPU）
- ffprobe 验收：无声片=单 h264 轨即正确；有声片必须 h264+aac 双轨、时长匹配
- 交付命名 `renders/review.mp4`；平台高清版用 `--resolution portrait-4k`（2× 超采样）
- 交付后小改：snapshot compare 局部验证，不整片重渲
