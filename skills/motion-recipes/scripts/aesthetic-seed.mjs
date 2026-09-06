#!/usr/bin/env node
/*!
 * aesthetic-seed —— 美学参数化生长编译器
 *
 * 原理：基于 5 维美学基因组 (L, C, R, T, D) 与 OKLCH 颜色科学，
 * 从底层物理规则自动衍生自洽的 CSS Token、SVG LUT 矩阵与 GSAP 动力学性格。
 *
 * 用法：
 *   1. 预设变体生长: node aesthetic-seed.mjs --mood oriental-zen [--out design.md]
 *   2. 自由坐标生长: node aesthetic-seed.mjs --dna "L:0.85,C:0.3,R:0.3,T:0.8,D:0.3" --hue 35 [--out design.md]
 */

import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { getPresets } from "./style-genome.mjs";

const args = process.argv.slice(2);

function opt(name, def = null) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
}

// 16 种始祖进化变体基因库（唯一权威数据源：../styles/ 风格包，格式见 styles/_schema.md）
const PRESETS = getPresets();

const mood = opt("--mood");
const dnaStr = opt("--dna");
const outFile = opt("--out");

let L = 0.5, C = 0.5, R = 0.3, T = 0.2, D = 0.5, Gv = 0.5, Nv = 0.5, hue = 200, styleName = "自定义衍生风格";
let fontChoice = "sans-serif";

if (mood && PRESETS[mood]) {
  const p = PRESETS[mood];
  L = p.L; C = p.C; R = p.R; T = p.T; D = p.D; hue = p.hue;
  Gv = Number.isFinite(p.G) ? p.G : 0.5; Nv = Number.isFinite(p.N) ? p.N : 0.5;
  styleName = p.name;
  fontChoice = p.font;
} else if (dnaStr) {
  // 解析 DNA "L:0.8,C:0.3,R:0.2,T:0.7,D:0.4"
  dnaStr.split(",").forEach((part) => {
    const [k, v] = part.split(":").map((s) => s.trim());
    const val = parseFloat(v);
    if (!isNaN(val)) {
      if (k === "L") L = val;
      if (k === "C") C = val;
      if (k === "R") R = val;
      if (k === "T") T = val;
      if (k === "D") D = val;
      if (k === "G") Gv = val;
      if (k === "N") Nv = val;
    }
  });
  hue = parseFloat(opt("--hue", "200")) || 200;
  styleName = `7维自衍生 [L:${L} C:${C} R:${R} T:${T} D:${D} G:${Gv} N:${Nv}]`;
} else {
  console.log(`[aesthetic-seed] 提示：未指定参数，默认采用 曜石极奢 (obsidian-luxury)`);
  const p = PRESETS["obsidian-luxury"];
  L = p.L; C = p.C; R = p.R; T = p.T; D = p.D; hue = p.hue;
  styleName = p.name;
  fontChoice = p.font;
}

// ===== 参数化色彩计算 (OKLCH 衍生) =====
const isDark = L < 0.5;
const bgL = isDark ? Math.round((0.04 + L * 0.16) * 100) : Math.round((0.98 - (1 - L) * 0.12) * 100);
const surfaceL = isDark ? Math.min(95, bgL + 8) : Math.max(5, bgL - 4);
const textMainL = isDark ? 96 : 14;
const textSubL = isDark ? 68 : 46;

// 强调色与对比色
const accentC = (0.14 + C * 0.18).toFixed(3);
const accentH = hue;
const highlightH = (hue + (C > 0.4 ? 180 : 40)) % 360;

// 圆角像素
const radiusPx = Math.round(R * 32);

// 阴影参数
const shadowBlur = Math.round(16 + D * 40);
const shadowOpacity = isDark ? (0.6 + D * 0.3).toFixed(2) : (0.05 + D * 0.1).toFixed(2);

// 动效性格
let easeRec = "power2.out";
let cameraStyle = "缓慢 Ken Burns 缓推";
if (R <= 0.15) {
  easeRec = "power3.out (高刚性干脆)";
  cameraStyle = "Snap 俯冲极速顿挫";
} else if (T >= 0.6) {
  easeRec = "slow(0.75, 0.5, false) (温润余韵)";
  cameraStyle = "慢速 Ken Burns (1.03 -> 1.08)";
} else if (D >= 0.6) {
  easeRec = "power2.inOut (空间平滑立体)";
  cameraStyle = "CSS 3D 俯仰拉正与拉焦";
}

// SVG LUT 矩阵参数生成
let rSlope = 1.0, gSlope = 1.0, bSlope = 1.0;
if (isDark) {
  rSlope = (1.0 + (1 - L) * 0.1).toFixed(2);
  bSlope = (1.05 + (1 - L) * 0.12).toFixed(2);
} else {
  rSlope = (1.0 + L * 0.08).toFixed(2);
  bSlope = (0.94 - L * 0.04).toFixed(2);
}

