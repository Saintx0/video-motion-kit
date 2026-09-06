/* style-genome —— 多样性运行时共享基因库（v0.4 · Phase 0）
 *
 * 职责（唯一数据源，供 pick-style / ledger / storyboard-lint 共用）：
 *   ① 16 美学变体基因 —— 数据宿主是 ../styles/ 风格包（styles/_schema.md），本文件只做加载与规整
 *   ② 骨架 / 转场 / 贯穿载体 / 节奏 / 版式 选项池（与 references/variation.md 变体库同源）
 *   ③ 确定性随机（FNV-1a + mulberry32）、色相环距离、Jaccard、风格票↔账本条目的差异维度计算
 *   ④ diversity.config.json 加载、用户级账本（默认 ~/.video-motion-kit/ledger.json）加载与种子引导
 *
 * 确定性纪律：一切随机由 seed 驱动（默认 hash(slug)），同一 slug 重跑结果一致，不破坏确定性渲染原则。
 * 隐私纪律：账本存用户目录，不入公共仓库；ledger-seed.json 只含 kit 示例的公开条目。
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve as resolvePath } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

/* ---------- ① 美学基因组 ---------- */

export const FAMILIES = {
  tech:      { label: "Precision Tech 曜石科技", note: "深色精密/发布会/硬件" },
  studio:    { label: "Lucid Studio 清透商业",   note: "明朗高效/SaaS/数据" },
  editorial: { label: "Warm Editorial 温暖杂志", note: "人文呼吸/手作/生活" },
  lab:       { label: "Brutalist Lab 硬核工业",  note: "结构暴露/算法/工程" },
  custom:    { label: "自由衍生（非四大族）",     note: "自由坐标/混合变体" },
};

/* 16 变体的唯一权威数据源是 ../styles/ 风格包（格式见 styles/_schema.md）。
 * 本函数扫描 styles/<family>/<variant>/pack.json 并规整为扁平表；
 * 排序保证跨机器遍历顺序一致——选型器的确定性随机依赖稳定遍历序。 */
let _presetsCache = null;
export function getPresets() {
  if (_presetsCache) return _presetsCache;
  const stylesDir = join(__dirname, "..", "styles");
  if (!existsSync(stylesDir)) {
    throw new Error("[style-genome] 找不到 styles/ 风格包目录——技能安装不完整（应含 styles/<族>/<变体>/pack.json）");
  }
  const out = {};
  for (const family of readdirSync(stylesDir).sort()) {
    const fdir = join(stylesDir, family);
    if (family.startsWith("_") || !statSync(fdir).isDirectory()) continue;
    for (const variant of readdirSync(fdir).sort()) {
      const p = join(fdir, variant, "pack.json");
      if (!existsSync(p)) continue;
      let pack;
      try { pack = JSON.parse(readFileSync(p, "utf8")); }
      catch (e) { throw new Error(`[style-genome] pack.json 解析失败（${p}）：${e.message}`); }
      for (const k of ["id", "name", "family", "dna", "hue", "font"]) {
        if (pack[k] == null) throw new Error(`[style-genome] ${p} 缺字段 ${k}（格式见 styles/_schema.md）`);
      }
      out[pack.id] = {
        id: pack.id, name: pack.name, family: pack.family,
        L: pack.dna.L, C: pack.dna.C, R: pack.dna.R, T: pack.dna.T, D: pack.dna.D,
        G: Number.isFinite(pack.dna.G) ? pack.dna.G : 0.5,  // 版式网格轴（v0.6.0，缺省 0.5 向后兼容）
        N: Number.isFinite(pack.dna.N) ? pack.dna.N : 0.5,  // 信息密度轴
        hue: pack.hue, font: pack.font,
        kw: pack.keywords || [], summary: pack.summary || "", genres: pack.genres || [],
      };
    }
  }
  if (!Object.keys(out).length) {
    throw new Error("[style-genome] styles/ 下未找到任何 pack.json——风格包缺失或目录损坏（格式见 styles/_schema.md）");
  }
  _presetsCache = out;
  return out;
}

/* ---------- ② 选项池（与 variation.md 变体库同源） ---------- */

/* 场景骨架：families = 亲和美学族；roles = 在叙事弧中的位置（hook 开场 / mid 中段 / closer 收尾） */
export const SKELETONS = {
  "hero-photo":         { label: "照片主角场", families: ["tech", "studio", "editorial", "lab"], roles: ["hook", "mid", "closer"] },
  "data-hero":          { label: "数据场", families: ["tech", "studio", "editorial", "lab"], roles: ["mid"] },
  "split-compare":      { label: "对比场", families: ["tech", "studio", "editorial", "lab"], roles: ["mid"] },
  "closer":             { label: "收尾金句场", families: ["tech", "studio", "editorial", "lab"], roles: ["closer"] },
  "bg-video":           { label: "真实视频背景场", families: ["tech", "studio", "editorial", "lab"], roles: ["hook", "mid"] },
  "brutalist-poster":   { label: "粗野大字报", families: ["tech", "studio", "lab"], roles: ["hook", "closer"] },
  "process-flow":       { label: "拓扑流动场", families: ["studio", "lab", "tech"], roles: ["mid"] },
  "diagram-reveal":     { label: "趋势拓扑场", families: ["studio", "lab"], roles: ["mid"] },
  "isometric-stack":    { label: "2.5D 架构场", families: ["tech", "studio", "lab"], roles: ["mid"] },
  "focus-pan":          { label: "画卷漫游放大场", families: ["tech", "studio", "lab"], roles: ["mid"] },
  "perspective-mockup": { label: "3D 长页漫游场", families: ["studio", "tech"], roles: ["hook", "mid"] },
};

