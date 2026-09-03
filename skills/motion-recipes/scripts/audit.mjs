#!/usr/bin/env node
/*!
 * anti-flat audit —— 反呆板量化审计脚本（motion-recipes）
 * 零依赖：Node 18+ + PATH 里的 ffmpeg。
 *
 * 用法：
 *   node audit.mjs <video.mp4> [--seams 6,12,18,24] [--out snapshots/audit] [--fps 3]
 *
 * 做三件事：
 *   1. 静帧检测：全片低分辨率灰度抽帧 → 相邻帧平均绝对差(MAD)，连续低于阈值 = 画面停滞
 *   2. 黑场检测：帧均亮度持续过低（接缝白闪/黑闪、空场）
 *   3. 接缝逐帧：每个 seam 切点前后各 0.5s @10fps 抽 PNG（人工核接缝质量）
 * 输出：<out>/audit-report.md + 控制台摘要。退出码：有 ERROR = 1。
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";

/* ---------- 参数 ---------- */
const args = process.argv.slice(2);
const video = args[0];
if (!video || !existsSync(video)) {
  console.error("用法: node audit.mjs <video.mp4> [--seams 6,12,18,24] [--out snapshots/audit] [--fps 3]");
  process.exit(2);
}
function opt(name, def) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
}
const seams = opt("--seams", "").split(",").filter(Boolean).map(Number).filter((n) => !isNaN(n));
const outDir = resolve(opt("--out", "snapshots/audit"));
const fps = Number(opt("--fps", "3"));
const tailTrim = Number(opt("--tail-trim", "0"));  // 片尾落版/淡黑秒数：节奏剖面剔除（fadeout 帧差会污染场能量）

/* 阈值（用 20260829-recipes-pilot 成片校准）：
   - STILL_MAD：相邻帧 MAD 低于此 = 视觉停滞（下采样后 KB 缓推约 0.5~3，真静帧 <0.2）
   - STILL_SPAN：停滞须持续 ≥ 0.6s 才报（入场 tween 落定前后有自然低差）
   - DARK_MEAN：帧均亮度低于此 = 近黑帧；DARK_SPAN 连续近黑 ≥0.5s 报警
   - HARD_CUT：单步 MAD 高于此 = 硬切/闪变（只记录供核对，不判错） */
const STILL_MAD = 0.35, STILL_SPAN = 0.6, DARK_MEAN = 14, DARK_SPAN = 0.5, HARD_CUT = 60;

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

/* 探测视频尺寸与横竖屏自适应 */
let vidWidth = 1080, vidHeight = 1920;
try {
  const probeOut = await run("ffprobe", [
    "-v", "error",
    "-select_streams", "v:0",
    "-show_entries", "stream=width,height",
    "-of", "csv=p=0",
    video
  ]);
  const parts = probeOut.toString().trim().split(",");
  if (parts.length >= 2) {
    vidWidth = Number(parts[0]) || 1080;
    vidHeight = Number(parts[1]) || 1920;
  }
} catch (e) {}
const isLandscape = vidWidth > vidHeight;
const W = isLandscape ? 342 : 192;
const H = isLandscape ? 192 : 342;
const NPIX = W * H;

/* ---------- 1+2. 全片抽帧分析 ---------- */
console.log(`[audit] 抽帧分析 ${basename(video)}（${isLandscape ? "16:9 横屏" : "9:16 竖屏"} ${vidWidth}x${vidHeight}）@${fps}fps 采样 ${W}x${H} gray ...`);
let buf = Buffer.alloc(0);
await run("ffmpeg", ["-i", video, "-vf", `fps=${fps},scale=${W}:${H},format=gray`, "-f", "rawvideo", "-"],
  (c) => { buf = Buffer.concat([buf, c]); });
const frameLen = NPIX;
const nFrames = Math.floor(buf.length / frameLen);
if (nFrames < 2) { console.error("[audit] 抽帧失败：帧数 =", nFrames); process.exit(2); }

