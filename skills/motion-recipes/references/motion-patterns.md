# 高频动效配方（GSAP，即抄即用）

> **域声明**：管：GSAP 动效配方(count-up/waterfall 入场/金句强调/staged reveal/运镜缓动/hold 期 ambient/时长与曲线体系)。不管：骨架结构与坑(→scene-skeletons.md)、转场选型(→transitions.md)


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

规则：`tabular-nums` 必挂（否则跳动时宽度抖）；时长 0.8~1.2s（大数字/大跨度可到 1.5s）；ease 用 `power1.inOut`
（快起缓收），别用弹跳；**单位锚定（20260906 外部研究 V8）**：¥/%/亿与千分位符号做成独立 span 不参与
滚动——数字滚、单位不滚才专业；数字落定帧正好是强调动作（.hl 变色/金线）的触发帧——**落定即强调**。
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

**stagger 非均匀化三件套（20260906 外部研究 T7——"整齐=机器人"的解药，X3 反模式）**：
均匀步长 stagger（透明度线性等差）本身就是 PPT 症状。stagger 的本质是**时间分布曲线**，三个旋钮：

- **总量锁定**：一组 cascade 总展幅 ≤ 单元素时长的 **40-60%**（最后一个元素在前一个完成过半时必已起跑）；
- **分布起点**：横向列表 from:start、网格 from:center/edges、放射组换着来——GSAP
  `stagger:{ each:.06, from:"center", grid:"auto" }`；同向 stagger 连用 2 场以上就轮换方向/起点（横向→纵向→中心）；
- **对 BGM**：stagger 间距取八分音符（60/BPM/2）的 0.5-1 倍——音乐在放，元素排点跟着节拍微摆。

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

**Ken Burns 纪律（20260906 外部研究 C2）**：最保守有效的运镜是 **pan+zoom 复合**（单轴运镜
最像 PPT 自带动画——上方"横移版"已复合，正确）；相邻镜头交替 pan 方向、混用推拉——
**同向运镜连发等于没有运镜**（X5）；单镜平移 ≤ 画面 10%。

**运镜注意力税（X11）**：一镜只有一个主动运动源；每个运镜必须能回答"这个运动在揭示什么"；
**推镜头全片占比 <40%**。晕动红线：连续视差速率差 >0.7 禁（见 §layered-parallax 安全带）。

## §手持微晃（20260906 外部研究 C4——"有人在拍"的生理感）

多倍频平滑噪声注入 x/y/rot 三通道、**异相位**（纯随机=数学味，要叠加 2-3 个不同频率的正弦）。
**只在 >2s 的镜头用**；参数分档：阅读帧 2-5px + 0.05-0.15°，空镜 5-15px + 0.1-0.5°；
**正文阅读/数据/code 帧必须收敛到 0**（晃动消耗阅读注意力）。低频段用 SlowMo 路径即可实现，
高频段可挂 `assets/canvas-kit.js` 的 noise（draw(t) 纯函数保确定性）。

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

**Overshoot 纪律（20260906 外部研究 T6——"廉价弹簧感"的解药）**：过冲是香料不是主菜——
**每场景最多 1 个主体元素**用 overshoot，回弹 1 次封顶；连续两个元素 back.out 即开始廉价
（flyosity：API 默认弹簧教坏了整整一代开发者）；**色彩/透明度动画永不 overshoot**
（M3 官方立场：颜色"弹"一下 = bug 观感）；全片至多 1 处强过冲（>2.0，如 glyph-morph 小数点破土 2.2 的实测特例）。

## §staged reveal 节拍（预算 #3：场内持续运动的主力）

一场 ≥5s 时，把信息拆成 2~3 拍放出，**每 1.5~2.5s 画面获得一份新信息**：

```
t=0.3   第一拍：kicker + headline 进场（waterfall）
t=2.2   第二拍：数字容器进场 + count-up（或 facts chip 组错峰）
t=4.4   第三拍：结论行/强调（.hl 变色 + 金线）
```

节拍表写进分镜（G1 的动效标注列），写码时照表执行。两拍之间的空档由照片 KB 填——
这就是"任意 0.5s 窗口画面必有变化"的实现方式。

