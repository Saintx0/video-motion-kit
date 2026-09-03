# 视觉规范 — 东方茶道生活美学（warm-editorial-lifestyle）

- **美学原型**：Warm Editorial（温暖杂志 / 人文生活呼吸感）
- **画幅双轨**：16:9 横屏宽银幕（1920×1080）
- **基准配置**：30fps · 确定性逐帧渲染

## 1. 原型色彩 Token

```css
:root {
  --bg-stage: #F4EFEA;
  --bg-surface: #FAF7F2;
  --text-main: #2D2724;
  --text-sub: #786F6A;
  --accent-ochre: #C25E3E;
  --accent-bamboo: #4A5844;
  --border-card: rgba(44, 38, 35, 0.12);
  --card-shadow: 0 12px 36px rgba(45, 39, 36, 0.08);
  --font-serif: "Songti SC", "SimSun", "Noto Serif SC", serif;
}
```

## 2. 动效与排版规范

- 顶层全局挂载 `#lut-editorial`（胶片 S 曲线与红泥暖调滤镜）；
- 字体采用古典思源宋体，非对称古典大留白构图；
- 结合 `§layered-parallax` 视差景深（远景燕麦暖底 + 中景茶器卡片 + 前景微粒飘散）。
