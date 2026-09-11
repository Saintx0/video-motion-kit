/**
 * plan.mjs — 规划器：把「内容 spec」编译成「一份完整的拍摄计划」。
 *
 * 这是整个重写的核心，也是"反过拟合"真正落地的地方：
 *
 *   旧库 —— Step 0 是一张「题材 → 原型 → 骨架组合」的**查表**，同类题材必然同解；
 *          多样性靠散文要求 Agent "自觉列九维差异清单"。
 *   新库 —— 布局/动效/接缝/载体/节奏都是**被抽样的连续参数**，
 *          且抽样在约束空间内进行：不满足与历史成片的距离就重新抽，而不是打印一行提醒。
 *
 * 于是"两部片长得一样"在结构上变得难以发生——不是靠自觉，是靠构造。
 *
 * 确定性：同 spec + 同 seed → 逐字节相同的计划。重试轮次用独立子流，
 * 所以给某个维度加一次抽样不会让整部片重新洗牌。
 */

import { makeRng, fnv1a32, round } from "../core/rng.mjs";
import { normalizeGenome, mutateGenome, describeGenome } from "../core/genome.mjs";
import { hueDistance } from "../core/color.mjs";
import { FORMS, allowedLayouts, validateForm, inferForm } from "../forms/index.mjs";
import { LAYOUT_IDS, normalizeContent } from "../layouts/index.mjs";
import { ENTRANCE_KINDS } from "../motion/entrance.mjs";
import { CAMERA_TYPES } from "../motion/camera.mjs";
import { AMBIENT_KINDS } from "../motion/ambient.mjs";
import { SEAM_KINDS, seamOverlap } from "../seams/index.mjs";
import { filmVector, worstDistance, diffDimensions } from "./distance.mjs";
import { scoreFamilies, FAMILIES } from "./styles.mjs";
import { recent as recentEntries } from "./ledger.mjs";
import { loadNarrativeForms, scoreNarratives, narrativeIds } from "./narrative.mjs";

export const RHYTHMS = ["standard", "accelerate", "breathing", "impact"];
export const CARRIERS = ["progress-rail", "camera-language", "color-narrative", "symbol-recur"];
export const HUE_RELATIONS = ["analogous", "complementary", "split", "triadic"];

/** 按内容量估算本场需要多长（停留保底：每个信息组清晰完成→离场 ≥1.3s）。 */
export function estimateDuration(formId, content) {
  const f = FORMS[formId] || FORMS.statement;
  let extra = 0;
  extra += (content.support?.length || 0) * 0.3;
  extra += (content.items?.length || 0) * 0.55;
  extra += (content.sides?.length || 0) * 0.4;
  if (content.stat) extra += 0.5;
  if (content.headline && content.headline.length > 12) extra += 0.4;
  return round(f.minDuration + Math.min(2.4, extra), 2);
}

/* ------------------------------------------------------------------ */
/* 参数采样                                                            */
/* ------------------------------------------------------------------ */

function sampleLayoutParams(layoutId, rng, aspect) {
  // 确定性 canvas 氛围层：默认不用，少数场次用来突破纯 CSS 的表现力天花板
  const canvas = rng.weighted([["none", 7], ["particles", 2], ["flowField", 2]]);
  const base = { maskRise: false, ambSide: rng.chance(0.5) ? 1 : -1, canvas };
  switch (layoutId) {
    case "anchor": {
      const align = rng.weighted([["left", 4], ["center", 2], ["right", 1.5]]);
      return {
        ...base,
        ax: round(rng.range(0, align === "left" ? 0.5 : align === "right" ? 0.5 : 0.25), 3),
        ay: round(rng.range(0, 0.75), 3),
        width: round(rng.range(0.5, 0.76), 3),
        align,
        // scrim 由对齐方向推导而非随机：保证文字压在遮罩浓的一侧（可读性优先）
        scrim: align === "right" ? "r" : align === "center" ? "u" : "l",
      };
    }
    case "split": {
      const axis = aspect === "portrait" ? rng.weighted([["y", 3], ["x", 1]]) : rng.weighted([["x", 3], ["y", 1]]);
      return {
        ...base,
        axis,
        ratio: round(rng.range(0.4, 0.6), 3),
        gap: round(rng.range(0.03, 0.07), 3),
        divider: rng.weighted([["rule", 3], ["none", 1]]),
      };
    }
    case "stack":
      return {
        ...base,
        cols: rng.weighted([[1, 2], [2, 3], [3, 2]]),
        gap: round(rng.range(0.022, 0.05), 3),
        cardStyle: rng.weighted([["plain", 3], ["surface", 2], ["outline", 2]]),
        max: rng.int(2, 4),
      };
    case "field": {
      const corner = rng.pick(["tl", "tr", "bl", "br"]);
      return {
        ...base,
        corner,
        width: round(rng.range(0.5, 0.72), 3),
        scrim: corner[1] === "l" ? "l" : "r",
      };
    }
    case "rail":
      return {
        ...base,
        // 竖屏走纵向轨道（读起来像时间轴），横屏走横向
        axis: aspect === "portrait" ? "y" : "x",
        railPos: round(rng.range(0.24, 0.46), 3),
        max: rng.int(3, 4),
      };
    case "diagram":
      return {
        ...base,
        kind: rng.weighted([["trend", 4], ["topology", 2], ["bars", 2]]),
        chartH: round(rng.range(0.3, 0.46), 3),
      };
    case "mosaic":
      return {
        ...base,
        // 网格场里图片会盖满画面，canvas 在背后完全看不见——直接关掉，不浪费渲染
        canvas: "none",
        cols: rng.int(2, 3),
        rows: rng.int(1, 2),
        gap: round(rng.range(0.02, 0.05), 3),
      };
    default:
      return base;
  }
}

