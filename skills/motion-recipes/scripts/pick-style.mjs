#!/usr/bin/env node
/* pick-style —— 风格选型器：seed + 账本反重复 → 配方票（多样性运行时核心，Phase 0）
 *
 * 为什么存在：Step 0 意图转译表是"题材→唯一推荐"的收敛器，同类题材必然同款；九维差异清单
 * 依赖"记得最近成片"，新会话没有记忆。本工具把选风格变成：候选集（brief 打分）× 反重复冷却
 * （读用户级账本）× 确定性抽签（seed=hash(slug)，重跑结果一致）。输出的「配方票」贴进分镜表头，
 * storyboard-lint 自动校验与近期成片差异 ≥4 维。
 *
 * 用法：
 *   node pick-style.mjs --slug <项目slug> [--brief "<题材关键词>"] [--aspect portrait|landscape]
 *                       [--scenes N] [--seed N] [--allow-family tech|studio|editorial|lab]
 *                       [--out <file>] [--json]
 *
 * 反重复冷却（diversity.config.json 可调）：
 *   与前 2 部不同族 · 同变体隔 ≥4 部 · 色相与上一部差 ≥60° · 骨架组合 Jaccard <0.4 ·
 *   转场词汇与近期重叠 ≤1 · 载体/节奏/版式与上一部不同。
 * 约束把候选池清空时按 色相→变体→族 顺序放宽并在票面标注，绝不死锁。
 */
import { writeFileSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  loadDiversityConfig, loadLedger, recentEntries, diffDimensions, getPresets,
  fnv1a32, mulberry32, hueDist, jaccard, setOverlap,
  FAMILIES, SKELETONS, TRANSITIONS, CARRIERS, RHYTHMS, LAYOUTS,
  preferredTransitions,
} from "./style-genome.mjs";

const PRESETS = getPresets(); // 风格包加载（styles/ 是唯一权威数据源）
const FORMS = JSON.parse(readFileSync(new URL("../forms/forms.json", import.meta.url), "utf8")).forms; // 叙事形态池（forms/ 是唯一权威数据源）

const args = process.argv.slice(2);
const cfg = loadDiversityConfig();
const cd = cfg.cooldown;

const opt = (name, def = null) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : def;
};
const hasFlag = (name) => args.includes(name);

const slug = opt("--slug");
if (!slug) {
  console.error(`用法: node pick-style.mjs --slug <项目slug> [--brief "<题材关键词>"] [--aspect portrait|landscape] [--scenes N] [--seed N] [--out <file>] [--json]`);
  process.exit(2);
}
const brief = opt("--brief", "");
const aspectArg = opt("--aspect");
const aspect = aspectArg === "portrait" ? "9:16" : aspectArg === "landscape" ? "16:9" : null;
const scenes = Math.max(3, parseInt(opt("--scenes", "4"), 10) || 4);
const seedStr = opt("--seed") || slug;

/* ---------- 1. 账本与近期成片 ---------- */
const ledger = loadLedger(cfg);
const recent = recentEntries(ledger, cfg, Math.max(cfg.compareRecent, cd.variant));
const recentForCompare = recentEntries(ledger, cfg, cfg.compareRecent);
const last = recent[0] || null;
const lastHueEntry = recent.find((e) => Number.isFinite(e.hue));

