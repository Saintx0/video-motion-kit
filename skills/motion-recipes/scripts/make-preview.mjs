#!/usr/bin/env node
/*!
 * make-preview —— 把 HyperFrames composition 打包成零渲染网页预览播放器
 *
 * 用法：node make-preview.mjs [index.html] [preview.html]   （输出缺省 = 与 index 同目录 preview.html；
 *       v0.6.0 修复：此前第二参数被静默忽略，多参数调用全靠默认路径侥幸命中）
 *
 * 机制：
 *   - 读取 composition，内联 data-composition-src 槽位（若有），原样保留总 timeline
 *   - 注入播放器壳：手机缩放舞台 + 播放/暂停(Space) + 时间滑杆 + 逐帧步进(←/→)
 *     + 跳秒(Shift+←/→) + 倍速(0.5/1/2) + 场景跳转 chips
 *   - 支持 ?t=<秒>：加载即 seek 并暂停（headless 截图/审计定位用）
 *   - 渲染成片永远用原 index.html；preview.html 只是副本+壳，不进渲染
 *
 * 驱动契约：window.__timelines["main"] = 总 paused timeline（hyperframes 标准）。
 */
import { readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const srcArg = process.argv[2] || "index.html";
const outArg = process.argv[3] || null; // 显式输出路径（可选）；v0.6.0 修复：此前 argv[3] 被静默忽略
const srcPath = resolve(srcArg);
if (!existsSync(srcPath)) { console.error(`[make-preview] 找不到 ${srcPath}`); process.exit(2); }
const projectDir = dirname(srcPath);
let html = readFileSync(srcPath, "utf8");

const fmt = (s) => { const m = Math.floor(s / 60), r = s - m * 60;
  return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r.toFixed(1); };

/* ---- 内联 data-composition-src 槽位（分场景项目）---- */
html = html.replace(/<div([^>]*data-composition-src="([^"]+)"[^>]*)>\s*<\/div>/g,
  (m, attrs, rel) => {
    const p = join(projectDir, rel);
    if (!existsSync(p)) { console.warn(`[make-preview] 槽位文件缺失: ${rel}`); return m; }
    const inner = readFileSync(p, "utf8");
    const body = inner.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    const frag = body ? body[1] : inner;
    return `<div${attrs}>${frag}</div>`;
  });

/* ---- 画幅探测（9:16 竖屏 vs 16:9 横屏）---- */
const isLandscape = /width:\s*1920px/i.test(html) ||
  /aspect-ratio:\s*16\s*\/\s*9/i.test(html) ||
  /data-aspect="16:9"/i.test(html) ||
  /--resolution\s+landscape/i.test(html);
const defaultStageW = isLandscape ? 1920 : 1080;
const defaultStageH = isLandscape ? 1080 : 1920;

/* ---- 总时长 & 场景列表（滑杆上限 + 跳转 chips）---- */
const durM = html.match(/data-duration="([\d.]+)"/);
const total = durM ? Number(durM[1]) : 30;
const scenes = [...html.matchAll(/id="([^"]+)"[^>]*class="[^"]*\bclip\b[^"]*"[^>]*data-start="([\d.]+)"/g)]
  .map(m => ({ id: m[1], start: Number(m[2]) }));
const sceneChips = scenes.length
  ? scenes.map(s => `<button class="pv-chip" data-t="${s.start}">${s.id.replace(/^el-/, "")}·${s.start}s</button>`).join("")
  : "";

