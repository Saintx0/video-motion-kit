> 📦 骨架库文件（v0.5.0 拆分，一骨架一文件）· 索引与选型：[../references/scene-skeletons.md](../references/scene-skeletons.md) · 合成契约与公共件：[../core/contracts.md](../core/contracts.md) · 坑表 A/B：见索引文件

## 骨架九 `isometric-stack` 2.5D 层级拆解/系统架构场

适用：全栈架构、软硬件拆解、协议分层、产品核心解构。  
反 PPT 关键：**打破平面局限！** 赋予容器真实的 3D 斜二测视角，通过沿 Z 轴抽拉爆炸悬浮，结合明暗聚光灯，呈现工程级的立体景深。

```html
<div id="el-s9" class="clip" data-start="36.0" data-duration="6.0" data-track-index="1">
  <div class="scene">
    <div class="iso-header" id="s9-header" style="opacity:0;">
      <div class="eyebrow">SYSTEM ARCHITECTURE · 系统解构</div>
      <h2 class="headline" style="font-size:72px;">分层架构 · <span class="hl">解耦高可用</span></h2>
    </div>

    <!-- 2.5D 透视舞台 -->
    <div class="iso-stage">
      <div class="iso-group" id="s9-iso-group">
        <!-- 第 3 层：顶层业务与交互 -->
        <div class="iso-plate plate-top" id="s9-p3" style="opacity:0;">
          <div class="plate-glass">
            <span class="plate-badge">LAYER 03</span>
            <span class="plate-title">交互应用与智能编排</span>
          </div>
        </div>

        <!-- 第 2 层：中枢调度与服务网格 -->
        <div class="iso-plate plate-mid" id="s9-p2" style="opacity:0;">
          <div class="plate-glass">
            <span class="plate-badge">LAYER 02</span>
            <span class="plate-title">确定性渲染引擎 &amp; 状态流</span>
          </div>
        </div>

        <!-- 第 1 层：底层数据与基础设施 -->
        <div class="iso-plate plate-bot" id="s9-p1" style="opacity:0;">
          <div class="plate-glass">
            <span class="plate-badge">LAYER 01</span>
            <span class="plate-title">GPU 加速与分布式存储</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
```

```css
.iso-header { position: absolute; left: 8%; top: 12%; z-index: 10; }
.iso-stage { position: absolute; inset: 0; perspective: 1400px; display: flex; align-items: center; justify-content: center; z-index: 5; }
.iso-group { position: relative; width: 620px; height: 380px; transform-style: preserve-3d;
             transform: rotateX(54deg) rotateZ(-36deg); will-change: transform; }
.iso-plate { position: absolute; inset: 0; transform-style: preserve-3d; will-change: transform, opacity; }
.plate-glass { width: 100%; height: 100%; border-radius: 24px; background: rgba(18,24,48,0.72);
               border: 1px solid rgba(255,255,255,0.22); backdrop-filter: blur(14px);
               box-shadow: 0 30px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.25);
               display: flex; flex-direction: column; justify-content: center; padding: 0 44px; }
.plate-badge { font: 600 20px/1 var(--font-num); color: var(--accent, #D8B45A); letter-spacing: .15em; }
.plate-title { font: 700 32px/1.3 var(--font-display); color: #FFF; margin-top: 10px; }
```

```js
/* GSAP 动效配方：初始闭合叠放 → 摄影机微推 + 沿 Z 轴三层爆炸分离抽拉 */
tl.set("#el-s9", { autoAlpha: 1 }, 36.0);
tl.fromTo("#s9-header", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, 36.1);

// 整体 2.5D 舞台微幅连续自旋运镜 (camera-with-intent)
tl.fromTo("#s9-iso-group", { rotateX: 52, rotateZ: -38 }, { rotateX: 56, rotateZ: -32, duration: 6.0, ease: "none" }, 36.0);

// 三层板块顺次浮现并抽拉分层 (translateZ: bot 0, mid 140px, top 280px)
tl.fromTo("#s9-p1", { z: 0, opacity: 0 }, { z: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, 36.3);
tl.fromTo("#s9-p2", { z: 0, opacity: 0 }, { z: 140, opacity: 1, duration: 1.0, ease: "power3.out" }, 36.6);
tl.fromTo("#s9-p3", { z: 0, opacity: 0 }, { z: 280, opacity: 1, duration: 1.2, ease: "power3.out" }, 36.9);

// 视线焦点转移：顶层高亮，下两层轻度沉降
tl.to("#s9-p1, #s9-p2", { opacity: 0.45, duration: 0.6 }, 38.2);

tl.set("#el-s9", { autoAlpha: 0 }, 42.0);
```

---
