> 📦 骨架库文件（v0.5.0 拆分，一骨架一文件）· 索引与选型：[../references/scene-skeletons.md](../references/scene-skeletons.md) · 合成契约与公共件：[../core/contracts.md](../core/contracts.md) · 坑表 A/B：见索引文件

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