/** 生成一个候选（第 n 次尝试有独立子流 → 重试不影响其它维度的确定性）。 */
function sampleCandidate({ spec, packs, seed, attempt, allowFamilies }) {
  const rng = makeRng(fnv1a32(`${seed}::try${attempt}`));
  const filmRng = rng.derive("film");

  /* --- 影片级 --- */
  const familyPool = allowFamilies.length ? allowFamilies : FAMILIES;
  const family = filmRng.pick(familyPool);
  const inFamily = packs.filter((p) => p.family === family);
  const pack = inFamily.length ? filmRng.pick(inFamily) : filmRng.pick(packs);

  const genome = mutateGenome(normalizeGenome(pack.dna), filmRng, 0.1);
  const hue = Math.round((pack.hue + filmRng.range(-20, 20) + 360) % 360);
  const hueRelation = filmRng.pick(HUE_RELATIONS);
  const rhythm = filmRng.pick(RHYTHMS);
  const carrier = filmRng.pick(CARRIERS);

  /* --- 影片级叙事形态（形态管顺序，布局管版式）--- */
  const forms = loadNarrativeForms();
  const hits = scoreNarratives(spec.brief);
  const allNarratives = narrativeIds();
  let narrative;
  if (spec.narrative && allNarratives.includes(spec.narrative)) {
    narrative = spec.narrative; // 作者指定，优先
  } else if (hits.length && filmRng.chance(0.55)) {
    narrative = hits[0]; // 题材命中时大概率采纳，保留随机性避免"查表即宿命"
  } else {
    narrative = filmRng.pick(allNarratives);
  }
  const narrativeForm = forms.find((f) => f.id === narrative) || null;

  /* --- 场次级 --- */
  const scenes = spec.scenes.map((s, i) => {
    const srng = rng.derive(`scene${i}`);
    const content = normalizeContent(s.content || {});
    const form = s.form || inferForm(content);
    const legal = allowedLayouts(form, LAYOUT_IDS);
    // 允许 spec 指定布局作为**建议**：合法就采纳（作者意图优先），
    // 不合法则忽略并照常抽样——保证不会有"抽不到解"的死锁。
    const hint = s.layout && legal.includes(s.layout) ? s.layout : null;
    const layout = hint || srng.pick(legal);
    const params = sampleLayoutParams(layout, srng, spec.aspect || "portrait");

    // 入场语法：保证全片至少出现两种（"全片一种入场手感"本身就是同质化）
    const entrance = srng.pick(ENTRANCE_KINDS);
    const ambient = srng.pick(AMBIENT_KINDS);
    // 没有媒体层就不抽运镜（避免对不存在的元素生成 tween）
    const hasMedia = !!content.media || layout === "field";
    const camera = hasMedia ? srng.pick(CAMERA_TYPES) : null;

    return {
      index: i,
      form,
      content,
      layout,
      params,
      motion: { entrance, ambient, camera },
      netDuration: estimateDuration(form, content),
      cameraDir: srng.chance(0.5) ? 1 : -1,
      ambientDir: srng.chance(0.5) ? 1 : -1,
      // 显式指定的布局 = 作者意图，后续的去重环节不得覆盖它
      explicitLayout: !!hint,
    };
  });

  // 相邻场不得同布局（连续同构图是最刺眼的同质化）。
  // 但**显式指定**的布局不动——改前一场来避让，改不动就放行。
  for (let i = 1; i < scenes.length; i++) {
    if (scenes[i].layout !== scenes[i - 1].layout) continue;
    if (scenes[i].explicitLayout) {
      if (scenes[i - 1].explicitLayout) continue; // 两边都是作者指定，尊重作者
      const legalPrev = allowedLayouts(scenes[i - 1].form, LAYOUT_IDS).filter((l) => l !== scenes[i].layout);
      if (legalPrev.length) {
        scenes[i - 1].layout = legalPrev[0];
        scenes[i - 1].params = sampleLayoutParams(legalPrev[0], rng.derive(`fixp${i}`), spec.aspect || "portrait");
      }
      continue;
    }
    const legal = allowedLayouts(scenes[i].form, LAYOUT_IDS).filter((l) => l !== scenes[i - 1].layout);
    if (legal.length) {
      scenes[i].layout = legal[0];
      scenes[i].params = sampleLayoutParams(legal[0], rng.derive(`fix${i}`), spec.aspect || "portrait");
    }
  }

  // 入场/运镜/环境/接缝各自用**独立洗牌后的轮转**分配，而不是逐场独立随机。
  // 逐场独立随机会让"全片只有一种运镜"成为高频事件（短片上尤其明显）；
  // 轮转保证同一部片内部的词汇多样性，洗牌保证不同片子之间起点不同。
  // 每部片只取**词汇表的一个子集**——这本身就是多样性维度。
  // 反例（本内核第一版踩过）：若每片都把全部 3 种入场语法轮一遍，
  // 则任意两片的入场语法集合恒等，"入场语法"这个差异维度永久失效。
  const vocab = (key, all, minN, maxN) => {
    const r = rng.derive("vocab-" + key);
    const n = Math.max(1, Math.min(all.length, r.int(minN, Math.min(maxN, all.length))));
    return r.sample(all, n);
  };
  const entOrder = vocab("entrance", ENTRANCE_KINDS, 2, 3);
  const camOrder = vocab("camera", CAMERA_TYPES, 2, 3);
  const ambOrder = vocab("ambient", AMBIENT_KINDS, 2, 3);
  const seamOrder = vocab("seam", SEAM_KINDS, 2, 3);

  let ci = 0;
  let ai = 0;
  let si = 0;
  scenes.forEach((s, i) => {
    s.motion.entrance = entOrder[i % entOrder.length];
    s.motion.ambient = ambOrder[ai++ % ambOrder.length];
    if (s.motion.camera) s.motion.camera = camOrder[ci++ % camOrder.length];
    if (i === scenes.length - 1) {
      s.seam = { kind: "cut", overlap: 0 };
    } else {
      const kind = seamOrder[si++ % seamOrder.length];
      s.seam = { kind, overlap: seamOverlap(kind) };
    }
  });

  /* --- 时间轴 --- */
  let cursor = 0;
  scenes.forEach((s, i) => {
    s.start = round(cursor, 3);
    const nextOverlap = i < scenes.length - 1 ? scenes[i + 1].seam.overlap : 0;
    // clip 时长 = 本场净时长 + 与下一场的重叠（框架按 [start, start+duration) 显隐）
    s.clipDuration = round(s.netDuration + nextOverlap + 0.05, 3);
    cursor = round(cursor + s.netDuration, 3);
  });
  const duration = round(cursor, 3);

  return {
    film: {
      slug: spec.slug,
      title: spec.title || spec.slug,
      brief: spec.brief || "",
      aspect: spec.aspect || "portrait",
      fps: spec.fps || 30,
      duration,
      family,
      variant: pack.id,
      packName: pack.name,
      genome,
      hue,
      hueRelation,
      rhythm,
      carrier,
      narrative,
      narrativeName: narrativeForm?.name || narrative,
      narrativeBeats: narrativeForm?.beats || [],
      narrativePitfall: narrativeForm?.pitfall || "",
      form: scenes.map((s) => s.form).join(">"),
      seed: String(seed),
      attempt,
      // 可选：注入独立浏览器播放层（让双击 index.html 也能播；默认关，避免遮挡 Studio）
      standalone: spec.standalone === true,
    },
    scenes,
  };
}

