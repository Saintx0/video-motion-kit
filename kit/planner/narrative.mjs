/**
 * narrative.mjs — 影片级叙事形态（12 种）。
 *
 * 与 `kit/forms` 的区别（两者名字像、层级完全不同，务必分清）：
 *   kit/forms        **场次级**语义形态：这一场在说什么（数据 / 对比 / 序列…）
 *   narrative（本文件）**影片级**叙事形态：整部片按什么节拍结构走（倒计时 / 卷宗 / 逆时序…）
 *
 * 这是旧库 P1 的正确抽象，予以保留：骨架管版式、形态管顺序。
 * 在本内核里它是一个**被抽样的影片级维度**——既参与反重复计算，
 * 也作为「这部片该长成什么样」的书面指令输出给作者。
 */

import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const KIT_ROOT = join(HERE, "..", "..");

/** 兼容重组前后两种目录布局。 */
function resolveFormsPath() {
  const candidates = [
    join(KIT_ROOT, "forms", "forms.json"),
    join(KIT_ROOT, "skills", "motion-recipes", "forms", "forms.json"),
  ];
  for (const c of candidates) if (existsSync(c)) return c;
  return candidates[0];
}

export const NARRATIVE_FORMS_PATH = resolveFormsPath();

/** 兜底 id 列表：即使 forms.json 缺失，抽样也不会死锁。 */
export const NARRATIVE_FALLBACK = [
  "standard-arc",
  "countdown",
  "dossier",
  "letter-open",
  "pseudo-live",
  "game-hud",
  "one-take",
  "data-documentary",
  "versus-tournament",
  "timeline-race",
  "fake-trailer",
  "reverse-chron",
];

let cache = null;

/** 读取叙事形态池。 */
export function loadNarrativeForms() {
  if (cache) return cache;
  try {
    const raw = JSON.parse(readFileSync(NARRATIVE_FORMS_PATH, "utf8"));
    const forms = (raw.forms || []).map((f) => ({
      id: f.id,
      name: f.name,
      summary: f.summary || "",
      beats: f.beats || [],
      keywords: f.keywords || [],
      pairs: f.pairs || [],
      pitfall: f.pitfall || "",
      tempo: f.tempo || "",
    }));
    cache = forms.length ? forms : fallbackForms();
  } catch {
    cache = fallbackForms();
  }
  return cache;
}

function fallbackForms() {
  return NARRATIVE_FALLBACK.map((id) => ({ id, name: id, summary: "", beats: [], keywords: [], pairs: [], pitfall: "", tempo: "" }));
}

export function narrativeIds() {
  return loadNarrativeForms().map((f) => f.id);
}

export function narrativeById(id) {
  return loadNarrativeForms().find((f) => f.id === id) || null;
}

/** brief 关键词 → 形态打分（命中越多越优先，但冷却优先于题材惯性）。 */
export function scoreNarratives(brief) {
  const lower = String(brief || "").toLowerCase();
  if (!lower.trim()) return [];
  const scored = [];
  for (const f of loadNarrativeForms()) {
    const hits = f.keywords.filter((k) => k && lower.includes(String(k).toLowerCase())).length;
    if (hits > 0) scored.push({ id: f.id, hits });
  }
  scored.sort((a, b) => b.hits - a.hits);
  return scored.map((s) => s.id);
}
