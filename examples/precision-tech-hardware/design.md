# 视觉规范 — 空间音频旗舰发布（precision-tech-hardware）

- **美学原型**：Precision Tech（曜石科技 / 极奢未来发布会）
- **画幅双轨**：9:16 竖屏（1080×1920）
- **基准配置**：30fps · 确定性逐帧渲染

## 1. 原型色彩 Token

```css
:root {
  --bg-stage: #0A0E1A;
  --bg-surface: rgba(18, 24, 42, 0.85);
  --border-card: rgba(255, 255, 255, 0.12);
  --accent-cyan: #00F2FE;
  --accent-gold: #D8B45A;
  --text-main: #F5F2E9;
  --text-sub: rgba(245, 242, 233, 0.65);
  --card-radius: 20px;
  --card-shadow: 0 20px 50px rgba(0, 0, 0, 0.7);
  --specular: inset 0 1px 0 rgba(255, 255, 255, 0.2);
}
```

## 2. 动效与景深规范

- 顶层全局挂载 `#lut-tech`（冷调压黑矩阵）；
- 场景间通过 `§focus-relay` 传递动量；
- S3 采用 2.5D `isometric-stack` 抽拉爆炸（`rotateX: 45deg, rotateZ: -25deg`），并配合 `§rack-focus` 动态拉焦。
