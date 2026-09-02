# 滚动相机（scroll-camera）——长页结构模式

> **域声明**：管：滚动相机结构、速度剖面(C¹)、连续铺满三要求、工具边界。不管：逐 clip 骨架(→scene-skeletons.md)


> 20260829 scrollcam 原理验证片的实测沉淀。与「逐 clip」并列的第二种 composition 组织结构。

## §原理

整支视频 = **一张超长 HTML 页面**（1080 × 1920×N），相机（`#longpage` 的 y tween）在长页上垂直运动。
转场 = 相机的连续运动本身——**零交接、零显隐、零闪烁可能**（单一 tween 插值），丝滑度是结构性的。
这正是 web scrollytelling 的范式迁移。

## §结构与代码骨架

```html
<div id="longpage" style="position:absolute;top:0;width:1080px;height:1920*Npx;will-change:transform">
  <section class="panel">…屏 N 内容…</section>
</div>
<div id="cam-bar">…固定 HUD（不随相机）…</div>
```

```js
/* 相机分段：停留展示（场内动效照常）+ 滚动位移（SlowMo 起停） */
tl.to("#longpage", { y: -1920, duration: 1.1, ease: SLOW }, 7.0);
tl.to("#longpage", { y: -3840, duration: 1.1, ease: SLOW }, 14.0);
tl.to("#longpage", { y: -3910, duration: 2.0, ease: SLOW }, 21);   /* 收尾缓镜 */
tl.fromTo("#cam-fill", { scaleX: 0 }, { scaleX: 1, duration: 23, ease: "power1.inOut" }, 0); /* 进度 HUD */
```

固定层（不滚）：stage-bg / vignette / grain / dither / HUD / **进度条**（滚动模式的时间轴天生是进度条）。
视差层：背景 aurora 以 0.5× 相机速度反向缓移 = 深度。

## §实测发现（scrollcam 验证片的三条设计要求）

1. **长页内容必须连续铺满**：panel 内容只占上半、下半留白 → 滚动期滑过空白带
   （实测 MAD avg 0.71、观感「滑过空场」）。**屏间间隔带必须有设计**：章节水印大字、分隔装饰、
   渐变引导（间隔带 400~600px + 内容）；
2. **相机停点 = 每个内容块的「最佳构图位置」**，不必对齐 1920 边界——内容块紧凑排布
   （块高 ~1500px + 间隔带），停点在块中心；
3. **场内动效与相机到位对齐**：滚动到位 +0.4s 起该屏动效；滚动期间上/下屏元素自然出入画——
   本身就是「元素接力」的连续版。

## §工具边界（已知限制）

- **hyperframes layout checker 不适配长页 transform**：会报跨屏 content_overlap 误报——
  滚动相机模式下 layout 段忽略，以关键帧截图人工验收替代（已在 scrollcam 验证无视觉重叠）；
- audit 静帧检测正常工作（可感知滚动/展示/静置的节奏）；
- 元素若在长页深处，注意 checker 的 bbox 是长页坐标。
- content_overlap 误报新变体：滚动滑行期 longpage 文本 bbox 与固定 HUD 在检查器坐标里"相交"
  （两套坐标系被直接求交）——以滑行帧截图人工验收替代（earth-core 实测：入场元素预隐藏后此类警告消失大半）；
- 间隔带水印装饰文字：透明填充/低 alpha 都过不了 text/contrast 检查，用 SVG data-URI 背景
  （见 scene-skeletons 坑表），横向巨型数字 + spacer overflow:hidden
- 缓推（KB）从滑行途中就可见：`fromTo` 不写 `immediateRender:false`（预应用 from 态，到站从 from 连续起步）——
  写了就是「到站一跳」（实测 6 站各跳 scale 1.0→1.08）；velocity-gate snap 检测（默认 `.ph img`，一帧 |Δscale|>0.02）必抓

## §滚动速度剖面（velocity profile）——快慢、精准与速度连续（20260830 修订）

