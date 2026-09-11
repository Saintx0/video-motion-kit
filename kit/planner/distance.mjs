/**
 * distance.mjs — 成片之间的距离度量。反重复的"裁决"一侧。
 *
 * 与旧库的差别：旧库把它做成"给 Agent 的建议票"（可以不理），
 * 这里它是**生成器的硬约束**——不满足就重新抽样，而不是打印一行提醒。
 */

import { round } from "../core/rng.mjs";
import { genomeDistance } from "../core/genome.mjs";
import { hueDistance } from "../core/color.mjs";

/** 集合 Jaccard 相似度（0=完全不同，1=完全相同）。 */
export function jaccard(a = [], b = []) {
  const A = new Set(a);
  const B = new Set(b);
  if (!A.size && !B.size) return 1;
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  const union = A.size + B.size - inter;
  return union === 0 ? 0 : inter / union;
}

/** 集合重叠个数。 */
export function overlap(a = [], b = []) {
  const B = new Set(b);
  return a.filter((x) => B.has(x)).length;
}

/**
 * 序列距离：逐位置比较，返回"不同位置占比"（0=完全同序，1=全不同）。
 *
 * 为什么不能对布局/形态用 Jaccard：布局是**有序**的，
 * [field, anchor, stack] 与 [stack, anchor, field] 是最像的两种片（只是顺序不同），
 * 但集合 Jaccard = 1.0 会判定"完全相同"，而反过来集合相同顺序不同时我们**确实**希望判为不同。
 */
export function seqDistance(a = [], b = []) {
  if (!a.length || !b.length) return null;
  const n = Math.max(a.length, b.length);
  let diff = 0;
  for (let i = 0; i < n; i++) if (a[i] !== b[i]) diff++;
  return diff / n;
}

/**
 * 把一部片的计划压成可比特征向量。
 * 只包含**机器可判定**的维度——人工维度（景别配比等）不进来。
 */
export function filmVector(plan) {
  const scenes = plan.scenes || [];
  return {
    slug: plan.film.slug,
    form: plan.film.form || null,
    narrative: plan.film.narrative || null,
    family: plan.film.family,
    variant: plan.film.variant,
    aspect: plan.film.aspect,
    hue: plan.film.hue,
    genome: plan.film.genome,
    rhythm: plan.film.rhythm,
    carrier: plan.film.carrier,
    layouts: scenes.map((s) => s.layout),
    entrances: [...new Set(scenes.map((s) => s.motion.entrance))],
    cameras: [...new Set(scenes.map((s) => s.motion.camera).filter(Boolean))],
    seams: [...new Set(scenes.map((s) => s.seam?.kind).filter(Boolean))],
    forms: scenes.map((s) => s.form),
  };
}

/** 比较阈值（可在 spec 里覆盖）。 */
export const DEFAULT_THRESHOLDS = {
  hueMinDelta: 60,
  genomeMin: 0.16,
  layoutJaccardMax: 0.5,
  streamOverlapMax: 1,
};

/**
 * 逐维度比较两部片。返回 { rows, count, comparable }。
 * count 只统计**两边都有值**且判定为"不同"的维度。
 */
export function diffDimensions(a, b, thresholds = {}) {
  const t = { ...DEFAULT_THRESHOLDS, ...thresholds };
  const rows = [];
  const add = (dim, comparable, different, note) => rows.push({ dim, comparable, different, note });

  add("叙事形态序列", !!(a.forms?.length && b.forms?.length), (seqDistance(a.forms, b.forms) ?? 1) >= 0.5,
    `同序率 ${round(1 - (seqDistance(a.forms, b.forms) ?? 1), 2)}`);
  add("影片级形态", !!a.narrative && !!b.narrative, a.narrative !== b.narrative, `${a.narrative} → ${b.narrative}`);
  add("美学族", !!a.family && !!b.family, a.family !== b.family, `${a.family} → ${b.family}`);
  add("风格变体", !!a.variant && !!b.variant, a.variant !== b.variant, `${a.variant} → ${b.variant}`);
  add("画幅", !!a.aspect && !!b.aspect, a.aspect !== b.aspect, `${a.aspect} → ${b.aspect}`);
  add("色相", Number.isFinite(a.hue) && Number.isFinite(b.hue),
    hueDistance(a.hue, b.hue) >= t.hueMinDelta, `Δ${Math.round(hueDistance(a.hue, b.hue))}°`);
  add("基因", !!a.genome && !!b.genome, genomeDistance(a.genome, b.genome) >= t.genomeMin,
    `d=${round(genomeDistance(a.genome, b.genome), 3)}`);
  add("布局序列", !!(a.layouts?.length && b.layouts?.length), (seqDistance(a.layouts, b.layouts) ?? 1) >= 0.5,
    `同序率 ${round(1 - (seqDistance(a.layouts, b.layouts) ?? 1), 2)}`);
  add("入场语法", !!(a.entrances?.length && b.entrances?.length), overlap(a.entrances, b.entrances) <= t.streamOverlapMax,
    `重叠 ${overlap(a.entrances, b.entrances)}`);
  add("镜头运动", !!(a.cameras?.length && b.cameras?.length), overlap(a.cameras, b.cameras) <= t.streamOverlapMax,
    `重叠 ${overlap(a.cameras, b.cameras)}`);
  add("接缝词汇", !!(a.seams?.length && b.seams?.length), overlap(a.seams, b.seams) <= t.streamOverlapMax,
    `重叠 ${overlap(a.seams, b.seams)}`);
  add("贯穿载体", !!a.carrier && !!b.carrier, a.carrier !== b.carrier, `${a.carrier} → ${b.carrier}`);
  add("节奏结构", !!a.rhythm && !!b.rhythm, a.rhythm !== b.rhythm, `${a.rhythm} → ${b.rhythm}`);

  const comparable = rows.filter((r) => r.comparable).length;
  const count = rows.filter((r) => r.comparable && r.different).length;
  return { rows, count, comparable };
}

/** 对最近若干部取"最差距离"——规划器要最大化它。 */
export function worstDistance(candidate, recentVectors, thresholds) {
  if (!recentVectors.length) return { count: 99, comparable: 0, worst: null };
  let worst = null;
  for (const r of recentVectors) {
    const d = diffDimensions(candidate, r, thresholds);
    if (!worst || d.count < worst.count) worst = { ...d, against: r.slug };
  }
  return { ...worst, worst: worst.against };
}