/* ---------- 2. brief → 候选族（无信号则全族候选） ---------- */
const forcedFamily = opt("--allow-family"); // 显式强制同族 = 用户否决冷却，票面会注明
let briefFamilies = null;
let formHits = null;
if (brief.trim()) {
  const lower = brief.toLowerCase();
  const score = { tech: 0, studio: 0, editorial: 0, lab: 0 };
  for (const [id, p] of Object.entries(PRESETS)) {
    for (const kw of p.kw) if (lower.includes(kw.toLowerCase())) score[p.family]++;
  }
  const hits = Object.entries(score).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]);
  if (hits.length) briefFamilies = hits.map(([f]) => f);
  const fscore = [];
  for (const f of FORMS) {
    const kws = (f.keywords || []).filter((kw) => lower.includes(kw.toLowerCase())).length;
    if (kws > 0) fscore.push({ id: f.id, kws });
  }
  fscore.sort((a, b) => b.kws - a.kws);
  if (fscore.length) formHits = fscore.map((x) => x.id);
}
const ALL_FAMILIES = ["tech", "studio", "editorial", "lab"];
let eligibleFamilies = forcedFamily ? [forcedFamily] : (briefFamilies || ALL_FAMILIES.slice());

/* ---------- 3. 冷却过滤（色相→变体→族 顺序放宽，绝不死锁） ----------
 * 族冷却优先于题材惯性：brief 指向的族正在冷却时自动换族（这正是反重复的目的），
 * 确需原族用 --allow-family 显式强制。 */
const relaxed = [];
const famBlocked = new Set(recent.slice(0, cd.family).map((e) => e.family).filter(Boolean));
famBlocked.delete("custom");
let famAllowed = forcedFamily ? [forcedFamily] : eligibleFamilies.filter((f) => !famBlocked.has(f));
if (!forcedFamily && !famAllowed.length) {
  // 真换族：冷却中的族彻底排除（而非全族开放后又抽回去）
  famAllowed = ALL_FAMILIES.filter((f) => !famBlocked.has(f));
  if (!famAllowed.length) famAllowed = ALL_FAMILIES.slice(); // 四族全在冷却的极端情况
  relaxed.push(`题材信号指向「${briefFamilies.map((f) => FAMILIES[f]?.label || f).join("、")}」族，但该族在冷却中（与前 ${cd.family} 部同族）——已自动换族；确需原族请 --allow-family ${briefFamilies[0]} 强制`);
}
const variantBlocked = new Set(recent.slice(0, cd.variant).map((e) => e.variant).filter(Boolean));
const hueBlocked = (h) => lastHueEntry && Number.isFinite(lastHueEntry.hue) && hueDist(h, lastHueEntry.hue) < cd.hueMinDelta;

const withId = ([id, p]) => ({ id, ...p });
function candidates({ ignoreHue = false, ignoreVariant = false } = {}) {
  return Object.entries(PRESETS)
    .filter(([id, p]) =>
      famAllowed.includes(p.family) &&
      (ignoreVariant || !variantBlocked.has(id)) &&
      (ignoreHue || !hueBlocked(p.hue)))
    .map(withId);
}

let cands = candidates();
if (!cands.length) { cands = candidates({ ignoreHue: true }); relaxed.push(`色相冷却（与上一部差 ≥${cd.hueMinDelta}°）无候选，已放宽`); }
if (!cands.length) { cands = candidates({ ignoreHue: true, ignoreVariant: true }); relaxed.push(`变体冷却（隔 ≥${cd.variant} 部）无候选，已放宽`); }
if (!cands.length) { cands = Object.entries(PRESETS).map(withId); relaxed.push("族冷却仍无候选，已放宽——建议检查账本是否过度集中"); }
if (!cands.length) {
  console.error("[pick-style] 基因库为空，异常退出");
  process.exit(2);
}

/* ---------- 4. 确定性抽签 ---------- */
const rng = mulberry32(fnv1a32(seedStr));
const pick = (arr) => arr[Math.floor(rng() * arr.length)];
const clamp01 = (v) => Math.min(1, Math.max(0, v));

