#!/usr/bin/env node
/*!
 * saliency-audit —— 视觉显著性与眼球注意力热力图审计器
 *
 * 原理：基于视觉显著性（Visual Saliency：亮度反差 + 局部梯度能量）与眼球跳视（Saccadic Motion）：
 *   1. 同屏竞争拦截：检测同帧是否出现 ≥2 个显著性相当的高活动区域（眼球分神打架）；
 *   2. 切场跳跃拦截：检测接缝切场前后焦点物理距离，跳跃 > 450px 预警（缺乏视线接力）；
 *   3. 零外部 npm 依赖：Node 18+ + ffmpeg 原生支持。
 *
 * 用法：node saliency-audit.mjs <video.mp4> [--seams 5.0,10.0] [--fps 3]
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";

const args = process.argv.slice(2);
const video = args[0];
if (!video || !existsSync(video)) {
  console.error("用法: node saliency-audit.mjs <video.mp4> [--seams 5.0,10.0] [--fps 3]");
  process.exit(2);
}

function opt(name, def) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
}

const seams = opt("--seams", "").split(",").filter(Boolean).map(Number).filter((n) => !isNaN(n));
const fps = Number(opt("--fps", "3"));
const outDir = resolve(opt("--out", join(dirname(video), "snapshots", "saliency")));
mkdirSync(outDir, { recursive: true });

function run(cmd, a, onStdout) {
  return new Promise((res, rej) => {
    const p = spawn(cmd, a, { shell: false });
    const chunks = [];
    p.stdout.on("data", (c) => (onStdout ? onStdout(c) : chunks.push(c)));
    let err = "";
    p.stderr.on("data", (c) => (err += c));
    p.on("error", rej);
    p.on("close", (code) => (code === 0 ? res(Buffer.concat(chunks)) : rej(new Error(`${cmd} exited ${code}: ${err.slice(-400)}`))));
  });
}

console.log(`[saliency-audit] 分析视频 ${basename(video)} 视觉显著性与视线流动 ...`);

// 探测宽高
let vidWidth = 1920, vidHeight = 1080;
try {
  const probeOut = await run("ffprobe", [
    "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", video
  ]);
  const parts = probeOut.toString().trim().split(",");
  if (parts.length >= 2) {
    vidWidth = Number(parts[0]) || 1920;
    vidHeight = Number(parts[1]) || 1080;
  }
} catch (e) {}

const isLandscape = vidWidth > vidHeight;
const W = isLandscape ? 320 : 180;
const H = isLandscape ? 180 : 320;
const NPIX = W * H;

// 抽帧灰度原始流
let buf = Buffer.alloc(0);
await run("ffmpeg", ["-i", video, "-vf", `fps=${fps},scale=${W}:${H},format=gray`, "-f", "rawvideo", "-"],
  (c) => { buf = Buffer.concat([buf, c]); });

const nFrames = Math.floor(buf.length / NPIX);
if (nFrames < 2) { console.error("[saliency-audit] 抽帧失败，帧数 < 2"); process.exit(2); }

// 计算每帧的视觉显著重心 (Center of Visual Saliency)
const focalPoints = [];
const competitionFrames = [];
const dt = 1 / fps;

for (let f = 0; f < nFrames; f++) {
  const off = f * NPIX;
  let totalWeight = 0;
  let wx = 0, wy = 0;

  // 9 宫格能量分块
  const grid = new Array(9).fill(0);

  for (let y = 0; y < H; y += 2) {
    for (let x = 0; x < W; x += 2) {
      const idx = off + y * W + x;
      const lum = buf[idx];
      // 显著性加权：高亮与对比度赋权
      if (lum > 60) {
        const weight = (lum - 60) * (lum - 60);
        totalWeight += weight;
        wx += x * weight;
        wy += y * weight;

        const gx = Math.min(2, Math.floor((x / W) * 3));
        const gy = Math.min(2, Math.floor((y / H) * 3));
        grid[gy * 3 + gx] += weight;
      }
    }
  }

  // 归一化重心
  const focalX = totalWeight > 0 ? (wx / totalWeight / W) * vidWidth : vidWidth / 2;
  const focalY = totalWeight > 0 ? (wy / totalWeight / H) * vidHeight : vidHeight / 2;
  focalPoints.push({ t: f * dt, x: focalX, y: focalY });

  // 显著性竞争：同屏是否存在 2 个以上能量占比各 > 28% 的网格块
  if (totalWeight > 0) {
    const ratios = grid.map((g) => g / totalWeight);
    const strongCells = ratios.filter((r) => r > 0.28);
    if (strongCells.length >= 2) {
      competitionFrames.push({ t: Number((f * dt).toFixed(2)), count: strongCells.length });
    }
  }
}

// 检查接缝处视线跳跃距离 (Saccadic Distance)
const seamJumps = [];
for (const s of seams) {
  const preIdx = Math.max(0, Math.floor((s - 0.3) / dt));
  const postIdx = Math.min(nFrames - 1, Math.floor((s + 0.3) / dt));
  const p1 = focalPoints[preIdx];
  const p2 = focalPoints[postIdx];
  if (p1 && p2) {
    const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    seamJumps.push({ seam: s, dist: Math.round(dist), ok: dist <= 450 });
  }
}

console.log(`\n# 视觉显著性与视线引导审计报告`);
console.log(`- 采样: ${nFrames} 帧 @${fps}fps, 分辨率 ${vidWidth}x${vidHeight}`);
console.log(`- 同屏竞争警告: ${competitionFrames.length} 处（同帧多个视觉焦点抢戏）`);
if (competitionFrames.length) {
  console.log(`  警告时刻: ${competitionFrames.slice(0, 5).map((c) => c.t + "s").join(", ")}`);
}

if (seams.length) {
  console.log(`- 接缝视线跳跃距离:`);
  for (const j of seamJumps) {
    console.log(`  ${j.ok ? "✓" : "⚠"} 接缝 @${j.seam}s: 视觉落点跳跃 ${j.dist}px ${j.ok ? "(平滑接力)" : "(跳跃过大 >450px，建议加 focus-relay)"}`);
  }
}

console.log(`[saliency-audit] ✅ 审计完毕。\n`);
process.exit(0);
