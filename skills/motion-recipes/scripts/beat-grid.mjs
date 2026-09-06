#!/usr/bin/env node
/* beat-grid —— BPM → 拍线表 + 接缝落拍建议（audio-first 工作流，ROADMAP W6 / v0.6.0）
 *
 * 为什么存在：此前流程是"先排画面、后配音贴音乐"，节拍不驱动任何东西；而突破性的 motion work
 * 大多 audio-first——接缝落在重拍上，观众会"感觉到"剪辑点。本工具把 BPM 变成拍线表，
 * 供 G1 排分镜时直接把接缝吸上去（composition 内运行时 API 见 assets/beat-grid.js）。
 *
 * 用法：
 *   node beat-grid.mjs --bpm 96 --dur 32 [--offset 0.2] [--div 2] [--scenes 6]
 *     --bpm    音乐 BPM（必填；DAW 里看，或哼拍估）
 *     --dur    影片时长（秒）
 *     --offset 第一拍偏移（秒，前奏留白用）
 *     --div    每拍细分：1=每拍(默认) 2=半拍(八分音符) 4=十六分音符
 *     --scenes 场次数（给每场分配拍点预算的参考行）
 *
 * 输出全部由参数确定性推导，无随机。
 */
const args = process.argv.slice(2);
const opt = (n, d = null) => {
  const i = args.indexOf(n);
  return i >= 0 && args[i + 1] !== undefined ? parseFloat(args[i + 1]) : d;
};
const bpm = opt("--bpm");
const dur = opt("--dur");
if (!bpm || !dur) {
  console.error(`用法: node beat-grid.mjs --bpm <BPM> --dur <秒> [--offset 0.2] [--div 2] [--scenes 6]`);
  process.exit(2);
}
const offset = opt("--offset", 0) || 0;
const div = opt("--div", 1) || 1;
const scenes = Math.max(2, opt("--scenes", 5) || 5);

const beat = 60 / bpm;
const grid = [];
for (let t = offset; t <= dur + 1e-9; t += beat / div) grid.push(+t.toFixed(3));
const bars = [];
for (let t = offset; t <= dur + 1e-9; t += beat * 4) bars.push(+t.toFixed(3));

console.log(`=======================================================`);
console.log(`  🥁 拍线表 — ${bpm} BPM · ${dur}s · 吸附密度 1/${div} 音符 · 首拍偏移 ${offset}s`);
console.log(`=======================================================`);
console.log(`小节线（强拍，接缝首选落点）:`);
console.log(`  ${bars.join("  ")}`);
console.log(`吸附网格（1/${div}，共 ${grid.length} 个落点）:`);
console.log(`  ${grid.join("  ")}`);

// 场次分配建议：等分总时长后，把每场的出缝点吸到最近的网格点
console.log(`\n---- 场次落拍建议（${scenes} 场等分 → 就近吸附） ----`);
const rows = [];
for (let s = 0; s < scenes; s++) {
  const raw = offset + (dur - offset) * (s / scenes);
  const next = offset + (dur - offset) * ((s + 1) / scenes);
  const snap = (x) => grid.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
  const start = s === 0 ? +offset.toFixed(3) : snap(raw);
  const end = s === scenes - 1 ? +dur.toFixed(3) : snap(next);
  rows.push(`  S${s + 1}: ${start.toFixed(2)} → ${end.toFixed(2)}s（场长 ${(end - start).toFixed(2)}s${end - start < 2.5 ? " ⚠ 过短" : ""}）`);
}
console.log(rows.join("\n"));
console.log(`\n用法提醒：接缝落在小节线上最稳；快缝可落 1/2 音符；单场 ≥2.5s 是节奏下限。`);
console.log(`composition 内运行时取拍：assets/beat-grid.js → BeatGrid.snap(t, ${bpm}, ${offset})`);