/* 转场词汇池（id 与分镜「接缝」列常用写法对应） */
export const TRANSITIONS = {
  "re-layout":     { label: "同世界 re-layout（平滑主力）" },
  "ctc":           { label: "cut-the-curve 方向切场" },
  "inverse-zoom":  { label: "inverse zoom-through 落点" },
  "waterfall-cut": { label: "词块瀑布接力（大字专用）" },
  "rack-focus":    { label: "rack-focus 动态拉焦" },
  "mask":          { label: "clip-path 几何擦除" },
  "element-relay": { label: "元素接力（morph-lite）" },
  "color-field":   { label: "颜色场切换" },
  "kb-relay":      { label: "镜头推拉接力" },
  "morph":         { label: "morph-kit 共享元素飞行（三前提缺一不可）" },
};

/* 按基因性格给出转场偏好（美学生长系统 §四 动力学耦合） */
export function preferredTransitions(dna) {
  const prefs = [];
  if (dna.R <= 0.2) prefs.push("ctc", "mask", "waterfall-cut");
  if (dna.T >= 0.6) prefs.push("color-field", "kb-relay", "re-layout");
  if (dna.D >= 0.6) prefs.push("rack-focus", "re-layout", "element-relay");
  prefs.push("re-layout", "ctc", "inverse-zoom");
  return [...new Set(prefs)];
}

/* 贯穿载体（variation.md §贯穿载体变体） */
export const CARRIERS = {
  "progress-hud":    { label: "进度线 + HUD（双载体）" },
  "color-narrative": { label: "色彩叙事：主色相逐场偏移" },
  "symbol-recur":    { label: "图形符号复现" },
  "camera-language": { label: "镜头语言：全片同方向渐进" },
  "font-role":       { label: "字体角色贯穿" },
  "custom":          { label: "自定义载体（note 必填）" },
};

export const RHYTHMS = {
  "standard":    { label: "标准：缓入-铺陈-高潮-长收尾" },
  "smash":       { label: "砸场：开场字砸入 + 快切收尾" },
  "accelerate":  { label: "递进加速：场长逐场缩短" },
  "breathing":   { label: "呼吸式：快慢快慢交替" },
};

export const LAYOUTS = {
  "left":       { label: "左对齐文字块" },
  "asymmetric": { label: "非对称大留白" },
  "center":     { label: "居中大字" },
  "split":      { label: "上下/左右分栏" },
};

/* ---------- ③ 确定性随机与度量 ---------- */

export function fnv1a32(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const hueDist = (a, b) => {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
};

export function jaccard(a, b) {
  const A = new Set(a || []), B = new Set(b || []);
  if (!A.size && !B.size) return 1;
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  return inter / (A.size + B.size - inter);
}

export function setOverlap(a, b) {
  const B = new Set(b || []);
  let n = 0;
  for (const x of a || []) if (B.has(x)) n++;
  return n;
}

function deepMerge(base, over) {
  const out = { ...base };
  for (const k of Object.keys(over || {})) {
    out[k] = (over[k] && typeof over[k] === "object" && !Array.isArray(over[k]) && base[k] && typeof base[k] === "object" && !Array.isArray(base[k]))
      ? deepMerge(base[k], over[k]) : over[k];
  }
  return out;
}

/* ---------- ④ 配置与账本 ---------- */

export function loadDiversityConfig() {
  const defaults = {
    ledgerPath: "~/.video-motion-kit/ledger.json",
    compareRecent: 2,
    minDiffDimensions: 4,
    cooldown: {
      family: 2,          // 与最近 N 部不同族
      variant: 4,         // 同一变体隔 ≥N 部
      hueMinDelta: 60,    // 与上一部色相环距离
      skeletonSeqSimilarityMax: 0.4,  // 骨架集合 Jaccard 上限（相对最近各部）
      transitionOverlapMax: 1,        // 转场词汇与最近各部重叠上限
      carrierMustDiffer: true,
      rhythmMustDiffer: true,
      layoutMustDiffer: true,
    },
    lint: {
      missingVote: "warn",  // 分镜缺配方票：warn（examples 等历史片豁免）｜可改 "error" 收紧
      badDiff: "error",     // 配方票与账本近期条目差异 <minDiffDimensions：error
      exempt: ["examples/"], // 路径含这些子串的分镜跳过配方票检查
    },
  };
  const p = join(__dirname, "diversity.config.json");
  if (!existsSync(p)) return defaults;
  try {
    return deepMerge(defaults, JSON.parse(readFileSync(p, "utf8")));
  } catch {
    console.error("[style-genome] ⚠ diversity.config.json 解析失败，使用默认配置");
    return defaults;
  }
}

export function ledgerFile(cfg) {
  const p = cfg.ledgerPath;
  return p.startsWith("~/") ? join(homedir(), p.slice(2)) : resolvePath(p);
}

/* 加载用户级账本；文件不存在时用 ledger-seed.json（kit 示例公开条目）引导创建 */
export function loadLedger(cfg, { bootstrap = true } = {}) {
  const file = ledgerFile(cfg);
  if (!existsSync(file)) {
    if (!bootstrap) return { version: 1, entries: [] };
    const seed = join(__dirname, "ledger-seed.json");
    let data = { version: 1, entries: [] };
    if (existsSync(seed)) {
      try { data = JSON.parse(readFileSync(seed, "utf8")); } catch { /* 空账本兜底 */ }
    }
    data.version = data.version || 1;
    data.entries = data.entries || [];
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
    return data;
  }
  try {
    const d = JSON.parse(readFileSync(file, "utf8"));
    d.version = d.version || 1;
    d.entries = d.entries || [];
    return d;
  } catch (e) {
    console.error(`[style-genome] ⚠ 账本解析失败（${file}）：${e.message}，按空账本处理`);
    return { version: 1, entries: [] };
  }
}

export function saveLedger(cfg, ledger) {
  const file = ledgerFile(cfg);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(ledger, null, 2), "utf8");
  return file;
}

