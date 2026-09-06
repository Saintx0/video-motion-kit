> 📦 骨架库文件（v0.5.0 拆分，一骨架一文件）· 索引与选型：[../references/scene-skeletons.md](../references/scene-skeletons.md) · 合成契约与公共件：[../core/contracts.md](../core/contracts.md) · 坑表 A/B：见索引文件

## 骨架六 `brutalist-poster` 粗野主义大字报与景深穿插场

适用：重磅空间发布、里程碑预告、先锋概念揭幕。  
核心结构：L0 粗野巨幕纯白特黑大字（220px~250px，思源黑体 900）+ L1 3D实体/去底主体微压字景深穿插（压字比例 15%~20%）+ L2 紧凑科技参数卡片群（紧扣主体下方，释放上下天地呼吸感）。

```html
<div id="el-s5" class="clip" data-start="18.5" data-duration="5.0" data-track-index="1">
  <div class="scene">
    <!-- 顶部眉标与副标 -->
    <div class="s5-header" id="s5-header">
      <div class="eyebrow eyebrow-cyan">2026 空间预告 · COMING SOON</div>
      <div class="s5-subhead">全新空间 · 万声浮空岛</div>
    </div>

    <!-- 粗野主义巨幕舞台 (巨字 + 3D模型穿插) -->
    <div class="s5-brutalist-stage" data-layout-allow-overlap="true">
      <!-- 底层巨字：236px Noto Sans SC 900 特黑纯白大字 -->
      <div class="s5-giant-wrap" data-layout-allow-overlap="true">
        <div class="s5-giant-text" id="s5-giant-txt" data-layout-allow-overlap="true">即 将 完 工</div>
      </div>

      <!-- 中景层 3D 模型：穹顶微压住大字底边 15%~20%，形成立体景深穿插 -->
      <div class="s5-model-wrap" id="s5-model-wrap" data-layout-allow-overlap="true">
        <div class="island-aura"></div>
        <img class="island-img" src="assets/floating-island-concept.png" alt="3D模型">
        <div class="hud-scanline" id="s5-scanline"></div>
      </div>
    </div>

    <!-- 底部参数卡片群：紧凑上提咬合，禁止 space-between 贴底产生中间虚空 -->
    <div class="island-hud-grid s5-grid-bottom" id="s5-hud-grid">
      <div class="crystal-card-cyan">
        <div class="island-hud-label">SPEC 01 · 恒温恒湿</div>
        <div class="island-hud-val">智能全气候循环</div>
      </div>
      <div class="crystal-card-cyan">
        <div class="island-hud-label">SPEC 02 · 矩阵空间</div>
        <div class="island-hud-val">多功能运动聚合</div>
      </div>
      <div class="crystal-card-cyan">
        <div class="island-hud-label">VENUE · 城市地标</div>
        <div class="island-hud-val">潍坊新地标</div>
      </div>
      <div class="crystal-card-cyan">
        <div class="island-hud-label">EXPERIENCE · 颠覆想象</div>
        <div class="island-hud-val">全新运动体验</div>
      </div>
    </div>
  </div>
</div>
```

```css
/* 粗野主义大字报舞台与景深层级 */
.s5-brutalist-stage {
  position: relative; width: 100%; height: 680px; margin: 4px 0 16px;
  display: flex; align-items: center; justify-content: center;
}
.s5-giant-wrap {
  position: absolute; top: 0; left: -20px; right: -20px;
  display: flex; flex-direction: column; align-items: center; justify-content: flex-start;
  z-index: 1; pointer-events: none;
}
.s5-giant-text {
  font-family: "Noto Sans SC", sans-serif; font-size: 236px; font-weight: 900;
  line-height: 0.9; letter-spacing: -0.03em; color: #FFFFFF;
  text-shadow: 0 12px 48px rgba(0, 0, 0, 0.85), 0 0 60px rgba(255, 255, 255, 0.35);
  white-space: nowrap; will-change: transform, opacity;
}
.s5-model-wrap {
  position: absolute; top: 145px; left: -20px; right: -20px; height: 540px;
  display: flex; align-items: center; justify-content: center;
  z-index: 5; pointer-events: none;
}
.island-img {
  width: 102%; max-height: 100%; object-fit: contain;
  filter: drop-shadow(0 26px 52px rgba(0, 0, 0, 0.65));
  will-change: transform; position: relative; z-index: 6;
}
.s5-grid-bottom { margin-top: 16px; display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
```

```js
/* GSAP 动效配方：大字报冲击入场 + 模型穿插浮升 + 科技扫描 + 卡片错峰瀑布流 */
tl.fromTo("#s5-header", { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: "power2.out" }, 18.5);
// 巨字粗野有力冲击入场
tl.fromTo("#s5-giant-txt", { scale: 1.25, y: -20, opacity: 0 }, { scale: 1.0, y: 0, opacity: 1, duration: 0.7, ease: "power4.out" }, 18.65);
// 3D 模型自下方穿插升起并微压大字底边
tl.fromTo("#s5-model-wrap", { scale: 0.88, y: 60, opacity: 0 }, { scale: 1.0, y: 0, opacity: 1, duration: 1.0, ease: "power3.out" }, 18.85);
// 悬浮呼吸 + 扫描光束
tl.to("#s5-model-wrap", { y: -10, duration: 2.2, repeat: 1, yoyo: true, ease: "sine.inOut" }, 20.0);
tl.fromTo("#s5-scanline", { x: 40, opacity: 0 }, { x: 920, opacity: 1, duration: 1.3, ease: "power2.inOut" }, 19.3);
// 底部卡片瀑布流弹入
tl.fromTo("#s5-hud-grid > div", { y: 35, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: "power3.out" }, 19.6);
```

---
