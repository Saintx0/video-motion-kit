> 📦 骨架库文件（v0.5.0 拆分，一骨架一文件）· 索引与选型：[../references/scene-skeletons.md](../references/scene-skeletons.md) · 合成契约与公共件：[../core/contracts.md](../core/contracts.md) · 坑表 A/B：见索引文件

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
