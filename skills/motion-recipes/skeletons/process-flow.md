> 📦 骨架库文件（v0.5.0 拆分，一骨架一文件）· 索引与选型：[../references/scene-skeletons.md](../references/scene-skeletons.md) · 合成契约与公共件：[../core/contracts.md](../core/contracts.md) · 坑表 A/B：见索引文件

## 骨架七 `process-flow` 时序拓扑与管道流动场

适用：操作链路、算法时序、工作流、因果演进、供应链流转。  
反 PPT 关键：**杜绝静态方块步骤条！** 采用 SVG 动态管道灌注（`stroke-dashoffset`）+ 节点激活脉冲 + 视线明暗沉降。

```html
<div id="el-s7" class="clip" data-start="24.0" data-duration="6.0" data-track-index="1">
  <div class="scene">
    <div class="scrim-up"></div>
    <div class="grade"></div>

    <!-- 顶部阶段眉标与标题 -->
    <div class="flow-header" id="s7-header" style="opacity:0;">
      <div class="eyebrow">WORKFLOW PIPELINE · 流程闭环</div>
      <h2 class="headline" style="font-size:72px;">全链路 · <span class="hl">毫秒响应</span></h2>
    </div>

    <!-- 拓扑导轨舞台 (SVG 动态管道 + 3个关键节点) -->
    <div class="flow-stage" id="s7-stage">
      <svg class="flow-svg" viewBox="0 0 800 600" fill="none">
        <!-- 底层背景暗轨 -->
        <path d="M 120 150 L 400 150 L 400 450 L 680 450" stroke="rgba(255,255,255,0.1)" stroke-width="4" stroke-linecap="round"/>
        <!-- 动态能量流动灌注轨 (通过 stroke-dashoffset 驱动) -->
        <path id="s7-pipe" d="M 120 150 L 400 150 L 400 450 L 680 450"
              stroke="var(--accent, #D8B45A)" stroke-width="4" stroke-linecap="round"
              stroke-dasharray="900" stroke-dashoffset="900"/>
      </svg>

      <!-- 节点 1: 触发源 -->
      <div class="flow-node" id="s7-n1" style="left:120px; top:150px; opacity:0;">
        <div class="node-dot"></div>
        <div class="node-card">
          <div class="node-step">STEP 01</div>
          <div class="node-title">事件捕获</div>
        </div>
      </div>

      <!-- 节点 2: 核心流转中枢 -->
      <div class="flow-node" id="s7-n2" style="left:400px; top:300px; opacity:0;">
        <div class="node-dot"></div>
        <div class="node-card">
          <div class="node-step">STEP 02</div>
          <div class="node-title">分布式计算</div>
          <div class="node-badge">延迟 &lt; 5ms</div>
        </div>
      </div>

      <!-- 节点 3: 最终交付 -->
      <div class="flow-node" id="s7-n3" style="left:680px; top:450px; opacity:0;">
        <div class="node-dot"></div>
        <div class="node-card">
          <div class="node-step">STEP 03</div>
          <div class="node-title">确定性渲染</div>
        </div>
      </div>
    </div>
  </div>
</div>
```

```css
.flow-header { position: absolute; left: 8%; top: 12%; z-index: 10; }
.flow-stage { position: absolute; inset: 0; z-index: 5; }
.flow-svg { position: absolute; width: 100%; height: 100%; top: 0; left: 0; }
.flow-node { position: absolute; transform: translate(-50%, -50%); display: flex; flex-direction: column; align-items: center; }
.node-dot { width: 20px; height: 20px; border-radius: 50%; background: var(--bg-deep, #0A0E1A);
            border: 3px solid var(--accent, #D8B45A); box-shadow: 0 0 16px var(--accent, #D8B45A); }
.node-card { margin-top: 14px; padding: 14px 22px; background: rgba(18,24,42,0.85); border: 1px solid rgba(255,255,255,0.12);
             border-radius: 12px; backdrop-filter: blur(10px); min-width: 160px; text-align: center; }
.node-step { font: 600 18px/1 var(--font-num); color: var(--accent, #D8B45A); letter-spacing: .1em; }
.node-title { font: 700 24px/1.3 var(--font-display); color: #FFF; margin-top: 6px; }
.node-badge { display: inline-block; font: 500 16px/1 var(--font-num); color: #00F2FE; background: rgba(0,242,254,0.12);
              padding: 4px 8px; border-radius: 4px; margin-top: 6px; }
```

```js
/* GSAP 动效配方：标题入场 → 能量管道灌注 → 节点顺次激活脉冲与明暗视线引导 */
tl.set("#el-s7", { autoAlpha: 1 }, 24.0);
tl.fromTo("#s7-header", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, 24.1);

// 节点 1 激活
tl.fromTo("#s7-n1", { scale: 0.6, opacity: 0 }, { scale: 1.0, opacity: 1, duration: 0.4, ease: "back.out(1.5)" }, 24.4);

// 管道流动第一段 (0 -> 400 距离，offset 900 -> 500)
tl.to("#s7-pipe", { strokeDashoffset: 500, duration: 0.8, ease: "power1.inOut" }, 24.6);

// 节点 2 激活，节点 1 自动明暗调光沉降 (保持视线聚焦)
tl.fromTo("#s7-n2", { scale: 0.6, opacity: 0 }, { scale: 1.0, opacity: 1, duration: 0.5, ease: "back.out(1.5)" }, 25.3);
tl.to("#s7-n1", { opacity: 0.35, duration: 0.4 }, 25.3);

// 管道流动第二段 (400 -> 900 距离，offset 500 -> 0)
tl.to("#s7-pipe", { strokeDashoffset: 0, duration: 0.8, ease: "power1.inOut" }, 25.7);

// 节点 3 激活，节点 2 沉降
tl.fromTo("#s7-n3", { scale: 0.6, opacity: 0 }, { scale: 1.0, opacity: 1, duration: 0.5, ease: "back.out(1.5)" }, 26.4);
tl.to("#s7-n2", { opacity: 0.35, duration: 0.4 }, 26.4);

tl.set("#el-s7", { autoAlpha: 0 }, 30.0);
```

---
