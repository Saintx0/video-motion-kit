# 视觉规范 — 3D 空间漫游与长网页走读（perspective-mockup）

- **美学原型**：Lucid Studio（高通透蓝紫渐变空间 + 清透白底长画卷 + 金属微光）
- **画幅双轨**：16:9 横屏宽银幕（1920×1080）
- **渲染基准**：30fps · 确定性逐帧渲染

## 1. 原型色彩 Token

```css
:root {
  --bg-space: #09031C;
  --bg-card: #FFFFFF;
  --text-dark: #121216;
  --text-dim: #555562;
  --accent-purple: #7B42F6;
  --accent-pink: #FF3B88;
  --accent-blue: #3B82F6;
  --line-border: rgba(255, 255, 255, 0.35);
  --glass-shadow: -25px 35px 90px rgba(5, 0, 25, 0.55), 0 10px 30px rgba(0, 0, 0, 0.3);
}
```

## 2. 3D 空间光学与透视规范

- 舞台景深：`perspective: 1400px`；
- 三维上下文：容器显式声明 `transform-style: preserve-3d`；
- 倾角初始姿态：`rotateX(22deg) rotateY(-16deg) rotateZ(5deg)`；
- 地面漫反射投影：独立图层 `translateZ(-80px)` + `filter: blur(50px)`，跟随相机同步变形；
- Z 轴悬浮层级：浮标气泡沿 Z 轴抽拉 `translateZ(36px)`，产生成熟的物理视差厚度。