/* 载体/节奏/版式：约束是静态的，先一次性抽出（池已排除上一部的选择） */
function drawOnce(pool, mustDiffer, lastVal, relaxLabel) {
  let list = pool.slice();
  if (mustDiffer && lastVal) list = list.filter((x) => x !== lastVal);
  if (!list.length) { list = pool.slice(); relaxed.push(relaxLabel); }
  return pick(list);
}
const carrierType = drawOnce(Object.keys(CARRIERS).filter((t) => t !== "custom"), cd.carrierMustDiffer, last?.carrier?.type, "载体冷却无候选，已放宽");
const rhythm = drawOnce(Object.keys(RHYTHMS), cd.rhythmMustDiffer, last?.rhythm, "节奏冷却无候选，已放宽");
const layout = drawOnce(Object.keys(LAYOUTS), cd.layoutMustDiffer, last?.layout, "版式冷却无候选，已放宽");

/* 叙事形态：影片级反重复（v0.6.0）——brief 打分加权 + 账本冷却 */
const formBlocked = new Set(recent.slice(0, cd.form).map((e) => e.form).filter(Boolean));
let formPool = FORMS.filter((f) => !formBlocked.has(f.id));
if (!formPool.length) { formPool = FORMS.slice(); relaxed.push("叙事形态冷却无候选，已放宽"); }
const chosenForm = (() => {
  const bag = [];
  for (const f of formPool) {
    const w = formHits?.includes(f.id) ? 3 : 1;
    for (let i = 0; i < w; i++) bag.push(f);
  }
  return bag[Math.floor(rng() * bag.length)];
})();

/* 风格：候选内加权抽一个（brief 命中族权重 ×3）；35% 概率做"近亲变异"（DNA ±0.12 / 色相 ±20°），风格空间由 16 → 连续 */
function drawStyle() {
  const bag = [];
  for (const p of cands) {
    const w = (!forcedFamily && briefFamilies?.includes(p.family)) ? 3 : 1;
    for (let i = 0; i < w; i++) bag.push(p);
  }
  const base = bag[Math.floor(rng() * bag.length)];
  let dna = { L: base.L, C: base.C, R: base.R, T: base.T, D: base.D, G: base.G ?? 0.5, N: base.N ?? 0.5 };
  let hue = base.hue;
  let variant = base.id, mutationOf = null;
  if (rng() < 0.35) {
    mutationOf = base.id;
    variant = base.id + "*";
    const jitter = () => (rng() * 2 - 1) * 0.12;
    for (const k of ["L", "C", "R", "T", "D", "G", "N"]) dna[k] = +clamp01(dna[k] + jitter()).toFixed(2);
    hue = (base.hue + Math.round((rng() * 2 - 1) * 20) + 360) % 360;
    if (hueBlocked(hue)) hue = (lastHueEntry.hue + cd.hueMinDelta + 10 + Math.floor(rng() * 20)) % 360; // 推离到冷却距离外
  }
  return { base, dna, hue, variant, mutationOf };
}

/* 骨架弧：hook → (n-2) 个互异 mid → closer，按美学族亲和过滤；形态亲和加权；与近期骨架集合 Jaccard < 阈值 */
function drawSkeletons(family, formObj) {
  const pool = (role) => Object.keys(SKELETONS).filter((id) => SKELETONS[id].roles.includes(role) && SKELETONS[id].families.includes(family));
  const hooks = pool("hook"), mids = pool("mid"), closers = pool("closer");
  const wbag = (arr) => {
    const bag = [];
    for (const id of arr) { const w = formObj?.pairs?.includes(id) ? 3 : 1; for (let i = 0; i < w; i++) bag.push(id); }
    return bag;
  };
  let best = null, bestScore = Infinity;
  for (let t = 0; t < 40; t++) {
    const arc = [pick(wbag(hooks.length ? hooks : ["hero-photo"]))];
    const used = new Set([arc[0]]);
    for (let i = 0; i < scenes - 2; i++) {
      let cand = mids.filter((m) => !used.has(m) && m !== arc[arc.length - 1]);
      if (!cand.length) cand = mids.filter((m) => m !== arc[arc.length - 1]);
      if (!cand.length) cand = mids;
      const m = pick(cand); used.add(m); arc.push(m);
    }
    const closerCand = closers.filter((c) => !used.has(c));
    arc.push(pick(wbag(closerCand.length ? closerCand : (closers.length ? closers : ["closer"]))));
    const worst = Math.max(0, ...recentForCompare
      .filter((e) => e.skeletons?.length && e.slug !== slug)
      .map((e) => jaccard(arc, e.skeletons)));
    if (!best || worst < bestScore) best = { arc, worst };
    if (worst < cd.skeletonSeqSimilarityMax) return best;
  }
  return best; // 40 次仍不达标：取最不相似解，由全票差异体检兜底
}

