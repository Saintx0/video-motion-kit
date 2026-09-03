# 高频动效配方（GSAP，即抄即用）

> **域声明**：管：GSAP 动效配方(count-up/waterfall 入场/金句强调/staged reveal/运镜缓动)。不管：骨架结构与坑(→scene-skeletons.md)、转场选型(→transitions-taxonomy.md)


> 对应 SKILL.md 动效预算表 #2~#5。全部 transform/opacity-only（seek-safe、确定性）：
> 禁 Date.now / Math.random、禁改 layout 属性（left/top/width）做动画、禁 filter 与 opacity
> 同 tween 同元素（headless 合成 bug）。

## §count-up（预算 #4：数字一律 count-up）

```js
function countText(sel, from, to, startAt, dur, fmt) {
  var el = document.querySelector(sel), proxy = { v: from };
  tl.set(el, { autoAlpha: 1 }, 0);
  tl.to(proxy, {
    v: to, duration: dur, ease: "power1.inOut",
    onUpdate: function () { el.textContent = fmt ? fmt(proxy.v) : Math.round(proxy.v).toLocaleString(); }
  }, startAt);
}
/* 用法：与容器 reveal 同拍——容器进场的同时数字开始跳 */
countText("#s2-num", 0, 23771, 7.2, 1.3);                       // 整数千分位
countText("#s4-num", 0, 6.5, 13.2, 1.1, function (n) { return n.toFixed(1); });  // 一位小数
```

规则：`tabular-nums` 必挂（否则跳动时宽度抖）；时长 1~1.5s；ease 用 `power1.inOut`
（快起缓收），别用弹跳；数字落定帧正好是强调动作（.hl 变色/金线）的触发帧——**落定即强调**。
落定 tick（v2 实测）：末拍加微缩回弹，数字有"砸定"手感（数字元素须 inline-block + origin left bottom）：

```js
tl.fromTo(el, { scale: 1.05 }, { scale: 1, duration: 0.22, ease: "power2.out", immediateRender: false }, startAt + dur - 0.06);
```

## §waterfall entry（预算 #2：错峰进场）

按 weight 分档（参数出自 cut-the-curve §6），下一元素在上一元素落定前 1~2 帧起跑，
**是一个波，不是排队**：

```js
function waterfall(sel, startAt, dir) {
  dir = dir || 60;                                    // Y 轴来自下方
  document.querySelectorAll(sel).forEach(function (el, i) {
    var heavy = el.dataset.w === "heavy", light = el.dataset.w === "light";
    var dy  = heavy ? 72 : light ? 40 : 50;
    var dur = heavy ? .19 : light ? .12 : .15;
    tl.fromTo(el, { y: dy, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: dur, ease: "power4.out", immediateRender: false },
      startAt + i * 0.055);                           // 重叠前进：gap < 单项时长
  });
}
/* 用法：<h2 data-w="heavy">、<p>、<div data-w="light"> 依次标注 */
waterfall("#s1 .copy > *", 0.3);
```

规则：一组 cascade 总时长 ≤0.5s（8+ 元素收紧 gap）；入场方向全片统一（默认从下）；
opacity 必须 binary 0→1（用 fromTo 的 autoAlpha 0→1 即可，**不要**长淡入）。

**标题级升级入场**（v2 实测，用于 headline）：纯位移太朴素，用"从虚到实 + 微缩收紧"——
blur 从 10px 归零 + scale 1.05→1（origin left bottom），**禁用 letterSpacing tween**（layout 属性，
逐帧捕获取整抖动，check error）：

```js
tl.set("#head", { scale: 1.05, transformOrigin: "left bottom" }, 0);
tl.to("#head", { autoAlpha: 1, duration: 0.12, ease: "none", immediateRender: false }, t);
tl.to("#head", { y: 0, filter: "blur(0px)", scale: 1, duration: 0.34, ease: "power3.out", immediateRender: false }, t);
tl.set("#head", { clearProps: "filter" }, t + 0.7);   /* 用完即清，防 filter 残留影响后续合成 */
```

## §camera-with-intent 变体（预算 #1）

**运镜缓动（20260829 深化，替代 ease:none）**：`web.dev`：「linear motion feels robotic and unnatural」——
6 秒匀速滑动=数控机床感。真实推轨有**起手加速、收手减速**（Disney 十二原则 Slow In/Out 同源）。
用 GSAP 内置 SlowMo（需加载 EasePack）：`ease: "slow(0.75, 0.5, false)"` = 75% 线性主段 +
前后各 12.5% 平滑加减速——「起手-匀速-收手」的推轨速度曲线，单 tween 无重叠坑。

