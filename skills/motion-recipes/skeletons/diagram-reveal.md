> 📦 骨架库文件（v0.5.0 拆分，一骨架一文件）· 索引与选型：[../references/scene-skeletons.md](../references/scene-skeletons.md) · 合成契约与公共件：[../core/contracts.md](../core/contracts.md) · 坑表 A/B：见索引文件

## 骨架八 `diagram-reveal` 数据趋势与动态拓扑场

适用：经济与股市周期、模型跑分评测、性能收敛、趋势量化。  
反 PPT 关键：**拒绝静态曲线插图！** 曲线沿时间轴 draw-on 生长，**悬浮 HUD 指示器与数值联动跟随曲线末端**，伴随网格微光扫描。

```html
<div id="el-s8" class="clip" data-start="30.0" data-duration="6.0" data-track-index="1">
  <div class="scene">
    <div class="scrim-up"></div>

    <div class="chart-header" id="s8-header" style="opacity:0;">
      <div class="eyebrow">BENCHMARK PERFORMANCE · 性能评测</div>
      <h2 class="headline" style="font-size:72px;">指数级 · <span class="hl">算力跃迁</span></h2>
    </div>

    <!-- 动态图表舞台 -->
    <div class="chart-stage" id="s8-stage">
      <!-- 坐标网格背景 -->
      <div class="chart-grid"></div>

      <svg class="chart-svg" viewBox="0 0 900 600" fill="none">
        <!-- 趋势折线 (stroke-dashoffset 生长) -->
        <path id="s8-curve" d="M 80 500 Q 280 460 420 320 T 820 100"
              stroke="var(--accent, #D8B45A)" stroke-width="5" stroke-linecap="round"
              stroke-dasharray="1000" stroke-dashoffset="1000"/>
        <!-- 面积渐变罩层 -->
        <path id="s8-area" d="M 80 500 Q 280 460 420 320 T 820 100 L 820 540 L 80 540 Z"
              fill="url(#s8-grad)" opacity="0"/>
        <defs>
          <linearGradient id="s8-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--accent, #D8B45A)" stop-opacity="0.35"/>
            <stop offset="100%" stop-color="var(--accent, #D8B45A)" stop-opacity="0"/>
          </linearGradient>
        </defs>
      </svg>

      <!-- 游标指示器与随动 HUD 气泡 (初始对齐起点 x:80, y:500) -->
      <div class="chart-tracker" id="s8-tracker" style="opacity:0;">
        <div class="tracker-point"></div>
        <div class="tracker-bubble">
          <div class="tracker-label">PEAK VALUE</div>
          <div class="tracker-val"><span id="s8-val">0</span> FLOPS</div>
        </div>
      </div>
    </div>
  </div>
</div>
```

```css
.chart-header { position: absolute; left: 8%; top: 12%; z-index: 10; }
.chart-stage { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; z-index: 5; }
.chart-grid { position: absolute; width: 840px; height: 500px; border-left: 2px solid rgba(255,255,255,0.15);
              border-bottom: 2px solid rgba(255,255,255,0.15);
              background-image: linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
                                linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px);
              background-size: 80px 80px; }
.chart-svg { position: absolute; width: 900px; height: 600px; }
.chart-tracker { position: absolute; left: 0; top: 0; will-change: transform; pointer-events: none; }
.tracker-point { width: 18px; height: 18px; border-radius: 50%; background: #FFF; border: 4px solid var(--accent, #D8B45A);
                 box-shadow: 0 0 20px var(--accent, #D8B45A); transform: translate(-50%, -50%); }
.tracker-bubble { position: absolute; left: 20px; top: -60px; background: rgba(10,14,26,0.88); border: 1px solid var(--accent, #D8B45A);
                  border-radius: 10px; padding: 10px 18px; white-space: nowrap; backdrop-filter: blur(8px); }
.tracker-label { font: 600 16px/1 var(--font-num); color: var(--accent, #D8B45A); }
.tracker-val { font: 700 24px/1 var(--font-num); color: #FFF; margin-top: 4px; }
```

```js
/* GSAP 动效配方：坐标轴与曲线生长 + 游标与数字精确跟随 */
tl.set("#el-s8", { autoAlpha: 1 }, 30.0);
tl.fromTo("#s8-header", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, 30.1);

// 游标初始定位在 (80, 500)
tl.set("#s8-tracker", { x: 90, y: 710, opacity: 1 }, 30.5);

// 折线延伸与面积展开
tl.to("#s8-curve", { strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut" }, 30.6);
tl.to("#s8-area", { opacity: 1, duration: 1.8, ease: "power1.inOut" }, 31.0);

// 游标联动移动至终点 (820, 100) 并 count-up
tl.to("#s8-tracker", { x: 830, y: 310, duration: 2.2, ease: "power2.inOut" }, 30.6);
const valObj = { val: 0 };
tl.to(valObj, { val: 9840, duration: 2.2, ease: "power2.inOut", onUpdate: () => {
  const el = document.getElementById("s8-val");
  if (el) el.textContent = Math.round(valObj.val).toLocaleString();
}}, 30.6);

tl.set("#el-s8", { autoAlpha: 0 }, 36.0);
```

---
