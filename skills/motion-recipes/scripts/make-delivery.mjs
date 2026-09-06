#!/usr/bin/env node
/* make-delivery —— 剪映就绪包生成器（渲染授权门通过后、进剪映前跑一次）
 *
 * 断点：kit 交付的是无声画面轨，BGM/配音/字幕全靠剪映手工重做——每次交付都半成品。
 * 本脚本把分镜表与 composition 的既有信息转成剪映可直用的交接物，压缩手工段：
 *   delivery/subtitles.srt   画面字幕骨架（每场一条：场次时间段 + 屏显文案）——剪映直接导入再微调
 *   delivery/edit-notes.md   剪映对接卡（项目参数/场次入出点/接缝落拍候选/W6b 四路径速查）
 *
 * 用法：node make-delivery.mjs [projectDir]   （默认当前目录）
 * 原则：纯转译不创作——所有内容来自 storyboard.md 与 index.html，零 npm 依赖，确定性输出。
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";

const dir = resolve(process.argv[2] || ".");
const sbPath = join(dir, "workflow", "storyboard.md");
const htmlPath = join(dir, "index.html");
if (!existsSync(sbPath)) { console.error("[make-delivery] 找不到 " + sbPath + "——分镜表是 G1 产物，缺它不生成（回 G1）"); process.exit(2); }
if (!existsSync(htmlPath)) { console.error("[make-delivery] 找不到 " + htmlPath); process.exit(2); }
const sb = readFileSync(sbPath, "utf8");
const html = readFileSync(htmlPath, "utf8");

/* ---------- 项目参数：index.html root 三件套优先，storyboard 前言兜底 ---------- */
const rootM = html.match(/<div[^>]*id="root"[^>]*>/i) || [];
const rootTag = rootM[0] || "";
const attr = (n) => { const m = rootTag.match(new RegExp('data-' + n + '="([^"]+)"')); return m ? m[1] : null; };
let W = attr("width"), H = attr("height"), DUR = attr("duration");
const sbAspect = sb.match(/(\d{3,4})\s*[×x]\s*(\d{3,4})/);
if (!W && sbAspect) { W = sbAspect[1]; H = sbAspect[2]; }
const fpsM = sb.match(/(\d{2})\s*fps/i);
const FPS = fpsM ? fpsM[1] : "30";
if (!DUR) { const m = sb.match(/总长\s*([\d.]+)s/); if (m) DUR = m[1]; }