与「禁变速呼吸」的区分：motion-doctrine 禁的是**往复循环**（idle 呼吸）；SlowMo 是**单方向**的
起手/收手（推轨操作员的物理惯性），不往复、不循环——合法且必要。

接入三步：①页面加载 EasePack：`<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/EasePack.min.js"></script>`
（gsap 之后）；②KB tween 的 ease 改 `slow(0.75, 0.5, false)`；③进度线/数据条等信息性运动**保持 none**
（信息读数匀速是对的，只有摄影机运动要惯性）。

```js
/* 基础缓推：照片主角场默认 */
tl.fromTo("#ph img", { scale: 1.06 }, { scale: 1.13, duration: D, ease: "slow(0.75, 0.5, false)", immediateRender: false }, T0);
/* 焦点行进：wide → 推向主体（transformOrigin 从画面中央移向主体位置） */
tl.fromTo("#ph img", { scale: 1.04, transformOrigin: "50% 50%" },
                      { scale: 1.22, transformOrigin: "62% 38%", duration: D, ease: "slow(0.75, 0.5, false)", immediateRender: false }, T0);
/* 横移版：微 zoom + x 平移，用于宽幅照片/横屏 */
tl.fromTo("#ph img", { scale: 1.10, x: 0 }, { scale: 1.16, x: -60, duration: D, ease: "slow(0.75, 0.5, false)", immediateRender: false }, T0);
```

规则：缓动一律 SlowMo（`slow(0.75, 0.5, false)`，需 EasePack；起手加速→匀速→收手减速，ease:none 匀速=数控感）；幅度 6%~13%，超出变"推猛了"；
一行只挂一个——照片层是唯一的持续运动载体，别再给文字加漂移。

## §金句强调（预算 #5）

```js
/* 关键词变色 + 金线 draw，落定帧触发 */
tl.to("#s1-head .hl", { color: "#D8B45A", duration: .25, ease: "power2.out" }, landT);
tl.fromTo("#s11-line", { scaleX: 0 }, { scaleX: 1, duration: .5, ease: "power3.inOut",
          transformOrigin: "left center", immediateRender: false }, landT + .1);
/* 圆点钉：在数据/关键词旁钉一个金色点，scale 弹入 */
tl.fromTo("#s2-pin", { scale: 0 }, { scale: 1, duration: .3, ease: "back.out(1.6)", immediateRender: false }, landT);
```

规则：一部片强调动作 ≤2 种并重复；`back.out` 只许 1.4~1.7（entry overshoot），
禁 `bounce/elastic`。

## §staged reveal 节拍（预算 #3：场内持续运动的主力）

一场 ≥5s 时，把信息拆成 2~3 拍放出，**每 1.5~2.5s 画面获得一份新信息**：

```
t=0.3   第一拍：kicker + headline 进场（waterfall）
t=2.2   第二拍：数字容器进场 + count-up（或 facts chip 组错峰）
t=4.4   第三拍：结论行/强调（.hl 变色 + 金线）
```

节拍表写进分镜（G1 的动效标注列），写码时照表执行。两拍之间的空档由照片 KB 填——
这就是"任意 0.5s 窗口画面必有变化"的实现方式。

## §v3 补充配方（web 前端玩法转译，20260829 pilot v3 全部渲染验证）

**词块遮罩升起**（headline 的 SplitText 玩法，替代整块淡入）：HTML 手写词块
`<span class="msk"><span class="ch">美网</span></span>`（.msk=inline-block overflow:hidden，.ch=inline-block），
初始 `tl.set(".ch",{y:"112%"},0)`，入场 `tl.to(".ch",{y:"0%",duration:.42,ease:"power3.out",stagger:.08},t)`。
注意：容器 text-shadow 会被 mask 裁掉——标题可读性交给 scrim+grade，不用 shadow。
**clip-path 揭示**（标签/卡片）：`tl.set(el,{y:30,clipPath:"inset(-8% 100% -8% 0)"},0)` →
`tl.to(el,{y:0,clipPath:"inset(-8% 0% -8% 0)",duration:.42,ease:"power3.out"},t)`（上下 -8% 防裁 text-shadow 边）。
**3D 翻转入场**（卡片）：父容器 `perspective:1200px`，`tl.set(card,{y:64,rotationY:-12},0)` →
`tl.to(card,{y:0,rotationY:0,duration:.46,ease:"power3.out"},t)`。
**数字同步进度条**：count-up 同拍同长画一条 4px 金色渐变条（scaleX 0→1, power1.inOut）——数据可视化感。
**贯穿进度线**（全片链接感载体）：#root 直下一条底部 2px 金线（z-index 60），
`tl.to("#pline-fill",{scaleX:1,duration:总长,ease:"none"},0)` + 每条接缝一个节点 `back.out(1.7)` 亮起
（left = cut/总长×100%）。一条线把所有场串成"同一部片"。

