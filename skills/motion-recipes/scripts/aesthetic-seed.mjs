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

const args = process.argv.slice(2);

function opt(name, def = null) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
}

// 16 种始祖进化变体基因库
const PRESETS = {
  // A. Tech 曜石科技族
  "obsidian-luxury":       { name: "曜石极奢 (Obsidian Luxury)", L: 0.08, C: 0.60, R: 0.4, T: 0.20, D: 0.7, hue: 195, font: "sans-serif" },
  "cyber-terminal":        { name: "赛博霓虹终端 (Cyber Terminal)", L: 0.05, C: 0.95, R: 0.1, T: 0.40, D: 0.6, hue: 280, font: "monospace" },
  "solaris-clean":         { name: "索拉里斯极地科技 (Solaris Clean)", L: 0.90, C: 0.20, R: 0.2, T: 0.10, D: 0.5, hue: 210, font: "sans-serif" },
  "retro-crt-80s":         { name: "复古阴极射线管 (Retro CRT 80s)", L: 0.12, C: 0.70, R: 0.0, T: 0.90, D: 0.2, hue: 140, font: "monospace" },

  // B. Studio 清透商业族
  "lucid-corporate":       { name: "清透现代商业 (Lucid Corporate)", L: 0.96, C: 0.50, R: 0.3, T: 0.10, D: 0.6, hue: 220, font: "sans-serif" },
  "nordic-raw":            { name: "北欧素朴极简 (Nordic Raw)", L: 0.94, C: 0.15, R: 0.2, T: 0.30, D: 0.2, hue: 150, font: "sans-serif" },
  "neo-bento":             { name: "新便当网格大排版 (Neo Bento)", L: 0.92, C: 0.80, R: 0.5, T: 0.10, D: 0.5, hue: 250, font: "sans-serif" },
  "fintech-regal":         { name: "金融皇家信托 (Fintech Regal)", L: 0.14, C: 0.40, R: 0.2, T: 0.30, D: 0.4, hue: 215, font: "serif" },

  // C. Editorial 温暖杂志族
  "oriental-zen":          { name: "东方意境/茶道人文 (Oriental Zen)", L: 0.88, C: 0.30, R: 0.3, T: 0.70, D: 0.3, hue: 35, font: "serif" },
  "kinfolk-linen":         { name: "亚麻呼吸生活家 (Kinfolk Linen)", L: 0.92, C: 0.20, R: 0.2, T: 0.60, D: 0.2, hue: 45, font: "serif" },
  "broadsheet-1920":       { name: "复古新闻纸印刷 (Broadsheet 1920)", L: 0.85, C: 0.10, R: 0.0, T: 0.90, D: 0.1, hue: 50, font: "serif" },
  "wabi-sabi-clay":        { name: "侘寂陶土灰泥 (Wabi-Sabi Clay)", L: 0.78, C: 0.25, R: 0.4, T: 0.85, D: 0.4, hue: 30, font: "serif" },

  // D. Lab 硬核工业族
  "brutalist-mono":        { name: "硬核黑客控制台 (Brutalist Mono)", L: 0.06, C: 0.70, R: 0.0, T: 0.20, D: 0.3, hue: 25, font: "monospace" },
  "engineering-blueprint": { name: "经典工程蓝图 (Engineering Blueprint)", L: 0.18, C: 0.60, R: 0.0, T: 0.30, D: 0.2, hue: 215, font: "monospace" },
  "aerospace-hud":         { name: "航空航天仪表盘 (Aerospace HUD)", L: 0.04, C: 0.85, R: 0.0, T: 0.10, D: 0.5, hue: 40, font: "monospace" },
  "concrete-brutal":       { name: "粗野清水混凝土 (Concrete Brutal)", L: 0.75, C: 0.05, R: 0.0, T: 0.70, D: 0.2, hue: 0, font: "sans-serif" }
};

const mood = opt("--mood");
const dnaStr = opt("--dna");
const outFile = opt("--out");

let L = 0.5, C = 0.5, R = 0.3, T = 0.2, D = 0.5, hue = 200, styleName = "自定义衍生风格";
let fontChoice = "sans-serif";

if (mood && PRESETS[mood]) {
  const p = PRESETS[mood];
  L = p.L; C = p.C; R = p.R; T = p.T; D = p.D; hue = p.hue;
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
    }
  });
  hue = parseFloat(opt("--hue", "200")) || 200;
  styleName = `5维自衍生 [L:${L} C:${C} R:${R} T:${T} D:${D}]`;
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
