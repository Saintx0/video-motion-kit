/**
 * ledger — 跨项目记忆。反重复的"历史"一侧。
 *
 * 设计要点：**继承旧库的历史**。
 * 旧库的 ledger-seed.json 记录了 5 部旗舰示范片的风格条目；
 * 把它们读进来，新生成器就天然不会重做那 5 部片子——
 * 这是"删掉 examples 但不丢记忆"的关键一步。
 *
 * 存储位置 ~/.video-motion-kit/ledger.json（与旧库一致，用户无感迁移）。
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

/** 冷启动种子账本（随包，记录旧库 5 部旗舰片的风格条目）。 */
export const SEED_PATH = join(HERE, "ledger-seed.json");

export function ledgerPath() {
  return process.env.VMK_LEDGER || join(homedir(), ".video-motion-kit", "ledger.json");
}

/** 读账本；不存在则由旧库种子冷启动。 */
export function loadLedger() {
  const p = ledgerPath();
  if (existsSync(p)) {
    try {
      const raw = JSON.parse(readFileSync(p, "utf8"));
      if (raw && Array.isArray(raw.entries)) return raw;
    } catch {
      /* 解析失败则退回种子，不让坏文件卡死流程 */
    }
  }
  return { version: 2, entries: seedEntries(), source: "seed" };
}

/** 把旧库种子映射到新 schema（保留 slug/date/family/variant/hue/dna/skeletons→layouts 语义）。 */
export function seedEntries() {
  if (!existsSync(SEED_PATH)) return [];
  try {
    const seed = JSON.parse(readFileSync(SEED_PATH, "utf8"));
    return (seed.entries || []).map((e) => ({
      slug: e.slug,
      date: e.date,
      family: e.family,
      variant: e.variant,
      genome: {
        L: e.dna?.L ?? 0.5,
        C: e.dna?.C ?? 0.5,
        R: e.dna?.R ?? 0.5,
        T: e.dna?.T ?? 0.5,
        D: e.dna?.D ?? 0.5,
        G: e.dna?.G ?? 0.5,
        N: e.dna?.N ?? 0.5,
      },
      hue: e.hue,
      aspect: e.aspect,
      // 旧库记的是 skeleton 名，新库记布局族名：语义等价映射，保留"别重复"的记忆
      layouts: mapSkeletonsToLayouts(e.skeletons || []),
      entrances: [],
      cameras: [],
      seams: e.transitions || [],
      carrier: e.carrier?.type || null,
      rhythm: e.rhythm || null,
      // 旧账本里的 `form` 字段存的就是**影片级叙事形态** id（standard-arc/one-take…），
      // 映射到新 schema 的 narrative；场次形态序列旧库没记，留空表示不可比。
      narrative: e.narrative || e.form || null,
      forms: [],
      source: "seed",
    }));
  } catch {
    return [];
  }
}

/** 旧 skeleton → 新布局族的等价映射。 */
function mapSkeletonsToLayouts(skeletons) {
  const map = {
    "hero-photo": "field",
    "bg-video": "field",
    "data-hero": "field",
    "split-compare": "split",
    "closer": "anchor",
    "brutalist-poster": "anchor",
    "process-flow": "stack",
    "diagram-reveal": "anchor",
    "isometric-stack": "stack",
    "focus-pan": "field",
    "perspective-mockup": "field",
  };
  return [...new Set(skeletons.map((s) => map[s]).filter(Boolean))];
}

/** 追加/更新一条记录（按 slug 覆盖）。 */
export function record(entry) {
  const p = ledgerPath();
  const led = existsSync(p) ? loadLedger() : { version: 2, entries: seedEntries() };
  const i = led.entries.findIndex((e) => e.slug === entry.slug);
  const next = { ...entry, source: "record", recordedAt: new Date().toISOString() };
  if (i >= 0) led.entries[i] = { ...led.entries[i], ...next };
  else led.entries.push(next);

  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, JSON.stringify(led, null, 2), "utf8");
  return led;
}

/** 取最近 n 条（新的在前）。 */
export function recent(led, n) {
  return [...(led.entries || [])]
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))
    .slice(0, n);
}