**重叠启动（20260906 外部研究 T8）**：下一拍在上一拍完成 30-50% 时启动（GSAP 位置参数 `"-=0.3"`
或 `"<25%"`）——"等上一项做完再做下一项"是 MD1 明文禁止项；场景切换时旧场出场与新场入场重叠
50-70%（2-6 帧），转场期双场同渲。

**节奏与呼吸（20260906 外部研究 T9——pacing 是变化不是速度）**：**每 3-5s 一个运动重音**；
连续 2-3 个快重音（≤0.5s）后安排 ≥1.5s 慢段落；入场动画只占场景开头 **15-25%**、结尾留 **10-15%**
纯 settle/ambient；中段 ≥1 处 ≥1s 无新动作呼吸位。**重音加密是 X7 反模式**（每 1s 一个"重音"=
没有重音；NN/g：越高频越短越含蓄）。"每秒都切"和静帧同样麻木。

## §v3 补充配方（web 前端玩法转译，20260829 pilot v3 全部渲染验证）

**词块遮罩升起**（headline 的 SplitText 玩法，替代整块淡入）：HTML 手写词块
`<span class="msk"><span class="ch">美网</span></span>`（.msk=inline-block overflow:hidden，.ch=inline-block），
初始 `tl.set(".ch",{y:"112%"},0)`，入场 `tl.to(".ch",{y:"0%",duration:.42,ease:"power3.out",stagger:.08},t)`。
注意：容器 text-shadow 会被 mask 裁掉——标题可读性交给 scrim+grade，不用 shadow。
**层级与参数（20260906 外部研究 V6）**：文字揭示按**整块→行→词→字**逐级细化——行级 stagger
0.08-0.15s、字级 0.02-0.04s；强调靠对比（关键词换字重/换色/放大，其余不动）——可变字体是 web 独有优势。
GSAP SplitText（3.13 起全插件免费）可替代手写 `.msk/.ch`，自带 lines/words/chars + masking。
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
同帧只启动一个显著动效，错峰 ≥0.3s（显著性竞争）。

**分层时长体系（20260906 外部研究 T1 修订——UI 时长是下限不是标准）**：观众是被动注意，
UI 的 200-500ms 在视频语境呈神经质，**视频同位运动 ×1.5-2**。按角色取值（与下方性格四档对应）：
微反馈/轻元素 100-180ms；**主体入场 400-800ms（含 settle）**；**出场比入场短 20-30%**（果断离场）；
同屏位移 250-500ms；缩放强调 300-600ms；转场带 400-800ms；场景级 3-6s（重音 1.5-2.5s、复杂图表 6-10s，
对齐影视 ASL 2-3s）。**全场 uniform 时长 + 单曲线 = X2 反模式**（无层级无角色无重音）。

## §缓动性格分配（20260829 coffee-ritual 实测——"僵硬"的解药）

入场不再千篇一律 power4.out——按元素"重量"分配缓动性格，全片 4 档统一（分镜表标注）：

| 性格 | 适用 | ease / 时长 |
|------|------|-------------|
| 重（沉稳） | 卡片、board、大数字容器、row 组 | power3.out · 0.42~0.46s |
| 中（标准） | kicker、headline 词块、tag 揭示 | power3.out · 0.34~0.42s |
| 轻（轻快） | chip、facts、eyebrow、收尾 kicker | expo.out · 0.13~0.18s |
| 强调（弹性） | 进度线节点、数字 tick | back.out(1.7) · 0.3s / power2.out · 0.22s |

入场次序 = 阅读次序（kicker→主体→辅助），间隔按阅读时间排，不是均匀 stagger。

## §预备与跟随（20260906 外部研究 T4/T5——迪士尼十二原则的视频转译）

**预备（Anticipation）**：主行程前先反向蓄力再释放——"机械滑入"变"有生命动作"的最小改动。
反向位移 ≈ 主行程 **8-12%**，预备段占总时长 **15-25%**。GSAP 两拍写法（主行程向左则先 +）：

```js
tl.to(el, { x: "+=14", duration: 0.12, ease: "power2.in" }, t);        // ① 反向蓄力（8-12% 行程）
tl.to(el, { x: 0, duration: 0.55, ease: "back.out(1.4)" }, t + 0.12);  // ② 释放 + 微过冲
```

只给主体元素（每场景 1 处，与 overshoot 纪律同账户）；辅助件也用预备 = 滥用。