/* ---------- 分镜表解析：表格行 → 场次 ---------- */
function clean(s) {
  return s.replace(/\*\*/g, "").replace(/`/g, "").replace(/\s+/g, " ").trim();
}
const rows = [];
for (let line of sb.split("\n")) {
  if (!/^\|\s*S\d+\s*\|/.test(line)) continue;
  const c = line.split("|").map((x) => x.trim());
  /* c[0]="" c[1]=S1 c[2]=时间轴 c[3]=屏显文案 c[4]=景别 c[5]=形式 c[6]=骨架 c[7]=资产 c[8]=拍点 c[9]=接缝 c[10]=停留 */
  const tm = (c[2] || "").match(/(\d+(?:\.\d+)?)\s*[–—-]\s*(\d+(?:\.\d+)?)/);
  if (!tm) { console.error("[make-delivery] ⚠ 时间轴解析失败，跳过行: " + (c[1] || "?") + "「" + c[2] + "」"); continue; }
  const seam = c[9] || "";
  const seamAt = seam.match(/@([\d.]+)/);
  rows.push({
    id: c[1], start: parseFloat(tm[1]), end: parseFloat(tm[2]),
    copy: clean(c[3] || ""), seam: clean(seam),
    seamT: seamAt ? parseFloat(seamAt[1]) : null,
  });
}
if (!rows.length) { console.error("[make-delivery] 分镜表里没解析到任何 S* 行——检查表格格式"); process.exit(1); }

/* ---------- subtitles.srt：每场一条，屏显文案的 kicker/title 拆行 ---------- */
function srtTime(t) {
  const ms = Math.round(t * 1000);
  const h = String(Math.floor(ms / 3600000)).padStart(2, "0");
  const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, "0");
  const s = String(Math.floor((ms % 60000) / 1000)).padStart(2, "0");
  const f = String(ms % 1000).padStart(3, "0");
  return h + ":" + m + ":" + s + "," + f;
}
let srt = "";
rows.forEach((r, i) => {
  const lines = r.copy.split(/\s*\/\s*/).filter(Boolean);
  srt += (i + 1) + "\n" + srtTime(r.start) + " --> " + srtTime(r.end) + "\n" + lines.join("\n") + "\n\n";
});

/* ---------- edit-notes.md：剪映对接卡 ---------- */
const seamList = rows.filter((r) => r.seamT !== null).map((r) => r.seamT + "s（" + r.seam + "）");
const rowsMd = rows.map((r) =>
  "| " + r.id + " | " + r.start + "s | " + r.end + "s | " + (r.end - r.start).toFixed(1) + "s | " + r.copy + " | " + (r.seam || "—") + " |"
).join("\n");
const notes = `# 剪映对接卡 — ${dir.split(/[\\/]/).pop()}

> 由 make-delivery 自动生成（纯转译自分镜表与 index.html，确定性）。渲染授权门通过后、进剪映前使用。

## 项目参数

- 画幅：${W || "?"}×${H || "?"}（${W === "1920" ? "16:9 横屏" : "9:16 竖屏"}）· ${FPS}fps · 总长 ${DUR || (rows[rows.length - 1].end + "s（末场出点）")} · ${rows.length} 场
- 画面成片：renders/ 下的 MP4（本卡不替代成片，只负责交接信息）

## 场次表（剪映分段/变速/调色对照）

| 场 | 入点 | 出点 | 时长 | 屏显文案 | 接缝 |
|---|---|---|---|---|---|
${rowsMd}

## BGM 落拍候选（接缝时刻 = 转场点，重拍落在这些时刻上）

${seamList.length ? seamList.join("、") : "分镜表未标 @时刻——按各场入点对齐"}${DUR ? "、片尾 " + DUR + "s（收束定格）" : ""}

**音频四路径速查**（W6b）：
1. **选曲前置**：先在剪映选好 BGM 并试听定拍 → 曲名/风格回填分镜配方票 → 按拍线排接缝（beat-grid）；
2. **仅导出音频**：剪映收藏/下载受限时，用剪映"仅导出音频"得 m4a/mp3 → \`npm run bpm -- <音频文件>\` 自动测 BPM → \`npm run beats -- --bpm <BPM>\` 出拍线 → 核对接缝是否落拍，不落的微调变速或接缝时刻；
3. **节奏契约**：不动接缝，剪映里对 BGM 变速/裁剪使其重拍对齐上表时刻（适合接缝已锁定的成片）；
4. **生成 BGM**：super-video-maker 生成指定 BPM 的曲子（保底路径，版权干净）。

## 字幕

- \`delivery/subtitles.srt\`：**画面字幕骨架**——每场一条，内容=分镜屏显文案（kicker/主标题已拆行）。
  剪映"字幕-导入"后按配音实际情况拆句微调；
- 若有真人配音：配音字幕以**配音稿/SRT** 为准，本文件只对齐画面分段，不覆盖配音节奏（audio-first：先配音定时长，再回来核场次停留）。

## 剪映操作建议

- 变速对齐优先改 BGM 而非画面（画面时长经 G1 停留自查锁定，动画面破坏停留保底）；
- 接缝是硬切/ctc 类时，剪映里**不要再叠转场特效**（双转场 = AI 味）；
- 片尾 ${DUR || rows[rows.length - 1].end + "s"} 前后是收束定格，BGM 在此淡出。
`;

/* ---------- 输出 ---------- */
const outDir = join(dir, "delivery");
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "subtitles.srt"), srt, "utf8");
writeFileSync(join(outDir, "edit-notes.md"), notes, "utf8");
console.log("[make-delivery] ✓ " + outDir);
console.log("  - subtitles.srt  （" + rows.length + " 条画面字幕骨架，剪映可直接导入微调）");
console.log("  - edit-notes.md  （项目参数/场次表/BGM 落拍候选/音频四路径速查）");
console.log("[make-delivery] 提示：渲染授权门通过后使用；配音字幕以配音稿为准，本包只对齐画面分段。");