const mads = [], means = [];
const GX = 3, GY = 3, GCELL = (NPIX / (GX * GY)) / 3;   // 3×3 网格分块（显著性竞争检测用）
const gridMads = [];                                     // gridMads[f][g] = 第 f 帧差在第 g 块的 MAD
for (let f = 0; f < nFrames; f++) {
  const off = f * frameLen;
  let sum = 0;
  for (let i = 0; i < NPIX; i += 3) sum += buf[off + i];       // 1/3 采样求均值
  means.push(sum / (NPIX / 3));
  if (f > 0) {
    let d = 0;
    const p = off - frameLen;
    const gd = new Array(GX * GY).fill(0);
    for (let i = 0; i < NPIX; i += 3) {
      const diff = Math.abs(buf[off + i] - buf[p + i]);
      d += diff;
      const px = (i % W), py = ((i / W) | 0);
      gd[((py * GY / H) | 0) * GX + ((px * GX / W) | 0)] += diff;  // 按所属块累加
    }
    mads.push(d / (NPIX / 3));
    gridMads.push(gd.map((v) => v / GCELL));
  }
}
/* 静帧阈值按画面亮度自适应：暗画面（暗适应后的低感知阈值）MAD 天然低，阈值随 mean 缩放，下限 0.12 抓真死帧 */
function stillThresh(meanV) { return Math.max(0.12, STILL_MAD * Math.min(1.6, Math.max(0.35, meanV / 60))); }
const dt = 1 / fps;
const avg = (a) => a.reduce((s, x) => s + x, 0) / a.length;

/* ---------- 3.4 显著性竞争检测（aesthetic-research §6：同帧多区域高活动=动效互搏） ---------- */
/* 判定：非转场时刻（全帧 MAD < HARD_CUT），同帧 ≥2 个网格块 MAD > COMPETE_MAD（活动带）→ 竞争候选 */
const COMPETE_MAD = 6;
const competitions = [];
for (let i = 0; i < gridMads.length; i++) {
  const tt = (i + 1) * dt;
  if (mads[i] >= HARD_CUT) continue;                        // 硬切/转场全屏动，排除
  if (seams.some((c) => Math.abs(tt - c) < 0.8)) continue;  // 接缝窗口 ±0.8s：过渡期全屏变化合法
  const hot = gridMads[i].map((v, g) => ({ v, g })).filter((o) => o.v > COMPETE_MAD);
  if (hot.length >= 2) competitions.push({ t: tt, blocks: hot.map((o) => o.g) });
}
/* 段合并：要求「同一批块持续同时高活动」——cascade 的热块逐帧跳变会被空交集断开，真正的持续竞争才保留 */
const compSegs = [];
for (const c of competitions) {
  const last = compSegs[compSegs.length - 1];
  if (last && c.t - last.end <= 0.45) {
    const common = last.common.filter((g) => c.blocks.includes(g));
    if (common.length >= 2) { last.end = c.t; last.common = common; last.blocks = [...common]; continue; }
  }
  compSegs.push({ start: c.t, end: c.t, common: [...c.blocks], blocks: [...c.blocks] });
}
for (const seg of [...compSegs]) if (seg.end - seg.start < 0.5) compSegs.splice(compSegs.indexOf(seg), 1);
const envChecks = [];

/* 静帧段聚合 */
const stills = [];
let run0 = -1;
for (let i = 0; i < mads.length; i++) {
  if (mads[i] < stillThresh(means[i + 1])) { if (run0 < 0) run0 = i; }
  else {
    if (run0 >= 0 && (i - run0) * dt >= STILL_SPAN) stills.push([run0 * dt, i * dt]);
    run0 = -1;
  }
}
if (run0 >= 0 && (mads.length - run0) * dt >= STILL_SPAN) stills.push([run0 * dt, mads.length * dt]);

/* 黑场段聚合 */
const darks = [];
run0 = -1;
for (let i = 0; i < means.length; i++) {
  if (means[i] < DARK_MEAN) { if (run0 < 0) run0 = i; }
  else {
    if (run0 >= 0 && (i - run0) * dt >= DARK_SPAN) darks.push([run0 * dt, i * dt]);
    run0 = -1;
  }
}
if (run0 >= 0 && (means.length - run0) * dt >= DARK_SPAN) darks.push([run0 * dt, means.length * dt]);

/* 硬切点（供与 ledger/seams 核对） */
const cuts = [];
for (let i = 0; i < mads.length; i++) if (mads[i] > HARD_CUT) cuts.push(+((i + 1) * dt).toFixed(2));

