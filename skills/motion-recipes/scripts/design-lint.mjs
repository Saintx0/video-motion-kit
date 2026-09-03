#!/usr/bin/env node
/*!
 * design-lint —— 设计规范静态检查（motion-recipes）
 * 把 references 里的排版/材质/缓动规范变成机器可执行检查，缩小「理论强、执行弱」的差距。
 *
 * 用法：node design-lint.mjs index.html [--min-font 30] [--grid 8] [--safe-bottom 25]
 *
 * 检查项（E=error 阻塞，W=warn 人工确认）：
 *   E1 字号下限     竖屏任何 font-size < --min-font（design-language/规格适配）
 *   W1 间距模数     margin/padding/gap 的 px 值非 --grid 倍数（8 倍数体系）
 *   W2 安全区       bottom < --safe-bottom%（信息文字疑似进入平台 UI 覆盖区）
 *   W3 字号层级     headline 与 kicker 的字号比 < 2.8（排版层级最强杠杆）
 *   W4 长匀速 tween ease:"none" 且 duration ≥3s 且含 scale（KB 应 SlowMo；信息运动豁免）
 *   E2 双规则冲突   同一选择器在同一 <style> 中定义两次（tea 印章三连坑的直接转化）
 *   W5 材质统计     backdrop-filter 使用处计数（材质层级表：一部片 ≤2 种材质）
 */
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const args = process.argv.slice(2);
const file = args[0] || "index.html";
if (!existsSync(file)) { console.error("[design-lint] 找不到 " + file); process.exit(2); }
const html = readFileSync(resolve(file), "utf8");

/* ---------- 画幅自适应探测（9:16 竖屏 vs 16:9 横屏） ---------- */
const isLandscapeExplicit = args.indexOf("--landscape") >= 0;
const isLandscapeDetected = isLandscapeExplicit ||
  /width:\s*1920px/i.test(html) ||
  /height:\s*1080px/i.test(html) ||
  /aspect-ratio:\s*16\s*\/\s*9/i.test(html) ||
  /data-aspect="16:9"/i.test(html) ||
  /--resolution\s+landscape/i.test(html);

function opt(n, d) { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? Number(args[i + 1]) : d; }
const defaultMinFont = isLandscapeDetected ? 18 : 30;
const defaultSafeBottom = isLandscapeDetected ? 10 : 25;
const MIN_FONT = opt("--min-font", defaultMinFont);
const GRID = opt("--grid", 8);
const SAFE_BOTTOM = opt("--safe-bottom", defaultSafeBottom);

const findings = [];
function add(level, rule, msg) { findings.push({ level: level, rule: rule, msg: msg }); }

