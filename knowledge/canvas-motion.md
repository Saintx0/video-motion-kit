# Canvas 动效配方（canvas motion）—— 突破 CSS/SVG 表现力天花板的第一步

> **域声明**：管：确定性 canvas 动效的适用边界、铁律、接入时间轴的写法、性能预算。不管：图解类信息图形(→../kit/graphics/svg.mjs)、确定性渲染总铁律(→../kit/core/contract.mjs)

> **为什么存在（ROADMAP P7）**：全库表现力长期锁定在 CSS+SVG+GSAP；"惊艳感"的常见来源
> （粒子、流场、程序化纹理）没有入口。v0.6.0 起提供 canvas 配方——**以确定性为前提**，
> 不是无约束放开。生产件：`assets/canvas-kit.js`（seeded PRNG / value noise / 粒子场 / 流场线）。

## 何时用（先想清楚再上）

- **氛围层**：背景能量场、尘埃/星尘、数据流、气流线——canvas 是**背景**，永远不承担信息；
- **计数/涌现类动效**：粒子聚合成 logo、数字由粒子汇聚——比 CSS 拼的"科技感"高一个量级；
- **不该用**：任何文字/图表/主角信息（那是 `kit/graphics/svg.mjs` 与 DOM 的地盘）；纯装饰又可以用 CSS 渐变糊弄过去的（别为用而用，canvas 有性能与确定性成本）。

## 铁律（违反 = 渲染必然翻车）

1. **draw(t) 是纯函数**：画面 = f(t, seed)。禁止内部累加状态（"x += v"式动画帧间依赖）、
   禁止 `Math.random()` / `Date.now()`——随机一律来自 `CanvasKit.rng(seed)` 与 seeded noise；
2. **驱动走时间轴**：用 onUpdate 把场内时刻传入（下例），seek/回退后逐帧像素一致；
3. **DPR ≤ 2，粒子 ≤120 / 流线 ≤26**（1080p@60fps 预算）；超预算先降 dpr 再降数量；
4. canvas 元素仍属 scene DOM 的一员：显隐交给 clip 契约（`autoAlpha`），canvas 自己只管重绘。

## 接入时间轴（标准写法）

```html
<div id="el-s2" class="clip" data-track-index="1" data-start="5.5" data-duration="6.5">
  <div class="scene">
    <canvas id="s2-fx" style="position:absolute;inset:0"></canvas>
    <!-- L1/L2 内容层照常 -->
  </div>
</div>
<script src="assets/canvas-kit.js"></script>
```

```js
const fx = CanvasKit.particles(document.querySelector("#s2-fx"), { seed: 7, count: 90, color: "rgba(216,180,90,.4)" });
const fxState = { t: 5.5 };
// 挂全场匀速推进；seek 到任意帧 onUpdate 都会带着正确 t 重绘（确定性）
tl.to(fxState, { t: 12, ease: "none", onUpdate: () => fx.draw(fxState.t) }, 5.5);
```

滚动相机片同理：把 `fx.draw(滚动进度换算的 t)` 挂进相机 tween 的 onUpdate。

## 与 SVG 图解的分工（一句话）

`kit/graphics/svg.mjs` 画的是**内容**（管道/趋势/HUD，承载信息）；canvas-kit 画的是**氛围**（粒子/流场，承载能量感）。
一场里两者可以同屏，但主角永远只有一个。

## 坑位预警（20260906 motionblur-probe 真渲染已验证）

- ~~headless 截图与真渲染的 canvas 时序一致性尚未实测~~ **已实测通过**（OUT/20260906-motionblur-probe）：
  proxy 对象 + `onUpdate: () => fx.draw(t)` 确定性驱动下，`npx hyperframes snapshot` 截图帧与 hyperframes
  真渲染 MP4 抽帧**结果一致**，星尘在成片中随 t 正确演化、无闪烁无时序漂移——
  截图模式目检（`npx hyperframes snapshot`）可以代表真渲染结论；
- audit.mjs 的静帧检测对 canvas 有效（像素在动就不会误报）；但粒子过少（<20）+ 速度过低可能被判静帧——氛围层也要过动效预算第 6 条。
