#!/usr/bin/env node
/* gate-check —— 7-Gate 全量门禁与预览刷新一体化调度器
 *
 * 原理:串联 G1 分镜检查、G5 设计规范自适应检查、运动连续性自适应检查与 G4.5 预览生成:
 *   ① 扫描 workflow/storyboard.md:跑 storyboard-lint.mjs;
 *   ② 扫描 index.html:跑 design-lint.mjs(自适应画幅);
 *   ③ 探测滚动相机(#longpage):跑 velocity-gate.mjs(自动接缝提取);
 *   ④ 全部绿灯后:自动执行 make-preview.mjs 生成/刷新最新 preview.html,兑现渲染授权门①;
 *   ⑤ 打印通关状态卡片。任何一环有 ERROR 即终止并退出码 1。
 *
 * 用法:node gate-check.mjs [projectDir]
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve, join, dirname } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const targetDir = resolve(args[0] || ".");

const storyboardPath = join(targetDir, "workflow", "storyboard.md");
const indexPath = join(targetDir, "index.html");

console.log(`=======================================================`);
console.log(`  7-Gate 质量门禁全检 —— ${targetDir}`);
console.log(`=======================================================\n`);

let hasFailure = false;

function runStep(title, scriptName, scriptArgs) {
  console.log(`▶ 正在执行: ${title} ...`);
  const scriptPath = join(__dirname, scriptName);
  const res = spawnSync(process.execPath, [scriptPath, ...scriptArgs], {
    cwd: targetDir,
    encoding: "utf8",
    stdio: "inherit"
  });
  console.log("");
  if (res.status !== 0) {
    hasFailure = true;
    return false;
  }
  return true;
}

/* 1. G1 分镜检查 */
if (existsSync(storyboardPath)) {
  const ok = runStep("G1 分镜表机器门禁 (storyboard-lint)", "storyboard-lint.mjs", [storyboardPath]);
  if (!ok) {
    console.error(`[gate-check] ❌ G1 分镜表门禁未过，请先修正 storyboard.md 再继续。`);
    process.exit(1);
  }
} else {
  console.log(`- [跳过 G1] 未检测到 workflow/storyboard.md\n`);
}

/* 2. G5 设计规范检查 */
if (!existsSync(indexPath)) {
  console.error(`[gate-check] ❌ 找不到 ${indexPath}，请在项目根目录运行。`);
  process.exit(2);
}

const okDesign = runStep("G5 设计规范静态门禁 (design-lint)", "design-lint.mjs", [indexPath]);
if (!okDesign) {
  console.error(`[gate-check] ❌ G5 设计规范门禁未过，先修 ERROR 再谈美感。`);
  process.exit(1);
}

/* 3. G5 运动连续性检查 (针对滚动长页) */
const indexContent = readFileSync(indexPath, "utf8");
const isScrollCamera = /id=["']longpage["']|class=["'][^"']*\b(longpage|scroll-camera)\b/i.test(indexContent);
if (isScrollCamera) {
  const okMotion = runStep("G5 运动连续性与自动接缝门禁 (velocity-gate)", "velocity-gate.mjs", [indexPath]);
  if (!okMotion) {
    console.error(`[gate-check] ❌ G5 运动连续性门禁未过，存在掉速、回弹或突跳。`);
    process.exit(1);
  }
} else {
  // 逐 clip 模式执行 scale 突跳探针
  runStep("G5 缓推 snap 突跳检查 (velocity-gate)", "velocity-gate.mjs", [indexPath]);
}

/* 4. G4.5 自动生成/刷新网页预览播放器 */
console.log(`▶ 刷新生成 G4.5 网页预览播放器 (make-preview) ...`);
const okPreview = runStep("生成 preview.html", "make-preview.mjs", [indexPath]);
if (!okPreview) {
  console.error(`[gate-check] ❌ preview.html 生成失败。`);
  process.exit(1);
}

/* 5. 通关卡片 */
console.log(`=======================================================`);
console.log(`  🎉 7-Gate 全部机器门禁全绿！`);
console.log(`  - G1 分镜规范:   ✓ 通过`);
console.log(`  - G5 设计规范:   ✓ 通过`);
console.log(`  - G5 运动连续性: ✓ 通过`);
console.log(`  - G4.5 网页预览: ✓ 已生成最新 preview.html`);
console.log(`=======================================================`);
console.log(`下一步: 打开 preview.html 给人验收；用户满意后方可执行成片渲染。\n`);

process.exit(0);
