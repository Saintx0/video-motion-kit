# 视觉规范 — 分布式推理引擎拓扑（brutalist-algorithm-topology）

- **美学原型**：Brutalist Lab（硬核工业 / 极客蓝图与终端代码）
- **画幅双轨**：16:9 横屏宽银幕（1920×1080）
- **基准配置**：30fps · 确定性逐帧渲染

## 1. 原型色彩 Token

```css
:root {
  --bg-stage: #0D1117;
  --bg-surface: #161B22;
  --text-main: #F0F6FC;
  --text-sub: #8B949E;
  --accent-orange: #FF5E00;
  --accent-green: #00FF66;
  --border-card: #30363D;
  --font-mono: Consolas, "JetBrains Mono", "SF Mono", monospace;
}
```

## 2. 动效与工业图解规范

- 背景采用 1px 细密坐标网格标尺（Gridlines）；
- 0px 直角冷硬卡片，无圆角，无弥散阴影；
- 引入 `assets/viz-dsl.js` 生成发光流动能量导管与贝塞尔折线面积图；
- 严格执行 `§chiaroscuro-focus` 明暗调光，活跃节点 100% 亮，其余节点 35% 沉降。
