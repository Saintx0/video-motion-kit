#!/usr/bin/env node
/* ledger —— 跨项目风格账本（多样性运行时的"记忆"，Phase 0）
 *
 * 为什么存在：九维差异清单曾依赖"记得最近 1~2 部成片"，新会话没有这份记忆，等于没查——
 * 这是风格/转场反复撞车的根因。账本把"用过什么"持久化到用户目录（默认 ~/.video-motion-kit/ledger.json，
 * 私有历史不入公共仓库），供 pick-style.mjs 反重复选型与 storyboard-lint 差异校验消费。
 *
 * 用法：
 *   node ledger.mjs report [--last N]                        # 最近成片风格轨迹 + 撞车体检
 *   node ledger.mjs record --from-vote <storyboard.md> [--slug S] [--date YYYY-MM-DD] [--status final|superseded]
 *                                                            # 从分镜表头的 style-vote 配方票回填账本
 *   node ledger.mjs record --file <entry.json|{entries:[...]}>  # 批量/单条回填（历史项目补录）
 *   node ledger.mjs init [--force]                           # 用 ledger-seed.json（五部示例）引导/重建账本
 *
 * 账本条目字段：slug/date/family/variant/dna{L,C,R,T,D}/hue/aspect/skeletons[]/transitions[]/
 *               carrier{type,note}/rhythm/layout/status(final|superseded)/source/recordedAt
 */
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  loadDiversityConfig, loadLedger, saveLedger, ledgerFile,
  recentEntries, activeEntries, hueDist, setOverlap, jaccard,
  FAMILIES, CARRIERS, RHYTHMS, LAYOUTS,
} from "./style-genome.mjs";

const args = process.argv.slice(2);
const cfg = loadDiversityConfig();

function opt(name, def = null) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : def;
}
const hasFlag = (name) => args.includes(name);
const cmd = args.find((a) => !a.startsWith("--"));

const FAMILY_LABEL = (id) => FAMILIES[id]?.label || id || "—";
const CARRIER_LABEL = (c) => (c ? (CARRIERS[c.type]?.label || c.type) + (c.note ? `（${c.note}）` : "") : "—");

function fmtEntry(e, idx) {
  const rows = [
    `${String(idx).padStart(2, "0")}. ${e.slug}${e.status === "superseded" ? "（已被替换）" : ""}`,
    `    形态：${e.form || "—"} · 风格：${FAMILY_LABEL(e.family)} / ${e.variant || "custom"} · hue ${e.hue ?? "?"} · ${e.aspect || "画幅?"}`,
    `    骨架：${(e.skeletons || []).join(" → ") || "—"}`,
    `    转场：${(e.transitions || []).join(" / ") || "—"}`,
    `    载体：${CARRIER_LABEL(e.carrier)}`,
    `    节奏/版式：${e.rhythm ? (RHYTHMS[e.rhythm]?.label || e.rhythm) : "—"} ｜ ${e.layout ? (LAYOUTS[e.layout]?.label || e.layout) : "—"}${e.date ? ` ｜ ${e.date}` : ""}`,
  ];
  return rows.join("\n");
}

function healthCheck(entries) {
  const notes = [];
  const list = entries.slice(); // 新→旧
  // 1) 同族连续
  let streak = 1;
  for (let i = 1; i < list.length; i++) {
    if (list[i].family && list[i].family === list[i - 1].family) streak++;
    else break;
  }
  if (streak >= 2) notes.push(`⚠ 连续 ${streak} 部同属「${FAMILY_LABEL(list[0].family)}」族——下一部必须换族`);
  // 2) 变体复用（最近 4 部窗口）
  const win = list.slice(0, 4);
  const seen = new Map();
  for (const e of win) if (e.variant) seen.set(e.variant, (seen.get(e.variant) || 0) + 1);
  for (const [v, n] of seen) if (n > 1) notes.push(`⚠ 变体「${v}」在最近 ${win.length} 部中出现 ${n} 次`);
  // 3) 相邻色相距离
  for (let i = 1; i < list.length; i++) {
    const a = list[i - 1].hue, b = list[i].hue;
    if (Number.isFinite(a) && Number.isFinite(b) && hueDist(a, b) < 60) {
      notes.push(`⚠ ${list[i].slug} → ${list[i - 1].slug} 色相仅差 ${hueDist(a, b)}°（<60°）`);
    }
  }
  // 4) 相邻转场词汇重叠
  for (let i = 1; i < list.length; i++) {
    const ov = setOverlap(list[i - 1].transitions, list[i].transitions);
    if (ov > 1) notes.push(`⚠ ${list[i].slug} 与 ${list[i - 1].slug} 转场词汇重叠 ${ov} 种`);
  }
  // 5) 相邻骨架组合雷同
  for (let i = 1; i < list.length; i++) {
    const j = jaccard(list[i - 1].skeletons, list[i].skeletons);
    if (j >= 0.5) notes.push(`⚠ ${list[i].slug} 与 ${list[i - 1].slug} 骨架组合 Jaccard=${j.toFixed(2)}`);
  }
  return notes;
}

/* ---------- report ---------- */
function report() {
  const ledger = loadLedger(cfg);
  const n = parseInt(opt("--last", "8"), 10) || 8;
  const recent = recentEntries(ledger, cfg, n);
  const all = activeEntries(ledger).length;
  const superseded = ledger.entries.length - all;

  console.log(`=======================================================`);
  console.log(`  风格账本 —— ${ledgerFile(cfg)}`);
  console.log(`  共 ${ledger.entries.length} 条（有效 ${all} / 已替换 ${superseded}）`);
  console.log(`=======================================================\n`);

  if (!recent.length) {
    console.log(`账本为空。可运行 node ledger.mjs init 引入五部示例，或用 record 回填历史项目。\n`);
    return;
  }
  recent.forEach((e, i) => console.log(fmtEntry(e, i + 1) + "\n"));

  console.log(`---- 撞车体检（近 ${recent.length} 部） ----`);
  const notes = healthCheck(recent);
  if (!notes.length) console.log("✅ 近期成片未见族/变体/色相/转场/骨架撞车");
  notes.forEach((s) => console.log(s));
  console.log(`\n下一步选片：node pick-style.mjs --slug <项目slug> --brief "<题材关键词>"\n`);
}

