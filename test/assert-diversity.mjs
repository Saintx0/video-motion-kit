#!/usr/bin/env node
/**
 * assert-diversity.mjs — CI 断言：同一批生成的两部片必须在结构上确实不同。
 *
 * 为什么需要它作为**独立**断言：旧库的反重复系统把自己的样板房写进了免检名单
 * （`exempt: ["examples/"]`），结果是 5 部"旗舰"互相 51% 逐位相同，而没有任何东西报警。
 * 这个断言的作用就是让那种情况不可能再悄无声息地发生。
 *
 * 用法：node test/assert-diversity.mjs <demo 输出目录>
 */

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { loadPacks } from "../kit/planner/styles.mjs";
import { loadLedger } from "../kit/planner/ledger.mjs";
import { planFilm } from "../kit/planner/plan.mjs";
import { diffDimensions, filmVector } from "../kit/planner/distance.mjs";

const dir = resolve(process.argv[2] || "demo-out");
if (!existsSync(dir)) {
  console.error(`[diversity] 目录不存在：${dir}`);
  process.exit(2);
}

const specs = readdirSync(dir)
  .map((d) => join(dir, d, "spec.json"))
  .filter((p) => existsSync(p))
  .map((p) => JSON.parse(readFileSync(p, "utf8")));

if (specs.length < 2) {
  console.error(`[diversity] 需要至少 2 部片的 spec，只找到 ${specs.length} 个`);
  process.exit(2);
}

const packs = loadPacks();
const base = loadLedger();

// 复现 demo 的链式账本：每生成一部就喂给下一部
const working = { version: 2, entries: [...(base.entries || [])] };
const plans = [];
let day = 30;
for (const spec of specs) {
  const plan = planFilm({ spec, packs, ledger: working });
  plans.push(plan);
  working.entries.push({
    ...plan.film,
    slug: spec.slug,
    date: `2026-12-${day++}`,
    layouts: plan.scenes.map((s) => s.layout),
    entrances: [...new Set(plan.scenes.map((s) => s.motion.entrance))],
    cameras: [...new Set(plan.scenes.map((s) => s.motion.camera).filter(Boolean))],
    seams: [...new Set(plan.scenes.map((s) => s.seam?.kind).filter(Boolean))],
    forms: plan.scenes.map((s) => s.form),
  });
}

const MIN_DIMS = Number(process.env.VMK_MIN_DIFF || 6);
let failed = 0;

for (let i = 0; i < plans.length; i++) {
  for (let j = i + 1; j < plans.length; j++) {
    const d = diffDimensions(filmVector(plans[i]), filmVector(plans[j]));
    const ok = d.count >= MIN_DIMS;
    console.log(
      `[diversity] ${plans[i].film.slug} vs ${plans[j].film.slug}: ${d.count}/${d.comparable} 维不同 ` +
        `(要求 ≥${MIN_DIMS}) ${ok ? "✓" : "✗"}`,
    );
    if (!ok) {
      failed++;
      d.rows.forEach((r) => console.log(`    ${r.different ? "≠" : "="} ${r.dim.padEnd(14)} ${r.note}`));
    }
  }
}

if (failed) {
  console.error(`\n[diversity] ✗ ${failed} 组对比未达标——反过拟合机制失效了，必须修`);
  process.exit(1);
}
console.log(`\n[diversity] ✓ 全部对比达标`);
