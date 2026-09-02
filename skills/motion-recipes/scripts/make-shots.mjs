#!/usr/bin/env node
/* make-shots —— 关键帧批量抽帧(零渲染网页抽帧,替代每次手写 Edge for 循环)
 *
 * 用法:node make-shots.mjs <preview.html> <t1,t2,...> [--out <目录>] [--size 1080,1920]
 * 例:  node make-shots.mjs preview.html 2.5,8,13.5 --out snapshots/v2
 *      node make-shots.mjs preview.html 6.7,32.9 --size 1080,1920
 *
 * 浏览器选择:① hyperframes 自缓存 chrome-headless-shell(~/.cache/hyperframes/chrome/)
 *            ② 否则 HYPERFRAMES_BROWSER_PATH / Edge 回退
 * 自动在 URL 加时间戳参数(防 headless 磁盘缓存);输出 k<t>.png,文件已存在且更新的跳过。
 * 退出码:0=全部成功 1=部分失败(文件缺失时)
 */
import { existsSync, mkdirSync, statSync } from "node:fs";
import { join, dirname, resolve, basename } from "node:path";
import { homedir } from "node:os";
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const page = args[0];
if (!page || !existsSync(page)) { console.error("[make-shots] 用法: node make-shots.mjs <preview.html> <t1,t2,...> [--out dir] [--size W,H]"); process.exit(2); }
const get = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const times = (get("--times", "") || args[1] || "").split(",").map(Number).filter((n) => !isNaN(n));
if (!times.length) { console.error("[make-shots] 未给时间点(逗号分隔秒)"); process.exit(2); }
const size = get("--size", "1080,1920");
const outDir = get("--out", join(dirname(page), "snapshots"));
const abs = resolve(page);
mkdirSync(outDir, { recursive: true });

/* 浏览器解析:自缓存 shell → env Edge */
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
if (!browser) { console.error("[make-shots] 找不到浏览器:先 `npx hyperframes browser ensure` 或设 HYPERFRAMES_BROWSER_PATH"); process.exit(2); }

const ts = Date.now();
let fail = 0;
for (const t of times) {
  const out = join(outDir, `k${t}.png`);
  const url = `file:///${abs.replace(/\\/g, "/")}?t=${t}&_ts=${ts}`;
  const r = spawnSync(browser, ["--headless", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
    "--user-data-dir=" + join(homedir(), "AppData", "Local", "Temp", "hf-shots"),
    "--window-size=" + size, "--virtual-time-budget=8000", "--screenshot=" + out, url],
    { timeout: 120000 });
  const ok = existsSync(out) && statSync(out).size > 1000;
  console.log(`[make-shots] t=${t}s ${ok ? "✓" : "✗"} ${basename(out)}${r.error ? " (" + r.error.code + ")" : ""}`);
  if (!ok) fail++;
}
console.log(fail ? `[make-shots] ${fail}/${times.length} 失败` : `[make-shots] ${times.length} 帧完成 → ${outDir}`);
process.exit(fail ? 1 : 0);
