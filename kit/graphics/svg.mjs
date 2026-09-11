/**
 * svg.mjs — 矢量图形原语（数据图解 / 拓扑 / 管道）。
 *
 * 旧库把这类东西放在 `assets/viz-dsl.js`（浏览器侧 DSL），只有一部 example 用过它，
 * 而且删掉那部 example 就彻底成了孤儿。
 * 这里改成**生成期**构造 SVG：坐标在 Node 里算好、直接写进 HTML，
 * 于是图形是静态 DOM——可被布局审计、可被 Studio 编辑、不需要额外的浏览器运行时。
 *
 * 路径长度在生成期算准并写成 `stroke-dasharray/dashoffset` 属性
 * （旧库坑表：不在 HTML 属性里硬编码，第 0 帧会整条路径闪显）。
 */

import { round } from "../core/rng.mjs";

/** 极坐标/线性映射：把数值序列映射到画布坐标。 */
export function mapSeries(values, box) {
  const { x, y, w, h } = box;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const n = values.length;
  return values.map((v, i) => ({
    x: round(x + (n === 1 ? w / 2 : (i / (n - 1)) * w), 2),
    y: round(y + h - ((v - min) / span) * h, 2),
    v,
  }));
}

/** 计算折线的总长度（用于 draw-on）。 */
function polylineLength(points) {
  let len = 0;
  for (let i = 1; i < points.length; i++) {
    len += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  }
  return round(len, 2);
}

/** 折线路径 d。可选平滑（Catmull-Rom 转三次贝塞尔）。 */
export function linePath(points, smooth = true) {
  if (!points.length) return { d: "", length: 0 };
  if (points.length < 3 || !smooth) {
    const d = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ");
    return { d, length: polylineLength(points) };
  }
  let d = `M${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const c1x = round(p1.x + (p2.x - p0.x) / 6, 2);
    const c1y = round(p1.y + (p2.y - p0.y) / 6, 2);
    const c2x = round(p2.x - (p3.x - p1.x) / 6, 2);
    const c2y = round(p2.y - (p3.y - p1.y) / 6, 2);
    d += ` C${c1x} ${c1y} ${c2x} ${c2y} ${p2.x} ${p2.y}`;
  }
  return { d, length: polylineLength(points) * 1.02 }; // 平滑后略长，留 2% 余量
}

/** 面积填充路径（折线 + 底边闭合）。 */
export function areaPath(points, baselineY) {
  if (!points.length) return "";
  const { d } = linePath(points, true);
  const last = points[points.length - 1];
  const first = points[0];
  return `${d} L${last.x} ${baselineY} L${first.x} ${baselineY} Z`;
}

/**
 * 趋势图。返回可直接插入 HTML 的 SVG 片段 + draw-on 所需的路径长度。
 * 数值标签/游标由布局层另外挂（这里只出几何）。
 */
export function trendSvg({ points, box, strokeVar = "var(--accent)", fill = true, width = 3, id }) {
  const { d, length } = linePath(points, true);
  const baseline = round(box.y + box.h, 2);
  const area = fill ? `<path d="${areaPath(points, baseline)}" fill="${strokeVar}" opacity="0.12" stroke="none"/>` : "";
  return {
    svg: `<path id="${id}" d="${d}" fill="none" stroke="${strokeVar}" stroke-width="${width}"
      stroke-linecap="round" stroke-linejoin="round"
      stroke-dasharray="${length}" stroke-dashoffset="${length}"/>${area}`,
    length,
    baseline,
  };
}

/** 节点拓扑：若干节点 + 连线。返回 SVG 片段与逐条连线长度。 */
export function topologySvg({ nodes, edges, strokeVar = "var(--rule)", nodeVar = "var(--accent)", r = 9, idPrefix }) {
  const lines = edges.map(([a, b], i) => {
    const na = nodes[a];
    const nb = nodes[b];
    const len = round(Math.hypot(nb.x - na.x, nb.y - na.y), 2);
    return `<line id="${idPrefix}-e${i}" x1="${na.x}" y1="${na.y}" x2="${nb.x}" y2="${nb.y}"
      stroke="${strokeVar}" stroke-width="2" stroke-dasharray="${len}" stroke-dashoffset="${len}"/>`;
  });
  const dots = nodes
    .map(
      (n, i) =>
        `<circle id="${idPrefix}-n${i}" cx="${n.x}" cy="${n.y}" r="${r}" fill="${nodeVar}" opacity="0.9"/>`,
    )
    .join("");
  return { svg: lines.join("") + dots, edgeLengths: edges.map(([a, b]) => round(Math.hypot(nodes[b].x - nodes[a].x, nodes[b].y - nodes[a].y), 2)) };
}

/** 水平柱状（对比用）。 */
export function barsSvg({ items, box, barVar = "var(--accent)", idPrefix }) {
  const { x, y, w, h } = box;
  const max = Math.max(...items.map((i) => i.value)) || 1;
  const rowH = h / items.length;
  const bh = Math.min(rowH * 0.5, 34);
  const rects = items.map((it, i) => {
    const bw = round((it.value / max) * w, 2);
    const ry = round(y + rowH * i + (rowH - bh) / 2, 2);
    return `<rect id="${idPrefix}-b${i}" x="${x}" y="${ry}" width="${bw}" height="${round(bh, 2)}"
      rx="3" fill="${barVar}"/>`;
  });
  return { svg: rects.join(""), max };
}

/**
 * 沿路径推进的游标（用 SVG animateMotion 会有确定性问题，这里交给 GSAP 补间 x/y）。
 */
export function cursorDot({ id, color = "var(--accent)" }) {
  return `<circle id="${id}" r="7" fill="${color}" stroke="var(--bg)" stroke-width="3"/>`;
}

/** 网格刻度线。 */
export function gridLines({ box, count = 4, strokeVar = "var(--rule)" }) {
  const { x, y, w, h } = box;
  const out = [];
  for (let i = 0; i <= count; i++) {
    const gy = round(y + (h / count) * i, 2);
    out.push(`<line x1="${x}" y1="${gy}" x2="${round(x + w, 2)}" y2="${gy}" stroke="${strokeVar}" stroke-width="1" opacity="0.45"/>`);
  }
  return out.join("");
}

export const DIAGRAM_KINDS = ["trend", "topology", "bars"];