**跟随（Follow-through / Secondary motion）**：主体停了，附属件还在动——附属件延后 **80-200ms**
（2-4 帧）、幅度为主体的 **30-60%**、阻尼更低（弹性更大）。典型：卡片落定后卡内 chip 组多弹 0.1-0.2s、
标题词块落定后下划线多荡半拍。"所有子元素同时静止"是 dead frames 的近亲（T5 判定点）。

**曲线按角色分配（20260906 外部研究 T2）**：性格分档管"轻重"，角色曲线管"方向"——
入场/出场/位移/强调各有专属曲线，"每个元素都是 ease-out"等价于每句话都是降调：

| 角色 | bezier 基准 | GSAP 同族 |
|------|--------|------|
| 入场 | `cubic-bezier(0.05,0.7,0.1,1)` | power3.out 族 |
| 出场 | `cubic-bezier(0.3,0,1,1)`（果断离场） | power2.in 族 |
| 同屏位移 | `cubic-bezier(0.4,0,0.2,1)`（standard） | power2.inOut 族 |
| 缩放/大变换 | `cubic-bezier(0.2,0,0,1)`（emphasized） | power3.inOut 族 |
| 线性 | ease:none | **只给**进度条、匀速镜头漂移、数值计数器 |

GSAP 用户把 bezier 表映射为 power 系即可——关键是**角色分工存在**，不是死记贝塞尔。
触觉/开关类元素用 ease-in 起步（物理仿真证明 ease-out 让它"软塌"）。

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

## §两种文字节奏：字幕式 vs 图形式（20260906 外部研究 V7）

| | 字幕式（跟读） | 图形式（演出） |
|---|---|---|
| 语义 | 观众在读 | 观众在看 |
| 节拍 | 锚定 SRT/旁白节奏 | 按音乐拍点/重音进出 |
| 手法 | 逐词小位移、平滑 clip | mask reveal + 缩放 + 强调 |
| 每屏 | 3-6s 多行 | 1-2s 少字 |

**交叉混用是常见病**：字幕式文字大幅飞入打断跟读、图形式大字缓慢 fade 没有节拍。
一场之内选定一种语法：口播跟读行走字幕式（配 jtxvideo SRT），大字报/金句走图形式。

## §on twos（分层拍率——代码视频独有的低廉风格化武器，E7 配方）

帧率哲学与分流规则见 design-language §8。GSAP 时间轴默认 on ones（每帧新画面）；
**on twos**（画面 2 帧一换）制造手绘式打点顿挫。GSAP 惯用法 = steps() 缓动保持帧：

```js
/* on twos@30fps：0.5s 内分 7~8 个保持段（每段 ≈2 帧） */
tl.to(el, { x: -60, duration: 0.5, ease: "steps(8)" }, t);
/* 通用式：steps(Math.round(duration * fps / 2)) */
```

高级用法是**分层拍率**：相机/KB 保持 on ones（平滑运镜）+ 前景主体 on twos（顿挫）+
文字 mask reveal 保持 on ones——比全片 on twos 更有设计感。⚠ 首个使用项目渲染实测后回写坑表。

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
/* 明暗调光调度器：激活 activeId，沉降 其余 siblings（filter 与 opacity 分 tween——铁律） */
function focusCard(tl, activeSelector, allSelector, atTime) {
  // 1. 活跃卡片高亮突起
  tl.to(activeSelector, {
    filter: "blur(0px) brightness(1.05)",
    scale: 1.02,
    zIndex: 10,
    duration: 0.45,
    ease: "power2.out"
  }, atTime);
  tl.to(activeSelector, { opacity: 1.0, duration: 0.45, ease: "power2.out" }, atTime);

  // 2. 其余兄弟卡片柔和沉降
  tl.to(allSelector + ":not(" + activeSelector + ")", {
    filter: "blur(2px) brightness(0.75)",
    scale: 0.98,
    zIndex: 1,
    duration: 0.45,
    ease: "power2.out"
  }, atTime);
  tl.to(allSelector + ":not(" + activeSelector + ")", { opacity: 0.35, duration: 0.45, ease: "power2.out" }, atTime);
}
/* 用法：解说 S7 节点 2 时 */
focusCard(tl, "#s7-n2", ".flow-node", 25.3);
```
> 性能注记：兄弟卡片多时（>4 张）沉降 blur 建议改预烘焙双层交叉淡化（见 §rack-focus 性能红线）——
> 明暗调光的高频切换场景里，逐帧 blur 是吞吐杀手。

## §rack-focus（电影级动态拉焦与景深转移）

> **原理**：真实电影摄影机在叙事切换时，会转动跟焦环（Follow Focus），使背景焦外虚化、前景锐化，或反之。
> CSS 与 GSAP 可以模拟这一物理光学特性，彻底打破"网页全屏均处于同一平截头体焦平面"的死板感。

⚠ **性能红线（20260906 外部研究 C7/X10——渲染耗时爆炸的头号来源）**：blur 代价 ≈ 面积×半径，
**逐帧插值 blur 半径是最贵的写法**——输出质量不降但渲染吞吐暴跌。大面积景深一律**预烘焙**：
sharp 层 + 静态 blur 层（CSS 一次性声明，不参与逐帧插值），拉焦 = 两层 **opacity 交叉淡化**（0.3-0.8s）+ 轻 scale。
静态 blur 2-8px（>12px 丢轮廓）。本仓库铁律另规定：**filter 与 opacity 禁同一 tween**（headless 合成 bug）。

```html
<!-- 预烘焙两层结构：sharp 与 blur 各一份（blur 是 CSS 静态声明，渲染零逐帧成本） -->
<div class="ph">
  <img id="s2-sharp" src="a.jpg">
  <img id="s2-blur" class="pre-blur" src="a.jpg" style="opacity:0">
