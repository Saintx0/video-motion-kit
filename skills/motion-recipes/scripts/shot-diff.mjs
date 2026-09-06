#!/usr/bin/env node
/* shot-diff —— 新旧版本关键帧自动对比（ROADMAP W9：迭代摩擦的最后一环）
 *
 * 为什么存在：创作 = 尝试次数 × 单次质量；此前"改个参数看前后对比"要人肉开浏览器来回切。
 * 本工具把两个版本的 composition 在相同关键帧各截一图，像素级 diff，产出自包含 HTML 报告
 * （old | new | 差异叠加 三联 + 每帧差异率 + 差异包围盒——直接告诉你改动落在画面哪里）。
 *
 * 用法：
 *   node shot-diff.mjs <old.html> <new.html> [--dur N] [--frames 8] [--times t1,t2]
 *                      [--size 1080,1920] [--out <dir>] [--thresh 2]
 *   - 时长自动从 composition 的 data-start/data-duration 解析（可用 --dur 覆盖）
 *   - 关键帧默认全片均匀 8 帧（可用 --times 显式指定）
 *   - --thresh：差异率超过该百分比（默认 2%）在摘要中标 ⚠
 * 报告输出 <out>/report.html（纯静态，直接浏览器打开）；退出码 0=完成（信息工具，不做门禁）。
 *
 * 依赖：headless 浏览器（同 make-shots：hyperframes 自缓存 shell 或 HYPERFRAMES_BROWSER_PATH）；
 * PNG 解码/编码为纯 Node 实现（zlib），零 npm 依赖；全程确定性。
 */
import { existsSync, mkdirSync, statSync, writeFileSync, readFileSync } from "node:fs";
import { join, dirname, resolve, basename } from "node:path";
import { homedir } from "node:os";
import { spawnSync } from "node:child_process";
import { inflateSync, deflateSync } from "node:zlib";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const get = (k, d) => { const i = args.indexOf(k); return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : d; };

const positional = [];
for (let i = 0; i < args.length; i++) {
  if (["--dur", "--frames", "--times", "--size", "--out", "--thresh"].includes(args[i])) { i++; continue; }
  if (args[i].startsWith("--")) continue;
  positional.push(args[i]);
}
const [oldFile, newFile] = positional.map((f) => resolve(f));
if (!oldFile || !newFile || !existsSync(oldFile) || !existsSync(newFile)) {
  console.error(`用法: node shot-diff.mjs <old.html> <new.html> [--dur N] [--frames 8] [--times t1,t2] [--size 1080,1920] [--out dir] [--thresh 2]`);
  process.exit(2);
}

/* ---------- 时长解析：composition data-start/data-duration ---------- */
function parseDurationSync(htmlPath) {
  const html = readFileSync(htmlPath, "utf8");
  let d = 0;
  for (const m of html.matchAll(/data-start="([\d.]+)"[^>]*?data-duration="([\d.]+)"|data-duration="([\d.]+)"[^>]*?data-start="([\d.]+)"/g)) {
    const s = parseFloat(m[1] ?? m[4]), du = parseFloat(m[2] ?? m[3]);
    if (Number.isFinite(s) && Number.isFinite(du)) d = Math.max(d, s + du);
  }
  return d;
}

const durArg = get("--dur");
const dur = Number.isFinite(parseFloat(durArg)) && parseFloat(durArg) > 0 ? parseFloat(durArg) : parseDurationSync(newFile);
if (!dur) { console.error("[shot-diff] ✗ 无法从 composition 解析总时长（未找到 data-start/data-duration），请用 --dur 显式指定"); process.exit(2); }

const framesN = parseInt(get("--frames", "8"), 10) || 8;
const timesArg = get("--times", "");
const times = timesArg
  ? timesArg.split(",").map(Number).filter((n) => !isNaN(n))
  : Array.from({ length: framesN }, (_, i) => +(dur * (i + 0.5) / framesN).toFixed(2));
const size = get("--size", "1080,1920");
const thresh = parseFloat(get("--thresh", "2")) || 2;
const outDir = resolve(get("--out", join(dirname(newFile), "snapshots-diff")));
mkdirSync(outDir, { recursive: true });