/* 转场词池（≤3）：按基因动力学偏好加权，与近期重叠 ≤ 阈值；morph 条件苛刻不主动推 */
function drawTransitions(dna) {
  const pool = Object.keys(TRANSITIONS).filter((t) => t !== "morph");
  const prefs = preferredTransitions(dna).filter((t) => pool.includes(t));
  const weight = (t) => (prefs.indexOf(t) === 0 ? 4 : prefs.includes(t) ? 2 : 1);
  let best = null, bestScore = Infinity;
  for (let t = 0; t < 40; t++) {
    const bag = [];
    for (const id of pool) for (let w = 0; w < weight(id); w++) bag.push(id);
    const out = [];
    const avail = pool.slice();
    while (out.length < 3 && avail.length) {
      const wbag = bag.filter((x) => avail.includes(x));
      const chosen = wbag[Math.floor(rng() * wbag.length)];
      out.push(chosen);
      avail.splice(avail.indexOf(chosen), 1);
    }
    const worst = Math.max(0, ...recentForCompare
      .filter((e) => e.transitions?.length && e.slug !== slug)
      .map((e) => setOverlap(out, e.transitions)));
    if (!best || worst < bestScore) best = { out, worst };
    if (worst <= cd.transitionOverlapMax) return best;
  }
  return best;
}

/* ---------- 5. 组装配方票（整体重试直至差异达标） ---------- */
let result = null;
for (let attempt = 0; attempt < 200; attempt++) {
  const style = drawStyle();
  const sk = drawSkeletons(style.base.family, chosenForm);
  const tr = drawTransitions(style.dna);
  const vote = {
    schema: "style-vote/1",
    slug,
    seed: seedStr,
    generatedAt: new Date().toISOString().slice(0, 19) + "Z",
    form: chosenForm.id,
    tempo: chosenForm.tempo || null,
    family: style.base.family,
    variant: style.variant,
    mutationOf: style.mutationOf,
    dna: { L: +style.dna.L.toFixed(2), C: +style.dna.C.toFixed(2), R: +style.dna.R.toFixed(2), T: +style.dna.T.toFixed(2), D: +style.dna.D.toFixed(2), G: +style.dna.G.toFixed(2), N: +style.dna.N.toFixed(2) },
    hue: style.hue,
    aspect,
    scenes,
    skeletons: sk.arc,
    transitions: tr.out,
    carrier: { type: carrierType, note: "" },
    rhythm,
    layout,
  };
  const diffs = recentForCompare
    .filter((e) => e.slug !== slug)
    .map((e) => ({ slug: e.slug, ...diffDimensions(vote, e, cfg) }));
  const min = diffs.length ? Math.min(...diffs.map((d) => d.count)) : Infinity;
  const need = Math.min(cfg.minDiffDimensions, diffs.length ? Math.min(...diffs.map((d) => d.comparable)) : cfg.minDiffDimensions);
  if (!result || min > result.min) result = { vote, diffs, min, need };
  if (min >= need) { result = { vote, diffs, min, need }; break; }
}

const { vote, diffs, min, need } = result;

