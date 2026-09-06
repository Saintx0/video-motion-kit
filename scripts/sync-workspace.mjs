#!/usr/bin/env node
/* sync-workspace —— 把 kit 内技能（唯一权威）同步到本机 Agent 技能目录
 *
 * 背景（v0.5.0 双头收敛）：video-motion-kit 是唯一权威仓库，本机 `.agents/skills/motion-recipes`
 * 只是安装副本。**一切修改只在 kit 里做**，改完跑本命令单向同步；禁止在副本里直接改（会被下次 sync 覆盖）。
 *
 * 用法：
 *   node scripts/sync-workspace.mjs [targetDir]
 *     targetDir 缺省依次尝试：$VMK_SKILL_DIR 环境变量 → <kit根>/../.agents/skills/motion-recipes
 *
 * 外部用户（克隆 kit 独立使用）不需要本命令——直接把 skills/motion-recipes/ 整目录拷进你的技能区。
 */
import { existsSync, rmSync, cpSync, readdirSync, statSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const kitRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(kitRoot, "skills", "motion-recipes");

const args = process.argv.slice(2);
let target = args[0] || process.env.VMK_SKILL_DIR || join(kitRoot, "..", ".agents", "skills", "motion-recipes");
target = resolve(target);

if (!existsSync(source)) {
  console.error(`[sync] 权威源不存在：${source}`);
  process.exit(2);
}
if (!existsSync(dirname(target))) {
  console.error(`[sync] 目标父目录不存在（这不是 kit 仓库？）：${dirname(target)}`);
  console.error(`[sync] 用法: node scripts/sync-workspace.mjs <技能目录>/<skill名>`);
  process.exit(2);
}

rmSync(target, { recursive: true, force: true });
cpSync(source, target, { recursive: true });

let files = 0;
(function walk(d) {
  for (const name of readdirSync(d).sort()) {
    const p = join(d, name);
    if (statSync(p).isDirectory()) walk(p);
    else files++;
  }
})(target);

console.log(`[sync] ✓ 已同步 ${files} 个文件`);
console.log(`  权威源 → ${source}`);
console.log(`  副本   → ${target.replace(/\\/g, "/")}`);
console.log(`  以后改东西只在 kit 里改，改完重跑 npm run sync。`);
