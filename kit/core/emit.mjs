/**
 * emit.mjs — 合成文档组装器。
 *
 * 产出的是一份**普通 HTML**：没有私有运行时、没有框架锁定。
 * 生成器只是起点——产物随时可以手改，这是本方案对"模板化"风险的逃生舱。
 *
 * 契约要点（实测 0.8.33）：
 *  · 根元素必须带 data-composition-id / data-width / data-height / data-duration；
 *  · clip 的显隐由框架按 data-start/data-duration 接管 —— 不写任何隐藏逻辑；
 *  · 时间轴注册在 window.__timelines["main"]，且必须在构建完成后注册。
 */

import { COMPOSITION_ID, ROOT_ID } from "./contract.mjs";

/** HTML 文本转义。 */
export function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** 属性序列化（跳过 null/undefined/false）。 */
export function attrs(obj) {
  return Object.entries(obj)
    .filter(([, v]) => v !== null && v !== undefined && v !== false)
    .map(([k, v]) => (v === true ? ` ${k}` : ` ${k}="${esc(v)}"`))
    .join("");
}

const GSAP_CDN = "https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js";
const EASE_CDN = "https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/EasePack.min.js";

/**
 * 组装一份完整的合成文档。
 *
 * @param {object} o
 * @param {string} o.title
 * @param {{width:number,height:number}} o.frame
 * @param {number} o.duration 总时长（秒）
 * @param {number} o.fps
 * @param {string} o.tokenCssText
 * @param {string} o.fontFaceText
 * @param {string} o.baseCssText
 * @param {string} o.sceneCssText
 * @param {string[]} o.clips 每个场景的 clip 片段 HTML
 * @param {string} o.timelineJs
 */
export function renderDocument(o) {
  const { width, height } = o.frame;
  // 可选的内联运行时（确定性 canvas 氛围层）。只在真的用到时才注入，
  // 默认产物保持"零额外运行时"。
  const inlineScript = o.inlineRuntime ? `<script>\n${o.inlineRuntime}\n</script>\n` : "";
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=${width}, height=${height}">
<title>${esc(o.title)}</title>
<script src="${GSAP_CDN}"></script>
<script src="${EASE_CDN}"></script>
${inlineScript}<style>
${o.fontFaceText}
${o.tokenCssText}
${o.baseCssText}
${o.sceneCssText}
</style>
</head>
<body>
<div id="${ROOT_ID}" data-composition-id="${COMPOSITION_ID}" data-start="0" data-width="${width}" data-height="${height}" data-duration="${o.duration}" data-fps="${o.fps}">
<div class="stage"></div>
${o.clips.join("\n")}
</div>
<script>
(function(){
var tl = gsap.timeline({ paused: true });
${o.timelineJs}
window.__timelines = window.__timelines || {};
window.__timelines["${COMPOSITION_ID}"] = tl;
})();
</script>
</body>
</html>
`;
}

/**
 * 一个场景的 clip 外壳。
 * id 必须写在 class 之前（工具链正则按此顺序解析）。
 */
export function sceneClip({ id, start, duration, trackIndex = 1, inner }) {
  return `<div id="${id}" class="clip" data-start="${start}" data-duration="${duration}" data-track-index="${trackIndex}">
${inner}
</div>`;
}