/* ---------- record ---------- */
function slugToDate(slug) {
  const m = String(slug || "").match(/(\d{8})/);
  if (!m) return null;
  const s = m[1];
  return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
}

function normalizeEntry(raw, fallbacks = {}) {
  const slug = raw.slug || fallbacks.slug;
  if (!slug) throw new Error("条目缺 slug（--slug 或条目内 slug 字段）");
  const date = fallbacks.date || raw.date || slugToDate(slug);
  return {
    slug,
    date,
    form: raw.form || null,
    family: raw.family || null,
    variant: raw.variant || null,
    dna: raw.dna || null,
    hue: Number.isFinite(raw.hue) ? raw.hue : (raw.hue == null ? null : Number(raw.hue)),
    aspect: raw.aspect || null,
    skeletons: Array.isArray(raw.skeletons) ? raw.skeletons : [],
    transitions: Array.isArray(raw.transitions) ? raw.transitions : [],
    carrier: raw.carrier && raw.carrier.type ? { type: raw.carrier.type, note: raw.carrier.note || "" } : null,
    rhythm: raw.rhythm || null,
    layout: raw.layout || null,
    status: fallbacks.status || raw.status || "final",
    source: fallbacks.source || raw.source || "record",
    recordedAt: new Date().toISOString(),
  };
}

function record() {
  const ledger = loadLedger(cfg);
  const fromVote = opt("--from-vote");
  const fromFile = opt("--file");
  if (!fromVote && !fromFile) {
    console.error(`[ledger] record 需要 --from-vote <storyboard.md> 或 --file <entry.json>`);
    process.exit(2);
  }

  let incoming = [];
  if (fromVote) {
    if (!existsSync(fromVote)) {
      console.error(`[ledger] 找不到分镜文件「${fromVote}」`);
      process.exit(2);
    }
    const content = readFileSync(resolve(fromVote), "utf8");
    const m = content.match(/<!--\s*style-vote\s*([\s\S]*?)-->/);
    if (!m) {
      console.error(`[ledger] 分镜中未找到 style-vote 配方票——先运行 pick-style.mjs 并把票贴进分镜表头`);
      process.exit(1);
    }
    try {
      // 皮实解析：与 storyboard-lint 同规则（容忍多包一层注释）
      const raw = m[1];
      const start = raw.indexOf("{"), end = raw.lastIndexOf("}");
      if (start < 0 || end <= start) throw new Error("票内未找到 JSON 对象");
      incoming.push(normalizeEntry(JSON.parse(raw.slice(start, end + 1)), {
        slug: opt("--slug"), date: opt("--date"), status: opt("--status", "final"), source: "record",
      }));
    } catch (e) {
      console.error(`[ledger] 配方票 JSON 解析失败：${e.message}`);
      process.exit(1);
    }
  } else {
    let parsed;
    try { parsed = JSON.parse(readFileSync(resolve(fromFile), "utf8")); }
    catch (e) { console.error(`[ledger] --file JSON 解析失败：${e.message}`); process.exit(2); }
    const list = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.entries) ? parsed.entries : [parsed]);
    incoming = list.map((raw) => normalizeEntry(raw, {
      slug: opt("--slug"), date: opt("--date"), status: opt("--status", "final"), source: opt("--source", "backfill"),
    }));
  }

  let added = 0, updated = 0;
  for (const entry of incoming) {
    const idx = ledger.entries.findIndex((e) => e.slug === entry.slug);
    if (idx >= 0) { ledger.entries[idx] = entry; updated++; }
    else { ledger.entries.push(entry); added++; }
  }
  const file = saveLedger(cfg, ledger);
  console.log(`[ledger] ✓ 已写入 ${file}：新增 ${added} 条，更新 ${updated} 条（当前共 ${ledger.entries.length} 条）`);
}

/* ---------- init ---------- */
function init() {
  const force = hasFlag("--force");
  const seedPath = new URL("./ledger-seed.json", import.meta.url);
  if (!existsSync(seedPath)) {
    console.error(`[ledger] 找不到种子文件 ${seedPath}`);
    process.exit(2);
  }
  const seed = JSON.parse(readFileSync(seedPath, "utf8"));
  const ledger = loadLedger(cfg);
  if (force) ledger.entries = [];
  let n = 0;
  for (const e of seed.entries || []) {
    if (!ledger.entries.some((x) => x.slug === e.slug)) {
      ledger.entries.push({ ...e, source: "seed" });
      n++;
    }
  }
  const file = saveLedger(cfg, ledger);
  console.log(`[ledger] ✓ 引导完成（新增 ${n} 条示例条目）→ ${file}`);
}

/* ---------- 入口 ---------- */
switch (cmd) {
  case "report": report(); break;
  case "record": record(); break;
  case "init": init(); break;
  default:
    console.log(`用法：
  node ledger.mjs report [--last N]
  node ledger.mjs record --from-vote <storyboard.md> [--slug S] [--date YYYY-MM-DD] [--status final|superseded]
  node ledger.mjs record --file <entry.json|{entries:[...]}>
  node ledger.mjs init [--force]`);
    process.exit(cmd ? 2 : 0);
}