/* ---------- 浏览器（同 make-shots） ---------- */
function findBrowser() {
  const cache = join(homedir(), ".cache", "hyperframes", "chrome", "chrome-headless-shell");
  if (existsSync(cache)) {
    for (const v of ["win64-152.0.7977.30", "win64-152.0.7928.2"]) {
      const p = join(cache, v, "chrome-headless-shell-win64", "chrome-headless-shell.exe");
      if (existsSync(p)) return p;
    }
    const d = join(cache, "chrome-headless-shell-win64", "chrome-headless-shell.exe");
    if (existsSync(d)) return d;
  }
  return process.env.HYPERFRAMES_BROWSER_PATH || null;
}
const browser = findBrowser();
if (!browser) { console.error("[shot-diff] ✗ 找不到浏览器：先 `npx hyperframes browser ensure` 或设 HYPERFRAMES_BROWSER_PATH"); process.exit(2); }

/* ---------- 生成两版预览（必须留在各自源目录，保证相对资源可达） ---------- */
function makePreview(src, tag) {
  const out = join(dirname(src), basename(src).replace(/\.html$/, "") + `.${tag}.preview.html`);
  const r = spawnSync(process.execPath, [join(__dirname, "make-preview.mjs"), src, out], { encoding: "utf8" });
  if (r.status !== 0 || !existsSync(out)) { console.error(`[shot-diff] ✗ make-preview 失败（${tag}: ${src}）\n${r.stderr || ""}`); process.exit(1); }
  return out;
}
console.log(`[shot-diff] 生成两版预览 …`);
const prevOld = makePreview(oldFile, "diff-old");
const prevNew = makePreview(newFile, "diff-new");

/* ---------- 截图（同 make-shots 机制） ---------- */
function shoot(preview, dir) {
  mkdirSync(dir, { recursive: true });
  const abs = resolve(preview);
  const ts = Date.now();
  let fail = 0;
  for (const t of times) {
    const out = join(dir, `k${t}.png`);
    const url = `file:///${abs.replace(/\\/g, "/")}?t=${t}&_ts=${ts}`;
    const r = spawnSync(browser, ["--headless", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
      "--user-data-dir=" + join(homedir(), "AppData", "Local", "Temp", "hf-shotdiff"),
      "--window-size=" + size, "--virtual-time-budget=8000", "--screenshot=" + out, url],
      { timeout: 120000 });
    const ok = existsSync(out) && statSync(out).size > 1000;
    if (!ok) { console.error(`[shot-diff] ✗ 截图失败 t=${t}s (${dir})`); fail++; }
  }
  if (fail) process.exit(1);
}
console.log(`[shot-diff] 截图 ${times.length} 帧 × 2 版 …`);
shoot(prevOld, join(outDir, "old"));
shoot(prevNew, join(outDir, "new"));

/* ---------- 极简 PNG 解码（Chrome 截图：8bit、非隔行、RGB/RGBA/Gray） ---------- */
function decodePng(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error("非 PNG");
  let off = 8, w = 0, h = 0, colorType = 0, interlace = 0;
  const idat = [];
  while (off + 8 <= buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString("ascii", off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === "IHDR") { w = data.readUInt32BE(0); h = data.readUInt32BE(4); colorType = data[9]; interlace = data[12]; }
    else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
    off += 12 + len;
  }
  if (interlace) throw new Error("不支持隔行 PNG");
  const bpp = colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 0 ? 1 : 0;
  if (!bpp) throw new Error(`不支持的 colorType=${colorType}`);
  const raw = inflateSync(Buffer.concat(idat));
  const stride = w * bpp;
  const out = new Uint8Array(w * h * 3);
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const cur = Buffer.alloc(stride);
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? cur[x - bpp] : 0, b = prev[x], c = x >= bpp ? prev[x - bpp] : 0;
      let v = line[x];
      if (f === 1) v = (v + a) & 255;
      else if (f === 2) v = (v + b) & 255;
      else if (f === 3) v = (v + ((a + b) >> 1)) & 255;
      else if (f === 4) {
        const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        v = (v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255;
      }
      cur[x] = v;
    }
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 3, s = x * bpp;
      out[o] = cur[s]; out[o + 1] = cur[s + 1]; out[o + 2] = cur[s + 2];
    }
    prev = cur;
  }
  return { w, h, data: out };
}

