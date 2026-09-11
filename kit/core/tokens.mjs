/**
 * tokens.mjs — 基因 + 色相 → 一整套 CSS 设计 token。
 *
 * 核心主张：**对比度由构造保证**。
 * 文字色不是"配完再让门禁抓错"，而是由 ensureContrast 反解出满足 WCAG AA 的颜色。
 * 因此产出天然通过对比度审计——这是"正确性由构造保证"的具体落点。
 */

import { oklch, ensureContrastMulti, contrast, hueDistance, luminance } from "./color.mjs";
import { typeTokens, fontFaceCss } from "./type.mjs";
import { kineticPersonality } from "./genome.mjs";
import { round, clamp } from "./rng.mjs";

/** 色相关系：决定强调色相对基底色相落在哪里。 */
export const HUE_RELATIONS = {
  analogous: { offset: 32, label: "邻近" },
  complementary: { offset: 168, label: "互补" },
  split: { offset: 120, label: "分裂互补" },
  triadic: { offset: 200, label: "三角" },
};

/**
 * 灰度上"深色字与浅色字对比度相等"的 OKLCH 明度点。
 * 由 luminance(L)=0.1791 反解（OKLab L ≈ 相对亮度^(1/3)）。
 */
export const CROSSOVER_L = Math.cbrt(0.1791);

/**
 * 由基因与色相生成 palette。
 *
 * **对比度由构造保证**——这是本运行时的核心主张之一。
 * 但"解一个满足 WCAG 的前景色"并非在任何底色上都可解，本内核第一版就在这里翻过车：
 *
 *   中明度带（相对亮度 ≈0.18）是 WCAG 的**死区**——那里连纯黑/纯白都只有 ~4.6:1；
 *   而如果 surface 恰好跨到交叉点另一侧，就会出现"bg 要深色字、surface 要浅色字"，
 *   此时**不存在**任何单一前景色能同时达标。
 *
 * 所以解法不是"更聪明的求解器"，而是**约束设计空间**：
 *   ① surface 一律朝**远离交叉点**的方向偏移，保证它与 bg 同侧；
 *   ② 若该明度仍无解，就把底色推离死区再重算。
 * 于是"配色不会产出不合格对比度"成为构造性质，而不是事后检查。
 */
export function palette(genome, hue, relation = "complementary") {
  const { L, C, T } = genome;
  const rel = HUE_RELATIONS[relation] || HUE_RELATIONS.complementary;
  const accentHue = (hue + rel.offset) % 360;

  const bgC = round(0.008 + C * 0.035, 4);
  let bgL = round(0.055 + 0.9 * L, 4);

  const groundsFor = (l) => ({
    bg: oklch(l, bgC, hue),
    // 朝远离交叉点的方向偏移：暗底更暗、亮底更亮 → 与 bg 同侧，永不分跨
    surface: oklch(round(clamp(l + (l < CROSSOVER_L ? -0.055 : 0.062), 0.012, 0.988), 4), bgC * 1.4, hue),
  });

  let G = groundsFor(bgL);
  let text;
  let textDim;
  let accentText;
  let worst = 0;

  for (let i = 0; i <= 48; i++) {
    text = ensureContrastMulti([G.bg, G.surface], hue, 0.015, 7.0);
    textDim = ensureContrastMulti([G.bg, G.surface], hue, 0.015, 4.5);
    accentText = ensureContrastMulti([G.bg, G.surface], accentHue, 0.08 + C * 0.1, 4.5);
    worst = Math.min(
      ...[text, textDim, accentText].flatMap((fg) => [contrast(fg, G.bg), contrast(fg, G.surface)]),
    );
    if (worst >= 4.5) break;
    // 推离死区：往当前这一侧更极端的方向走
    bgL = round(clamp(bgL + (bgL < CROSSOVER_L ? -0.02 : 0.02), 0.015, 0.985), 4);
    G = groundsFor(bgL);
  }

  const { bg, surface } = G;
  // 强调：装饰用的高饱和色（不做文字，无需达标）
  const accent = oklch(0.62 + C * 0.1, 0.1 + C * 0.16, accentHue);
  // 分隔线：纯色（不用 color-mix，保证可预测可校验）
  const rule = oklch(round(bgL + (bgL < CROSSOVER_L ? 0.14 : -0.14), 4), bgC * 2, hue);

  return {
    bg,
    surface,
    text,
    textDim,
    accent,
    accentText,
    rule,
    accentHue,
    relation,
    bgL,
    grainOpacity: round(0.015 + T * 0.06, 3),
    radius: Math.round(genome.R * 26),
    hue,
    /** 生成期自检结果：所有文字配对的实际对比度 */
    contrastReport: [
      { label: "text/bg", fg: text, bg, ratio: round(contrast(text, bg), 2) },
      { label: "text/surface", fg: text, bg: surface, ratio: round(contrast(text, surface), 2) },
      { label: "textDim/bg", fg: textDim, bg, ratio: round(contrast(textDim, bg), 2) },
      { label: "accentText/bg", fg: accentText, bg, ratio: round(contrast(accentText, bg), 2) },
      { label: "accentText/surface", fg: accentText, bg: surface, ratio: round(contrast(accentText, surface), 2) },
    ],
  };
}

/** 在明度轴上从 a 向 b 走 t 比例。 */
function clampLerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * 把 palette + 字体角色序列化成 :root 的 CSS 自定义属性。
 * 所有后续组件只消费变量，不再出现裸色值——换基因即换整片外观。
 */
export function tokenCss(paletteObj, aspect, genome) {
  const type = typeTokens(aspect, genome);
  const lines = [
    `:root{`,
    `--bg:${paletteObj.bg};`,
    `--surface:${paletteObj.surface};`,
    `--text:${paletteObj.text};`,
    `--text-dim:${paletteObj.textDim};`,
    `--accent:${paletteObj.accent};`,
    `--accent-text:${paletteObj.accentText};`,
    `--rule:${paletteObj.rule};`,
    `--radius:${paletteObj.radius}px;`,
    `--grain-opacity:${paletteObj.grainOpacity};`,
    type.css,
    `}`,
  ];
  return { css: lines.join(""), type, personality: kineticPersonality(genome) };
}

export { fontFaceCss, hueDistance };