/* ---------- 抽取 <style> 块并解析规则 ---------- */
const styleBlocks = [];
let sm, styleRe = /<style[^>]*>([\s\S]*?)<\/style>/gi;
while ((sm = styleRe.exec(html)) !== null) styleBlocks.push({ css: sm[1], idx: sm.index });
const rules = [];
for (let b = 0; b < styleBlocks.length; b++) {
  const css = styleBlocks[b].css.replace(/\/\*[\s\S]*?\*\//g, "");
  const lineBase = html.slice(0, styleBlocks[b].idx).split("\n").length;
  const chunks = css.split("}");
  for (let c = 0; c < chunks.length; c++) {
    const chunk = chunks[c];
    const bi = chunk.indexOf("{");
    if (bi < 0) continue;
    const sel = chunk.slice(0, bi).trim();
    if (!sel || sel.charAt(0) === "@") continue;
    const decls = {};
    const parts = chunk.slice(bi + 1).split(";");
    for (let p = 0; p < parts.length; p++) {
      const dcl = parts[p];
      const ci = dcl.indexOf(":");
      if (ci > 0) decls[dcl.slice(0, ci).trim().toLowerCase()] = dcl.slice(ci + 1).trim();
    }
    rules.push({ sel: sel, decls: decls, line: lineBase + chunk.split("\n").length - 1 });
  }
}

/* ---------- E2 双规则冲突（同选择器重复定义；tea 印章三连坑） ---------- */
const seen = {};
for (let i = 0; i < rules.length; i++) {
  const r = rules[i];
  if (seen[r.sel] !== undefined) {
    add("E", "double-rule", "「" + r.sel + "」定义了两次（第 " + seen[r.sel] + " 行与第 " + r.line +
      " 行）——后者静默覆盖前者，位置类冲突极难排查（tea 印章三连坑）");
  } else seen[r.sel] = r.line;
}

/* ---------- E1 字号下限 / W1 间距模数 / W2 安全区 / W3 字号层级 ---------- */
let maxHead = 0, maxKick = 0;
for (let i = 0; i < rules.length; i++) {
  const r = rules[i];
  const fszM = (r.decls["font-size"] || "").match(/([\d.]+)px/);
  const fsz = fszM ? parseFloat(fszM[1]) : null;
  if (fsz !== null) {
    if (fsz < MIN_FONT) add("E", "min-font", "「" + r.sel + "」font-size " + fsz + "px < " + MIN_FONT + "px（竖屏手机不可读，规格适配硬规范）");
    if (/headline|title|big/i.test(r.sel) && fsz > maxHead) maxHead = fsz;
    if (/kicker|eyebrow|\.bk/i.test(r.sel) && fsz > maxKick) maxKick = fsz;
  }
  const props = ["margin", "padding", "gap", "margin-top", "margin-bottom", "margin-left", "margin-right",
    "padding-top", "padding-bottom", "padding-left", "padding-right"];
  for (let p = 0; p < props.length; p++) {
    const v = r.decls[props[p]];
    if (!v) continue;
    let mm, re = /(-?[\d.]+)px/g;
    while ((mm = re.exec(v)) !== null) {
      const n = parseFloat(mm[1]);
      if (n > 0 && n >= 16 && Math.abs(n % (GRID / 2)) > 0.01)  // 4px 半格体系；负值=居中修正、<16px=微间距，豁免
        add("W", "grid-multiple", "「" + r.sel + "」" + props[p] + ":" + n + "px 不是 " + GRID + "/2 的倍数（8 主 4 半格间距体系）");
    }
  }
  const bm = (r.decls["bottom"] || "").match(/^([\d.]+)%$/);
  if (bm && parseFloat(bm[1]) < SAFE_BOTTOM && /copy|board|detail|facts|kicker|chip|info|sub/i.test(r.sel))
    add("W", "safe-zone", "「" + r.sel + "」bottom " + bm[1] + "% < " + SAFE_BOTTOM + "%——若含信息文字则进入平台 UI 覆盖区（装饰元素可豁免）");
}
if (maxHead > 0 && maxKick > 0 && maxHead / maxKick < 2.8)
  add("W", "type-hierarchy", "headline " + maxHead + "px / kicker " + maxKick + "px 比值 " + (maxHead / maxKick).toFixed(2) + " < 2.8（对比与间距是排版层级的最强杠杆）");

/* ---------- W4 长匀速 scale tween（KB 应 SlowMo；进度线/计数条豁免） ---------- */
let scriptJs = "";
let sm2, scriptRe = /<script[^>]*>([\s\S]*?)<\/script>/gi;
while ((sm2 = scriptRe.exec(html)) !== null) if (sm2[0].indexOf("src=") < 0) scriptJs += sm2[1] + "\n";
let km, kmRe = /tl\.fromTo\(\s*("[^"]+"|'[^']+')\s*,\s*\{[^}]*\}\s*,\s*\{([^}]*scale[^}]*)\}\s*,\s*([\d.]+)\)/g;
while ((km = kmRe.exec(scriptJs)) !== null) {
  const cfg = km[2];
  const durM = cfg.match(/duration:\s*([\d.]+)/), easeM = cfg.match(/ease:\s*"([^"]+)"/);
  if (durM && easeM && parseFloat(durM[1]) >= 3 && easeM[1] === "none" && cfg.indexOf("strokeDashoffset") < 0)
    add("W", "linear-cam", "KB 匀速 tween（目标 " + km[1] + "，" + durM[1] + "s ease:none）——匀速=机械感，改 slow(0.75, 0.5, false)（进度线/计数条等信息运动豁免）");
}

/* ---------- E3 禁止 Emoji（发布会级质感硬禁社交表情） ---------- */
const emojiRe = /\p{Extended_Pictographic}/u;
const htmlLines = html.split("\n");
for (let i = 0; i < htmlLines.length; i++) {
  if (emojiRe.test(htmlLines[i])) {
    add("E", "no-emoji", "第 " + (i + 1) + " 行发现 Emoji 字符「" + htmlLines[i].trim().slice(0, 40) + "」——发布会/高定视频严禁 Emoji，改用 SVG/矢量图标/排版标示");
  }
}

/* ---------- W5 材质统计 ---------- */
const glassCount = (html.match(/backdrop-filter/g) || []).length;
if (glassCount > 0) add("W", "materials", "backdrop-filter 出现 " + glassCount + " 处——材质层级表：一部片 ≤2 种材质（玻璃+实心），确认没有第三种混入");

/* ---------- 输出 ---------- */
const errs = findings.filter(function (f) { return f.level === "E"; });
const warns = findings.filter(function (f) { return f.level === "W"; });
const aspectMode = isLandscapeDetected ? "16:9 横屏模式" : "9:16 竖屏模式";
console.log("[design-lint] " + file + "（" + aspectMode + "，min-font: " + MIN_FONT + "px, safe-bottom: " + SAFE_BOTTOM + "%）：" + rules.length + " 条 CSS 规则解析，" + errs.length + " E / " + warns.length + " W");
for (let i = 0; i < errs.length; i++) console.log("  ✗ [" + errs[i].rule + "] " + errs[i].msg);
for (let i = 0; i < warns.length; i++) console.log("  ⚠ [" + warns[i].rule + "] " + warns[i].msg);
console.log(errs.length ? "[design-lint] ❌ " + errs.length + " ERROR（先修 E 再谈美感）" : "[design-lint] ✅ 无 ERROR（" + warns.length + " 项 W 供人工确认）");
process.exit(errs.length ? 1 : 0);