**视差 cut-the-curve（接缝链接感升级）**：world 层不再原地淡出硬切——照片（慢层）与文字（快层）
同向流动、速度分层：

```js
tl.to(oldWorld, { opacity:0, x:-70, duration:.33, ease:"power2.in" }, CUT-0.33);  /* 慢层：±70px */
tl.to(oldHero,  { x:-130, filter:"blur(8px)", duration:.33, ease:"power4.in" }, CUT-0.33); /* 快层：±130px */
tl.set(newClip,{autoAlpha:1},CUT);
tl.to(newWorld, { x:0, opacity:1, duration:.34, ease:"power2.out" }, CUT);        /* 新世界从反侧跟进 */
tl.set(newHero,{x:130,filter:"blur(8px)"},CUT);
tl.to(newHero,  { x:0, filter:"blur(0px)", duration:.36, ease:"power4.out" }, CUT);
```

前提：world 容器必须 `position:absolute; inset:0`（见坑表 static 盒条目）。
垂直版：world y ∓160、hero y ∓400（0.21×1920）。

**停留保底规则**（文献升级版，依据 aesthetic-research.md §4 屏读速率眼动研究）：
显示时长 ≥ **max(字数 ÷ 5 字每秒, 1.3s)**——12 字文案需 2.4s，只给 1.3s 就是「看懂了但没记住」
（快屏显文本损害回忆与记忆编码，已有眼动实证）。数字组以 **count-up 落定**起算。
分镜拍点表排完逐组按公式自查，排不下就加场长——加时间永远好过删停留。

**最短动效时长 120ms**（人因研究：<100ms 视觉读作闪跳 glitch，NN/g）——轻元素 0.13s 是下限，不再缩短。
**入场 ≤500ms**（NN/g：400~500ms 仅限大位移）；同帧只启动一个显著动效，错峰 ≥0.3s（显著性竞争）。

## §缓动性格分配（20260829 coffee-ritual 实测——"僵硬"的解药）

入场不再千篇一律 power4.out——按元素"重量"分配缓动性格，全片 4 档统一（分镜表标注）：

| 性格 | 适用 | ease / 时长 |
|------|------|-------------|
| 重（沉稳） | 卡片、board、大数字容器、row 组 | power3.out · 0.42~0.46s |
| 中（标准） | kicker、headline 词块、tag 揭示 | power3.out · 0.34~0.42s |
| 轻（轻快） | chip、facts、eyebrow、收尾 kicker | expo.out · 0.13~0.18s |
| 强调（弹性） | 进度线节点、数字 tick | back.out(1.7) · 0.3s / power2.out · 0.22s |

入场次序 = 阅读次序（kicker→主体→辅助），间隔按阅读时间排，不是均匀 stagger。

## §接缝节奏（缝也是节奏）

接缝时长全片等长 = 节拍器感。按叙事意图变化（coffee-ritual 实测）：**快缝 0.26/0.28s**（信息密集段之间，
提速感）、**标准缝 0.36s**（章节过渡，喘一口）、**慢缝 0.56s+**（收尾抵达，长呼吸）。一部片 ≤3 档，接缝表写进分镜。

## §eyebrow HUD（链接感第二载体）

顶部常驻栏目条（top:12~14%, left:8%），每场一段文字，换场时 clip 横扫换字：

