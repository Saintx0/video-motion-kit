# 合成契约与公共件（core contracts）—— 铁律集

> **域声明**：管：clip 显隐三件套、字体声明铁律、颜色 token 结构、三层景深公共件 CSS。不管：骨架代码(→../skeletons/)、坑表(→../references/scene-skeletons.md)、流程(→PIPELINE.md)

> 2026-09-06（v0.5.0）自 scene-skeletons.md「通用约定」迁入，成为**唯一权威宿主**——
> 本节是逐 clip 片与滚动片共用的机器级铁律与可复制公共件，写任何场景前先抄这里。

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

---

## canvas 补充铁律（v0.6.0，表现力扩展后新增）

canvas 元素每帧重绘必须是**纯函数** `draw(t, seed)`——画面只由场内时刻 t 与 seed 决定：

1. 禁止内部累加状态（`x += v` 式帧间依赖）；seek/回退后逐帧像素必须一致，否则渲染必然翻车；
2. 禁止 `Math.random()` / `Date.now()`——随机一律来自 `CanvasKit.rng(seed)` 与 seeded noise；
3. 驱动方式：时间轴 onUpdate 把 t 传入（标准写法见 `references/canvas-motion.md`）；
4. canvas 仍受 clip 显隐契约约束（显隐交给 `autoAlpha`，canvas 只管重绘）；DPR ≤2，粒子 ≤120 / 流线 ≤26。

---

## 性能附录（E3/E4 精简版，20260906 外部研究）——排查方向表，不是教程

| 症状 | 诊断 | 修法 |
|---|---|---|
| preview 实时预览掉帧/卡顿 | DevTools Performance 找紫色 Layout 块与 "Forced Reflow" 洞察 | 读写分离、推迟到 rAF；动画只动 transform/opacity（铁律已有） |
| GPU 内存暴涨、越优化越卡 | DevTools Layers 面板数图层（>50 层可疑） | `will-change` 只给真动画元素、用完移除；blur/box-shadow/text-shadow/渐变一律静态化或预烘焙（坑表 B X10 行） |
| 渲染吞吐暴跌（preview 正常） | 逐帧 blur 插值 / 大面积 filter / 超大素材 | 预烘焙交叉淡化（motion-patterns §rack-focus）；素材预降采样（4K 素材进 1080p 片先降 2K 内）、png→jpeg |
| 同帧画面不确定（闪烁） | 并发渲染下随机/时间源泄漏 | 随机一律 seed 化（CanvasKit.rng）、时间一律取时间轴 t——确定性铁律已有；逐 `--concurrency=1` 复现排查 |

> 详细机理见各条外部来源（web.dev compositor-only、chrome forced-reflow insight、remotion performance）；
> 确定性渲染下"输出质量不随耗时降级"——性能问题的代价是**吞吐与预览体验**，不是画面。

## 渲染管线契约（hyperframes 0.8.30 实测，20260906 motionblur-probe）

- **composition root 三件套**：index.html 的根容器必须声明
  `data-composition-id="main" data-width="1080" data-height="1920"`（横屏 1920×1080），
  缺任一个即 `HF_DE_COMPOSITION_ROOT_MISSING: drawElement composition root not found`
  （发生在 capture 阶段，页面 console 无任何报错——静默失败，只能靠渲染日志定位）。
  timeline 键名须与 composition-id 对齐：`window.__timelines["main"] = tl`。
- **CLI 参数（0.8.30）**：`npx hyperframes render <项目目录> -o renders/<名>.mp4`。
  旧文档的 `--resolution portrait` 已**不存在**——画幅完全由 root 的 `data-width/height` 声明决定；
  输出路径不再是第二个位置参数。
- 耗时基线：5s 竖屏 30fps 单场景 ≈15s（worker 启动+编码占大头）；filter blur/ghost 副本/canvas
  ambient 层对耗时**无可见增量**（13.8s vs 14.9s 同量级）。

---

## 独立浏览器交互驱动契约（Standalone Browser Interactive Runner，2026-09-11 实测）

