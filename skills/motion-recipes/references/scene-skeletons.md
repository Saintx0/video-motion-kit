# 场景骨架配方（scene skeletons）

> **域声明**：管：骨架代码、坑表 A(transform/布局/工具)与坑表 B(视频/大字报/发布会)、同世界 re-layout A+B。不管：动效配方代码(→motion-patterns.md)、视觉 token(→design-language.md)


> 用法：开始写任何一个场景前，从本文**复制对应骨架的完整代码**，再替换内容和颜色 token。
> 为什么：v1 美网项目"裸 div + 大字 + 淡入"起步，产出即 PPT。骨架自带三层景深和动效挂点，
> 从第一步就锁住下限。所有代码 transform/opacity-only，确定性，可直接放进 paused timeline。

### 十大场景骨架速查索引

| 骨架编号与名称 | 适用形态 | 反 PPT / 影视感核心 |
|---|---|---|
| 骨架一 `hero-photo` | 开场钩子、地点、氛围介绍 | 全出血照片 + scrim + 图形层 + 左对齐大字 |
| 骨架二 `data-hero` | 单一统计、关键数据、指标披露 | 记分牌/HUD 图形容器包裹，数字必须 count-up |
| 骨架三 `split-compare` | A vs B、前后对比、多方案 | 上下/左右不对称分屏，中缝金线，对峙运镜 |
| 骨架四 `closer` | 结尾金句、Payoff、大落板 | 居中大字 + 抵达转场 + 保持收束静止 |
| 骨架五 `bg-video` | 跨场长镜头、极奢实景漫游 | Track 0 全画幅慢动作跨场视频 + Track 1 晶体卡片 |
| 骨架六 `brutalist-poster` | 空间发布、概念揭幕、先锋大字 | 220px+ 巨幅纯白特黑大字 + 3D模型微压字15%~20% |
| **骨架七 `process-flow`** | 业务闭环、时序流程、因果演进 | SVG 能量管道流动（strokeDashoffset）+ 节点激活脉冲 |
| **骨架八 `diagram-reveal`** | 趋势走势、模型指标评测、收敛 | 折线/面积图动态生长 + 游标与 HUD 数值精确跟随 |
| **骨架九 `isometric-stack`** | 系统架构、软硬件拆解、多层协议 | 2.5D 斜二测视角 + 沿 Z 轴抽拉悬浮爆炸 + 明暗聚光 |
| **骨架十 `focus-pan`** | 代码走读、全景图深潜、微观细节 | 2.5x 宽幅画卷 + 摄影机极速俯冲聚焦 + 景深虚化与引线 |

## 通用约定

```css
/* 颜色 token —— 换成本项目 design.md 的值，结构不变 */
:root {
  --bg-deep: #0A0E1A;   /* 底色（必须不透明：#root 防接缝白闪） */
  --gold:    #D8B45A;   /* 强调色 */
  --ivory:   #F5F2E9;   /* 主文字 */
  --alert:   #FF5470;   /* 仅警示，不做装饰 */
  --font-display: "Noto Serif SC", "Source Han Serif SC", serif;  /* 标题：思源宋900（v2 实测，杂志质感） */
  --font-num:     "Bahnschrift", "Segoe UI", sans-serif;          /* 数字：DIN 转播感（Win10+ 自带） */
  --font-label:   "DengXian Light", "DengXian", "Microsoft YaHei"; /* 标签：等线Light + 疏排字距 */
}
```

**字体声明铁律**：渲染器只解析有 `@font-face` 声明的字体族，本地已装也必须逐个声明
（否则整体 fallback 通用字体，check 报 `font_family_without_font_face`）：

```css
/* 双源写法:渲染机本地已装即 local;未装则回退随包 OFL 字体(url 路径) */
@font-face { font-family:"Noto Serif SC"; src:local("Noto Serif SC"), url("assets/fonts/NotoSerifSC-Black.otf"); font-display:swap; }
@font-face { font-family:"Bahnschrift";   src:local("Bahnschrift");   font-display:swap; }
@font-face { font-family:"DengXian Light"; src:local("DengXian Light"); font-display:swap; }
```

```css

场景 DOM 契约（HyperFrames 强制；**逐 clip 片三件套缺一预览就全叠**）：

```html
<div id="el-s1" class="clip" data-track-index="0" data-start="0" data-duration="6">
  <div class="scene">
    <!-- L0 照片层 → L1 图形层 → L2 文字层，z 依次向上 -->
  </div>
</div>
```

```css
.clip{position:absolute;inset:0;opacity:0;visibility:hidden}  /* 首段 clip 例外:CSS 直显 */
```

1. **id 必须在 class 前**——make-preview 的场景解析正则按此顺序，写反则预览器解析不到场景（chips 空、不显隐）；
2. **data-track-index 必带**；
3. **显隐由时间轴自管**：CSS 默认隐藏 + `tl.set(clip,{autoAlpha:1},start)` / `tl.set(clip,{autoAlpha:0},start+dur)`
   （runtime 与裸 index.html 都不做窗口裁切；裸文件里所有 clip 堆叠可见）。

三层景深的公共件（每个骨架都在用，先抄进全局 CSS；stage 渐变上叠 .dither 抗 banding）：

```css
/* L0 照片处理四件套：统一调色 grade（全片同一光影语言，防拼贴感）+ 压饱和不压成纹理 + 方向 scrim + grain */
.ph { position: absolute; inset: 0; overflow: hidden; }
.ph img { width: 100%; height: 100%; object-fit: cover; display: block;
          filter: saturate(.66) contrast(1.07) brightness(.78); }   /* 亮度别低于 .6——照片是主角不是纹理 */
.grade { position: absolute; inset: 0; pointer-events: none;
         background: linear-gradient(180deg, rgba(20,33,63,.16) 0%, rgba(10,14,26,.06) 42%, rgba(7,10,20,.38) 100%),
                     linear-gradient(90deg, rgba(216,180,90,.05), transparent 42%); }  /* 色罩换成项目 token */
.scrim-left  { position: absolute; inset: 0;
               background: linear-gradient(90deg, rgba(10,14,26,.88) 0%, rgba(10,14,26,.35) 46%, transparent 72%); }
.scrim-up    { position: absolute; inset: 0;
               background: linear-gradient(0deg,  rgba(10,14,26,.9) 8%,  rgba(10,14,26,.25) 42%, transparent 70%); }