```js
/* .h 必须带深色底衬（照片亮部上金色小字对比不足 3:1，check 会抓） */
tl.set("#hud-1",{clipPath:"inset(-10% -8% -10% 0)"},0);           /* 全开 */
tl.set("#hud-2",{clipPath:"inset(-10% 0% -10% 100%)"},0);         /* 右全裁 */
function hudSwap(oldSel,newSel,t){
  tl.to(oldSel,{clipPath:"inset(-10% 0% -10% 100%)",duration:.24,ease:"power3.in"},t);
  tl.to(newSel,{clipPath:"inset(-10% 0% -10% 0)",duration:.26,ease:"power3.out",immediateRender:false},t+0.26);
}
```

坑：容器若为 absolute 无宽父级，**不能加 overflow:hidden**（absolute 子不参与 shrink-to-fit，
父宽=0，子元素全被裁——探针实测 width:0）。揭示靠子级 clipPath 即可。

## §动效配合原则（20260829 tea-leaf 实测——「时间差/配合不好」的解药）

动效不是各自排队的独立事件，元素之间要有**呼应**：

| 原则 | 规则 | 例 |
|------|------|----|
| 因果紧随 | 结果动作在原因动作**落定后 ≤0.3s** 内启动 | 印章（落款）跟主体文字落定 +0.2s，不许独自中登场 |
| 同组同拍 | 附属于某容器的元素**与容器同拍**或紧随 +0.4s | 色片从属「六大茶类」格 → 格子升起后 0.9s 内从格位方向滑入位 |
| 中段揭示 | 长过程动画（环扫/进度）的**标注词在中段淡入**，不等结束 | 环扫到 50% 时中央词出现 |
| 聚拢-长出 | 平滑变体 C：旧内容向屏心收缩沉没（transformOrigin 指向中心），新内容自中心长出 | bento 四格聚拢 → 环长出（tea S2→S3） |

排拍点时的自查：每个动效问「它在回应谁？」——答不出呼应关系的独立动效，要么并入同拍，要么删。

## §glyph-morph（字符级物理重组蜕变 / 数据平滑蜕变）

> 解决场景：总价（如 `¥ 9,980`）到折合单价（如 `¥ 99.8 / 月`）或大数字到小数字换算时的生硬切场/暴力倒数。
> 核心法则：**同世界原位字符重组**——容器与货币符号空间绝对锁定，逗号向内折叠消失，数字平滑左移，小数点破土生长，末尾0缩回，单位顺滑展开。

```html
<div class="price-display">
  <span class="currency">¥</span>
  <div class="price-digits">
    <span class="digit d-num" id="d-1">9</span>
    <span class="digit d-comma" id="d-comma">,</span>
    <span class="digit d-num" id="d-2">9</span>
    <span class="digit d-dot" id="d-dot">.</span>
    <span class="digit d-num" id="d-3">8</span>
    <span class="digit d-zero" id="d-0">0</span>
  </div>
  <span class="price-unit" id="d-unit">/ 月</span>
</div>
```

```css
.price-display { display:flex; align-items:baseline; }
.currency { font-size:56px; font-weight:700; color:var(--gold); opacity:.9; margin-right:8px; }
.price-digits {
  display:inline-flex; align-items:baseline;
  font-family:"Bahnschrift","Segoe UI",sans-serif;
  font-size:164px; font-weight:800; line-height:.95; letter-spacing:-.02em;
  color:#F5F9FC; font-variant-numeric:tabular-nums;
  text-shadow:0 6px 28px rgba(0,0,0,0.7);
}
.digit { display:inline-block; overflow:hidden; text-align:center; will-change:transform, opacity, width; }
.d-num { width:88px; }
.d-comma { width:34px; transform-origin:center bottom; }
.d-dot { width:0px; opacity:0; transform:scale(0); transform-origin:center bottom; color:var(--gold); }
.d-zero { width:88px; transform-origin:center bottom; }
.price-unit {
  font-size:42px; color:#8BA6B8; font-weight:600; margin-left:12px;
  opacity:0; transform:translateX(24px); display:inline-block;
}
```

