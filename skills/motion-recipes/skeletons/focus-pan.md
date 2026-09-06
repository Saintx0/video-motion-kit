> 📦 骨架库文件（v0.5.0 拆分，一骨架一文件）· 索引与选型：[../references/scene-skeletons.md](../references/scene-skeletons.md) · 合成契约与公共件：[../core/contracts.md](../core/contracts.md) · 坑表 A/B：见索引文件

## 骨架十 `focus-pan` 画卷全景漫游与局部微观放大场

适用：代码走读、系统拓扑全景图深潜、UI 界面交互细节、合同/图纸关键条款。  
反 PPT 关键：**先 Wide 后 Detail！** 虚拟摄影机从全景架构中极速俯冲平移，精确咬合到核心细节模块，背景自然景深虚化，引线高光气泡破土而出。

```html
<div id="el-s10" class="clip" data-start="42.0" data-duration="6.0" data-track-index="1">
  <div class="scene">
    <!-- 虚拟摄影机舞台 (超大画卷 2.2x) -->
    <div class="pan-viewport" id="s10-viewport">
      <div class="pan-canvas" id="s10-canvas">
        <!-- 模拟代码编辑器 / 复杂大画卷 -->
        <div class="code-window">
          <div class="window-bar">
            <span class="dot red"></span><span class="dot yellow"></span><span class="dot green"></span>
            <span class="window-title">kernel_scheduler.rs</span>
          </div>
          <div class="code-body">
            <pre><code>
// [Module 01: Core Ingestion]
pub struct IngestionPipeline { capacity: usize }

// [Module 02: Critical Path Focus Target]
<span class="hl-target" id="s10-target">pub async fn schedule_deterministic_tick(&amp;mut self) -&gt; Result&lt;FrameId&gt; {
    let tick = self.clock.advance_exact(1.0 / 60.0);
    self.render_context.flush_barrier(tick).await
}</span>

// [Module 03: Telemetry Stream]
pub fn emit_telemetry_metrics(&amp;self) { /* ... */ }
            </code></pre>
          </div>
        </div>
      </div>
    </div>

    <!-- 顶层 HUD 标注卡与引线 (对准高亮目标) -->
    <div class="focus-callout" id="s10-callout" style="opacity:0;">
      <div class="callout-line"></div>
      <div class="callout-card">
        <div class="callout-tag">CRITICAL LOGIC</div>
        <div class="callout-desc">60FPS 确定性步进核心锁</div>
      </div>
    </div>
  </div>
</div>
```

```css
.pan-viewport { position: absolute; inset: 0; overflow: hidden; display: flex; align-items: center; justify-content: center; }
.pan-canvas { width: 1400px; height: 900px; will-change: transform; }
.code-window { width: 100%; height: 100%; background: #0D1117; border: 1px solid #30363D; border-radius: 16px;
               box-shadow: 0 30px 80px rgba(0,0,0,0.8); overflow: hidden; }
.window-bar { height: 44px; background: #161B22; border-bottom: 1px solid #30363D; display: flex; align-items: center; padding: 0 18px; gap: 8px; }
.window-bar .dot { width: 12px; height: 12px; border-radius: 50%; }
.window-bar .red { background: #FF5F56; } .window-bar .yellow { background: #FFBD2E; } .window-bar .green { background: #27C93F; }
.window-title { font: 500 16px/1 var(--font-num, monospace); color: #8B949E; margin-left: 12px; }
.code-body { padding: 36px; font: 500 24px/1.6 Consolas, monospace; color: #E6EDF3; }
.hl-target { display: inline-block; width: 100%; background: rgba(216,180,90,0.15); border-left: 4px solid var(--accent, #D8B45A);
             padding: 8px 12px; border-radius: 4px; box-shadow: 0 0 30px rgba(216,180,90,0.2); }
.focus-callout { position: absolute; left: 10%; bottom: 18%; z-index: 20; display: flex; align-items: flex-end; }
.callout-card { background: rgba(18,24,42,0.92); border: 1px solid var(--accent, #D8B45A); border-radius: 12px;
                padding: 16px 24px; backdrop-filter: blur(12px); box-shadow: 0 16px 40px rgba(0,0,0,0.6); }
.callout-tag { font: 700 18px/1 var(--font-num); color: var(--accent, #D8B45A); letter-spacing: .1em; }
.callout-desc { font: 700 28px/1.2 var(--font-display); color: #FFF; margin-top: 6px; }
```

```js
/* GSAP 动效配方：全局 Wide 巡航 → 极速俯冲缩放平移至代码核心行 → Callout 引线弹出 */
tl.set("#el-s10", { autoAlpha: 1 }, 42.0);

// Phase 1 (42.0~43.2s): Wide 全貌展示
tl.fromTo("#s10-canvas", { scale: 0.95, x: 0, y: 40, opacity: 0 }, { scale: 1.0, x: 0, y: 0, opacity: 1, duration: 1.0, ease: "power3.out" }, 42.0);

// Phase 2 (43.4~44.8s): 摄影机极速俯冲平移，精确咬合中段代码行 (scale 1.0 -> 1.75, 补偿 x/y)
tl.to("#s10-canvas", { scale: 1.75, x: 160, y: -80, duration: 1.4, ease: "power4.inOut" }, 43.4);

// Phase 3 (44.8~48.0s): 目标高光行脉冲 + 顶层 Callout 气泡弹出
tl.fromTo("#s10-target", { backgroundColor: "rgba(216,180,90,0.0)" }, { backgroundColor: "rgba(216,180,90,0.25)", duration: 0.6, ease: "power2.out" }, 44.6);
tl.fromTo("#s10-callout", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "back.out(1.5)" }, 44.9);

tl.set("#el-s10", { autoAlpha: 0 }, 48.0);
```

---