> **为什么需要**：HyperFrames 的时间轴契约必须保持 `paused: true`（供 headless 引擎逐帧求值截帧）。当用户或客户**在桌面直接双击 `index.html`** 用普通浏览器（Chrome / Edge）打开查看时，既无 headless driver 驱动，也没有 `preview.html` 外部播放器外壳，画面停滞在第 0 帧且静音，引发「index有bug，打开播放不了」的误解与返工。

### 运行环境隔离铁律（强制守卫）

驱动代码必须用以下三层环境守卫包裹，**严禁裸跑**，确保 100% 不污染 CLI headless 截帧渲染、不干扰 `make-preview.mjs`：

```javascript
(function initStandaloneBrowserRunner() {
  // 严格环境隔离守卫：
  // 1. navigator.webdriver 为 true 时为 headless 渲染进程，立即退出
  // 2. window.__HF_HEADLESS__ 为 true 时为 hyperframes 环境，立即退出
  // 3. 当前 URL 命中 preview.html 时，已有 make-preview 播放器接管，立即退出
  if (navigator.webdriver || window.__HF_HEADLESS__ || location.pathname.endsWith("preview.html")) {
    return;
  }

  const root = document.getElementById("root");
  if (!root) return;

  // 1. 窗口视口自适应居中缩放（无滚动条）
  document.body.style.margin = "0";
  document.body.style.padding = "0";
  document.body.style.overflow = "hidden";
  document.body.style.backgroundColor = "#000";
  document.body.style.height = "100vh";
  document.body.style.width = "100vw";

  const targetW = parseFloat(root.dataset.width || "1920");
  const targetH = parseFloat(root.dataset.height || "1080");

  function resizeRoot() {
    const scale = Math.min(window.innerWidth / targetW, window.innerHeight / targetH);
    root.style.position = "absolute";
    root.style.left = "50%";
    root.style.top = "50%";
    root.style.transform = `translate(-50%, -50%) scale(${scale})`;
    root.style.transformOrigin = "center center";
  }
  window.addEventListener("resize", resizeRoot);
  resizeRoot();

  // 2. 居中交互式播放按钮（解决浏览器 Autoplay Policy 限制）
  const playOverlay = document.createElement("div");
  playOverlay.id = "browser-play-trigger";
  playOverlay.style.cssText = `
    position: fixed; inset: 0; z-index: 99999;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    background: rgba(0,0,0,0.55); backdrop-filter: blur(8px); cursor: pointer;
    color: #fff; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    transition: opacity 0.3s ease;
  `;
  playOverlay.innerHTML = `
    <div style="width: 88px; height: 88px; border-radius: 50%; background: #D4FF00; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 32px rgba(212,255,0,0.4); margin-bottom: 20px;">
      <svg width="36" height="36" viewBox="0 0 24 24" fill="#0A0E1A" style="margin-left: 4px;"><path d="M8 5v14l11-7z"/></svg>
    </div>
    <div style="font-size: 20px; font-weight: 700; letter-spacing: 0.1em; color: #FFFFFF;">点击或按 Space 播放预览</div>
    <div style="font-size: 14px; opacity: 0.65; margin-top: 8px;">音画同步 · 独立浏览器原生驱动</div>
  `;
  document.body.appendChild(playOverlay);

  const tl = window.__timelines && window.__timelines["main"];
  const mediaElements = Array.from(document.querySelectorAll("video, audio"));
  let isPlaying = false;

  function togglePlay() {
    if (!tl) return;
    if (!isPlaying) {
      if (tl.progress() >= 1) tl.restart();
      else tl.play();
      mediaElements.forEach(m => m.play().catch(() => {}));
      playOverlay.style.opacity = "0";
      playOverlay.style.pointerEvents = "none";
      isPlaying = true;
    } else {
      tl.pause();
      mediaElements.forEach(m => m.pause());
      playOverlay.style.opacity = "1";
      playOverlay.style.pointerEvents = "auto";
      isPlaying = false;
    }
  }

  playOverlay.addEventListener("click", togglePlay);
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
      e.preventDefault();
      togglePlay();
    }
  });

  if (tl) {
    tl.eventCallback("onComplete", () => {
      isPlaying = false;
      playOverlay.style.opacity = "1";
      playOverlay.style.pointerEvents = "auto";
    });
  }
})();
```