/* ---------- 6. 输出 ---------- */
const familyLabel = FAMILIES[vote.family]?.label || vote.family;
// 逐对达标线 = min(minDiffDimensions, 该对可比较维度数)
diffs.forEach((d) => (d.needAllowed = Math.min(cfg.minDiffDimensions, d.comparable)));
const diffLines = diffs.map((d) => `vs ${d.slug}：${d.count}/${d.comparable} 维结构性不同${d.count >= d.needAllowed ? " ✓" : " ⚠"}（达标线 ${d.needAllowed}）`);

const card = `=======================================================
  🎲 风格配方票 —— ${slug}  (seed=${vote.seed} · 候选 ${cands.length} 变体 · 对比近期 ${diffs.length} 部)
=======================================================
风格：${familyLabel} / ${vote.variant}${vote.mutationOf ? `（${vote.mutationOf} 的近亲变异）` : ""}
叙事形态：${chosenForm.name}（${chosenForm.en}）— ${chosenForm.summary}
形态节拍：${chosenForm.beats.join(" | ")}${chosenForm.tempo ? `\n选曲参考：目标 BPM ${chosenForm.tempo}（剪映选曲/变速按此档位，详见 references/audio-pacing.md §剪映适配）` : ""}
基因：L:${vote.dna.L} C:${vote.dna.C} R:${vote.dna.R} T:${vote.dna.T} D:${vote.dna.D} · G(网格):${vote.dna.G} N(密度):${vote.dna.N} · hue ${vote.hue}° · ${vote.aspect || "画幅待定"} · ${vote.scenes} 场
骨架弧：${vote.skeletons.join(" → ")}
转场词池（≤3）：${vote.transitions.join(" / ")}
贯穿载体：${CARRIERS[vote.carrier.type]?.label || vote.carrier.type}${vote.carrier.note ? `（${vote.carrier.note}）` : ""}
节奏结构：${RHYTHMS[vote.rhythm]?.label || vote.rhythm}
版式重心：${LAYOUTS[vote.layout]?.label || vote.layout}
差异体检：${diffLines.join("；") || "（账本无近期条目，跳过对比）"}
放宽记录：${relaxed.length ? relaxed.join("；") : "无——全部冷却规则满足"}
-------------------------------------------------------
下一步：
  1. 把下方 style-vote 注释块贴进 workflow/storyboard.md 表头；按所选形态的 beats 铺场次结构（forms/forms.json），形态管顺序、骨架管版式；
  2. 生成规范：node aesthetic-seed.mjs --dna "L:${vote.dna.L},C:${vote.dna.C},R:${vote.dna.R},T:${vote.dna.T},D:${vote.dna.D},G:${vote.dna.G},N:${vote.dna.N}" --hue ${vote.hue} --out design.md
  3. G1 门禁自动校验差异 ≥${cfg.minDiffDimensions} 维：node storyboard-lint.mjs workflow/storyboard.md；
  4. 人工完成其余维度对照（景别配比 / 信息表现形式），并核对转场词池与骨架弧是否符合叙事；
  5. 成片交付后回填账本：node ledger.mjs record --from-vote workflow/storyboard.md`;

const pasteBlock = `<!-- style-vote
${JSON.stringify(vote, null, 2)}
-->`;

if (hasFlag("--json")) {
  console.log(JSON.stringify(vote, null, 2));
} else {
  console.log(card);
  console.log("\n" + pasteBlock + "\n");
  if (relaxed.length) console.log(`⚠ ${relaxed.join("；")}`);
  if (diffs.length && min < need) console.log(`⚠ 已取 ${200} 次内差异最大解（${min}/${need} 维）——建议人工重设计骨架弧或改 --seed 重抽`);
  if (vote.carrier.type === "custom") console.log("⚠ 载体为 custom 类型，请在票面补 note 说明");
}

if (opt("--out")) {
  const target = resolve(process.cwd(), opt("--out"));
  writeFileSync(target, pasteBlock + "\n", "utf8");
  console.log(`✓ 配方票已写入：${target}`);
}

process.exit(0);
