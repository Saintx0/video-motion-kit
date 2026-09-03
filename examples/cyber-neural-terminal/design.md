# 视觉设计规范 — 赛博霓虹终端 (Cyber Terminal)

> 本规范由 `aesthetic-seed` 美学生长引擎根据 5 维物理基因组参数化计算自衍生生成。
> **基因坐标**：$L=0.05$ (明暗), $C=0.95$ (色彩能量), $R=0.1$ (曲率), $T=0.4$ (材质质感), $D=0.6$ (空间景深) · 基底色相 $H=280^\circ$

---

## 1. CSS 自衍生 Token 变量

```css
:root {
  /* 舞台基底与表面 */
  --bg-stage: oklch(5% 0.02 280);
  --bg-surface: oklch(13% 0.03 280 / 0.85);
  --border-card: oklch(40% 0.03 280 / 0.25);

  /* 强调色与对比高光 */
  --accent: oklch(72% 0.311 280);
  --accent-highlight: oklch(80% 0.311 100);
  --accent-glow: oklch(72% 0.311 280 / 0.35);

  /* 文字层级阶梯 */
  --text-main: oklch(96% 0.01 280);
  --text-sub: oklch(68% 0.02 280);

  /* 几何形态与空间材质 */
  --card-radius: 3px;
  --card-shadow: 0 20px 40px rgba(0, 0, 0, 0.78);
  --grain-opacity: 0.04;
  --perspective-depth: 1280px;
}
```

---

## 2. 专属 SVG Color Filter LUT 矩阵

```html
<!-- 贴在 index.html <body> 开头（全片素材色温归一） -->
<svg style="position: absolute; width: 0; height: 0; overflow: hidden;" aria-hidden="true">
  <defs>
    <filter id="lut-generated">
      <feColorMatrix type="matrix" values="
        1.07  0.00  0.00  0.00 -0.01
        0.00  1  0.00  0.00 -0.01
        0.00  0.00  1.16  0.00  0.02
        0.00  0.00  0.00  1.00  0.00" />
      <feComponentTransfer>
        <feFuncR type="linear" slope="1.09"/>
        <feFuncG type="linear" slope="1"/>
        <feFuncB type="linear" slope="1.16"/>
      </feComponentTransfer>
    </filter>
  </defs>
</svg>
```

---

## 3. 动力学性格耦合 (Kinetic Personality)

- **推荐 GSAP 缓动**：`ease: "power3.out (高刚性干脆)"`
- **摄影机运动取向**：Snap 俯冲极速顿挫
- **接缝衔接手法**：硬核高速切场 (cut-the-curve) 或 词块瀑布
- **安全区建议**：顶部天顶聚光灯 (Spotlight) 配合 1px 镜面反光