/* ------------------------------------------------------------------ */
/* 主入口                                                              */
/* ------------------------------------------------------------------ */

/**
 * @param {object} o
 * @param {object} o.spec    { slug, title, aspect, brief, scenes:[{form?,content}] }
 * @param {object[]} o.packs loadPacks() 的结果
 * @param {object} o.ledger  loadLedger() 的结果
 * @param {number} [o.minDiff] 要求与最近成片不同的维度数
 * @param {number} [o.compareRecent] 对比最近几部
 */
export function planFilm({ spec, packs, ledger, minDiff = 5, compareRecent = 2, maxAttempts = 80 }) {
  if (!packs.length) throw new Error("没有可用的风格包（styles/ 为空？）");

  // 内容自检：缺必需字段直接报错，不要生成一个空壳片
  const problems = [];
  spec.scenes.forEach((s, i) => {
    const content = normalizeContent(s.content || {});
    const form = s.form || inferForm(content);
    const missing = validateForm(form, content);
    if (missing.length) problems.push(`S${i + 1} (${form}) 缺少字段: ${missing.join(", ")}`);
  });
  if (problems.length) throw new Error(`spec 内容不完整:\n  ${problems.join("\n  ")}`);

  const seed = spec.seed || spec.slug;
  const recentVecs = recentEntries(ledger, compareRecent).map((e) => ({
    slug: e.slug,
    form: e.form,
    narrative: e.narrative || e.form || null,
    family: e.family,
    variant: e.variant,
    aspect: e.aspect,
    hue: e.hue,
    genome: e.genome,
    rhythm: e.rhythm,
    carrier: e.carrier,
    layouts: e.layouts || [],
    entrances: e.entrances || [],
    cameras: e.cameras || [],
    seams: e.seams || [],
    forms: e.forms || (e.form ? String(e.form).split(">") : []),
  }));

  // brief 打分给族排序，但族冷却优先于题材惯性
  const briefScore = scoreFamilies(packs, spec.brief);
  const ranked = FAMILIES.slice().sort((a, b) => (briefScore[b] || 0) - (briefScore[a] || 0));
  const recentFamilies = new Set(recentVecs.slice(0, 2).map((e) => e.family));
  const recentVariants = new Set(recentVecs.slice(0, 4).map((e) => e.variant));

  let best = null;
  let relaxations = [];

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    // 族冷却：前几轮优先避开近期族，后期放宽
    const allowFamilies =
      attempt < maxAttempts * 0.6
        ? ranked.filter((f) => !recentFamilies.has(f)).length
          ? ranked.filter((f) => !recentFamilies.has(f))
          : ranked
        : ranked;

    const candidate = sampleCandidate({ spec, packs, seed, attempt, allowFamilies });

    // 变体冷却
    if (recentVariants.has(candidate.film.variant) && attempt < maxAttempts * 0.6) continue;

    // 载体冷却：载体相同是最容易被一眼看出的雷同（"又是那条进度线"）
    if (recentVecs[0] && candidate.film.carrier === recentVecs[0].carrier && attempt < maxAttempts * 0.6) continue;

    // 节奏冷却
    if (recentVecs[0] && candidate.film.rhythm === recentVecs[0].rhythm && attempt < maxAttempts * 0.5) continue;

    // 影片级叙事形态冷却（形态管顺序——连着两部倒计时会一眼看出"又是那套"）
    if (recentVecs[0] && candidate.film.narrative === recentVecs[0].narrative && attempt < maxAttempts * 0.6) continue;

    // 色相冷却
    const lastHue = recentVecs.find((e) => Number.isFinite(e.hue));
    if (lastHue && hueDistance(candidate.film.hue, lastHue.hue) < 60 && attempt < maxAttempts * 0.7) continue;

    const vec = filmVector(candidate);
    const d = worstDistance(vec, recentVecs);
    candidate.diversity = d;
    candidate.diversity.rows = recentVecs.length
      ? diffDimensions(vec, recentVecs[0]).rows
      : [];

    if (!best || d.count > best.diversity.count) best = candidate;
    if (d.count >= minDiff) {
      best = candidate;
      if (attempt > 0) relaxations.push(`第 ${attempt + 1} 次抽样才满足 ≥${minDiff} 维差异`);
      break;
    }
    relaxations.push(`尝试 ${attempt + 1}: 仅 ${d.count} 维差异（需 ${minDiff}）`);
  }

  if (!best) throw new Error("规划失败：没有产生任何候选");
  best.diversity.relaxations = relaxations.slice(-6);
  best.diversity.minDiff = minDiff;
  best.diversity.genomeLabel = describeGenome(best.film.genome);
  return best;
}