/* ---- 注入段 1：样式（贴在原 </head> 前，覆盖画布尺寸样式）---- */
const styleBlock = `
<style id="pv-style">
  html, body { width: 100% !important; height: 100% !important; overflow: hidden !important; }
  body { background: #05070D; display: flex; flex-direction: column; }
  #pv-wrap { flex: 1; display: flex; align-items: center; justify-content: center; min-height: 0; }
  #pv-stage { flex: none; overflow: hidden; border-radius: 28px;
              box-shadow: 0 0 0 10px #1B2333, 0 30px 80px rgba(0,0,0,.6); }
  #pv-stage > #root { transform-origin: top left; }
  #pv-bar { flex: none; display: flex; align-items: center; gap: 10px; padding: 10px 16px;
            background: #0B1220; border-top: 1px solid #1E2A44; color: #E2E8F0;
            font: 13px/1 Consolas, "Microsoft YaHei", monospace; }
  .pv-btn { padding: 7px 14px; border: 1px solid #2A3A5C; border-radius: 8px; background: #101A30;
            color: #E2E8F0; cursor: pointer; font: inherit; white-space: nowrap; }
  .pv-btn:hover { background: #1A2A4A; }
  .pv-btn.primary { background: #D8B45A; border-color: #D8B45A; color: #0A0E1A; font-weight: 700; }
  #pv-slider { flex: 1; accent-color: #D8B45A; }
  .pv-chip { padding: 5px 9px; border: 1px solid #2A3A5C; border-radius: 999px; background: transparent;
             color: #9FB0D0; cursor: pointer; font: inherit; font-size: 12px; }
  .pv-chip:hover { color: #F5F2E9; border-color: #D8B45A; }
  #pv-time { min-width: 110px; text-align: center; color: #D8B45A; }
  #pv-hint { color: #6C7A96; font: 12px/1 Consolas, monospace; white-space: nowrap; }
</style>`;
if (!html.includes("</head>")) { console.error("[make-preview] 文件没有 </head>，不是完整 HTML"); process.exit(2); }
html = html.replace("</head>", styleBlock + "\n</head>");

/* ---- 注入段 2：舞台 + 控制条 + 驱动脚本（贴在原 </body> 前）---- */
const bodyBlock = `
<div id="pv-wrap"><div id="pv-stage"></div></div>
<div id="pv-bar">
  <button class="pv-btn primary" id="pv-play">▶ 播放 (Space)</button>
  <span id="pv-time">00:00.0 / ${fmt(total)}</span>
  <input id="pv-slider" type="range" min="0" max="${total}" step="0.05" value="0">
  <button class="pv-btn" id="pv-prev" title="上一帧 (←)">◂帧</button>
  <button class="pv-btn" id="pv-next" title="下一帧 (→)">帧▸</button>
  <button class="pv-btn" id="pv-rate">1.0×</button>
  ${sceneChips}
  <span id="pv-hint" title="Space 播放/暂停 · ←/→ 逐帧 · Shift+←/→ 跳1s · URL 加 ?t=秒 直达">Space·←/→·Shift=1s</span>
</div>
<script>
(function () {
  "use strict";
  var root = document.getElementById("root");
  if (!root) { document.body.insertAdjacentHTML("afterbegin", "<p style='color:#f66;padding:20px'>[preview] 未找到 #root</p>"); return; }
  var stage = document.getElementById("pv-stage");
  stage.appendChild(root);                       /* 画布挪入缩放舞台（transform 不影响内部布局） */
  var FPS = Number(root.getAttribute("data-fps")) || 30;
  var TOTAL = Number(root.getAttribute("data-duration")) || ${total};
  var STAGE_W = ${defaultStageW};
  var STAGE_H = ${defaultStageH};
  function fit() {
    var s = Math.min((innerWidth - 48) / STAGE_W, (innerHeight - 110) / STAGE_H);
    stage.style.width = STAGE_W * s + "px";
    stage.style.height = STAGE_H * s + "px";
    root.style.transform = "scale(" + s.toFixed(4) + ")";
  }
  addEventListener("resize", fit); fit();

  var tl = (window.__timelines || {})["main"];
  var hint = document.getElementById("pv-hint");
  if (!tl) { hint.textContent = "❌ window.__timelines['main'] 未注册（composition 脚本未执行 / GSAP CDN 未加载）"; hint.style.color = "#f66"; return; }

  var t = 0, playing = false, rate = 1.0, last = 0;
  var $ = function (id) { return document.getElementById(id); };
  var slider = $("pv-slider"), timeEl = $("pv-time"), playBtn = $("pv-play"), rateBtn = $("pv-rate");
  var videos = Array.prototype.slice.call(document.querySelectorAll("video"));

  function syncVideos(forceSeek) {
    for (var i = 0; i < videos.length; i++) {
      var v = videos[i];
      var start = parseFloat(v.getAttribute("data-start") || 0);
      var dur = parseFloat(v.getAttribute("data-duration") || TOTAL);
      var mediaStart = parseFloat(v.getAttribute("data-media-start") || 0);
      var isActive = (t >= start - 0.05 && t < start + dur);
      if (isActive) {
        var expected = mediaStart + Math.max(0, t - start);
        if (playing) {
          v.playbackRate = rate;
          if (v.paused) {
            v.currentTime = expected;
            var p = v.play();
            if (p && p.catch) p.catch(function () {});
          } else if (Math.abs(v.currentTime - expected) > 0.25) {
            v.currentTime = expected;
          }
        } else {
          if (!v.paused) v.pause();
          if (forceSeek || Math.abs(v.currentTime - expected) > 0.04) {
            v.currentTime = expected;
          }
        }
      } else {
        if (!v.paused) v.pause();
      }
    }
  }

  function fmtT(s) { var m = Math.floor(s / 60), r = s - m * 60; return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r.toFixed(1); }
  function render(forceSeek) {
    tl.seek(t, false);
    slider.value = t;
    timeEl.textContent = fmtT(t) + " / " + fmtT(TOTAL);
    syncVideos(forceSeek);
  }
  function pause() {
    playing = false;
    playBtn.textContent = "▶ 播放 (Space)";
    playBtn.classList.add("primary");
    videos.forEach(function (v) { if (!v.paused) v.pause(); });
  }
  function play() { if (t >= TOTAL - 0.01) t = 0; playing = true; playBtn.textContent = "⏸ 暂停 (Space)"; playBtn.classList.remove("primary"); }
  function seek(v, keepPlay) { t = Math.max(0, Math.min(TOTAL, v)); if (!keepPlay) pause(); render(true); }

  playBtn.onclick = function () { playing ? pause() : play(); };
  slider.oninput = function () { seek(Number(slider.value)); };
  $("pv-prev").onclick = function () { seek(t - 1 / FPS); };
  $("pv-next").onclick = function () { seek(t + 1 / FPS); };
  rateBtn.onclick = function () {
    rate = rate === 1 ? 2 : rate === 2 ? 0.5 : 1;
    rateBtn.textContent = rate.toFixed(1) + "×";
    videos.forEach(function (v) { v.playbackRate = rate; });
  };
  Array.prototype.forEach.call(document.querySelectorAll(".pv-chip"), function (c) {
    c.onclick = function () { seek(Number(c.getAttribute("data-t"))); };
  });
  addEventListener("keydown", function (e) {
    if (e.code === "Space") { e.preventDefault(); playing ? pause() : play(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); seek(t + (e.shiftKey ? 1 : 1 / FPS)); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); seek(t - (e.shiftKey ? 1 : 1 / FPS)); }
  });
  function loop(now) {
    if (playing) {
      t += (last ? (now - last) / 1000 : 0) * rate;
      if (t >= TOTAL) { t = TOTAL; pause(); }
      render(false);
    }
    last = now;
    requestAnimationFrame(loop);
  }
  var q = new URLSearchParams(location.search).get("t");   /* ?t=秒：加载即定位 */
  seek(q ? Number(q) : 0);
  requestAnimationFrame(loop);
})();
</script>`;
html = html.replace(/<\/body>\s*<\/html>\s*$/i, bodyBlock + "\n</body>\n</html>");

