/**
 * invariants.mjs — 可执行的不变量。
 *
 * 旧库把规则写成散文（坑表/规范），靠 Agent 自觉遵守；能机器判定的部分散落在
 * design-lint / velocity-gate / audit 三个各自为政的脚本里，还有两个是"永远通过"的。
 *
 * 这里把**能静态判定**的规则收敛成一处，在生成后立即执行——
 * 违反就当场报错，而不是等渲染完再靠肉眼发现。
 *
 * 判定不了的（构图好不好看、有没有记忆点）不假装能判，留给 check + 人工审计。
 */

import { checkContract } from "../core/contract.mjs";
import { auditPairs } from "../core/color.mjs";
import { TYPE_FLOORS } from "../core/contract.mjs";

/**
 * 生成期"冒烟求值"：在 Node 里用桩件执行产出的时间轴脚本，捕获 ReferenceError/语法错误。
 *
 * 为什么需要：tween 代码是**字符串拼接**出来的，一个没插值的变量（例如把 `dir`
 * 当成字面量发射出去）在 Node 侧完全看不出来，只会在浏览器里 `dir is not defined`。
 * 旧库这类错误只能等渲染/预览时才暴露；这里让它在生成那一刻就失败。
 *
 * 桩件只提供 gsap timeline 与 document/window 的最小面，够跑通脚本、不执行任何真实逻辑。
 */
export function smokeEval(html) {
  const m = html.match(/<script>\n([\s\S]*?)<\/script>/);
  if (!m) return ["产物里找不到内联时间轴脚本"];
  const code = m[1];

  const timeline = new Proxy(
    {},
    {
      get(_t, prop) {
        if (prop === "then") return undefined; // 避免被当成 thenable
        return () => timeline;
      },
    },
  );
  const gsap = { timeline: () => timeline, to: () => timeline, fromTo: () => timeline, set: () => timeline, from: () => timeline };
  const el = { style: {}, textContent: "", setAttribute() {}, getAttribute: () => null };
  const doc = { querySelector: () => el, querySelectorAll: () => [], getElementById: () => el };
  // 真实运行时会在内联脚本执行前就建好 registry（hyperframes-core 明确说明），
  // 桩件必须照此建模，否则会误报"正常脚本有错"。
  const win = { __timelines: {}, addEventListener: () => {} };
  const CanvasKit = { particles: () => ({ draw() {} }), flowField: () => ({ draw() {} }), rng: () => () => 0.5, noise2: () => 0.5 };
  // 模拟 headless 环境：独立浏览器驱动会据此提前返回，正是它在渲染时的真实行为
  const nav = { webdriver: true };

  try {
    // eslint-disable-next-line no-new-func
    new Function("gsap", "document", "window", "CanvasKit", "navigator", code)(gsap, doc, win, CanvasKit, nav);
  } catch (e) {
    return [`时间轴脚本在浏览器里会抛错：${e.constructor.name}: ${e.message}`];
  }
  return [];
}


/**
 * @param {object} plan
 * @param {object} built  buildComposition() 的产物
 * @returns {{errors:string[], warnings:string[], notes:string[]}}
 */