/* ---------- 3. 接缝逐帧 ---------- */
for (const cut of seams) {
  const dir = join(outDir, `seam-${cut}`);
  mkdirSync(dir, { recursive: true });
  await run("ffmpeg", ["-y", "-v", "error", "-ss", String(Math.max(0, cut - 0.5)), "-t", "1",
    "-i", video, "-vf", "fps=10", join(dir, "f-%02d.png")]);
}

/* ---------- 3.5 节奏剖面（峰终/情绪弧检查，aesthetic-research.md §5/§9） ---------- */
/* --scenes 0,5,11,17（场起点）；无则用 --seams 推导（首场 0 起）。
   输出：每场能量曲线 + 三条峰终判定（弧非平 / 峰值位置 / 结尾能量） */
const sceneBounds = (() => {
  const s = opt("--scenes", "").split(",").filter(Boolean).map(Number).filter((n) => !isNaN(n));
  if (s.length) return s;
  return [0, ...seams];
})();
const rhythm = [];
if (sceneBounds.length >= 2) {
  for (let i = 0; i < sceneBounds.length; i++) {
    const a = sceneBounds[i];
    let b = i + 1 < sceneBounds.length ? sceneBounds[i + 1] : nFrames / fps;
    if (tailTrim && i + 1 >= sceneBounds.length) b = b - tailTrim;  // 末场剔除落版段
    const i0 = Math.max(0, Math.floor(a * fps)), i1 = Math.min(Math.ceil(b * fps), mads.length);
    const seg = mads.slice(i0, Math.max(i0 + 1, i1));
    rhythm.push({ scene: i + 1, a, b, mean: seg.reduce((s, x) => s + x, 0) / seg.length });
  }
}
const rhythmNotes = [];
if (rhythm.length >= 3) {
  const means = rhythm.map((r) => r.mean);
  const rMax = Math.max(...means), rMin = Math.min(...means);
  const peakIdx = means.indexOf(rMax);
  const peakPos = rhythm[peakIdx].a / (nFrames / fps);  // 峰值按场起点计（「高潮开始于」）
  const tailMean = means[means.length - 1];
  // ① 弧非平：最高场与最低场能量差应显著（<15% 相对差 = 全平，无故事感）
  if (rMax - rMin < rMax * 0.15) rhythmNotes.push("⚠ 场能量全平（无弧线）——分镜缺情绪极性设计（variation.md 六弧）");
  // ② 峰值位置：最高能量场应落在 60~85% 或为第一场钩子（钩子峰合法，但需另有次峰）
  const peakMid = (peakPos * 100).toFixed(0);
  if (!(peakPos >= 0.55 && peakPos <= 0.85) && peakIdx !== 0)
    rhythmNotes.push(`⚠ 峰值场 S${peakIdx + 1} 位于 ${peakMid}%（峰终定律：应 60~85%）`);
  // ③ 结尾能量：收尾场不应是全片最低（结尾决定记忆）；也不应超过峰值（收≠抢）
  if (tailMean === rMin) rhythmNotes.push("⚠ 结尾场能量全片最低——收尾敷衍（峰终定律：结尾决定记忆）");
  if (tailMean === rMax) rhythmNotes.push("⚠ 结尾场能量全片最高——收尾抢过峰值拍，把高潮放 60~85%");
}

/* ---------- 环境陷阱前置自检（skill-doctor 建议③） ---------- */
{
  const vdir = dirname(resolve(video));
  let newer = [];
  try {
    for (const f of readdirSync(vdir)) {
      if (!/\.mp4$/i.test(f)) continue;
      const fp = join(vdir, f);
      if (statSync(fp).mtimeMs > statSync(resolve(video)).mtimeMs + 1000) newer.push(f);
    }
  } catch {}
  if (newer.length) envChecks.push(`⚠ 目录中存在更新的渲染：${newer.join(", ")}——确认你审计的是最新版（用 ls -t 核对）`);
  if (/review/i.test(basename(video))) {
    const newest = readdirSync(vdir).filter((f) => /2\d{7}.*\.mp4$/i.test(f)).map((f) => join(vdir, f)).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];
    if (newest && statSync(newest).size !== statSync(resolve(video)).size)
      envChecks.push(`⚠ review.mp4 与最新时间戳渲染（${basename(newest)}）大小不一致——可能复制自旧版（历史教训：ls|head -1 取旧）`);
  }
  envChecks.push("关键帧截图核对请给 URL 加时间戳参数（headless Edge 对相同 file:// URL 走磁盘缓存）");
}

