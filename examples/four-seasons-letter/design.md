# 视觉设计规范 — 7维自衍生 [L:0.85 C:0.1 R:0 T:0.9 D:0.1 G:0.95 N:0.9]

> 本规范由 `aesthetic-seed` 美学生长引擎根据 5 维物理基因组参数化计算自衍生生成。
> **基因坐标**：$L=0.85$ (明暗), $C=0.1$ (色彩能量), $R=0$ (曲率), $T=0.9$ (材质质感), $D=0.1$ (空间景深) · 基底色相 $H=50^\circ$

---

## 1. CSS 自衍生 Token 变量

```css
:root {
  /* 舞台基底与表面 */
  --bg-stage: oklch(96% 0.02 50);
  --bg-surface: oklch(92% 0.03 50 / 0.95);
  --border-card: oklch(85% 0.03 50 / 0.25);

  /* 强调色与对比高光 */
  --accent: oklch(72% 0.158 50);
  --accent-highlight: oklch(80% 0.158 90);
  --accent-glow: oklch(72% 0.158 50 / 0.35);

  /* 文字层级阶梯 */
  --text-main: oklch(14% 0.01 50);
  --text-sub: oklch(46% 0.02 50);

  /* 几何形态与空间材质 */
  --card-radius: 0px;
  --card-shadow: 0 10px 20px rgba(0, 0, 0, 0.06);
  --grain-opacity: 0.09;
  --perspective-depth: 880px;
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
        1.05  0.00  0.00  0.00 -0.01
        0.00  1  0.00  0.00 -0.01
        0.00  0.00  0.91  0.00  0.02
        0.00  0.00  0.00  1.00  0.00" />
      <feComponentTransfer>
        <feFuncR type="linear" slope="1.07"/>
        <feFuncG type="linear" slope="1"/>
        <feFuncB type="linear" slope="0.91"/>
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
- **安全区建议**：柔和漫反射环境光，避免高光硬边
- **版式网格（G=0.95）**：严格模数网格（12 列 / 8px 间距基线）
- **信息密度（N=0.9）**：高密度：可到 4 组，但第 4 组必须 staged reveal 分拍进场