export function activeEntries(ledger) {
  return (ledger.entries || []).filter((e) => e.status !== "superseded");
}

/* 按日期（再按记录时间）升序取最近 n 部，返回新→旧 */
export function recentEntries(ledger, cfg, n) {
  const list = activeEntries(ledger).slice().sort((a, b) =>
    String(a.date || "").localeCompare(String(b.date || "")) ||
    String(a.recordedAt || "").localeCompare(String(b.recordedAt || ""))
  );
  return list.slice(-n).reverse();
}

/* ---------- ⑤ 配方票 ↔ 账本条目 差异维度（variation.md 九维的机器可查子集） ----------
 * 可查 9 维：叙事形态 / 美学族 / 变体 / 画幅 / 骨架组合 / 转场词汇 / 贯穿载体 / 节奏结构 / 版式重心。
 * 景别配比、信息表现形式两维属逐场决策，由人工在九维清单里对照。
 */
export function diffDimensions(vote, entry, cfg) {
  const cd = cfg.cooldown;
  const dims = [];
  const add = (name, counted, different, why) => dims.push({ name, counted, different, why });

  add("叙事形态", !!(vote.form && entry.form), vote.form !== entry.form,
    `${vote.form || "?"} vs ${entry.form || "?"}`);
  add("美学族", !!(vote.family && entry.family), vote.family !== entry.family,
    `${vote.family || "?"} vs ${entry.family || "?"}`);
  add("变体", !!(vote.variant && entry.variant), vote.variant !== entry.variant,
    `${vote.variant || "?"} vs ${entry.variant || "?"}`);
  add("画幅", !!(vote.aspect && entry.aspect), vote.aspect !== entry.aspect,
    `${vote.aspect || "?"} vs ${entry.aspect || "?"}`);

  const skelSimilar = (jaccard(vote.skeletons, entry.skeletons) >= 0.5);
  add("骨架组合", !!(vote.skeletons?.length && entry.skeletons?.length), !skelSimilar,
    `Jaccard=${jaccard(vote.skeletons, entry.skeletons).toFixed(2)}`);

  const tOverlap = setOverlap(vote.transitions, entry.transitions);
  add("转场词汇", !!(vote.transitions?.length && entry.transitions?.length), tOverlap <= cd.transitionOverlapMax,
    `重叠 ${tOverlap} 种`);

  const vC = vote.carrier?.type, eC = entry.carrier?.type;
  add("贯穿载体", !!(vC && eC), vC !== eC, `${vC || "?"} vs ${eC || "?"}`);
  const vG = vote.dna?.G, eG = entry.dna?.G, vN = vote.dna?.N, eN = entry.dna?.N;
  const axisKnown = [vG, eG, vN, eN].every((x) => Number.isFinite(x));
  add("版式结构", axisKnown, Math.abs(vG - eG) >= 0.25 || Math.abs(vN - eN) >= 0.25,
    `G ${vG ?? "?"} vs ${eG ?? "?"} · N ${vN ?? "?"} vs ${eN ?? "?"}`);
  add("节奏结构", !!(vote.rhythm && entry.rhythm), vote.rhythm !== entry.rhythm,
    `${vote.rhythm || "?"} vs ${entry.rhythm || "?"}`);
  add("版式重心", !!(vote.layout && entry.layout), vote.layout !== entry.layout,
    `${vote.layout || "?"} vs ${entry.layout || "?"}`);

  const counted = dims.filter((d) => d.counted);
  return {
    count: counted.filter((d) => d.different).length,
    comparable: counted.length,
    dims,
  };
}
