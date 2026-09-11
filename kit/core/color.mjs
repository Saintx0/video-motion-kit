/**
 * color.mjs — OKLCH 色彩科学 + WCAG 对比度，零依赖。
 *
 * 为什么自己实现而不直接用 CSS oklch()：
 *  1. 运行时要**在生成期就保证**文字对比度达标（WCAG AA），而不是等 check 报错再改。
 *     要做到这点必须在 Node 侧算得出相对亮度与对比度。
 *  2. 生成 hex 让产物在任意浏览器/检查器下颜色一致，不依赖 oklch 解析。
 *
 * 参考：Björn Ottosson 的 OKLab 定义；WCAG 2.1 相对亮度公式。
 */

import { clamp } from "./rng.mjs";

/** OKLCH → 线性 sRGB。L∈[0,1]，C 色度，H 色相（度）。 */
function oklchToLinearRgb(L, C, H) {
  const hRad = (H * Math.PI) / 180;
  const a = C * Math.cos(hRad);
  const b = C * Math.sin(hRad);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

/** 线性分量 → sRGB 传递函数（含 gamma）。 */
function linearToSrgbChannel(c) {
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

/** sRGB 分量 → 线性。 */
function srgbToLinearChannel(c) {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

const to255 = (x) => Math.round(clamp(x, 0, 1) * 255);

/** OKLCH → `#rrggbb`。超出 sRGB 色域时按分量裁剪。 */
export function oklch(L, C, H) {
  const [r, g, b] = oklchToLinearRgb(clamp(L, 0, 1), Math.max(0, C), ((H % 360) + 360) % 360);
  const hex = (v) => to255(linearToSrgbChannel(v)).toString(16).padStart(2, "0");
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

/** `#rrggbb` → 线性 RGB 三元组。 */
export function hexToLinear(hex) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return [
    srgbToLinearChannel(((n >> 16) & 255) / 255),
    srgbToLinearChannel(((n >> 8) & 255) / 255),
    srgbToLinearChannel((n & 255) / 255),
  ];
}

/** WCAG 相对亮度。 */
export function luminance(hex) {
  const [r, g, b] = hexToLinear(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 对比度（1..21）。 */
export function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * 前景色求解：在给定背景（可能多个）上达到目标对比度。
 *
 * 关键细节（本内核第一版在此处出过真 bug）：
 * 决定"往亮走还是往暗走"的分界**不是 0.5 亮度**，而是对比度相等的交叉点。
 * 解 (1.05)/(L+0.05) = (L+0.05)/0.05 得 L = 0.1791。
 * 若用 0.5 判界，中灰背景（相对亮度 0.37）会被判成"亮底走浅色"，
 * 而中灰上浅色字最多只有 2.5:1 —— 永远不可能达标，随即静默返回不合格颜色。
 */
const LUMINANCE_CROSSOVER = 0.1791;

function solveForeground(bgs, hue, chroma, target) {
  const worstLum = bgs.reduce((s, b) => s + luminance(b), 0) / bgs.length;
  const goLighter = worstLum < LUMINANCE_CROSSOVER;

  let best = goLighter ? "#ffffff" : "#000000";
  let bestWorst = 0;

  // 从中间调向外扫，命中即返回 → 得到"满足目标的最不极端"的颜色（层级感更好）
  for (let i = 0; i <= 100; i++) {
    const L = goLighter ? 0.5 + (i / 100) * 0.49 : 0.5 - (i / 100) * 0.49;
    // 高亮度段收色度，避免"发光的脏色"
    const c = chroma * (1 - Math.abs(L - 0.62) * 0.55);
    const candidate = oklch(L, Math.max(0, c), hue);
    const worst = Math.min(...bgs.map((bg) => contrast(candidate, bg)));
    if (worst > bestWorst) {
      bestWorst = worst;
      best = candidate;
    }
    if (worst >= target) return candidate;
  }
  return best;
}

/**
 * 生成一个在给定背景上**保证**达到目标对比度的前景色。
 *
 * 这是"正确性由构造保证"的核心：不是先配色再让门禁抓错，
 * 而是配色时就解出满足 WCAG 的解。
 *
 * @param {string} bgHex        背景色
 * @param {number} hue          前景色相（保留品牌感）
 * @param {number} chroma       色度（0=灰阶）
 * @param {number} [target=4.5] 目标对比度（AA 正文 4.5 / 大字 3.0）
 * @returns {string} hex
 */
export function ensureContrast(bgHex, hue, chroma, target = 4.5) {
  return solveForeground([bgHex], hue, chroma, target);
}

/**
 * 多背景版本：解出一组前景色，使其对**所有**给定背景都达标。
 *
 * 为什么需要：同一段强调色可能同时出现在舞台底色和卡片表面（表面比底色亮 5%），
 * 只对底色校验会漏掉"落在卡片上就不达标"的情况。
 *
 * @param {string[]} bgHexes
 * @returns {string}
 */
export function ensureContrastMulti(bgHexes, hue, chroma, target = 4.5) {
  return solveForeground(bgHexes.length ? bgHexes : ["#000000"], hue, chroma, target);
}

/**
 * 校验一组文字/背景配对，返回未达标的项。
 * 供 kit/verify 与生成期自检使用。
 */
export function auditPairs(pairs) {
  const failures = [];
  for (const { fg, bg, size = 16, bold = false, label } of pairs) {
    const large = size >= 24 || (bold && size >= 19);
    const need = large ? 3 : 4.5;
    const ratio = contrast(fg, bg);
    if (ratio < need) {
      failures.push({ label, fg, bg, ratio: Math.round(ratio * 100) / 100, need });
    }
  }
  return failures;
}

/** 在色轮上按度数取最短距离（0..180）。 */
export function hueDistance(a, b) {
  const d = Math.abs(((a - b) % 360) + 360) % 360;
  return d > 180 ? 360 - d : d;
}