```js
/* GSAP 字符级重组编排 */
// 1. 逗号向内折叠消失
tl.to("#d-comma", { width: 0, opacity: 0, scale: 0, duration: 0.45, ease: "power2.inOut" }, t);

// 2. 小数点在字符之间破土生长出 (弹性微动)
tl.to("#d-dot", { width: 34, opacity: 1, scale: 1, duration: 0.5, ease: "back.out(2.2)" }, t + 0.2);

// 3. 末尾 0 优雅缩回消散
tl.to("#d-0", { width: 0, opacity: 0, scale: 0, duration: 0.45, ease: "power2.inOut" }, t + 0.15);

// 4. 剩余数字（99.8）平滑渐变为强调金光
tl.to([".price-digits", "#d-1", "#d-2", "#d-dot", "#d-3"], {
  color: "#E2C775",
  textShadow: "0 0 24px rgba(226, 199, 117, 0.65), 0 6px 28px rgba(0,0,0,0.7)",
  duration: 0.6, ease: "power2.out"
}, t + 0.2);

// 5. 单位从右侧自然滑出展开
tl.to("#d-unit", { opacity: 1, x: 0, duration: 0.5, ease: "back.out(1.5)" }, t + 0.5);
```

## §六类差异化文字入场动效阵列（20260901 实测——杜绝部部同质 mask 遮罩）

> 解决问题：多场景千篇一律使用 `.msk .ch` 从下往上推入导致的单调呆板与 PPT 感。
> 每部片必须保证 6 场景使用 ≥4 种完全不同的文字入场动效语法：

| 动效类型 | 语法与属性 | 适用场景 | 质感 |
|---|---|---|---|
| **1. 景深模糊凝聚 (Rack-Focus Bloom)** | `filter: blur(14px) -> blur(0px)`, `scale: 1.08 -> 1`, `letterSpacing: 0.18em -> 0.02em` | S1 序幕 / 诗性大景 | 电影大片片头感 |
| **2. 双向对冲与发丝切开 (Dual-Axis Slide)** | Line 1 `x: -60 -> 0` + Line 2 `x: +60 -> 0` + 发丝线 `scaleX: 0 -> 1` | S2 自由 / 对比场 | 动感冲撞与现代张力 |
| **3. 水平几何切片擦除 (Clip-path Wipe)** | `clipPath: inset(0 100% 0 0) -> inset(0 0% 0 0)` | S3 生态 / 数据场 | 科技精密与干净利落 |
| **4. 3D 空间透视翻牌 (3D Perspective Flip)** | 父级 `perspective: 1200px`，标题 `rotateX: 70deg -> 0deg`, `transformOrigin: top center` | S4 新品 / 封套亮相 | 工业金属铭牌翻转 |
| **5. 巨幕数字翻滚与槽位流体注入 (Glyph Metric Roll & Fill)** | 数字字符快速滚动 + 底部刻度槽 `scaleX: 0 -> 1` | S5 定价 / 价值解析 | 瑞士大字报转播感 |
| **6. 光环膨胀与字符向心收敛 (Halo Inward Convergence)** | 光环 `scale: 0.3 -> 1.0` + 文字 `scale: 1.25 -> 1.0`, `letterSpacing: 0.25em -> 0.04em` | S6 终章 / 品牌收尾 | 仪式感与终章定格 |

## §focus-relay（视线接力与动量传递——根治 PPT 离散感）

> **原理**：PPT 动效让观众感觉生硬，是因为每个场景都在“重新洗牌”，视线在切场后到处乱晃。
> 顶级影视动效的核心是**视线落点守恒（Gaze Conservation）**：上一场景末尾的视线焦点，直接成为下一场景第一动作的发起原点。

```js
/* 视线接力执行步骤：
   1. 上一场景末尾 0.4s：关键焦点元素（如右侧关键数据）进行动量蓄能（微缩放或光芒闪过）；
   2. 下一场景第 0 帧：新场景的入场动画从该焦点的屏幕物理坐标处发起（如自锚点扩散或沿同轴向发射）。
*/
function setupFocusRelay(tl, exitFocalEl, enterFocalEl, seamTime) {
  // Step 1: 蓄能准备
  tl.to(exitFocalEl, {
    scale: 1.08,
    filter: "brightness(1.3)",
    duration: 0.35,
    ease: "power2.in"
  }, seamTime - 0.35);

  // Step 2: 动量释放（新场景首元素从同一空间锚点爆发展开）
  tl.fromTo(enterFocalEl, {
    scale: 0.7,
    opacity: 0
  }, {
    scale: 1.0,
    opacity: 1,
    duration: 0.5,
    ease: "back.out(1.4)"
  }, seamTime);
}
```

## §chiaroscuro-focus（明暗调光引导——消灭全员站桩抢戏）

