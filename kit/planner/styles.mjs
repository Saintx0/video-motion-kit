/**
 * styles.mjs — 风格包加载器。styles/ 是纯数据（16 个 pack.json），保持旧库的良好设计。
 */

import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const KIT_ROOT = join(HERE, "..", "..");

/**
 * 风格包位置。兼容两种布局：
 *   重组后 styles/ 在仓库根；重组前在 skills/motion-recipes/styles/。
 * 谁先存在用谁——让 P5 的目录搬迁不需要改代码。
 */
function resolveStylesDir() {
  const candidates = [join(KIT_ROOT, "styles"), join(KIT_ROOT, "skills", "motion-recipes", "styles")];
  for (const c of candidates) if (existsSync(c)) return c;
  return candidates[0];
}

export const STYLES_DIR = resolveStylesDir();

export function loadPacks() {
  if (!existsSync(STYLES_DIR)) return [];
  const packs = [];
  for (const family of readdirSync(STYLES_DIR)) {
    const famDir = join(STYLES_DIR, family);
    let variants;
    try {
      variants = readdirSync(famDir);
    } catch {
      continue;
    }
    for (const variant of variants) {
      const p = join(famDir, variant, "pack.json");
      if (!existsSync(p)) continue;
      try {
        const j = JSON.parse(readFileSync(p, "utf8"));
        packs.push({
          id: j.id || variant,
          name: j.name || variant,
          family: j.family || family,
          dna: j.dna || {},
          hue: Number.isFinite(j.hue) ? j.hue : 210,
          font: j.font || "sans-serif",
          summary: j.summary || "",
          genres: j.genres || [],
          keywords: j.keywords || [],
          example: j.example || null,
        });
      } catch {
        /* 跳过坏包，不让单个文件卡住整个选型 */
      }
    }
  }
  return packs;
}

export const FAMILIES = ["tech", "studio", "editorial", "lab"];

/**
 * brief 关键词 → 族打分。无信号时全族候选（多样性优先于题材惯性）。
 */
export function scoreFamilies(packs, brief) {
  const score = { tech: 0, studio: 0, editorial: 0, lab: 0 };
  const lower = String(brief || "").toLowerCase();
  if (!lower.trim()) return score;
  for (const p of packs) {
    for (const kw of p.keywords) {
      if (kw && lower.includes(String(kw).toLowerCase())) score[p.family] = (score[p.family] || 0) + 1;
    }
  }
  return score;
}
