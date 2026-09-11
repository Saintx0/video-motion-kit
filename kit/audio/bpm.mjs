#!/usr/bin/env node
/* bpm-detect —— 音频 BPM 自动估计（ROADMAP W9 项 / v0.6.0，配合剪映"仅导出音频"工作流）
 *
 * 为什么存在：剪映素材库曲子无法下载但**可以仅导出音频**——拿到文件后，BPM 不必再靠人报或外部查，
 * 本工具直接从波形估计。audio-from-剪映 的最后一环就此闭环：
 *   剪映选曲 → 仅导出音频 → npm run bpm -- bgm.m4a → beat-grid 出拍线 → audio-first。
 *
 * 原理（纯 Node，无 npm 依赖；需要 PATH 里有 ffmpeg）：
 *   ffmpeg 解码为单声道 PCM → 分帧 RMS 能量 → 正向能量通量（onset envelope）→
 *   自相关在 55~220 BPM 连续扫描（含倍周期一致性加分 + 速度先验）→ 候选折叠进 70~180 主区间 →
 *   相位扫描估计首拍偏移（供 beat-grid --offset）。
 *
 * 用法：
 *   node bpm-detect.mjs <audio>            # 估计 BPM
 *   node bpm-detect.mjs --selftest         # 内置确定性自检（合成 128BPM 节拍轨，应检出 128±3）
 *
 * 精度声明：电子/流行/嘻哈类大多数可靠；无鼓点的弦乐/钢琴独奏置信度会低——
 * 置信度「低」时以曲名外部查询为准（audio-pacing.md §剪映适配）。一切输出确定性，无随机。
 */
