/**
 * genome.mjs — 七维基因：视觉决策的连续参数空间。
 *
 * 每一维都是 [0,1] 的连续量，这是"反模板"的物理基础：
 * 抽样的是参数而不是菜单，所以两次都抽到同一"风格"也不会产出同一画面。
 *
 *  L 明暗张力  0=深空暗场 → 1=高调明亮
 *  C 色彩能量  0=近乎单色 → 1=高饱和撞色
 *  R 几何曲率  0=硬直角工业 → 1=圆润有机
 *  T 材质质感  0=洁净平面 → 1=粗粝颗粒
 *  D 空间景深  0=扁平图层 → 1=强烈纵深
 *  G 版式网格  0=自由拼贴 → 1=严格模数网格
 *  N 信息密度  0=大留白极简 → 1=高密度堆叠
 */

import { clamp, round } from "./rng.mjs";

export const GENOME_KEYS = ["L", "C", "R", "T", "D", "G", "N"];

/** 按维度边界把基因夹回合法范围。 */
export function normalizeGenome(g = {}) {
  const out = {};
  for (const k of GENOME_KEYS) {
    out[k] = round(clamp(Number.isFinite(g[k]) ? g[k] : 0.5, 0, 1), 3);
  }
  return out;
}

/**
 * 在基因空间里做有界变异（近亲演化）。
 * 幅度 sd 是"这部片离基底风格多远"——0=照搬基底，0.2=明显个性。
 */
export function mutateGenome(genome, rng, sd = 0.12) {
  const out = {};
  for (const k of GENOME_KEYS) {
    out[k] = round(clamp(genome[k] + rng.gauss(0, sd), 0, 1), 3);
  }
  return out;
}

/** 两个基因的加权曼哈顿距离，归一化到 [0,1]。 */
export const GENOME_WEIGHTS = { L: 1.0, C: 1.0, R: 0.6, T: 0.6, D: 0.9, G: 0.9, N: 0.9 };

export function genomeDistance(a, b) {
  let sum = 0;
  let wsum = 0;
  for (const k of GENOME_KEYS) {
    const w = GENOME_WEIGHTS[k];
    const av = Number.isFinite(a?.[k]) ? a[k] : 0.5;
    const bv = Number.isFinite(b?.[k]) ? b[k] : 0.5;
    sum += w * Math.abs(av - bv);
    wsum += w;
  }
  return wsum === 0 ? 0 : sum / wsum;
}

/** 人类可读的基因标签，用于打印配方票。 */
export function describeGenome(g) {
  return GENOME_KEYS.map((k) => `${k}:${g[k].toFixed(2)}`).join(" ");
}

/** 由基因推导"动效性格"——同一套动效原语在不同基因下应表现出不同脾气。 */
export function kineticPersonality(genome) {
  const { R, D, C, G } = genome;
  return {
    // 曲率低 → 干脆利落的强缓出；曲率高 → 更柔和的收束
    entryEase: R < 0.35 ? "power4.out" : R < 0.7 ? "power3.out" : "power2.out",
    // 景深高 → 镜头运动幅度更大
    cameraScale: round(1.05 + D * 0.1, 3),
    // 网格严格 → 位移幅度更克制（模数感）
    travel: Math.round(30 + G * 40),
    // 色彩能量低 → 强调动作更含蓄
    emphasisScale: round(1.03 + C * 0.04, 3),
  };
}
