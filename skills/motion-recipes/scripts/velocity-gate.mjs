#!/usr/bin/env node
/* velocity-gate —— 运动连续性门禁(滚动相机 + 逐 clip 通用)
 *
 * 原理:向 composition 注入探针脚本,确定性 seek 时间轴逐帧采样:
 *   ① 相机速度:#longpage y(t) 求速度曲线——接缝速度突变(|Δv|>阈值=「卡」)、
 *      负速度段(回滑=「回弹」)、运动中爆刹;无 #longpage 的逐 clip 片自动跳过此段;
 *   ② 缓推突跳:--snap-selectors(默认 .ph img)逐帧 scale——一帧 |Δscale|>0.02 报
 *      「到站卡一下」(fromTo immediateRender:false 挂在已可见元素上)。
 *      可见性按 **clip 窗口语义**(data-start/duration)判定:窗口第一帧元素登场,
 *      from 应用与登场同帧不算突跳(0.25s 进入宽限);裸 index.html 所有 clip 堆叠可见,
 *      DOM 可见性不可用。
 * 依据:ScrollTrigger scrub 平滑 = expo 缓动追赶(源码 scrubTween:ease:"expo");
 *      C¹ 接缝要求前段末端斜率 = 后段起始斜率(power1.in 末端 2,expo.out 起始 6.93)。
 *
 * 用法:node velocity-gate.mjs index.html [--seams 6.0,12.9,...] [--threshold 0.25] [--out report.txt]
 * 退出码:有 error → 1(可挂 G5/G6 gate)
 */
import { readFileSync, writeFileSync, unlinkSync, existsSync } from "node:fs";
import { join, dirname, basename, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";

const args = process.argv.slice(2);
const file = args[0];
if (!file || !existsSync(file)) { console.error("[velocity-gate] 用法: node velocity-gate.mjs <index.html> [--seams t,t,...] [--threshold 0.25] [--out f]"); process.exit(2); }
const ABS = resolve(file);              // 相对路径会让 file:/// URL 丢盘符(Edge 404 页 ≈318KB 误判素材)
const get = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const seams = (get("--seams", "") || "").split(",").map(Number).filter((n) => !isNaN(n));
const TH = Number(get("--threshold", 0.2));
const SNAP_SEL = get("--snap-selectors", ".ph img");   // 缓推(KB)元素:监测 scale 突跳
const FPS = 120;                       // 采样率(高于 30fps 成片,捕捉帧间突变)

/* 1) 注入探针:fetch 不可用于 file://,直接把 index.html 读进来,插探针后写临时文件 */
let html = readFileSync(ABS, "utf8");
const probe = `
<script>
(function () {
  var FPS = ${FPS}, DUR = 0, tl = window.__timelines && window.__timelines.main;
  if (!tl) { document.title = "VG-FAIL no timeline"; return; }
  DUR = tl.duration();
  var N = Math.floor(DUR * FPS), ys = [], i;
  var el = document.querySelector("#longpage");
  var hasPage = !!el;
  if (!el) el = document.createElement("div");   // 逐 clip 片:无长页,速度分析自动跳过,只跑 snap
  var kbEls = [].slice.call(document.querySelectorAll("${SNAP_SEL}"));
  /* 可见性 = clip 窗口语义(裸 index.html 里所有 clip 堆叠可见,DOM 可见性不成立):
     元素最近 .clip 的 data-start/data-duration 决定;不在 clip 内的固定层恒可见 */
  var kbWin = kbEls.map(function (e2) {
    var c = e2.closest(".clip");
    return c ? [parseFloat(c.getAttribute("data-start")) || 0, parseFloat(c.getAttribute("data-duration")) || 1e9] : [-1, 1e9];
  });
  var ss = kbEls.map(function () { return []; });
  for (i = 0; i <= N; i++) {
    var tNow = i / FPS;
    tl.seek(tNow, false);
    ys.push(hasPage ? el.getBoundingClientRect().top : 0);
    for (var k = 0; k < kbEls.length; k++) {
      var vis = tNow >= kbWin[k][0] && tNow < kbWin[k][0] + kbWin[k][1];
      ss[k].push(vis ? Math.round(gsap.getProperty(kbEls[k], "scale") * 10000) / 10000 : null);
    }
  }
  var out = { dur: DUR, fps: FPS, hasPage: hasPage, ys: ys.map(function (v) { return Math.round(v * 100) / 100; }),
              ss: ss.map(function (a) { return a.map(function (v) { return v === null ? null : Math.round(v * 10000) / 10000; }); }),
              wins: kbWin, kbSel: "${SNAP_SEL}", kbN: kbEls.length };
  var d = document.createElement("div");
  d.id = "velocity-gate-data";
  d.setAttribute("data-json", JSON.stringify(out));
  document.body.appendChild(d);
})();
</script>
</body>`;
html = html.replace("</body>", probe);

/* 2) 写临时文件 + headless dump-dom */
const tmp = join(dirname(ABS), "_velocity-probe.tmp.html");
writeFileSync(tmp, html);
const EDGE = process.env.HYPERFRAMES_BROWSER_PATH || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const r = spawnSync(EDGE, ["--headless", "--disable-gpu", "--no-first-run",
  "--user-data-dir=" + join(tmpdir(), "edge-hf"),
  "--virtual-time-budget=15000", "--dump-dom", "file:///" + tmp.replace(/\\/g, "/")],
  { encoding: "utf8", timeout: 120000, maxBuffer: 256 * 1024 * 1024 });
try { unlinkSync(tmp); } catch {}
const dom = r.stdout || "";
const m = dom.match(/data-json="([^"]*)"/);
if (!m) {
  const keep = join(dirname(ABS), "_velocity-probe.failed.html");
  try { writeFileSync(keep, html); } catch {}
  console.error(`[velocity-gate] 探针失败 dom=${dom.length}B status=${r.status} VG-FAIL=${dom.includes("VG-FAIL")} hasScript=${dom.includes("velocity-gate-data")} 注入后html含探针=${html.includes("velocity-gate-data")} 保留:${keep}`);
  console.error((r.stderr || "").split("\n").filter((l) => !/QQBrowser|task_manager|GetUpdates|fallback/i.test(l)).slice(0, 8).join("\n"));
  process.exit(2);
}
const payload = JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&#39;/g, "'"));
const ys = payload.ys;
const dt = 1 / FPS;