import { execFileSync, spawnSync } from "node:child_process";
import { writeFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const SR = 11025, HOP = 128; // 包络帧率 ≈ 86.1 fps
const args = process.argv.slice(2);

function requireFfmpeg() {
  const r = spawnSync("ffmpeg", ["-version"], { encoding: "utf8" });
  if (r.error || r.status !== 0) {
    console.error("[bpm-detect] ✗ PATH 里找不到 ffmpeg（audit/混音同样依赖它）");
    process.exit(2);
  }
}

/* ---------- 解码：单声道 f32le raw ---------- */
function decode(file) {
  const out = execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", file, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { encoding: "buffer", maxBuffer: 1 << 28 });
  return new Float32Array(out.buffer, out.byteOffset, Math.floor(out.length / 4));
}

/* ---------- onset 包络：分帧 RMS → 正向能量通量 → 归一 ---------- */
function onsetEnvelope(pcm) {
  const win = HOP * 2;
  const frames = Math.max(2, Math.floor((pcm.length - win) / HOP));
  const env = new Float32Array(frames);
  for (let i = 0; i < frames; i++) {
    let s = 0;
    const off = i * HOP;
    for (let j = 0; j < win; j++) { const v = pcm[off + j]; s += v * v; }
    env[i] = Math.sqrt(s / win);
  }
  const flux = new Float32Array(frames);
  for (let i = 1; i < frames; i++) flux[i] = Math.max(0, env[i] - env[i - 1]);
  let mean = 0;
  for (const v of flux) mean += v;
  mean /= frames;
  let max = 0;
  for (let i = 0; i < frames; i++) { flux[i] = Math.max(0, flux[i] - mean); if (flux[i] > max) max = flux[i]; }
  if (max > 0) for (let i = 0; i < frames; i++) flux[i] /= max;
  return { flux, fps: SR / HOP };
}

/* ---------- 自相关打分（连续 lag，线性插值） ---------- */
function acfAt(bpm, flux, fps) {
  const lag = (60 * fps) / bpm;
  const li = Math.floor(lag), frac = lag - li;
  const n = flux.length - li - 2;
  if (n <= 8) return 0;
  let s = 0;
  for (let i = 0; i < n; i++) {
    const v = flux[i + li] * (1 - frac) + flux[i + li + 1] * frac;
    s += flux[i] * v;
  }
  return s / n;
}

function detect(flux, fps) {
  const prior = (b) => Math.exp(-0.5 * Math.pow(Math.log2(b / 120) / 0.55, 2)); // 速度先验，中心 120
  const scan = [];
  for (let b = 55; b <= 220.001; b += 0.25) {
    const a = acfAt(b, flux, fps);
    // 倍周期一致性：整数倍/半周期的峰都应存在
    const a2 = b * 2 <= 220 ? acfAt(b * 2, flux, fps) : 0;
    const ah = b / 2 >= 55 ? acfAt(b / 2, flux, fps) : 0;
    scan.push({ bpm: b, score: a + 0.35 * a2 + 0.35 * ah, raw: a });
  }
  const scored = scan.map((s) => ({ ...s, weighted: s.score * prior(s.bpm) })).sort((x, y) => y.weighted - x.weighted);
  const scores = scored.map((s) => s.raw).sort((a, b) => a - b);
  const best = scored[0];
  // 折叠进 70~180 主区间
  let bpm = best.bpm;
  while (bpm < 70) bpm *= 2;
  while (bpm > 180) bpm /= 2;
  // 置信度基准用非零分数的中位数：稀疏节拍轨下全零 lag 占多数，全量中位数会落 0 而失真
  const nonzero = scores.filter((v) => v > 1e-6);
  const median = nonzero.length ? nonzero[Math.floor(nonzero.length / 2)] : 0;
  const maxRaw = scores[scores.length - 1] || 1;
  const confidence = median > 0 ? Math.min(1, Math.max(0, (best.raw - median) / (maxRaw - median || 1))) : 0;
  const level = confidence >= 0.45 ? "高" : confidence >= 0.2 ? "中" : "低";
  const top3 = scored.slice(0, 3).map((s) => ({ bpm: +s.bpm.toFixed(1) }));
  return { bpm: +bpm.toFixed(1), confidence: +confidence.toFixed(2), level, top3 };
}

/* ---------- 首拍偏移：相位扫描（确定性） ---------- */
function offsetOf(flux, fps, bpm) {
  const period = (60 * fps) / bpm;
  let best = { o: 0, s: -1 };
  for (let k = 0; k < 64; k++) {
    const off = (k / 64) * period;
    let s = 0;
    for (let t = off; t < flux.length - 1; t += period) {
      const i = Math.round(t);
      if (i < 1 || i >= flux.length - 1) continue; // 邻域越界会产出 NaN，静默污染相位得分
      s += flux[i] + 0.5 * (flux[i - 1] + flux[i + 1]);
    }
    if (s > best.s) best = { o: off, s };
  }
  return +(best.o / fps).toFixed(3);
}

/* ---------- 自检：合成 128 BPM 节拍轨 → 检出 128±3 ---------- */
function synthClickWav(bpm, sec) {
  const n = Math.round(sec * SR);
  const pcm = new Int16Array(n);
  const beatLen = (60 / bpm) * SR;
  const click = Math.round(0.045 * SR);
  for (let i = 0; i < n; i++) {
    const tb = i % beatLen;
    if (tb < click) {
      const env = Math.exp(-tb / (0.012 * SR));
      pcm[i] = Math.round(0.85 * env * Math.sin((2 * Math.PI * 880 * i) / SR) * 32767);
    }
  }
  const hdr = Buffer.alloc(44);
  hdr.write("RIFF", 0); hdr.writeUInt32LE(36 + n * 2, 4); hdr.write("WAVE", 8);
  hdr.write("fmt ", 12); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(1, 22);
  hdr.writeUInt32LE(SR, 24); hdr.writeUInt32LE(SR * 2, 28); hdr.writeUInt16LE(2, 32); hdr.writeUInt16LE(16, 34);
  hdr.write("data", 36); hdr.writeUInt32LE(n * 2, 40);
  return Buffer.concat([hdr, Buffer.from(pcm.buffer)]);
}

function selftest() {
  requireFfmpeg();
  const wav = join(tmpdir(), `vmk-bpm-selftest-${Date.now()}.wav`);
  try {
    writeFileSync(wav, synthClickWav(128, 20));
    const pcm = decode(wav);
    // 跳过开头 2s（爆头瞬态干扰）再检测
    const { flux, fps } = onsetEnvelope(pcm.slice(Math.round(2 * SR)));
    const r = detect(flux, fps);
    const ok = Math.abs(r.bpm - 128) <= 3;
    console.log(`[bpm-detect] 自检：合成 128 BPM 轨 → 检出 ${r.bpm}（置信度 ${r.confidence}/${r.level}）→ ${ok ? "✅ 通过" : "❌ 失败"}`);
    process.exit(ok ? 0 : 1);
  } finally {
    if (existsSync(wav)) rmSync(wav);
  }
}

/* ---------- 主流程 ---------- */
if (args.includes("--selftest")) selftest();
else {
  const file = args.find((a) => !a.startsWith("--"));
  if (!file || !existsSync(file)) {
    console.error(`用法: node bpm-detect.mjs <audio> | --selftest`);
    process.exit(2);
  }
  requireFfmpeg();
  const pcm = decode(file);
  if (pcm.length < SR * 10) {
    console.error("[bpm-detect] ✗ 音频不足 10s，无法估计节拍");
    process.exit(1);
  }
  const start = Math.min(Math.round(8 * SR), Math.floor(pcm.length * 0.05));
  const capped = pcm.slice(start, start + Math.round(120 * SR));
  const { flux, fps } = onsetEnvelope(capped);
  const r = detect(flux, fps);
  const off = offsetOf(flux, fps, r.bpm);
  console.log(`=======================================================`);
  console.log(`  🎵 BPM 估计 —— ${file.split(/[\\/]/).pop()}`);
  console.log(`=======================================================`);
  console.log(`估计 BPM：${r.bpm}（置信度 ${r.level}，${r.confidence}）`);
  console.log(`候选：${r.top3.map((t) => t.bpm).join(" / ")}`);
  console.log(`首拍偏移估计：≈ ${off}s（供 beat-grid --offset；剪映内以「踩点」标注为准）`);
  console.log(r.level === "低" ? `⚠ 置信度低——建议以曲名外部查询交叉验证（audio-pacing.md §剪映适配）` : `下一步: node beat-grid.mjs --bpm ${r.bpm} --dur <总时长> --offset ${off}`);
  process.exit(0);
}
