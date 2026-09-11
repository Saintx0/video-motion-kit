/**
 * delivery.mjs — 画面轨 → 成片的交接物。
 *
 * 从生成的合成直接产出（时间轴是权威，不需要再从分镜表里按列位置猜）：
 *   delivery/subtitles.srt    按场次时间轴生成的画面字幕骨架
 *   delivery/edit-notes.md    剪映/剪辑对接卡：场次入出点、接缝时刻、音频路径
 *
 * 取代旧库的 make-delivery.mjs（它靠正则 + 固定列下标解析 storyboard.md，
 * 分镜表换一列就静默错位）。
 */

import { round } from "./core/rng.mjs";

/** 秒 → SRT 时间码 `HH:MM:SS,mmm`。 */
export function srtTime(sec) {
  const s = Math.max(0, sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = Math.floor(s % 60);
  const ms = Math.round((s - Math.floor(s)) * 1000);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(ss).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
}

/** 取一场的屏显文案（优先标题，其次副题/标签）。 */
function sceneCopy(scene) {
  const c = scene.content || {};
  const raw = c.headline || c.kicker || (c.stat && c.stat.label) || c.eyebrow || (c.items?.[0]?.label ?? "") || "";
  return String(raw).replace(/\{\{|\}\}/g, "").trim();
}

/** 生成 SRT：每场一条，覆盖该场的净时长（不含与下一场的重叠）。 */
export function buildSrt(plan) {
  const cues = [];
  plan.scenes.forEach((s, i) => {
    const text = sceneCopy(s);
    if (!text) return;
    cues.push(
      `${i + 1}\n${srtTime(s.start)} --> ${srtTime(round(s.start + s.netDuration, 3))}\n${text}\n`,
    );
  });
  return cues.join("\n");
}

/** 生成剪辑对接卡。 */
export function buildEditNotes(plan, built) {
  const f = plan.film;
  const lines = [];
  lines.push(`# 剪辑对接卡 — ${f.title}`);
  lines.push("");
  lines.push(`> 由 \`vmk delivery\` 从合成时间轴直接生成（时间轴是唯一权威，不是从分镜表反推）。`);
  lines.push("");
  lines.push(`- slug：\`${f.slug}\``);
  lines.push(`- 画幅：\`${f.aspect}\` · 帧率 ${f.fps}fps · 总长 **${f.duration}s**`);
  lines.push(`- 皮肤：\`${f.family}/${f.variant}\`（${f.packName || ""}）`);
  lines.push(`- 影片级形态：**${f.narrativeName || f.narrative}**`);
  lines.push(`- 贯穿载体：\`${f.carrier}\` · 节奏：\`${f.rhythm}\``);
  lines.push("");
  lines.push("## 场次入出点");
  lines.push("");
  lines.push("| 场 | 布局 | 形态 | 起始 | 净时长 | clip 窗口 | 入场 | 运镜 | 环境层 | 接缝（到下一场） |");
  lines.push("|---|---|---|---|---|---|---|---|---|---|");
  plan.scenes.forEach((s, i) => {
    const seam = s.seam && s.seam.kind !== "cut" ? `${s.seam.kind} @ ${round(s.start + s.netDuration, 2)}s（重叠 ${s.seam.overlap}s）` : "硬切";
    lines.push(
      `| S${i + 1} | ${s.layout} | ${s.form} | ${s.start}s | ${s.netDuration}s | [${s.start}, ${round(s.start + s.clipDuration, 2)}) | ${s.motion.entrance} | ${s.motion.camera || "—"} | ${s.motion.ambient} | ${seam} |`,
    );
  });
  lines.push("");
  lines.push("## 音频路径（选一）");
  lines.push("");
  lines.push(`1. **选曲前置**：先定 BGM → \`vmk beats --bpm <N> --dur ${f.duration}\` 出拍线表 → 按上表把接缝吸附到重拍；`);
  lines.push("2. **仅导出音频**：本合成不含音频轨，直接导出画面轨进剪映，在剪映里铺 BGM 与配音；");
  lines.push("3. **节奏契约 + 变速对齐**：先按目标 BPM 排接缝，再由剪映变速对齐成品音乐；");
  lines.push("4. **生成 BGM**：外部工具生成后回铺。");
  lines.push("");
  lines.push("## 交付检查");
  lines.push("");
  lines.push("- [ ] 画面轨与配音对齐（字幕骨架见 `subtitles.srt`，最终以配音稿为准）");
  lines.push("- [ ] 接缝是否落在重拍上");
  lines.push("- [ ] 首 3 秒是否有钩子");
  lines.push("");
  if (built?.report) {
    lines.push(`<!-- 生成信息：${plan.scenes.length} 场 / ${(built.html.length / 1024).toFixed(1)} KB -->`);
    lines.push("");
  }
  return lines.join("\n");
}