.dither { position: absolute; inset: 0; opacity: .02; pointer-events: none;  /* 深色渐变抗 banding：8-bit 压缩下暗部渐变必出色带，1~2% 细噪声打断色阶（比 grain 更细更淡，专叠 stage 渐变） */
         background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96'%3E%3Cfilter id='d'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.4' numOctaves='1'/%3E%3C/filter%3E%3Crect width='96' height='96' filter='url(%23d)' opacity='.5'/%3E%3C/svg%3E"); }
.grain { position: absolute; inset: 0; opacity: .07; pointer-events: none;
         background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='.6'/%3E%3C/svg%3E"); }

/* L1 图形层公共件 */
.eyebrow { display: inline-flex; align-items: center; gap: 10px;
           font: 600 22px/1 var(--font-display); letter-spacing: .18em; color: var(--gold); }
.eyebrow::before { content: ""; width: 34px; height: 2px; background: var(--gold); }
.chip { display: inline-block; padding: 10px 18px; border: 1px solid rgba(216,180,90,.45);
        background: rgba(10,14,26,.55); color: var(--ivory);
        font: 500 24px/1.2 var(--font-display); letter-spacing: .06em; }
.corner { position: absolute; width: 26px; height: 26px; border: 2px solid rgba(216,180,90,.6); }
.corner.tl { top: 24px; left: 24px; border-right: 0; border-bottom: 0; }
.corner.br { bottom: 24px; right: 24px; border-left: 0; border-top: 0; }

/* L2 文字层公共件 */
.kicker { font: 500 30px/1.5 var(--font-display); color: rgba(245,242,233,.85); letter-spacing: .12em; }
.headline { font: 700 96px/1.18 var(--font-display); color: var(--ivory); }
.hl { color: var(--gold); }                    /* 关键词强调：必配（动效预算 #5） */
.num { font-variant-numeric: tabular-nums; }   /* 一切数字：必配（动效预算 #4） */
```

---

## 骨架一 `hero-photo` 照片主角场

适用：开场钩子、地点/事件/氛围介绍。结构 = 全出血照片(L0) + 金色图形层(L1) + 左对齐大字(L2)。

```html
<div id="el-s1" class="clip" data-start="0" data-duration="6">
  <div class="scene">
    <!-- L0 照片层：动效挂点 = camera-with-intent（见注释①） -->
    <div class="ph" id="s1-photo"><img src="assets/photo-01.jpg" alt=""></div>
    <div class="scrim-left"></div>
    <div class="grain"></div>
    <!-- L1 图形层 -->
    <i class="corner tl"></i><i class="corner br"></i>
    <div class="eyebrow" id="s1-eyebrow">四大满贯 · 收官之战</div>
    <!-- L2 文字层：左对齐，信息组 ≤3 -->
    <div class="copy" style="position:absolute; left:8%; bottom:18%; max-width:70%;">
      <p class="kicker" id="s1-kicker">每到夏末秋初</p>
      <h2 class="headline" id="s1-head">美网 · <span class="hl">纽约开打</span></h2>
      <div class="chip" id="s1-chip" style="margin-top:22px;">FLUSHING MEADOWS</div>
    </div>
  </div>
</div>
```

```css
.scene { position: absolute; inset: 0; overflow: hidden; }
```

动效挂点（写入场景的 timeline 段）：

```js
/* ① camera-with-intent：全场唯一持续运动，SlowMo 推轨缓动（起手-匀速-收手），禁止省略；EasePack 插件加载见 motion-patterns */
tl.fromTo("#s1-photo img", { scale: 1.06 }, { scale: 1.13, duration: 6, ease: "slow(0.75, 0.5, false)", immediateRender: false }, 0);
/* ② 入场：三组错峰（kicker→headline→chip），waterfall 而非同步淡入 */
tl.fromTo("#s1-kicker",  { y: 44, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .16, ease: "power4.out", immediateRender: false }, .30);
tl.fromTo("#s1-head",    { y: 64, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .20, ease: "power4.out", immediateRender: false }, .38);
tl.fromTo("#s1-chip",    { y: 36, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .13, ease: "power4.out", immediateRender: false }, .52);
tl.fromTo("#s1-eyebrow", { x: -28, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .18, ease: "power3.out", immediateRender: false }, .22);
```

## 骨架二 `data-hero` 数据场

适用：任何数字/统计/排名。**反 PPT 关键：数字必须有图形容器**，裸大数字 = 退化回文字堆。

```html
<div id="el-s2" class="clip" data-start="6" data-duration="7">
  <div class="scene">
    <div class="ph" id="s2-photo"><img src="assets/photo-02.jpg" alt=""></div>
    <div class="scrim-up"></div><div class="grain"></div>
    <i class="corner tl"></i><i class="corner br"></i>
    <!-- 记分牌容器：数字的"图形容器"，L1 -->
    <div class="scoreboard" id="s2-board">
      <p class="kicker" id="s2-k">全世界最大的专业网球场</p>
      <div class="big-num"><span class="num" id="s2-num">0</span><small>座</small></div>
      <p class="unit" id="s2-u">坐席 · <span class="hl">SEATS</span></p>
    </div>
    <!-- 侧证 chip 组（第二信息组） -->
    <div class="facts" id="s2-facts">
      <span class="chip">屋顶 6:30 开合</span>
      <span class="chip">夜场 23:00 灯光</span>
    </div>
  </div>
</div>
```

```css
.scoreboard { position: absolute; left: 8%; bottom: 16%; max-width: 84%; }
.big-num { display: flex; align-items: baseline; gap: 12px; margin: 8px 0; }
.big-num .num { font: 800 168px/1 var(--font-display); color: var(--ivory); }
.big-num small { font: 600 40px/1 var(--font-display); color: var(--gold); }
.big-num, .unit { text-shadow: 0 2px 24px rgba(10,14,26,.8); }
.facts { position: absolute; left: 8%; bottom: 6%; display: flex; gap: 12px; }
```

动效挂点：count-up 与 board 的 reveal **同拍**（数字跳起来时容器已在），配方见
`motion-patterns.md` §count-up。facts 两枚 chip 第二拍错峰进场（+0.9s），构成 staged reveal 第二步。

## 骨架三 `split-compare` 对比场

适用：A vs B、前后、两选项。上下分屏（竖屏）或左右（横屏）。分屏中缝是天然的金线图形层。

```html
<div id="el-s3" class="clip" data-start="13" data-duration="7">
  <div class="scene">
    <div class="half top" id="s3-a">
      <div class="ph"><img src="assets/photo-a.jpg" alt=""></div>
      <div class="scrim-left"></div>
      <div class="tag"><b class="num">1973</b><span>男女同酬元年</span></div>
    </div>
    <div class="half bot" id="s3-b">
      <div class="ph"><img src="assets/photo-b.jpg" alt=""></div>
      <div class="scrim-left"></div>
      <div class="tag"><b class="num">2007</b><span>决胜盘抢十</span></div>
    </div>
    <div class="split-line" id="s3-line"></div>
    <div class="grain"></div>
  </div>
</div>
```

```css
.half { position: absolute; left: 0; right: 0; height: 50%; overflow: hidden; }
.half.top { top: 0; } .half.bot { bottom: 0; }
.split-line { position: absolute; left: 0; right: 0; top: 50%; height: 2px;
              background: linear-gradient(90deg, transparent, var(--gold), transparent); }
.tag { position: absolute; left: 8%; top: 50%; transform: translateY(-50%); }
.tag b { display: block; font: 800 84px/1 var(--font-display); color: var(--ivory); }
.tag span { font: 500 28px/1.4 var(--font-display); color: var(--gold); letter-spacing: .1em; }
```

动效挂点：两半各自 KB 缓推（方向相反制造对峙感：top `1.06→1.12`，bot `1.12→1.06`）；
中缝线用 `scaleX: 0→1`（`transform-origin: left`）画出来；两半 tag 错峰进场。
对比场的两个 tag 是 morph-kit 的合格配对候选（同结构实体），跨场延续时可用。

## 骨架四 `closer` 收尾金句场

适用：结尾、payoff。落点接 inverse zoom-through 进场（收尾的"抵达感"）。

```html
<div id="el-s11" class="clip" data-start="62" data-duration="8">
  <div class="scene">
    <div class="ph" id="s11-photo"><img src="assets/photo-final.jpg" alt=""></div>
    <div class="scrim-up"></div><div class="grain"></div>
    <div class="closer-copy">
      <h2 class="headline" id="s11-h" style="font-size:112px;">速度 · <span class="hl">悬念</span><br>开放包容</h2>
      <p class="kicker" id="s11-k">这就是属于美网独有的网球魅力</p>
      <div class="gold-line" id="s11-line"></div>
    </div>
  </div>
</div>
```

```css
.closer-copy { position: absolute; inset: 0; display: flex; flex-direction: column;
               justify-content: center; align-items: center; text-align: center; gap: 22px; }
.gold-line { width: 180px; height: 2px; background: var(--gold); }
```

动效挂点：headline 随 inverse zoom 落场后**保持收束静止**（收尾允许静），gold-line
`scaleX 0→1` 画完即止。收尾场的"运动预算"由前一秒的抵达转场支付，进场后不再加戏。

---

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

## 同世界 re-layout —— "PPT 平滑"的主力配方

> 用户说"想要 PPT 平滑/Morph"时，**先做这个，不是先上 morph-kit**。
> 原理：平滑感的来源是"环境不动、元素各自滑到新位"，而不是"两个场景之间飞文件"。
> 全部发生在**一个 clip 内**，没有跨场景交接，天然零闪烁。

适用信号：下一个"场景"其实是同一个世界的重排——背景照片不变、容器不变、
只是内容换血或元素挪位。这在分镜表里表现为：两场共享同一 L0 照片或同一容器。

### 变体 A：容器不动，内容换血

```html
<div id="el-s4" class="clip" data-start="20" data-duration="8">
  <div class="scene">
    <div class="ph" id="s4-photo"><img src="assets/photo-02.jpg" alt=""></div> <!-- 与 S2 同一张，KB 连续 -->
    <div class="scrim-up"></div><div class="grain"></div>
    <div class="scoreboard" id="s4-board"><!-- 容器与 S2 同位：世界延续的锚 -->
      <div class="row" id="s4-rowA"><p class="kicker">坐席</p><div class="big-num"><span class="num">23771</span></div></div>
      <div class="row" id="s4-rowB" style="visibility:hidden"><p class="kicker">屋顶开合</p><div class="big-num"><span class="num">6.5<small>分钟</small></span></div></div>
    </div>
  </div>
</div>
```

```js
/* 布局切换点 re（如场内 3.4s）：A 沿 current 滑出，B 从同侧滑入——容器/照片纹丝不动 */
var re = 3.4;
tl.to("#s4-rowA", { x: -230, autoAlpha: 0, duration: .30, ease: "power4.in" }, re);
tl.set("#s4-rowA", { visibility: "hidden" }, re + .30);
tl.set("#s4-rowB", { visibility: "visible", x: 230, autoAlpha: .35 }, re + .28);
tl.to("#s4-rowB", { x: 0, autoAlpha: 1, duration: .40, ease: "power4.out" }, re + .30);
/* 照片 KB 跨越"切换点"持续：re 的顺滑感一半来自背景从不停顿 */
tl.fromTo("#s4-photo img", { scale: 1.13 }, { scale: 1.19, duration: 8, ease: "slow(0.75, 0.5, false)", immediateRender: false }, 0);
```

### 变体 A+B：换血之后，容器带着内容一起挪（20260830 recipes-reel 补）

「平滑」不止容器不动：换血（A）之后接一步**容器+内容同行挪位**（B），一段内两式连用——
`tl.to(board, {x, y, scale, duration:.7, ease:"power2.inOut"}, t)`。挪位目标区先做 scale-center 预算
（缩放围绕中心，先算缩后半宽再核四缘），三个位置全部留画内。

### 元素接力的时机铁律（20260830 实测「容器残留」）

飞行 chip 必须**在源场景仍可见时起飞**（源退场中起飞=最佳），落在目标场景内、目标内容到达前收尾——
源完全退场后才起飞 = 观众看到一个无来由的孤儿容器「出现又消失」，比没有接力更糟。
内容换位时用**交叉换血**（淡出 0.15 → set 文案 → 淡入 0.25），瞬时 set 会让卡内文字瞬间重排，
观感等于「重新排版了」。

### 变体 B：同一元素挪位重排（最像 PPT Morph 的单场实现）

同一 DOM 节点补间 transform——元素身份不变，文字是真文字渲染，飞行全程无交接、无闪烁。
卡片从中央大卡滑到左上变小结位，腾出的地方进新内容：

```js
var re = 4.0;
tl.to("#s5-card", { x: -340, y: -420, scale: .58, duration: .7, ease: "power2.inOut" }, re);
/* 腾出区域的新元素在挪动的 burst 中段进场（nudge 曲线中 65% 线性段的遮蔽效应） */
tl.fromTo("#s5-detail", { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .4, ease: "power4.out", immediateRender: false }, re + .3);
```

规则：挪位元素**限制 ≤1 个主角**，其余元素只做出入场；挪位距离大于半屏就别挪（观感变成
全屏平移，改用 cut-the-curve）。

### 何时降级

- 背景/容器也保不住了（真换了新世界）→ 老实 cut-the-curve。
- 重排元素 >3 个且互相跨越 → 单场补间会互相穿模，拆两场 + cut-the-curve。
- 真有"同一实体跨场飞行"需求且环境延续 → 读 `morph-kit.md`，先过三个前提再动手。

---

## 骨架五 `bg-video` 真实动态视频背景场（2026-08-31 新增）

适用场景：高端产品发布、空间展示、运镜大片、真实航拍/实拍视频作为背景的合成。

### 1. 分轨 DOM 架构契约（Multi-Track Architecture）

真实 `<video>` 元素必须作为直属子节点挂在 `#root` 下（Track 0），严禁嵌套在带 `data-start` 的场景容器内（否则触发 `video_nested_in_timed_element` 报错）；UI 与文字挂在 Track 1（`z-index: 10`）：

```html
<div id="root" data-composition-id="main" data-start="0" data-duration="30" data-width="1080" data-height="1920">
  <!-- Track 0：底层视频轨（直挂 root，独立声明时间） -->
  <video id="s1-vid" class="bg-video" src="assets/shot1.mp4" muted playsinline loop data-start="0" data-duration="6" data-media-start="0" data-track-index="0" data-layout-allow-overflow></video>
  <!-- 跨场景共享长镜头：一个 video 贯穿 S2 与 S3，中间不切断、不重置 -->
  <video id="s2-s3-vid" class="bg-video" src="assets/shot2_long.mp4" muted playsinline loop data-start="6" data-duration="12" data-media-start="0" data-track-index="0" data-layout-allow-overflow></video>

  <!-- 贯穿全局层：品牌栏、时间轴进度线 -->
  <div id="brand-bar">...</div>
  <div id="pline"><i id="pline-fill"></i></div>

  <!-- Track 1：UI 与动效场景轨（z-index: 10，独立编排） -->
  <div id="el-s1" class="clip scene-ui" data-start="0" data-duration="6" data-track-index="1">
    <div class="scene">
      <div class="scrim-up"></div>
      <div class="grade"></div>
      <div class="grain"></div>
      <div class="hero">...文字与 Pill 胶囊标签...</div>
    </div>
  </div>

  <div id="el-s2" class="clip scene-ui" data-start="6" data-duration="6" data-track-index="1">
    <div class="scene">
      <div class="scrim-left"></div>
      <div class="grade"></div>
      <div class="hero">...数据换血 / 卡片...</div>
    </div>
  </div>
</div>
```

```css
/* 视频层与 UI 层 CSS 规范 */
.bg-video {
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block;
  z-index: 2; filter: saturate(.85) contrast(1.08) brightness(.82); will-change: transform;
  opacity: 0; visibility: hidden;
}
#s1-vid { opacity: 1; visibility: visible; }
.scene-ui { position: absolute; inset: 0; z-index: 10; pointer-events: none; }
```

### 2. 动效与运镜配方（GSAP & CSS）

```js
/* 1. 镜头缓推（Ken Burns：CSS transform 在独立 Compositor 线程运行，120fps 丝滑） */
tl.fromTo("#s1-vid", { scale: 1.02 }, { scale: 1.08, duration: 6.0, ease: "slow(0.75, 0.5, false)", immediateRender: false }, 0);
tl.fromTo("#s2-s3-vid", { scale: 1.02 }, { scale: 1.10, duration: 12.0, ease: "slow(0.75, 0.5, false)", immediateRender: false }, 6.0);

/* 2. 切场接缝：视频平滑淡出交接 */
tl.set("#el-s2", { autoAlpha: 1 }, 6.0);
tl.set("#s2-s3-vid", { autoAlpha: 1 }, 6.0);
tl.to("#s1-vid", { opacity: 0, duration: 0.35, ease: "power2.in" }, 6.0);
tl.set("#el-s1", { autoAlpha: 0 }, 6.35);

/* 3. 同世界接缝（S2→S3 @12.0s）：底图视频 s2-s3-vid 纹丝不动继续播放，仅 UI 换血 */
tl.set("#el-s3", { autoAlpha: 1 }, 12.0);
tl.to("#el-s2 .hero", { x: -80, opacity: 0, duration: 0.35, ease: "power2.in" }, 12.0);
tl.set("#el-s2", { autoAlpha: 0 }, 12.35);
```

---

## 骨架六 `brutalist-poster` 粗野主义大字报与景深穿插场

适用：重磅空间发布、里程碑预告、先锋概念揭幕。  
核心结构：L0 粗野巨幕纯白特黑大字（220px~250px，思源黑体 900）+ L1 3D实体/去底主体微压字景深穿插（压字比例 15%~20%）+ L2 紧凑科技参数卡片群（紧扣主体下方，释放上下天地呼吸感）。

```html
<div id="el-s5" class="clip" data-start="18.5" data-duration="5.0" data-track-index="1">
  <div class="scene">
    <!-- 顶部眉标与副标 -->
    <div class="s5-header" id="s5-header">
      <div class="eyebrow eyebrow-cyan">2026 空间预告 · COMING SOON</div>
      <div class="s5-subhead">全新空间 · 万声浮空岛</div>
    </div>

    <!-- 粗野主义巨幕舞台 (巨字 + 3D模型穿插) -->
    <div class="s5-brutalist-stage" data-layout-allow-overlap="true">
      <!-- 底层巨字：236px Noto Sans SC 900 特黑纯白大字 -->
      <div class="s5-giant-wrap" data-layout-allow-overlap="true">
        <div class="s5-giant-text" id="s5-giant-txt" data-layout-allow-overlap="true">即 将 完 工</div>
      </div>

      <!-- 中景层 3D 模型：穹顶微压住大字底边 15%~20%，形成立体景深穿插 -->
      <div class="s5-model-wrap" id="s5-model-wrap" data-layout-allow-overlap="true">
        <div class="island-aura"></div>
        <img class="island-img" src="assets/floating-island-concept.png" alt="3D模型">
        <div class="hud-scanline" id="s5-scanline"></div>
      </div>
    </div>

    <!-- 底部参数卡片群：紧凑上提咬合，禁止 space-between 贴底产生中间虚空 -->
    <div class="island-hud-grid s5-grid-bottom" id="s5-hud-grid">
      <div class="crystal-card-cyan">
        <div class="island-hud-label">SPEC 01 · 恒温恒湿</div>
        <div class="island-hud-val">智能全气候循环</div>
      </div>
      <div class="crystal-card-cyan">
        <div class="island-hud-label">SPEC 02 · 矩阵空间</div>
        <div class="island-hud-val">多功能运动聚合</div>
      </div>
      <div class="crystal-card-cyan">
        <div class="island-hud-label">VENUE · 城市地标</div>
        <div class="island-hud-val">潍坊新地标</div>
      </div>
      <div class="crystal-card-cyan">
        <div class="island-hud-label">EXPERIENCE · 颠覆想象</div>
        <div class="island-hud-val">全新运动体验</div>
      </div>
    </div>
  </div>
</div>
```

```css
/* 粗野主义大字报舞台与景深层级 */
.s5-brutalist-stage {
  position: relative; width: 100%; height: 680px; margin: 4px 0 16px;
  display: flex; align-items: center; justify-content: center;
}
.s5-giant-wrap {
  position: absolute; top: 0; left: -20px; right: -20px;
  display: flex; flex-direction: column; align-items: center; justify-content: flex-start;
  z-index: 1; pointer-events: none;
}
.s5-giant-text {
  font-family: "Noto Sans SC", sans-serif; font-size: 236px; font-weight: 900;
  line-height: 0.9; letter-spacing: -0.03em; color: #FFFFFF;
  text-shadow: 0 12px 48px rgba(0, 0, 0, 0.85), 0 0 60px rgba(255, 255, 255, 0.35);
  white-space: nowrap; will-change: transform, opacity;
}
.s5-model-wrap {
  position: absolute; top: 145px; left: -20px; right: -20px; height: 540px;
  display: flex; align-items: center; justify-content: center;
  z-index: 5; pointer-events: none;
}
.island-img {
  width: 102%; max-height: 100%; object-fit: contain;
  filter: drop-shadow(0 26px 52px rgba(0, 0, 0, 0.65));
  will-change: transform; position: relative; z-index: 6;
}
.s5-grid-bottom { margin-top: 16px; display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
```

```js
/* GSAP 动效配方：大字报冲击入场 + 模型穿插浮升 + 科技扫描 + 卡片错峰瀑布流 */
tl.fromTo("#s5-header", { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: "power2.out" }, 18.5);
// 巨字粗野有力冲击入场
tl.fromTo("#s5-giant-txt", { scale: 1.25, y: -20, opacity: 0 }, { scale: 1.0, y: 0, opacity: 1, duration: 0.7, ease: "power4.out" }, 18.65);
// 3D 模型自下方穿插升起并微压大字底边
tl.fromTo("#s5-model-wrap", { scale: 0.88, y: 60, opacity: 0 }, { scale: 1.0, y: 0, opacity: 1, duration: 1.0, ease: "power3.out" }, 18.85);
// 悬浮呼吸 + 扫描光束
tl.to("#s5-model-wrap", { y: -10, duration: 2.2, repeat: 1, yoyo: true, ease: "sine.inOut" }, 20.0);
tl.fromTo("#s5-scanline", { x: 40, opacity: 0 }, { x: 920, opacity: 1, duration: 1.3, ease: "power2.inOut" }, 19.3);
// 底部卡片瀑布流弹入
tl.fromTo("#s5-hud-grid > div", { y: 35, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: "power3.out" }, 19.6);
```

---

## 骨架七 `process-flow` 时序拓扑与管道流动场

适用：操作链路、算法时序、工作流、因果演进、供应链流转。  
反 PPT 关键：**杜绝静态方块步骤条！** 采用 SVG 动态管道灌注（`stroke-dashoffset`）+ 节点激活脉冲 + 视线明暗沉降。

```html
<div id="el-s7" class="clip" data-start="24.0" data-duration="6.0" data-track-index="1">
  <div class="scene">
    <div class="scrim-up"></div>
    <div class="grade"></div>

    <!-- 顶部阶段眉标与标题 -->
    <div class="flow-header" id="s7-header" style="opacity:0;">
      <div class="eyebrow">WORKFLOW PIPELINE · 流程闭环</div>
      <h2 class="headline" style="font-size:72px;">全链路 · <span class="hl">毫秒响应</span></h2>
    </div>

    <!-- 拓扑导轨舞台 (SVG 动态管道 + 3个关键节点) -->
    <div class="flow-stage" id="s7-stage">
      <svg class="flow-svg" viewBox="0 0 800 600" fill="none">
        <!-- 底层背景暗轨 -->
        <path d="M 120 150 L 400 150 L 400 450 L 680 450" stroke="rgba(255,255,255,0.1)" stroke-width="4" stroke-linecap="round"/>
        <!-- 动态能量流动灌注轨 (通过 stroke-dashoffset 驱动) -->
        <path id="s7-pipe" d="M 120 150 L 400 150 L 400 450 L 680 450"
              stroke="var(--accent, #D8B45A)" stroke-width="4" stroke-linecap="round"
              stroke-dasharray="900" stroke-dashoffset="900"/>
      </svg>

      <!-- 节点 1: 触发源 -->
      <div class="flow-node" id="s7-n1" style="left:120px; top:150px; opacity:0;">
        <div class="node-dot"></div>
        <div class="node-card">
          <div class="node-step">STEP 01</div>
          <div class="node-title">事件捕获</div>
        </div>
      </div>

      <!-- 节点 2: 核心流转中枢 -->
      <div class="flow-node" id="s7-n2" style="left:400px; top:300px; opacity:0;">
        <div class="node-dot"></div>
        <div class="node-card">
          <div class="node-step">STEP 02</div>
          <div class="node-title">分布式计算</div>
          <div class="node-badge">延迟 &lt; 5ms</div>
        </div>
      </div>

      <!-- 节点 3: 最终交付 -->
      <div class="flow-node" id="s7-n3" style="left:680px; top:450px; opacity:0;">
        <div class="node-dot"></div>
        <div class="node-card">
          <div class="node-step">STEP 03</div>
          <div class="node-title">确定性渲染</div>
        </div>
      </div>
    </div>
  </div>
</div>
```

```css
.flow-header { position: absolute; left: 8%; top: 12%; z-index: 10; }
.flow-stage { position: absolute; inset: 0; z-index: 5; }
.flow-svg { position: absolute; width: 100%; height: 100%; top: 0; left: 0; }
.flow-node { position: absolute; transform: translate(-50%, -50%); display: flex; flex-direction: column; align-items: center; }
.node-dot { width: 20px; height: 20px; border-radius: 50%; background: var(--bg-deep, #0A0E1A);
            border: 3px solid var(--accent, #D8B45A); box-shadow: 0 0 16px var(--accent, #D8B45A); }
.node-card { margin-top: 14px; padding: 14px 22px; background: rgba(18,24,42,0.85); border: 1px solid rgba(255,255,255,0.12);
             border-radius: 12px; backdrop-filter: blur(10px); min-width: 160px; text-align: center; }
.node-step { font: 600 18px/1 var(--font-num); color: var(--accent, #D8B45A); letter-spacing: .1em; }
.node-title { font: 700 24px/1.3 var(--font-display); color: #FFF; margin-top: 6px; }
.node-badge { display: inline-block; font: 500 16px/1 var(--font-num); color: #00F2FE; background: rgba(0,242,254,0.12);
              padding: 4px 8px; border-radius: 4px; margin-top: 6px; }
```

```js
/* GSAP 动效配方：标题入场 → 能量管道灌注 → 节点顺次激活脉冲与明暗视线引导 */
tl.set("#el-s7", { autoAlpha: 1 }, 24.0);
tl.fromTo("#s7-header", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, 24.1);

// 节点 1 激活
tl.fromTo("#s7-n1", { scale: 0.6, opacity: 0 }, { scale: 1.0, opacity: 1, duration: 0.4, ease: "back.out(1.5)" }, 24.4);

// 管道流动第一段 (0 -> 400 距离，offset 900 -> 500)
tl.to("#s7-pipe", { strokeDashoffset: 500, duration: 0.8, ease: "power1.inOut" }, 24.6);

// 节点 2 激活，节点 1 自动明暗调光沉降 (保持视线聚焦)
tl.fromTo("#s7-n2", { scale: 0.6, opacity: 0 }, { scale: 1.0, opacity: 1, duration: 0.5, ease: "back.out(1.5)" }, 25.3);
tl.to("#s7-n1", { opacity: 0.35, duration: 0.4 }, 25.3);

// 管道流动第二段 (400 -> 900 距离，offset 500 -> 0)
tl.to("#s7-pipe", { strokeDashoffset: 0, duration: 0.8, ease: "power1.inOut" }, 25.7);

// 节点 3 激活，节点 2 沉降
tl.fromTo("#s7-n3", { scale: 0.6, opacity: 0 }, { scale: 1.0, opacity: 1, duration: 0.5, ease: "back.out(1.5)" }, 26.4);
tl.to("#s7-n2", { opacity: 0.35, duration: 0.4 }, 26.4);

tl.set("#el-s7", { autoAlpha: 0 }, 30.0);
```

---

## 骨架八 `diagram-reveal` 数据趋势与动态拓扑场

适用：经济与股市周期、模型跑分评测、性能收敛、趋势量化。  
反 PPT 关键：**拒绝静态曲线插图！** 曲线沿时间轴 draw-on 生长，**悬浮 HUD 指示器与数值联动跟随曲线末端**，伴随网格微光扫描。

```html
<div id="el-s8" class="clip" data-start="30.0" data-duration="6.0" data-track-index="1">
  <div class="scene">
    <div class="scrim-up"></div>

    <div class="chart-header" id="s8-header" style="opacity:0;">
      <div class="eyebrow">BENCHMARK PERFORMANCE · 性能评测</div>
      <h2 class="headline" style="font-size:72px;">指数级 · <span class="hl">算力跃迁</span></h2>
    </div>

    <!-- 动态图表舞台 -->
    <div class="chart-stage" id="s8-stage">
      <!-- 坐标网格背景 -->
      <div class="chart-grid"></div>

      <svg class="chart-svg" viewBox="0 0 900 600" fill="none">
        <!-- 趋势折线 (stroke-dashoffset 生长) -->
        <path id="s8-curve" d="M 80 500 Q 280 460 420 320 T 820 100"
              stroke="var(--accent, #D8B45A)" stroke-width="5" stroke-linecap="round"
              stroke-dasharray="1000" stroke-dashoffset="1000"/>
        <!-- 面积渐变罩层 -->
        <path id="s8-area" d="M 80 500 Q 280 460 420 320 T 820 100 L 820 540 L 80 540 Z"
              fill="url(#s8-grad)" opacity="0"/>
        <defs>
          <linearGradient id="s8-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--accent, #D8B45A)" stop-opacity="0.35"/>
            <stop offset="100%" stop-color="var(--accent, #D8B45A)" stop-opacity="0"/>
          </linearGradient>
        </defs>
      </svg>

      <!-- 游标指示器与随动 HUD 气泡 (初始对齐起点 x:80, y:500) -->
      <div class="chart-tracker" id="s8-tracker" style="opacity:0;">
        <div class="tracker-point"></div>
        <div class="tracker-bubble">
          <div class="tracker-label">PEAK VALUE</div>
          <div class="tracker-val"><span id="s8-val">0</span> FLOPS</div>
        </div>
      </div>
    </div>
  </div>
</div>
```

```css
.chart-header { position: absolute; left: 8%; top: 12%; z-index: 10; }
.chart-stage { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; z-index: 5; }
.chart-grid { position: absolute; width: 840px; height: 500px; border-left: 2px solid rgba(255,255,255,0.15);
              border-bottom: 2px solid rgba(255,255,255,0.15);
              background-image: linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
                                linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px);
              background-size: 80px 80px; }
.chart-svg { position: absolute; width: 900px; height: 600px; }
.chart-tracker { position: absolute; left: 0; top: 0; will-change: transform; pointer-events: none; }
.tracker-point { width: 18px; height: 18px; border-radius: 50%; background: #FFF; border: 4px solid var(--accent, #D8B45A);
                 box-shadow: 0 0 20px var(--accent, #D8B45A); transform: translate(-50%, -50%); }
.tracker-bubble { position: absolute; left: 20px; top: -60px; background: rgba(10,14,26,0.88); border: 1px solid var(--accent, #D8B45A);
                  border-radius: 10px; padding: 10px 18px; white-space: nowrap; backdrop-filter: blur(8px); }
.tracker-label { font: 600 16px/1 var(--font-num); color: var(--accent, #D8B45A); }
.tracker-val { font: 700 24px/1 var(--font-num); color: #FFF; margin-top: 4px; }
```

```js
/* GSAP 动效配方：坐标轴与曲线生长 + 游标与数字精确跟随 */
tl.set("#el-s8", { autoAlpha: 1 }, 30.0);
tl.fromTo("#s8-header", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, 30.1);

// 游标初始定位在 (80, 500)
tl.set("#s8-tracker", { x: 90, y: 710, opacity: 1 }, 30.5);

// 折线延伸与面积展开
tl.to("#s8-curve", { strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut" }, 30.6);
tl.to("#s8-area", { opacity: 1, duration: 1.8, ease: "power1.inOut" }, 31.0);

// 游标联动移动至终点 (820, 100) 并 count-up
tl.to("#s8-tracker", { x: 830, y: 310, duration: 2.2, ease: "power2.inOut" }, 30.6);
const valObj = { val: 0 };
tl.to(valObj, { val: 9840, duration: 2.2, ease: "power2.inOut", onUpdate: () => {
  const el = document.getElementById("s8-val");
  if (el) el.textContent = Math.round(valObj.val).toLocaleString();
}}, 30.6);

tl.set("#el-s8", { autoAlpha: 0 }, 36.0);
```

---

## 骨架九 `isometric-stack` 2.5D 层级拆解/系统架构场

适用：全栈架构、软硬件拆解、协议分层、产品核心解构。  
反 PPT 关键：**打破平面局限！** 赋予容器真实的 3D 斜二测视角，通过沿 Z 轴抽拉爆炸悬浮，结合明暗聚光灯，呈现工程级的立体景深。

```html
<div id="el-s9" class="clip" data-start="36.0" data-duration="6.0" data-track-index="1">
  <div class="scene">
    <div class="iso-header" id="s9-header" style="opacity:0;">
      <div class="eyebrow">SYSTEM ARCHITECTURE · 系统解构</div>
      <h2 class="headline" style="font-size:72px;">分层架构 · <span class="hl">解耦高可用</span></h2>
    </div>

    <!-- 2.5D 透视舞台 -->
    <div class="iso-stage">
      <div class="iso-group" id="s9-iso-group">
        <!-- 第 3 层：顶层业务与交互 -->
        <div class="iso-plate plate-top" id="s9-p3" style="opacity:0;">
          <div class="plate-glass">
            <span class="plate-badge">LAYER 03</span>
            <span class="plate-title">交互应用与智能编排</span>
          </div>
        </div>

        <!-- 第 2 层：中枢调度与服务网格 -->
        <div class="iso-plate plate-mid" id="s9-p2" style="opacity:0;">
          <div class="plate-glass">
            <span class="plate-badge">LAYER 02</span>
            <span class="plate-title">确定性渲染引擎 &amp; 状态流</span>
          </div>
        </div>

        <!-- 第 1 层：底层数据与基础设施 -->
        <div class="iso-plate plate-bot" id="s9-p1" style="opacity:0;">
          <div class="plate-glass">
            <span class="plate-badge">LAYER 01</span>
            <span class="plate-title">GPU 加速与分布式存储</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
```

```css
.iso-header { position: absolute; left: 8%; top: 12%; z-index: 10; }
.iso-stage { position: absolute; inset: 0; perspective: 1400px; display: flex; align-items: center; justify-content: center; z-index: 5; }
.iso-group { position: relative; width: 620px; height: 380px; transform-style: preserve-3d;
             transform: rotateX(54deg) rotateZ(-36deg); will-change: transform; }
.iso-plate { position: absolute; inset: 0; transform-style: preserve-3d; will-change: transform, opacity; }
.plate-glass { width: 100%; height: 100%; border-radius: 24px; background: rgba(18,24,48,0.72);
               border: 1px solid rgba(255,255,255,0.22); backdrop-filter: blur(14px);
               box-shadow: 0 30px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.25);
               display: flex; flex-direction: column; justify-content: center; padding: 0 44px; }
.plate-badge { font: 600 20px/1 var(--font-num); color: var(--accent, #D8B45A); letter-spacing: .15em; }
.plate-title { font: 700 32px/1.3 var(--font-display); color: #FFF; margin-top: 10px; }
```

```js
/* GSAP 动效配方：初始闭合叠放 → 摄影机微推 + 沿 Z 轴三层爆炸分离抽拉 */
tl.set("#el-s9", { autoAlpha: 1 }, 36.0);
tl.fromTo("#s9-header", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, 36.1);

// 整体 2.5D 舞台微幅连续自旋运镜 (camera-with-intent)
tl.fromTo("#s9-iso-group", { rotateX: 52, rotateZ: -38 }, { rotateX: 56, rotateZ: -32, duration: 6.0, ease: "none" }, 36.0);

// 三层板块顺次浮现并抽拉分层 (translateZ: bot 0, mid 140px, top 280px)
tl.fromTo("#s9-p1", { z: 0, opacity: 0 }, { z: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, 36.3);
tl.fromTo("#s9-p2", { z: 0, opacity: 0 }, { z: 140, opacity: 1, duration: 1.0, ease: "power3.out" }, 36.6);
tl.fromTo("#s9-p3", { z: 0, opacity: 0 }, { z: 280, opacity: 1, duration: 1.2, ease: "power3.out" }, 36.9);

// 视线焦点转移：顶层高亮，下两层轻度沉降
tl.to("#s9-p1, #s9-p2", { opacity: 0.45, duration: 0.6 }, 38.2);

tl.set("#el-s9", { autoAlpha: 0 }, 42.0);
```

---

## 骨架十 `focus-pan` 画卷全景漫游与局部微观放大场

适用：代码走读、系统拓扑全景图深潜、UI 界面交互细节、合同/图纸关键条款。  
反 PPT 关键：**先 Wide 后 Detail！** 虚拟摄影机从全景架构中极速俯冲平移，精确咬合到核心细节模块，背景自然景深虚化，引线高光气泡破土而出。

```html
<div id="el-s10" class="clip" data-start="42.0" data-duration="6.0" data-track-index="1">
  <div class="scene">
    <!-- 虚拟摄影机舞台 (超大画卷 2.2x) -->
    <div class="pan-viewport" id="s10-viewport">
      <div class="pan-canvas" id="s10-canvas">
        <!-- 模拟代码编辑器 / 复杂大画卷 -->
        <div class="code-window">
          <div class="window-bar">
            <span class="dot red"></span><span class="dot yellow"></span><span class="dot green"></span>
            <span class="window-title">kernel_scheduler.rs</span>
          </div>
          <div class="code-body">
            <pre><code>
// [Module 01: Core Ingestion]
pub struct IngestionPipeline { capacity: usize }

// [Module 02: Critical Path Focus Target]
<span class="hl-target" id="s10-target">pub async fn schedule_deterministic_tick(&amp;mut self) -&gt; Result&lt;FrameId&gt; {
    let tick = self.clock.advance_exact(1.0 / 60.0);
    self.render_context.flush_barrier(tick).await
}</span>

// [Module 03: Telemetry Stream]
pub fn emit_telemetry_metrics(&amp;self) { /* ... */ }
            </code></pre>
          </div>
        </div>
      </div>
    </div>

    <!-- 顶层 HUD 标注卡与引线 (对准高亮目标) -->
    <div class="focus-callout" id="s10-callout" style="opacity:0;">
      <div class="callout-line"></div>
      <div class="callout-card">
        <div class="callout-tag">CRITICAL LOGIC</div>
        <div class="callout-desc">60FPS 确定性步进核心锁</div>
      </div>
    </div>
  </div>
</div>
```

```css
.pan-viewport { position: absolute; inset: 0; overflow: hidden; display: flex; align-items: center; justify-content: center; }
.pan-canvas { width: 1400px; height: 900px; will-change: transform; }
.code-window { width: 100%; height: 100%; background: #0D1117; border: 1px solid #30363D; border-radius: 16px;
               box-shadow: 0 30px 80px rgba(0,0,0,0.8); overflow: hidden; }
.window-bar { height: 44px; background: #161B22; border-bottom: 1px solid #30363D; display: flex; align-items: center; padding: 0 18px; gap: 8px; }
.window-bar .dot { width: 12px; height: 12px; border-radius: 50%; }
.window-bar .red { background: #FF5F56; } .window-bar .yellow { background: #FFBD2E; } .window-bar .green { background: #27C93F; }
.window-title { font: 500 16px/1 var(--font-num, monospace); color: #8B949E; margin-left: 12px; }
.code-body { padding: 36px; font: 500 24px/1.6 Consolas, monospace; color: #E6EDF3; }
.hl-target { display: inline-block; width: 100%; background: rgba(216,180,90,0.15); border-left: 4px solid var(--accent, #D8B45A);
             padding: 8px 12px; border-radius: 4px; box-shadow: 0 0 30px rgba(216,180,90,0.2); }
.focus-callout { position: absolute; left: 10%; bottom: 18%; z-index: 20; display: flex; align-items: flex-end; }
.callout-card { background: rgba(18,24,42,0.92); border: 1px solid var(--accent, #D8B45A); border-radius: 12px;
                padding: 16px 24px; backdrop-filter: blur(12px); box-shadow: 0 16px 40px rgba(0,0,0,0.6); }
.callout-tag { font: 700 18px/1 var(--font-num); color: var(--accent, #D8B45A); letter-spacing: .1em; }
.callout-desc { font: 700 28px/1.2 var(--font-display); color: #FFF; margin-top: 6px; }
```

```js
/* GSAP 动效配方：全局 Wide 巡航 → 极速俯冲缩放平移至代码核心行 → Callout 引线弹出 */
tl.set("#el-s10", { autoAlpha: 1 }, 42.0);

// Phase 1 (42.0~43.2s): Wide 全貌展示
tl.fromTo("#s10-canvas", { scale: 0.95, x: 0, y: 40, opacity: 0 }, { scale: 1.0, x: 0, y: 0, opacity: 1, duration: 1.0, ease: "power3.out" }, 42.0);

// Phase 2 (43.4~44.8s): 摄影机极速俯冲平移，精确咬合中段代码行 (scale 1.0 -> 1.75, 补偿 x/y)
tl.to("#s10-canvas", { scale: 1.75, x: 160, y: -80, duration: 1.4, ease: "power4.inOut" }, 43.4);

// Phase 3 (44.8~48.0s): 目标高光行脉冲 + 顶层 Callout 气泡弹出
tl.fromTo("#s10-target", { backgroundColor: "rgba(216,180,90,0.0)" }, { backgroundColor: "rgba(216,180,90,0.25)", duration: 0.6, ease: "power2.out" }, 44.6);
tl.fromTo("#s10-callout", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "back.out(1.5)" }, 44.9);

tl.set("#el-s10", { autoAlpha: 0 }, 48.0);
```

---

## 骨架十一 `perspective-mockup` 3D 空间漫游与倾斜长网页展示场

适用：SaaS 产品演示、官网/长网页深度走读、课程宣传片包装、媒体资讯热榜、现代作品集展示（对应高质感 3D 倾斜长网页动画，彻底消灭平面感）。  
核心结构：高饱和通透渐变深空 + 3D 空间倾斜悬浮画卷（带立体漫反射投影与镜面扫光）+ 画卷内部长网页自主丝滑向下滚动 + 关键部件沿 Z 轴抽拉悬浮视差。

```html
<div id="el-s11" class="clip" data-start="48.0" data-duration="6.0" data-track-index="1">
  <div class="scene perspective-scene">
    <!-- 背景层：高饱和微光渐变（蓝紫/暖金科技空间），带微弱透镜光晕 -->
    <div class="ambient-gradient-purple"></div>
    <div class="ambient-spotlight"></div>

    <!-- 3D 透视视界容器 (perspective: 1400px) -->
    <div class="mockup-viewport">
      <div class="mockup-world" id="s11-world">
        <!-- 3D 悬浮投影层：投射在虚拟地面的柔和深空阴影 -->
        <div class="mockup-shadow" id="s11-shadow"></div>

        <!-- 3D 主体画卷卡片 (带倾斜角度、立体厚度与金属微光) -->
        <div class="mockup-board" id="s11-board">
          <!-- 顶部镜面反光光扫条 -->
          <div class="board-specular-bar"></div>

          <!-- 内部独立滚动视窗 (overflow: hidden 保障卡片圆角边缘整洁) -->
          <div class="mockup-scroll-window">
            <!-- 真实丰富长网页内容 (在 3D 面内丝滑下滚) -->
            <div class="mockup-longpage" id="s11-page">
              <!-- 顶部横排相册 -->
              <div class="page-top-gallery">
                <div class="gallery-col col-1"><img src="assets/ph-gal1.jpg" alt="模特"></div>
                <div class="gallery-col col-2"><img src="assets/ph-gal2.jpg" alt="休闲"></div>
                <div class="gallery-col col-3"><img src="assets/ph-gal3.jpg" alt="户外"></div>
              </div>

              <!-- 核心资讯与 24 小时热榜表格 -->
              <div class="page-body-section">
                <div class="page-rank-title">
                  <span class="rank-line"></span>
                  <span class="rank-txt">24小时热门排行</span>
                  <span class="rank-line"></span>
                </div>
                <div class="page-rank-grid">
                  <div class="rank-item"><b>1</b><span>夏天一到，女明星集体翻牌这条裙子？</span></div>
                  <div class="rank-item"><b>2</b><span>什么是白女又开始卷这个？</span></div>
                  <div class="rank-item"><b>3</b><span>怎么越时尚，越爱穿这种T恤？</span></div>
                  <div class="rank-item"><b>4</b><span>“路易号”泊驻上海，呈现零售、美食与展览</span></div>
                  <div class="rank-item"><b>5</b><span>谁能不爱上这种“经济上行”的美？</span></div>
                  <div class="rank-item"><b>6</b><span>一眼惊艳的秘密，女明星们都快懂</span></div>
                  <div class="rank-item"><b>7</b><span>刘亦菲度一次假，我的行李箱清单就+1</span></div>
                  <div class="rank-item"><b>8</b><span>甜美又迷人，这波时髦你也抓得住</span></div>
                  <div class="rank-item"><b>9</b><span>看似不起眼的时尚单品，竟然有这么多讲究...</span></div>
                </div>

                <!-- 品牌标志与分类导航 -->
                <div class="page-brand-bar">
                  <span class="nav-sub">事件话题 · 娱乐新闻</span>
                  <span class="brand-logo-txt">明星娱乐 <i>STAR</i></span>
                  <span class="nav-sub">影剧综艺 · 明星大咖</span>
                </div>
              </div>

              <!-- 底部视频/课程卡片展台 -->
              <div class="page-video-cards">
                <div class="vid-card"><img src="assets/ph-vid1.jpg" alt="剪辑课"><div class="vid-title">@ 详细而完备的剪辑课</div></div>
                <div class="vid-card"><img src="assets/ph-vid2.jpg" alt="海报"></div>
                <div class="vid-card"><img src="assets/ph-vid3.jpg" alt="人物"></div>
              </div>
            </div>
          </div>

          <!-- Z 轴悬浮突出部件：沿 Z 轴抽拉出表面 36px，产生强烈视差厚度 -->
          <div class="mockup-float-badge" id="s11-badge">
            <span class="badge-dot"></span>
            <span class="badge-text">LIVE STREAMING · 实时热点</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
```

```css
/* 3D 舞台与透视空间 (16:9 与 9:16 自适应) */
.perspective-scene { position: relative; width: 100%; height: 100%; overflow: hidden; }
.ambient-gradient-purple {
  position: absolute; inset: -10%;
  background: radial-gradient(circle at 80% 20%, #7B42F6 0%, #4028B8 35%, #180D48 70%, #08031A 100%);
  filter: blur(40px); opacity: 0.92;
}
.ambient-spotlight {
  position: absolute; width: 900px; height: 900px; left: 10%; top: -10%;
  background: radial-gradient(circle, rgba(255,100,240,0.25) 0%, rgba(0,0,0,0) 70%);
  pointer-events: none; mix-blend-mode: screen;
}

/* 透视视口：声明物理景深与 3D 上下文 */
.mockup-viewport {
  position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
  perspective: 1400px; perspective-origin: 50% 48%;
}
.mockup-world {
  position: relative; width: 1100px; height: 680px;
  transform-style: preserve-3d; will-change: transform;
}

/* 底部漫反射投影：伴随卡片倾斜产生巨大柔和悬浮感 */
.mockup-shadow {
  position: absolute; width: 1060px; height: 640px; left: 20px; top: 80px;
  background: rgba(0, 0, 0, 0.58); border-radius: 28px;
  filter: blur(55px); transform: translateZ(-80px) rotateX(22deg) rotateY(-16deg);
  opacity: 0.85; pointer-events: none;
}

/* 3D 倾斜主体画卷 */
.mockup-board {
  position: absolute; inset: 0;
  background: #FFFFFF; border-radius: 22px;
  border: 1px solid rgba(255, 255, 255, 0.4);
  box-shadow: -20px 30px 80px rgba(10, 2, 35, 0.45), 0 10px 30px rgba(0, 0, 0, 0.25);
  transform-style: preserve-3d;
  /* 初始 3D 姿态：大透视倾斜 */
  transform: rotateX(22deg) rotateY(-16deg) rotateZ(5deg);
  will-change: transform;
}
.board-specular-bar {
  position: absolute; top: 0; left: 0; right: 0; height: 2px;
  background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.9) 30%, rgba(255,255,255,0.2) 100%);
  border-radius: 22px 22px 0 0; z-index: 10;
}

/* 内部溢出裁切视窗与长网页 */
.mockup-scroll-window {
  position: absolute; inset: 0; border-radius: 22px; overflow: hidden;
}
.mockup-longpage {
  position: absolute; top: 0; left: 0; width: 100%;
  color: #1A1A1A; font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
  will-change: transform;
}

/* 长网页内部细节 (图1 精准复刻) */
.page-top-gallery { display: flex; height: 240px; width: 100%; gap: 6px; overflow: hidden; }
.gallery-col { flex: 1; overflow: hidden; }
.gallery-col img { width: 100%; height: 100%; object-fit: cover; }
.page-body-section { padding: 24px 36px; background: #FFFFFF; }
.page-rank-title { display: flex; align-items: center; justify-content: center; gap: 16px; margin-bottom: 20px; }
.page-rank-title .rank-line { height: 1px; width: 90px; background: #222; }
.page-rank-title .rank-txt { font-weight: 700; font-size: 20px; letter-spacing: 2px; color: #111; }
.page-rank-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px 20px; }
.rank-item { font-size: 13px; color: #333; line-height: 1.4; display: flex; gap: 8px; border-bottom: 1px solid #EEE; padding-bottom: 8px; }
.rank-item b { color: #000; font-weight: 800; font-size: 15px; }
.page-brand-bar { display: flex; align-items: center; justify-content: space-between; margin-top: 24px; padding-top: 14px; border-top: 1px solid #E5E5E5; }
.brand-logo-txt { font-size: 26px; font-weight: 900; font-family: "Didot", "Times New Roman", serif; letter-spacing: 1px; }
.brand-logo-txt i { color: #D62424; font-style: normal; font-size: 28px; }
.nav-sub { font-size: 12px; color: #666; letter-spacing: 1px; }
.page-video-cards { display: flex; gap: 14px; padding: 18px 36px 40px; background: #111; }
.vid-card { flex: 1; height: 160px; border-radius: 8px; overflow: hidden; position: relative; }
.vid-card img { width: 100%; height: 100%; object-fit: cover; }
.vid-title { position: absolute; top: 12px; left: 12px; color: #FFF; font-size: 13px; text-shadow: 0 2px 8px rgba(0,0,0,0.8); }

/* Z 轴悬浮气泡标签 (跳出表面 36px) */
.mockup-float-badge {
  position: absolute; right: 28px; top: 200px; z-index: 25;
  background: rgba(18, 10, 40, 0.88); border: 1px solid rgba(255, 120, 240, 0.6);
  padding: 8px 16px; border-radius: 30px; display: flex; align-items: center; gap: 8px;
  color: #FFF; font-size: 13px; font-weight: 700;
  box-shadow: 0 16px 32px rgba(0, 0, 0, 0.45);
  transform: translateZ(36px);
  will-change: transform;
}
.mockup-float-badge .badge-dot { width: 8px; height: 8px; border-radius: 50%; background: #FF3B88; box-shadow: 0 0 10px #FF3B88; }
```

```js
/* GSAP 动效配方：双轴协同动力学（空间运镜拉正缓推 + 平面内部长网页自主滚动 + Z轴悬浮视差） */
tl.set("#el-s11", { autoAlpha: 1 }, 48.0);

// 1. 空间相机运镜：从大倾角俯瞰，缓推拉正（X: 22° -> 12°, Y: -16° -> -6°, scale: 0.94 -> 1.05）
tl.fromTo("#s11-board",
  { rotateX: 24, rotateY: -18, rotateZ: 5, scale: 0.92 },
  { rotateX: 13, rotateY: -6, rotateZ: 2, scale: 1.04, duration: 6.0, ease: "slow(0.7, 0.5, false)" },
  48.0
);
// 投影伴随倾角与光线变化柔和变形
tl.fromTo("#s11-shadow",
  { rotateX: 24, rotateY: -18, x: 0, opacity: 0.75 },
  { rotateX: 13, rotateY: -6, x: 30, opacity: 0.92, duration: 6.0, ease: "slow(0.7, 0.5, false)" },
  48.0
);

// 2. 长网页自主滚动浏览：以 C¹ 连续曲线向下平滑推进 480px（带来身临其境的漫游感）
tl.fromTo("#s11-page",
  { y: 0 },
  { y: -440, duration: 5.2, ease: "power2.inOut" },
  48.4
);

// 3. Z 轴悬浮部件弹现与厚度拉伸
tl.fromTo("#s11-badge",
  { scale: 0.8, opacity: 0, z: 0 },
  { scale: 1.0, opacity: 1, z: 42, duration: 0.8, ease: "back.out(1.8)" },
  49.0
);

tl.set("#el-s11", { autoAlpha: 0 }, 54.0);
```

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
| **2.5D/3D 透视层丢失三维深度（被扁平化）** | 2.5D/3D 容器没有显式声明 `transform-style: preserve-3d`，或者父容器使用了 `overflow: hidden`，强行把 3D 空间展平成 2D 平面 | 凡包含 3D 倾斜/Z轴抽拉的容器及其直接父级，一律声明 `transform-style: preserve-3d`；严禁在 3D 上下文直接父级添加 `overflow: hidden` |
| **3D 倾斜面板内部长网页下滚溢出破坏外轮廓** | 长网页直接在 3D 板内绝对位移，导致文字图片溢出冲出卡片圆角与阴影边界 | 必须在 3D 面板与长网页之间嵌套一层独立视窗 `.mockup-scroll-window`，显式设置 `border-radius` 与 `overflow: hidden`，牢牢锁住内部滚动内容 |
| **3D 空间悬浮投影生硬、像贴皮假平面** | 仅使用简单的 `box-shadow`，无法还原三维空间中光线斜射到虚拟地面的深空漫反射扩散 | 采用独立投影层架构：在 3D 面板背后放置 `.mockup-shadow`，赋予独立 `translateZ(-80px)`、相同方向的 `rotateX/rotateY` 并结合 `filter: blur(50px)`，伴随相机运动同步缓动变形 |
| **漫游画卷（focus-pan）极速俯冲时画面模糊失真** | 对低分辨率 DOM 或普通位图执行 2x+ 缩放，文字和矢量边缘锯齿模糊 | 漫游画卷的文本与矢量必须原生绘制在 1.5~2x 的容器中（如 1400×900），缩小放进舞台（初始 scale: 0.95~1.0），俯冲放大时只是恢复自然高分渲染，绝不发虚 |
| **多图解元素同屏时各自运动，导致视线混乱（视觉雪崩）** | 3 个节点或曲线与数字同时高烈度变化，观众不知道看哪，感知极度疲劳 | 严格执行**明暗调光视线引导（Chiaroscuro Focus）**：当前活跃节点/游标保持 100% 不透明与高亮，非活跃或已完成节点通过 GSAP 压至 `opacity: 0.35`，视线永远锁定单点 |