> **原理**：同屏存在多个卡片/图表要素时，如果全部以 100% 亮度和不透明度展示，信息就会互搏成一片白噪音（PPT 的典型病症）。
> 采用文艺复兴时期的**明暗对照法（Chiaroscuro）**：摄影机聚焦当前叙述的局部，非焦点元素自动退居幕后（降暗 + 景深微虚化）。

```js
/* 明暗调光调度器：激活 activeId，沉降 其余 siblings */
function focusCard(tl, activeSelector, allSelector, atTime) {
  // 1. 活跃卡片高亮突起
  tl.to(activeSelector, {
    opacity: 1.0,
    filter: "blur(0px) brightness(1.05)",
    scale: 1.02,
    zIndex: 10,
    duration: 0.45,
    ease: "power2.out"
  }, atTime);

  // 2. 其余兄弟卡片柔和沉降
  tl.to(allSelector + ":not(" + activeSelector + ")", {
    opacity: 0.35,
    filter: "blur(2px) brightness(0.75)",
    scale: 0.98,
    zIndex: 1,
    duration: 0.45,
    ease: "power2.out"
  }, atTime);
}

/* 用法：解说 S7 节点 2 时 */
focusCard(tl, "#s7-n2", ".flow-node", 25.3);
```

## §rack-focus（电影级动态拉焦与景深转移）

> **原理**：真实电影摄影机在叙事切换时，会转动跟焦环（Follow Focus），使背景焦外虚化、前景锐化，或反之。
> CSS 与 GSAP 原生支持这一物理光学特性，通过滤镜矩阵与尺寸缩放联动，彻底打破“网页全屏均处于同一平截头体焦平面”的死板感。

```js
/* 动态拉焦组件：从 fromEl 转移焦距到 toEl */
function rackFocus(tl, fromSelector, toSelector, atTime, duration = 0.7) {
  // 1. 原焦点元素：失焦、边缘漫射虚化、明度微降
  tl.to(fromSelector, {
    filter: "blur(8px) brightness(0.8)",
    opacity: 0.45,
    scale: 0.98,
    duration: duration,
    ease: "power2.inOut"
  }, atTime);

  // 2. 新焦点元素：合焦锐化、高光浮现、立体突起
  tl.to(toSelector, {
    filter: "blur(0px) brightness(1.0)",
    opacity: 1.0,
    scale: 1.0,
    duration: duration,
    ease: "power2.inOut"
  }, atTime);
}

/* 用法示例：S2 视频背景在第 8.0s 解说数据时，背景视频拉焦虚化，前景 HUD 卡片瞬间锐利合焦 */
rackFocus(tl, "#s2-bg-video", "#s2-data-board", 8.0, 0.8);
```

## §layered-parallax（三层物理视差景深阵列）

> **原理**：眼睛感知三维空间的核心依据是**运动视差（Motion Parallax）**——距离镜头近的物体位移速度快，距离远的物体位移速度慢。
> 将任何单场景拆分为三层独立景深，主时间轴一个 tween 驱动，画面即拥有电影立体的空间纵深。

```html
<!-- 三层景深 DOM 架构 -->
<div class="parallax-scene">
  <div class="layer-far" id="p-far">...远景星云/环境纹理(0.4x速率)...</div>
  <div class="layer-mid" id="p-mid">...中景主体卡片/大图(1.0x速率)...</div>
  <div class="layer-near" id="p-near">...前景漂浮微粒/光晕(1.3x速率)...</div>
</div>
```

```js
/* 视差阵列协同驱动：主镜头平移 distance 像素 */
function driveParallax(tl, distance, atTime, duration, ease = "power2.out") {
  // 远景缓退（0.4x 动量）
  tl.to(".layer-far", { y: distance * 0.4, duration, ease }, atTime);
  // 中景真实机位（1.0x 动量）
  tl.to(".layer-mid", { y: distance * 1.0, duration, ease }, atTime);
  // 前景近镜头高速掠过（1.35x 动量 + 景深微模糊）
  tl.to(".layer-near", { y: distance * 1.35, duration, ease }, atTime);
}
```

## §禁用清单（AI 味动效，design-motion-principles audit 会抓）

idle 呼吸/漂浮/发光脉冲、无因处的方向翻转、每个元素各配一套 ease、
排队式入场（上一项落定下一项才起）、bounce/elastic、连续 3 场同构图同入场编排、
**全片所有场景使用同一种文字入场动效（如全部从下往上 mask 升起）**。
