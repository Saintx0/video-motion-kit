#!/usr/bin/env node
/* check-links —— 全库 Markdown 相对链接自检（重构防回归）
 *
 * 为什么存在：v0.5.0 结构重组（skeletons/ styles/ core/ 拆分、transitions 合并）后，
 * 指针断链是最大的静默回归源。本脚本扫描仓库 Markdown 的相对链接（含图片/代码文件），
 * 校验目标存在；断链 → 退出码 1，CI 拦截。
 *
 * 用法：node scripts/check-links.mjs [--root <dir>]
 * 范围：README/PIPELINE/PLAYBOOK/CONTRIBUTING/CHANGELOG + skills/** + examples/**（跳过 CHANGELOG 的历史锚点不豁免——链接只查文件存在性）
 */
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const kitRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rootArg = process.argv.includes("--root") ? process.argv[process.argv.indexOf("--root") + 1] : null;
const base = rootArg && existsSync(resolve(rootArg)) ? resolve(rootArg) : kitRoot;

const files = [];
(function walk(d) {
  for (const name of readdirSync(d).sort()) {
    if (name.startsWith(".") || name === "node_modules") continue;
    const p = join(d, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p);
    else if (name.endsWith(".md")) files.push(p);
  }
})(base);

const LINK_RE = /\[[^\]]*\]\(([^)\s]+)\)/g;
let broken = 0, checked = 0;
for (const file of files) {
  const content = readFileSync(file, "utf8");
  for (const m of content.matchAll(LINK_RE)) {
    const raw = m[1];
    if (/^(https?:|mailto:|#)/.test(raw)) continue; // 外链与页内锚点跳过
    const target = raw.split("#")[0];
    if (!target) continue; // 纯页内锚点
    const abs = resolve(dirname(file), decodeURIComponent(target));
    checked++;
    if (!existsSync(abs)) {
      console.error(`✗ [断链] ${file.replace(kitRoot, "").replace(/\\/g, "/")} → ${raw}`);
      broken++;
    }
  }
}
console.log(`[check-links] 检查 ${files.length} 个 Markdown 文件、${checked} 条相对链接：${broken ? `${broken} 条断链` : "全部存在 ✓"}`);
process.exit(broken ? 1 : 0);