</div>
```
```css
.pre-blur { filter: blur(6px) brightness(.8); }   /* 静态 blur，一次声明 */
```
```js
/* 预烘焙拉焦：焦点从背景转移到前景数据板 = 背景交叉淡化进 blur 层 */
function rackFocus(tl, sharpSel, blurSel, atTime, duration = 0.6) {
  tl.to(blurSel,  { opacity: 0.9, duration, ease: "power2.inOut" }, atTime);  /* 旧焦点失焦 */
  tl.to(sharpSel, { opacity: 0.1, duration, ease: "power2.inOut" }, atTime);
  tl.to(sharpSel, { scale: 1.02, duration, ease: "power2.inOut" }, atTime);   /* 轻 scale 增强"换焦"感 */
}
/* 反向（背景重新合焦）交换两层的 opacity 目标即可。 */
```

小面积元素（≤1/4 屏的卡片/标签）短促 blur 过渡可以容忍旧写法（直接 tween filter），但**全屏背景禁止**：

```js
/* 旧写法（仅限小面积短促）：filter 与 opacity 必须分两条 tween（铁律） */
function rackFocusSmall(tl, fromSelector, toSelector, atTime, duration = 0.7) {
  tl.to(fromSelector, { filter: "blur(8px) brightness(0.8)", duration, ease: "power2.inOut" }, atTime);
  tl.to(fromSelector, { opacity: 0.45, duration, ease: "power2.inOut" }, atTime);
  tl.to(toSelector,   { filter: "blur(0px) brightness(1.0)", duration, ease: "power2.inOut" }, atTime);
  tl.to(toSelector,   { opacity: 1.0, duration, ease: "power2.inOut" }, atTime);
}

/* 用法示例：S2 视频背景在第 8.0s 解说数据时，背景拉焦虚化，前景 HUD 卡片瞬间锐利合焦 */
rackFocus(tl, "#s2-bg-sharp", "#s2-bg-blur", 8.0, 0.6);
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

**速率差安全带（20260906 外部研究 C6）**：层间速率差是深度幻觉的来源，也是晕动症的来源——
速率差 0.2-0.5 自然，**>0.7 有晕动风险（可直接当审计阈值）**；标准带：背景 0.2-0.4x / 中景
0.4-0.6x / 前景 0.8-1.0x。上方 0.4/1.0/1.35 的配方用于**接缝一次性短 tween**（可用）；
**连续滚动视差**（scroll-camera 长卷）必须收进安全带。视差不加在信息层上（文字永远 1.0x）；
竖屏收敛到 2-3 层、速率差 0.2-0.4。

## §hold 期 ambient（预算 #3 环境层路由——dead frames 的头号处方）