/* 3) 速度曲线 + 三类判定 */
const vs = [];
for (let i = 1; i < ys.length; i++) vs.push((ys[i] - ys[i - 1]) / dt);   // px/s(向下滚动为负值,取绝对值分析)
const sp = vs.map((v) => -v);                                            // 滚动速度(向下为正)
const maxV = Math.max(...sp), avgMoving = sp.filter((v) => v > 40);
const lines = [`# 速度门禁报告 — ${basename(file)}`, "",
  `- 采样 ${FPS}fps × ${ys.length} 帧,峰值速度 ${maxV.toFixed(0)} px/s(${(maxV / 1920).toFixed(2)} 屏/秒)`,
  `- 运动帧均速 ${(avgMoving.reduce((s, x) => s + x, 0) / avgMoving.length).toFixed(0)} px/s`];

const errors = [], warns = [];
if (!payload.hasPage) lines.push("- 逐 clip 模式(无 #longpage):跳过相机速度分析,仅做缓推 snap 检测");
/* ① 回滑检测:滚动中速度显著为负(向上)连续 ≥0.1s */
{
  let run = 0, start = 0;
  for (let i = 0; i < sp.length; i++) {
    if (sp[i] < -30) { if (!run) { run = 1; start = i / FPS; } else run++; }
    else if (run) { if (run / FPS >= 0.1) errors.push(`回滑 ${start.toFixed(2)}~${(start + run / FPS).toFixed(2)}s(负速度连续 ${run / FPS}s)——「回弹」`); run = 0; }
  }
}
/* ② 接缝突变(顺序感知):seam 前 3 帧 vs 后 3 帧中位速——「从 0 平滑起步」两侧必有一侧≈0,不误报;
      真不连续(如 power1.in 末端突接 power3.out 起点)两侧都大,比值即掉速幅度 */
{
  const med = (i) => { const w = sp.slice(Math.max(0, i), Math.max(0, i) + 3).sort((x, y) => x - y); return w.length ? w[1] : 0; };
  for (const s of seams) {
    const i = Math.round(s * FPS);
    const v1 = med(i - 4), v2 = med(i + 1);
    if (v1 < 100) {
      /* 静止起步:连续的缓动 8ms 内仍在爬坡(<15% 峰速);瞬跳进运动(如 expo.out 直起)= 不连续 */
      const vEarly = sp[i + 1] || 0;
      if (vEarly > 800) errors.push(`接缝 ${s.toFixed(2)}s 静止起步瞬跳(8ms 内达 ${vEarly.toFixed(0)} px/s)——起步 jerk`);
      continue;
    }
    if (Math.max(v1, v2) < 100) continue;
    const dv = Math.abs(v2 - v1) / Math.max(v1, v2);
    if (dv > TH) errors.push(`接缝 ${s.toFixed(2)}s 速度不连续 ${(dv * 100).toFixed(0)}%(${v1.toFixed(0)}→${v2.toFixed(0)} px/s)——「卡」`);
  }
}
/* ③ 未指定 seams 时:自动找运动段之间的所有阶跃 */
if (!seams.length) {
  const moving = sp.map((v) => v > 40);
  let segs = [], a = -1;
  for (let i = 0; i < moving.length; i++) { if (moving[i] && a < 0) a = i; if (!moving[i] && a >= 0) { if ((i - a) / FPS > 0.25) segs.push([a, i]); a = -1; } }
  for (const [a, b] of segs) {
    // 段内最大 40ms 邻域速度衰减(爆刹检测:一帧内掉速 >50% 且之后仍在运动)
    for (let i = a + 1; i < b - 4; i++) {
      const d = (sp[i - 1] - sp[i + 3]) / Math.max(sp[i - 1], 1);
      if (d > 0.5 && sp[i + 3] > 200) { errors.push(`~${(i / FPS).toFixed(2)}s 运动中爆刹(4 帧掉速 ${(d * 100).toFixed(0)}%,${sp[i - 1].toFixed(0)}→${sp[i + 3].toFixed(0)} px/s)`); break; }
    }
  }
  lines.push(`- 检出运动段 ${segs.length} 段(未指定 --seams,已做全段爆刹扫描)`);
}