// 模板组装
const markdownContent = `# 视觉设计规范 — ${styleName}

> 本规范由 \`aesthetic-seed\` 美学生长引擎根据 5 维物理基因组参数化计算自衍生生成。
> **基因坐标**：$L=${L}$ (明暗), $C=${C}$ (色彩能量), $R=${R}$ (曲率), $T=${T}$ (材质质感), $D=${D}$ (空间景深) · 基底色相 $H=${hue}^\\circ$

---

## 1. CSS 自衍生 Token 变量

\`\`\`css
:root {
  /* 舞台基底与表面 */
  --bg-stage: oklch(${bgL}% 0.02 ${hue});
  --bg-surface: oklch(${surfaceL}% 0.03 ${hue} / ${isDark ? "0.85" : "0.95"});
  --border-card: oklch(${isDark ? "40%" : "85%"} 0.03 ${hue} / 0.25);

  /* 强调色与对比高光 */
  --accent: oklch(72% ${accentC} ${accentH});
  --accent-highlight: oklch(80% ${accentC} ${highlightH});
  --accent-glow: oklch(72% ${accentC} ${accentH} / 0.35);

  /* 文字层级阶梯 */
  --text-main: oklch(${textMainL}% 0.01 ${hue});
  --text-sub: oklch(${textSubL}% 0.02 ${hue});

  /* 几何形态与空间材质 */
  --card-radius: ${radiusPx}px;
  --card-shadow: 0 ${Math.round(shadowBlur / 2)}px ${shadowBlur}px rgba(0, 0, 0, ${shadowOpacity});
  --grain-opacity: ${(T * 0.1).toFixed(2)};
  --perspective-depth: ${Math.round(800 + D * 800)}px;
}
\`\`\`

---

## 2. 专属 SVG Color Filter LUT 矩阵

\`\`\`html
<!-- 贴在 index.html <body> 开头（全片素材色温归一） -->
<svg style="position: absolute; width: 0; height: 0; overflow: hidden;" aria-hidden="true">
  <defs>
    <filter id="lut-generated">
      <feColorMatrix type="matrix" values="
        ${(rSlope * 0.98).toFixed(2)}  0.00  0.00  0.00 -0.01
        0.00  ${gSlope}  0.00  0.00 -0.01
        0.00  0.00  ${bSlope}  0.00  0.02
        0.00  0.00  0.00  1.00  0.00" />
      <feComponentTransfer>
        <feFuncR type="linear" slope="${rSlope}"/>
        <feFuncG type="linear" slope="${gSlope}"/>
        <feFuncB type="linear" slope="${bSlope}"/>
      </feComponentTransfer>
    </filter>
  </defs>
</svg>
\`\`\`

---

## 3. 动力学性格耦合 (Kinetic Personality)

- **推荐 GSAP 缓动**：\`ease: "${easeRec}"\`
- **摄影机运动取向**：${cameraStyle}
- **接缝衔接手法**：${R <= 0.2 ? "硬核高速切场 (cut-the-curve) 或 词块瀑布" : (D >= 0.6 ? "电影级动态拉焦 (§rack-focus)" : "同世界布局重排 (re-layout)")}
- **安全区建议**：${isDark ? "顶部天顶聚光灯 (Spotlight) 配合 1px 镜面反光" : "柔和漫反射环境光，避免高光硬边"}
- **版式网格（G=${Gv}）**：${Gv < 0.35 ? "自由拼贴/满版出血，禁止规整栅格" : Gv < 0.7 ? "非对称大留白（12 列只借 6~8 列）" : "严格模数网格（12 列 / 8px 间距基线）"}
- **信息密度（N=${Nv}）**：${Nv < 0.35 ? "极简：单屏 ≤2 组信息，大字大空" : Nv < 0.7 ? "标准：单屏 ≤3 组信息" : "高密度：可到 4 组，但第 4 组必须 staged reveal 分拍进场"}
`;

console.log(`\n=======================================================`);
console.log(`  🌱 美学生长完成: ${styleName}`);
console.log(`  - 基因坐标: L:${L} C:${C} R:${R} T:${T} D:${D} (Hue: ${hue}°)`);
console.log(`  - 视觉性格: ${isDark ? "深色暗夜" : "明朗高亮"} · ${R <= 0.2 ? "直角冷硬" : "柔和圆润"} · 质感微粒 ${(T * 10).toFixed(1)}%`);
console.log(`  - 动效耦合: ${easeRec}`);
console.log(`=======================================================\n`);

if (outFile) {
  const target = resolve(process.cwd(), outFile);
  writeFileSync(target, markdownContent, "utf-8");
  console.log(`✓ 已成功生长并写入规范文件: ${target}\n`);
} else {
  console.log(markdownContent);
}
