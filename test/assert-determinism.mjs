#!/usr/bin/env node
/**
 * assert-determinism.mjs — CI 断言：同一 spec 生成两次必须**逐字节相同**。
 *
 * 确定性是整条渲染管线的前提（HyperFrames 逐帧求值、并发渲染、增量 diff 全都依赖它）。
 * 一个泄漏的 `Date.now()` 或未 seed 的随机就能悄悄毁掉它，而这种 bug 在单次运行里看不出来。
 *
 * 用法：node test/assert-determinism.mjs <demo 输出目录>
 */

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { loadPacks } from "../kit/planner/styles.mjs";
import { loadLedger } from "../kit/planner/ledger.mjs";
import { planFilm } from "../kit/planner/plan.mjs";
import { buildComposition } from "../kit/build.mjs";

const dir = resolve(process.argv[2] || "demo-out");
if (!existsSync(dir)) {
  console.error(`[determinism] 目录不存在：${dir}`);
  process.exit(2);
}

const specs = readdirSync(dir)
  .map((d) => join(dir, d, "spec.json"))
  .filter((p) => existsSync(p))
  .map((p) => JSON.parse(readFileSync(p, "utf8")));

if (!specs.length) {
  console.error("[determinism] 没找到任何 spec.json");
  process.exit(2);
}

const packs = loadPacks();
const ledger = loadLedger();
let failed = 0;

for (const spec of specs) {
  const a = buildComposition(planFilm({ spec, packs, ledger })).html;
  const b = buildComposition(planFilm({ spec, packs, ledger })).html;

  if (a === b) {
    console.log(`[determinism] ${spec.slug}: ${a.length} bytes 两次一致 ✓`);
  } else {
    failed++;
    console.error(`[determinism] ${spec.slug}: ✗ 两次生成不一致（${a.length} vs ${b.length} bytes）`);
    // 定位第一个差异点，省得人工二分
    const n = Math.min(a.length, b.length);
    for (let i = 0; i < n; i++) {
      if (a[i] !== b[i]) {
        console.error(`    首个差异 @${i}:`);
        console.error(`      A: ...${JSON.stringify(a.slice(Math.max(0, i - 60), i + 60))}`);
        console.error(`      B: ...${JSON.stringify(b.slice(Math.max(0, i - 60), i + 60))}`);
        break;
      }
    }
  }

  // 顺带断言：产物里不得出现非确定性来源
  const banned = [["Date.now(", /Date\.now\(/], ["Math.random(", /Math\.random\(/], ["repeat:-1", /repeat\s*:\s*-1\b/]];
  for (const [name, re] of banned) {
    if (re.test(a)) {
      failed++;
      console.error(`[determinism] ${spec.slug}: ✗ 产物含非确定性来源 ${name}`);
    }
  }
}

if (failed) {
  console.error(`\n[determinism] ✗ ${failed} 项失败`);
  process.exit(1);
}
console.log(`\n[determinism] ✓ 全部确定`);
