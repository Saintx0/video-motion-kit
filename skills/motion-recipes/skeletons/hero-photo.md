> 📦 骨架库文件（v0.5.0 拆分，一骨架一文件）· 索引与选型：[../references/scene-skeletons.md](../references/scene-skeletons.md) · 合成契约与公共件：[../core/contracts.md](../core/contracts.md) · 坑表 A/B：见索引文件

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
