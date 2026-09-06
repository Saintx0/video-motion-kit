> 📦 骨架库文件（v0.5.0 拆分，一骨架一文件）· 索引与选型：[../references/scene-skeletons.md](../references/scene-skeletons.md) · 合成契约与公共件：[../core/contracts.md](../core/contracts.md) · 坑表 A/B：见索引文件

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