> 20260906 外部研究 T10：入场动画结束后的**完全静止**（dead frames）是 PPT 感最强信号。
> 正确形态 = **锚点静止、环境微动**：一个稳定主体给眼睛回落点，非信息层保持阈下运动。
> 与预算 #9 的分工：#9 禁的是**信息层** idle（文字/卡片/数字不许用抖动填空）；本节是**环境层**的
> 义务——两者互补（Mayer 连贯性原则为界：环境运动永不与当前论点争夺注意力）。

| 环境层手法 | 参数 | 实现要点 |
|---|---|---|
| 背景漂移 | 6-20px / 10-30s（≈0.5-2px/s） | sine 无缝 `yoyo:true` 循环；照片层已有 KB 时与 KB 二选一，不叠加 |
| 呼吸缩放 | scale 1-3% / 周期 4-8s | transformOrigin 固定；只给背景/装饰容器，不给文字 |
| 光斑脉动 | opacity 0.15→0.30 / 6-10s | 径向渐变 overlay 层 |
| 粒子 | 10-30 颗、opacity ≤0.25、1-3px | 用 `assets/canvas-kit.js`（draw(t) 纯函数，确定性；粒子 ≤30 颗在性能预算内） |

纪律：**同屏独立运动密度 2-4 处**（相机算 1 处；超过即 X6"炫技型 PPT 感"——另一种假活）；
ambient 速度 ≤ 主体运动 **1/5**、单次位移 ≤ 主体行程 **1/3**、永不遮挡主体；
**周期 <2s 的循环会被注意并厌烦**（阈下感的前提是慢）；
信息密集/教学段落 ambient 降档或收敛（Mayer：装饰性运动损害学习转移），运动预算让给服务当前论点的揭示。
实现注记：ambient 全部用 `yoyo:true` 无缝循环 + `ease:"sine.inOut"`，禁往复位移感（与运镜 SlowMo 单方向不冲突）。

## §快移运动模糊（20260906 motionblur-probe 真渲染验证——快移 ≠ 瞬移）

HyperFrames 逐帧截图管线**无原生 motion blur**：无处理的快移元素每帧都是锐利静像，
连播起来是"数码跳帧感"（每一帧都像静止截图被硬切）。快移（>2000px/s）超过约 0.3s 就该配一种模糊模拟。
三种技法同帧对比结论（1080×1920 30fps 实测，对渲染耗时**零增量**）：

| 技法 | 写法 | 观感 | 适用边界 |
|---|---|---|---|
| blur+scaleX | GSAP keyframes：blur 0→14px + scaleX 1.18，**峰值对准速度峰值**（power3.inOut 中点），终点精确归零 | 速度感最强，但全向模糊、文字不可读 | 只给短峰值瞬间（100-200ms 量级）、无文字主体 |
| ghost 残影 | 本体常规 tween + 2 层副本同曲线偏后（-60/-120px）+ 低透明度亮描边，**仅移动期间可见**（set opacity 门控） | 方向性最好、本体保持可读，最接近真实 motion blur | 首选技法；**仅在本体进画后的运动段可见**（穿屏进场段拖尾被屏幕裁掉）；深底深卡无效——ghost 必须比本体亮 |
| 无处理 | —— | 锐利静像硬切 | ≤0.3s 的短快移可接受；或改 speed ramp 拉长加速段 |

参数卡（竖屏 1080 宽实测起点）：峰值 blur 12-16px、scaleX 1.15-1.2、ghost 偏移 60/120px（行程的 5-10%）、
ghost opacity 0.3/0.15 + `blur(2px)` 静态；模糊强度一律随速度曲线起落（keyframes 两段式），**禁止恒定模糊**。
与 §rack-focus 的关系：rack-focus 管的是"对焦面切换"（糊的是景深），本节管的是"速度本身"
（糊的是时域运动）——两者可叠用但别同帧全开。

## §禁用清单（AI 味动效，design-motion-principles audit 会抓）

idle 呼吸/漂浮/发光脉冲（**限信息层**——文字/卡片/数字；环境层的阈下 ambient 是义务不是禁项，见 §hold 期 ambient）、
无因处的方向翻转、每个元素各配一套 ease、
排队式入场（上一项落定下一项才起）、bounce/elastic、连续 3 场同构图同入场编排、
**全片所有场景使用同一种文字入场动效（如全部从下往上 mask 升起）**、
均匀线性等差 stagger（X3）、同屏独立运动源 >4 处（X6）、大面积 blur/阴影逐帧插值（X10，见 §rack-focus）。
