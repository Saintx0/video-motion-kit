# 视觉设计规范 — 7维自衍生 [L:0.06 C:0.7 R:0 T:0.2 D:0.3 G:0.9 N:0.6]

> 本规范由 `aesthetic-seed` 美学生长引擎根据 5 维物理基因组参数化计算自衍生生成。
> **基因坐标**：$L=0.06$ (明暗), $C=0.7$ (色彩能量), $R=0$ (曲率), $T=0.2$ (材质质感), $D=0.3$ (空间景深) · 基底色相 $H=25^\circ$

---

## 1. CSS 自衍生 Token 变量

```css
:root {
  /* 舞台基底与表面 */
  --bg-stage: oklch(5% 0.02 25);
  --bg-surface: oklch(13% 0.03 25 / 0.85);
  --border-card: oklch(40% 0.03 25 / 0.25);

  /* 强调色与对比高光 */
  --accent: oklch(72% 0.266 25);
  --accent-highlight: oklch(80% 0.266 205);
  --accent-glow: oklch(72% 0.266 25 / 0.35);

  /* 文字层级阶梯 */
  --text-main: oklch(96% 0.01 25);
  --text-sub: oklch(68% 0.02 25);

  /* 几何形态与空间材质 */
  --card-radius: 0px;
  --card-shadow: 0 14px 28px rgba(0, 0, 0, 0.69);
  --grain-opacity: 0.02;
  --perspective-depth: 1040px;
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
- **版式网格（G=0.9）**：严格模数网格（12 列 / 8px 间距基线）
- **信息密度（N=0.6）**：标准：单屏 ≤3 组信息