/* ---------- 报告 ---------- */
const errors = [];
if (stills.length) errors.push(`静帧 ${stills.length} 段：${stills.map(([a, b]) => `${a.toFixed(1)}~${b.toFixed(1)}s`).join(", ")}`);
if (darks.length) errors.push(`黑场 ${darks.length} 段：${darks.map(([a, b]) => `${a.toFixed(1)}~${b.toFixed(1)}s`).join(", ")}`);

const lines = [
  `# 反呆板审计报告 — ${basename(video)}`,
  "",
  `- 采样：${nFrames} 帧 @${fps}fps（${W}x${H} gray）`,
  `- 帧间 MAD：avg=${avg(mads).toFixed(2)} min=${Math.min(...mads).toFixed(2)} max=${Math.max(...mads).toFixed(2)}`,
  `- 检出硬切/闪变点（MAD>${HARD_CUT}）：${cuts.length ? cuts.join(", ") + "s —— 逐个核对是否为设计接缝" : "无"}`,
  `- 接缝逐帧：${seams.length ? seams.map((c) => `seam-${cut2dir(c)}/`).join(" ") : "未指定 --seams"}`,
  "",
  ...(compSegs.length ? [
    `## 显著性竞争（同帧多区域高活动，非转场时刻）`,
    ...compSegs.map((c) => `- ${c.start.toFixed(1)}~${c.end.toFixed(1)}s：网格块 [${c.blocks.join(",")}] 持续同时高活动（≥0.5s）——若非单一视差组，检查动效同帧互搏（复核提示）`),
    "",
  ] : []),
  ...(envChecks.length ? [
    `## 环境自检`,
    ...envChecks.map((e) => `- ${e}`),
    "",
  ] : []),
  "",
  ...(rhythm.length >= 3 ? [
    `## 节奏剖面（场能量 = 该场平均帧间 MAD）`,
    ...rhythm.map((r) => `- S${r.scene}（${r.a.toFixed(0)}–${r.b.toFixed(0)}s）：能量 ${r.mean.toFixed(2)} ${"█".repeat(Math.round(r.mean / 2))}`),
    `  峰值场：S${rhythm.map((r) => r.mean).indexOf(Math.max(...rhythm.map((r) => r.mean))) + 1}（峰终：应在 60~85% 或为钩子场）`,
    ...(rhythmNotes.length ? rhythmNotes.map((n) => `  - ${n}`) : ["  - 弧线/峰值/结尾三项检查通过"]),
    "",
  ] : []),
  "",
  `## ERROR（${errors.length}）`,
  ...(errors.length ? errors.map((e) => `- ❌ ${e}`) : ["- 无 ✅"]),
  "",
  `## 20 条人工审计（脚本测不了的部分，逐条打钩）`,
  `- [ ] 照片覆盖率 ≥50% 场景（数分镜）`,
  `- [ ] 照片是主角（亮度 .6~.9，暗部不吞照片）`,
  `- [ ] 文字坐在容器里（无裸文字堆）`,
  `- [ ] 每帧信息组 ≤3`,
  `- [ ] 连续 3 场不同构图`,
  `- [ ] 入场错峰（无全队同步淡入）`,
  `- [ ] 数字全 count-up`,
  `- [ ] 转场词汇 ≤3 且相邻不同型`,
  `- [ ] 眯眼测试 + “用户会骂什么”预演`,
];
function cut2dir(c) { return join(outDir, `seam-${c}`).split(/[\\/]/).slice(-2).join("/"); }
writeFileSync(join(outDir, "audit-report.md"), lines.join("\n"), "utf8");

console.log(lines.slice(1, 9).join("\n"));
console.log(errors.length ? `\n[audit] ❌ ${errors.length} 项 ERROR（详见 ${join(outDir, "audit-report.md")}）` : `\n[audit] ✅ 无静帧/黑场 ERROR（详见 ${join(outDir, "audit-report.md")}）`);
process.exit(errors.length ? 1 : 0);