**成熟依据（源码级）**：
- **GSAP ScrollTrigger scrub 平滑** = `gsap.to(animation, {ease:"expo", totalProgress:...})`（ScrollTrigger.js 源码 scrubTween 一行）——
  「premium 手感」的本质是 **expo 指数衰减追赶**（速度 ∝ 剩余距离，永无过冲）；
- **Lenis** 逐帧 `lerp(current, target)`——同为指数逼近（一阶滞后）；
- 共同结论：**平滑 = 速度曲线处处连续（C¹）**。交互滚动由「追赶目标」天然保证；
  视频是确定性 step-snap（静→动→静），必须自己用缓动数学保证。

**为什么「power1.in 拼 power3.out」会卡/回弹（20260830 earth-core 实测复盘）**：
位置连续 ≠ 速度连续。power1.in 末端斜率 2·d1/T1=4640px/s，power3.out 起始斜率 4·d2/T2=3609px/s，
**每个接缝瞬间掉速 30%**（velocity-gate 实测 6 处；报告见 OUT/20260830-earth-core/workflow/velocity-before.txt(包内 examples/scroll-camera-earth-core 的 storyboard.md 修订节含门禁数据)）。
观众感知：接缝「卡」一下；掉速后长尾爬行 = 「刹车/回弹感」。

**C¹ 接缝公式（速度匹配双段——「冲刺+进站」的正确做法）**：
前端加速段 power m.in（末端斜率 m），后端 expo.out（起始斜率 6.93）：

```
T2 = 6.93 · (1-f) / (m·f) · T1        f=0.8, m=2 → T2 = 0.866·T1
```

```js
var f = 0.8, T1 = 0.55, T2 = 0.48;   /* 双端斜率相等 ≈5900px/s，C¹ 接缝 */
tl.to("#longpage", { y: STOP * f, duration: T1, ease: "power1.in" }, t0);
tl.to("#longpage", { y: STOP,     duration: T2, ease: "expo.out" }, t0 + T1);
```

同一条滚动要驱动的其他元素（深度计数 proxy、标尺 marker、视差层）**用同一组时刻+缓动**，
全片只有一条速度曲线（earth-core v4 的「五体同步」：相机/深度/标尺/卷尺/骑乘 chip）。

**速度禁令（velocity-gate 判定项，违一即卡）**：
1. 禁 `powerN.out` 从静止直起——起始斜率 N+1 ≠ 0（expo.out 直起 8ms 内瞬达 5000px/s）；
   起步用 `.in` / `.inOut` / 速度匹配双段；
2. 禁运动中爆刹（4 帧掉速 >50% 且未停）——节拍滚每一跳用 `power2.inOut`（零起零停），
   上一版「power1.in 冲刺后急停」2976px/s 瞬间归零就是「卡」；
3. 禁负速度段（回滑 = 真「回弹」）；
4. 落站后禁止 overshoot/回弹 ease（back/elastic 全族禁用——精准进站靠 expo.out 渐近终值=逐像素精确）。

**gate**：`node scripts/velocity-gate.mjs index.html --seams <滚动起点,段内接缝,...>`
——注入探针确定性 seek，120fps 采样相机 y(t) 求速度曲线，报「接缝不连续/回滑/爆刹/起步 jerk」，
**exit 1 阻塞出片**（滚动相机片挂在 G5，与 design-lint 并列）。

**滚动节奏的叙事功能**（不变）：重要内容前减速（「看这个」）、过场冲刺、缓停段留给第一信息组进场；
匀速长段=时间流逝感。速度剖面是导演语言，但**任何剖面都必须过速度门禁**。

## §与逐 clip 模式的选择

| | 逐 clip（标准） | scroll-camera |
|---|---|---|
| 适用 | 信息密度高、每场独立设计 | 连续叙事/流程/榜单/一镜到底 |
| 转场 | 选型算法（六族） | 相机运动（滚/斜/变速）|
| 工具兼容 | 全部 ✓ | layout 段需人工替代 |
| 丝滑上限 | 高（视差/SmoothMo） | **结构性最高**（单一运动） |
