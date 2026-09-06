#!/usr/bin/env node
/* make-variants —— 构图变体并排预览页（变体-选择循环，ROADMAP W3 / v0.6.0）
 *
 * 为什么存在：构图突破的主要来源是 sample-then-select（出 N 版挑最好），但流水线此前是
 * "单答案模式"——agent 永远只交一版。本工具把同一场景的 2-4 版构图并排渲染成对比页，
 * 时间滑杆同步所有 pane（?t= 直达），零渲染、纯网页。
 *
 * 用法：
 *   node make-variants.mjs index-v1.html index-v2.html [index-v3.html ...] [--out variants.html] [--dur 30]
 * 流程：对每版先调 make-preview 生成各自的 .preview.html（失败则回退直接 iframe 原文件），
 *       再生成 variants.html（flex 并排 + 同步滑杆 + ←→ 0.5s 微调 + 数字键跳到常用时刻）。
 * 用完把选中的那版改名 index.html 继续走 G4.5/G5，其余版本删除——不要把变体带进渲染。
 */
import { existsSync, writeFileSync } from "node:fs";
import { resolve, join, dirname, basename, relative, sep } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
// 默认把对比页写进第一个变体所在目录——iframe src 才能稳定用相对路径
const outArg = args.includes("--out") ? args[args.indexOf("--out") + 1] : null;
const dur = parseFloat(args.includes("--dur") ? args[args.indexOf("--dur") + 1] : "30") || 30;
const positional = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--out" || args[i] === "--dur") { i++; continue; }
  if (args[i].startsWith("--")) continue;
  positional.push(args[i]);
}
const variantFiles = [...new Set(positional.map((f) => resolve(f)))];

if (variantFiles.length < 2) {
  console.error(`用法: node make-variants.mjs <v1.html> <v2.html> [v3.html ...] [--out variants.html] [--dur 30]（至少 2 版）`);
  process.exit(2);
}
const outPath = resolve(outArg || join(dirname(variantFiles[0]), "variants.html"));
const relFromOut = (p) => relative(dirname(outPath), p).split(sep).join("/");

const panes = [];
for (const f of variantFiles) {
  if (!existsSync(f)) {
    console.error(`[make-variants] ⚠ 找不到 ${f}，跳过`);
    continue;
  }
  const dir = dirname(f);
  const name = basename(f);
  const previewName = name.replace(/\.html$/, "") + ".preview.html";
  const previewPath = join(dir, previewName);
  let src = relFromOut(previewPath);
  const res = spawnSync(process.execPath, [join(__dirname, "make-preview.mjs"), f, previewPath], { encoding: "utf8" });
  if (res.status === 0 && existsSync(previewPath)) {
    console.log(`[make-variants] ✓ preview: ${previewPath}`);
  } else {
    src = relFromOut(f); // 回退：直接 iframe 原文件（无 ?t= 同步，仍可对比构图）
    console.error(`[make-variants] ⚠ make-preview 失败（${name}），回退直读原文件`);
  }
  panes.push({ label: name, src });
}

if (panes.length < 2) {
  console.error("[make-variants] 有效变体不足 2 个");
  process.exit(1);
}

const html = `<!DOCTYPE html>
<!-- variants.html —— 构图变体并排对比页（make-variants.mjs 生成，零渲染） --><html lang="zh">
<head>
<meta charset="utf-8">
<title>构图变体对比 — ${panes.map((p) => p.label).join(" vs ")}</title>
<style>
  body { margin: 0; background: #101014; color: #e8e8ee; font: 14px/1.5 system-ui, sans-serif; }
  header { padding: 10px 16px; display: flex; gap: 16px; align-items: center; flex-wrap: wrap; }
  header b { letter-spacing: .06em; }
  #tbox { width: 70px; background: #1c1c24; color: inherit; border: 1px solid #33333f; border-radius: 6px; padding: 4px 8px; }
  #slider { flex: 1; min-width: 200px; accent-color: #7b42f6; }
  .panes { display: flex; gap: 8px; padding: 0 8px 8px; align-items: flex-start; }
  .pane { flex: 1; min-width: 0; }
  .pane h3 { margin: 6px 2px; font-size: 13px; color: #a9a9bd; font-weight: 600; }
  .pane.win h3 { color: #ffd76a; }
  .pane iframe { width: 100%; height: 72vh; border: 1px solid #2a2a35; border-radius: 10px; background: #000; }
  .hint { color: #77778a; padding: 0 16px 12px; }
</style>
</head>
<body>
<header>
  <b>构图变体对比</b>
  <span>t = <input id="tbox" value="0"> s</span>
  <input id="slider" type="range" min="0" max="${dur}" step="0.25" value="0">
</header>
<div class="panes">
${panes.map((p) => `  <div class="pane" id="pane-${panes.indexOf(p)}"><h3>${p.label}</h3><iframe src="${p.src}?t=0"></iframe></div>`).join("\n")}
</div>
<div class="hint">拖滑杆/输入秒数同步刷全部 pane（每次重载 iframe，?t= 直达）；← → 微调 0.5s；点 pane 标题标黄标记候选。选中的版本改名 index.html 继续 G4.5/G5，其余删除。</div>
<script>
  const iframes = [...document.querySelectorAll("iframe")];
  const slider = document.getElementById("slider");
  const tbox = document.getElementById("tbox");
  let timer = null, last = -1;
  function sync(t) {
    t = Math.max(0, Math.min(${dur}, +t || 0));
    if (Math.abs(t - last) < 0.001) return;
    last = t;
    slider.value = t; tbox.value = t;
    clearTimeout(timer);
    timer = setTimeout(() => {
      for (const f of iframes) f.src = f.src.split("?")[0] + "?t=" + t;
    }, 180);
  }
  slider.addEventListener("input", () => sync(slider.value));
  tbox.addEventListener("change", () => sync(tbox.value));
  addEventListener("keydown", (e) => {
    if (e.target === tbox) return;
    if (e.key === "ArrowLeft") sync(last - 0.5);
    if (e.key === "ArrowRight") sync(last + 0.5);
  });
  document.querySelectorAll(".pane h3").forEach((h) => h.addEventListener("click", () => h.parentElement.classList.toggle("win")));
</script>
</body>
</html>
`;

writeFileSync(outPath, html, "utf8");
console.log(`[make-variants] ✓ 变体对比页：${outPath}（${panes.length} 版并排，0-${dur}s 同步）`);
console.log(`下一步: 浏览器打开 → 选定后把该版改名 index.html，删除其余变体，继续 G4.5/G5。`);