/* ---------- 极简 PNG 编码（RGB8，filter 0） ---------- */
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 255] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}
function pngChunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function encodePng(w, h, rgb) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 3 + 1)] = 0;
    rgb.copy ? rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3)
             : raw.set(rgb.subarray(y * w * 3, (y + 1) * w * 3), y * (w * 3 + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", deflateSync(raw, { level: 6 })),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

/* ---------- 逐帧 diff ---------- */
const rows = [];
for (const t of times) {
  const a = decodePng(readFileSync(join(outDir, "old", `k${t}.png`)));
  const b = decodePng(readFileSync(join(outDir, "new", `k${t}.png`)));
  if (a.w !== b.w || a.h !== b.h) { console.error(`[shot-diff] ✗ t=${t} 两版尺寸不一致（${a.w}x${a.h} vs ${b.w}x${b.h}）`); process.exit(1); }
  const n = a.w * a.h;
  let changed = 0;
  let minX = a.w, minY = a.h, maxX = -1, maxY = -1;
  const overlay = Buffer.alloc(n * 3);
  for (let i = 0; i < n; i++) {
    const o = i * 3;
    const dr = Math.abs(a.data[o] - b.data[o]);
    const dg = Math.abs(a.data[o + 1] - b.data[o + 1]);
    const db = Math.abs(a.data[o + 2] - b.data[o + 2]);
    const mx = Math.max(dr, dg, db);
    // 叠加底：新版本压暗
    overlay[o] = b.data[o] * 0.22; overlay[o + 1] = b.data[o + 1] * 0.22; overlay[o + 2] = b.data[o + 2] * 0.22;
    if (mx > 16) {
      changed++;
      overlay[o] = 255; overlay[o + 1] = 64; overlay[o + 2] = 64;
      const x = i % a.w, y = (i / a.w) | 0;
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }
  const pct = +(changed / n * 100).toFixed(2);
  const box = changed ? `x ${minX}-${maxX}, y ${minY}-${maxY}` : "—";
  writeFileSync(join(outDir, `overlay-k${t}.png`), encodePng(a.w, a.h, overlay));
  rows.push({ t, pct, box, w: a.w, h: a.h });
  console.log(`[shot-diff] t=${t}s 差异 ${pct}%${pct >= thresh ? " ⚠" : ""} ${box}`);
}

/* ---------- 报告 ---------- */
const oldName = basename(oldFile), newName = basename(newFile);
const report = `<!DOCTYPE html>
<!-- shot-diff 关键帧对比报告（自动生成，纯静态） -->
<html lang="zh"><head><meta charset="utf-8"><title>shot-diff — ${oldName} vs ${newName}</title>
<style>
body{margin:0;background:#121216;color:#e8e8ee;font:14px/1.5 system-ui,sans-serif}
header{padding:14px 18px;border-bottom:1px solid #2a2a35}
table{border-collapse:collapse;width:100%}
th,td{padding:6px 10px;text-align:left;border-bottom:1px solid #23232c}
img{width:270px;border:1px solid #2a2a35;border-radius:6px;display:block}
.pct{font-weight:700}
.g{color:#7ddc8e}.y{color:#ffd76a}.r{color:#ff7b7b}
.box{color:#a9a9bd;font-size:12px}
</style></head><body>
<header><b>关键帧差异报告</b> — ${oldName} vs ${newName} ｜ 时长 ${dur}s ｜ ${times.length} 帧 ｜ 阈值 ${thresh}%</header>
<table><tr><th>t(s)</th><th>差异率</th><th>差异包围盒</th><th>old</th><th>new</th><th>差异叠加（红=变化）</th></tr>
${rows.map((r) => {
  const cls = r.pct >= 5 ? "r" : r.pct >= thresh ? "y" : "g";
  const mark = r.pct >= thresh ? " ⚠" : "";
  return `<tr><td>${r.t}</td><td class="pct ${cls}">${r.pct}%${mark}</td><td class="box">${r.box}</td>
  <td><img src="old/k${r.t}.png"></td><td><img src="new/k${r.t}.png"></td>
  <td><img src="overlay-k${r.t}.png"></td></tr>`;
}).join("\n")}
</table>
<p style="padding:8px 18px;color:#77778a">差异叠加 = 新版本压暗 + 变化像素标红；包围盒给出变化集中区域，直接定位改了哪里。</p>
</body></html>`;
const reportPath = join(outDir, "report.html");
writeFileSync(reportPath, report, "utf8");

const worst = rows.reduce((a, b) => (b.pct > a.pct ? b : a), rows[0]);
console.log(`=======================================================`);
console.log(`  🔍 shot-diff 报告 —— ${outDir}`);
console.log(`=======================================================`);
console.log(`对比：${oldName} vs ${newName}（时长 ${dur}s，${times.length} 帧）`);
console.log(`最大差异：t=${worst.t}s（${worst.pct}%）${worst.box !== "—" ? `，集中于 ${worst.box}` : ""}`);
console.log(`超阈值（≥${thresh}%）帧数：${rows.filter((r) => r.pct >= thresh).length}/${rows.length}`);
console.log(`报告：${reportPath}`);
console.log(`下一步: 打开报告核对差异是否符合改动预期；意外差异 = 回归，先修再渲。`);
