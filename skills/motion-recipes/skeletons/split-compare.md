> 📦 骨架库文件（v0.5.0 拆分，一骨架一文件）· 索引与选型：[../references/scene-skeletons.md](../references/scene-skeletons.md) · 合成契约与公共件：[../core/contracts.md](../core/contracts.md) · 坑表 A/B：见索引文件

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