export function verify(plan, built) {
  const errors = [];
  const warnings = [];
  const notes = [];
  const { film, scenes } = plan;
  const html = built.html;

  /* --- 1. 平台契约 --- */
  for (const issue of checkContract(html)) errors.push(`契约: ${issue}`);

  /* --- 1b. 时间轴脚本可执行性（拼接 bug 的兜底） --- */
  for (const issue of smokeEval(html)) errors.push(`脚本: ${issue}`);

  /* --- 2. 对比度（应当由构造保证，这里做二次确认） --- */
  const failures = auditPairs(
    built.report.contrastPairs.map((p) => ({
      fg: p.fg,
      bg: p.bg,
      size: p.label.includes("Text") ? 32 : 16,
      label: p.label,
    })),
  );
  for (const f of failures) {
    errors.push(`对比度: ${f.label} ${f.ratio}:1 < ${f.need}:1（${f.fg} on ${f.bg}）`);
  }

  /* --- 3. 反呆板不变量 --- */
  if (scenes.length < 2) warnings.push("只有一场：没有接缝可设计，谈不上连续运镜");
  if (film.duration < 6) warnings.push(`总时长 ${film.duration}s 偏短`);

  // 相邻场不得同布局（连续同构图是最刺眼的同质化）。
  // 作者显式指定的布局不算问题——那是意图，不是同质化。
  for (let i = 1; i < scenes.length; i++) {
    if (scenes[i].layout === scenes[i - 1].layout && !scenes[i].explicitLayout && !scenes[i - 1].explicitLayout) {
      warnings.push(`S${i + 1} 与 S${i} 同布局（${scenes[i].layout}）——连续同构图`);
    }
  }

  // 入场语法不得全片只有一种
  const kinds = new Set(scenes.map((s) => s.motion.entrance));
  if (kinds.size < 2 && scenes.length >= 3) {
    warnings.push(`全片只有一种入场语法（${[...kinds][0]}）——同质化信号`);
  }

  // 镜头类型不得全片只有一种（只在真有 ≥2 个媒体场时才算数）
  const mediaScenes = scenes.filter((s) => s.motion.camera);
  const cams = new Set(mediaScenes.map((s) => s.motion.camera));
  if (mediaScenes.length >= 2 && cams.size < 2) {
    warnings.push(`全片只有一种运镜（${[...cams][0]}）——同向运镜连发等于没有运镜`);
  }

  // 接缝词汇不得全片只有一种且场次 ≥3
  const seams = new Set(scenes.map((s) => s.seam?.kind).filter((k) => k && k !== "cut"));
  if (seams.size === 1 && scenes.length >= 4) {
    warnings.push(`全片只用一种接缝（${[...seams][0]}）——接缝是"像不像"最强的信号`);
  }

  if (!film.carrier) errors.push("缺少贯穿载体（全片 ≥1 个贯穿载体是硬要求）");

  // 每场必须有持续运动源：运镜 或 ambient（否则会出现死帧，check 也会 sweep_static 失败）
  scenes.forEach((s, i) => {
    if (!s.motion.camera && !s.motion.ambient) {
      errors.push(`S${i + 1} 没有任何持续运动源（运镜/环境层都缺失）→ 必然死帧`);
    }
  });

  // 字号下限（按画幅）
  const floor = TYPE_FLOORS[film.aspect] || TYPE_FLOORS.portrait;
  const smallSizes = [...html.matchAll(/font-size:\s*(\d+)px/g)]
    .map((m) => Number(m[1]))
    .filter((n) => n > 0 && n < floor.min);
  if (smallSizes.length) {
    warnings.push(`出现低于画幅下限 ${floor.min}px 的字号: ${[...new Set(smallSizes)].join(", ")}px`);
  }

  /* --- 4. 反重复结果 --- */
  const d = plan.diversity;
  if (d) {
    notes.push(`与最近成片「${d.worst || "—"}」差异 ${d.count}/${d.comparable} 维（要求 ≥${d.minDiff}）`);
    if (d.count < d.minDiff) {
      warnings.push(`差异维度未达标（${d.count} < ${d.minDiff}）——已放宽约束，建议换 brief 或换 seed`);
    }
    for (const r of d.relaxations || []) notes.push(r);
  }

  /* --- 5. 产物规模 --- */
  // 同一素材被多处引用：渲染正常，但平台会记一条 duplicate_media_discovery_risk，
  // 且会让"素材多样性"打折——所以在生成期就提示，而不是等 check 报出来。
  const srcs = [...html.matchAll(/<img[^>]*\bsrc="([^"]+)"/g)].map((m) => m[1]);
  const dupes = [...new Set(srcs.filter((s, i) => srcs.indexOf(s) !== i))];
  if (dupes.length) notes.push(`素材复用：${dupes.join(", ")}（渲染正常；平台会记 duplicate_media_discovery_risk）`);

  notes.push(`合成 ${(html.length / 1024).toFixed(1)} KB / ${scenes.length} 场 / ${film.duration}s / ${film.fps}fps`);
  notes.push(`皮肤 ${film.family}/${film.variant} · 基因 ${d?.genomeLabel || ""}`);
  notes.push(`载体 ${film.carrier} · 节奏 ${film.rhythm} · 形态 ${film.narrativeName || film.narrative || "—"} · 布局 [${scenes.map((s) => s.layout).join(", ")}]`);
  if (film.narrativeBeats?.length) {
    notes.push(`形态节拍：${film.narrativeBeats.join(" → ")}`);
  }

  return { errors, warnings, notes };
}
