/**
 * emphasis.mjs — 强调与数据（预算 #4 数字一律 count-up；预算 #5 ≥1 处强调）。
 *
 * 纪律：一部片强调动作 ≤2 种并重复；过冲是香料不是主菜（每场最多 1 个元素用，回弹 1 次封顶）。
 */

import { round } from "../core/rng.mjs";

/**
 * 数字滚动。单位不参与滚动（单位锚定：数字滚、单位不滚才专业）。
 * @param {string} sel 数字元素（须已挂 .num，tabular-nums 防宽度抖动）
 * @param {number} from
 * @param {number} to
 * @param {object} o { start, duration, decimals, ease }
 */
export function countUp(sel, from, to, o) {
  const { start, duration = 1.1, decimals = 0 } = o;
  const fmt = decimals > 0 ? `v.toFixed(${decimals})` : `Math.round(v).toLocaleString("en-US")`;
  // 数字也属于入场元素：预隐藏 + 起跑时二元显形，避免"0"态裸露
  return [
    `tl.set("${sel}",{autoAlpha:1},${start});`,
    `var _p_${san(sel)} = { v: ${from} };`,
    `tl.to(_p_${san(sel)},{v:${to},duration:${duration},ease:"power1.inOut",onUpdate:function(){var v=_p_${san(sel)}.v;var el=document.querySelector("${sel}");if(el)el.textContent=${fmt};}},${start});`,
    // 落定 tick：末拍微缩，数字有"砸定"手感
    `tl.fromTo("${sel}",{scale:1.05},{scale:1,duration:0.22,ease:"power2.out",immediateRender:false},${round(start + duration - 0.06, 3)});`,
  ].join("\n");
}

/** 把选择器变成合法 JS 标识符片段。 */
function san(sel) {
  return sel.replace(/[^a-zA-Z0-9]/g, "_");
}

/** 关键词变色 + 下划线 draw。落定帧触发。 */
export function emphasize(sel, o) {
  const { start, accent } = o;
  return [
    `tl.to("${sel}",{color:"${accent}",duration:0.25,ease:"power2.out"},${start});`,
  ].join("\n");
}

/** 金线 draw（scaleX 0→1）。 */
export function ruleDraw(sel, o) {
  const { start, duration = 0.5 } = o;
  return `tl.fromTo("${sel}",{scaleX:0},{scaleX:1,duration:${duration},ease:"power3.inOut",transformOrigin:"left center",immediateRender:false},${start});`;
}

export const EMPHASIS_KINDS = ["color", "rule", "pin"];