/* ---- 剥离 composition 标记：防止 check/渲染器把 preview.html 当第二渲染入口 ---- */
html = html.replace(/data-composition-id="[^"]*"/g, 'data-preview-id="main"');

const outPath = outArg ? resolve(outArg) : join(projectDir, "preview.html");
writeFileSync(outPath, html, "utf8");
console.log(`[make-preview] ✓ ${outPath}（${isLandscape ? "16:9 横屏 1920×1080" : "9:16 竖屏 1080×1920"}）`);
console.log(`[make-preview] 场景: ${scenes.map(s => s.id + "@" + s.start + "s").join(", ") || "(未解析到 .clip)"}`);
console.log(`[make-preview] 浏览器打开预览；?t=12.5 直达任意时刻；渲染仍用原 index.html`);
/* 过期守卫(渲染授权门①机器化):若旧 preview 存在且比 index 新,说明用户拿旧 preview 确认过,警告 */
try {
  const idxM = statSync(srcPath).mtimeMs;
  if (existsSync(outPath)) {
    const pvM = statSync(outPath).mtimeMs;
    if (pvM > idxM + 1000)
      console.log(`[make-preview] ⚠ 你打开/确认的 preview.html 比 index.html 旧(生成于 ${new Date(pvM).toISOString()})——现已刷新为最新,确认以本次为准`);
  }
} catch {}