/* ④ 缓推元素 scale 突跳(一帧内 |Δscale| > 0.02 = 「到站卡一下」:fromTo immediateRender:false 的
      可见元素在 tween 起始帧从原生态瞬跳到 from 态) */
if (payload.ss && payload.kbN > 0) {
  const SN = 0.02;
  for (let k = 0; k < payload.kbN; k++) {
    const a = payload.ss[k];
    const wStart = (payload.wins && payload.wins[k]) ? payload.wins[k][0] : 0;
    for (let i = 1; i < a.length; i++) {
      if (a[i] === null || a[i - 1] === null) continue;   // 可见性缺口不比对
      if (i / FPS < wStart + 0.25) continue;              // 窗口进入宽限:登场帧与 from 应用同帧,无可见突跳
      if (Math.abs(a[i] - a[i - 1]) > SN) {
        errors.push(`缓推元素 #${k}(${payload.kbSel})在 ${(i / FPS).toFixed(2)}s scale 突跳 ${(a[i - 1]).toFixed(3)}→${(a[i]).toFixed(3)}——「到站卡一下」`);
        i = a.length;                  // 每元素只报第一处
      }
    }
  }
  lines.splice(2, 0, `- 缓推元素 ${payload.kbN} 个(${payload.kbSel}),scale 一帧突跳阈值 ${SN}`);
}

lines.push("", ...(errors.length ? errors.map((e) => "✗ " + e) : ["✓ 连续性通过:速度无回滑/接缝阶跃/爆刹;缓推无突跳"]));
const out = get("--out", "");
if (out) writeFileSync(out, lines.join("\n") + "\n");
console.log(lines.join("\n"));
process.exit(errors.length ? 1 : 0);
