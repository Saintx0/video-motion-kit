/**
 * entrance.mjs — 入场语法（预算 #2：≥2 组错峰进场，禁止全队同步淡入）。
 *
 * 三种语法，planner 按场抽样，避免全片只有一种入场手感：
 *   waterfall  按 weight 分档的错峰上浮（重叠前进，是一个波不是排队）
 *   maskRise   词块遮罩升起（容器 overflow:hidden，内容自下而上露出）
 *   blurIn     从虚到实 + 微缩收紧（标题级）
 *
 * 全部只用 transform/opacity/filter，seek-safe。入场元素必须带 .rv（CSS 预隐藏），
 * 否则 clip 出现到 tween 起跑之间会闪一帧原生可见态。
 */

import { round } from "../core/rng.mjs";

/** 依 weight 决定位移与时长档位。 */
function tiers(weight) {
  if (weight === "heavy") return { dy: 76, dur: 0.2 };
  if (weight === "light") return { dy: 40, dur: 0.13 };
  return { dy: 54, dur: 0.16 };
}

/**
 * 错峰上浮入场。
 * @param {{sel:string,weight?:string}[]} targets 按预期先后排列
 * @param {object} o
 * @param {number} o.start 本场起点（秒）
 * @param {number} [o.gap] 步长；总量由 planner 按"总展幅 ≤ 单元素时长 40-60%"约束
 * @param {string} [o.ease]
 * @param {number} [o.dir] 方向 -1=从上入场，1=从下入场
 */
export function waterfall(targets, o) {
  const { start, gap = 0.07, ease = "power4.out", dir = 1 } = o;
  const lines = [];
  targets.forEach((t, i) => {
    const { dy, dur } = tiers(t.weight);
    const at = round(start + i * gap, 3);
    lines.push(
      `tl.fromTo("${t.sel}",{y:${dy * dir},autoAlpha:0},{y:0,autoAlpha:1,duration:${dur},ease:"${ease}",immediateRender:false},${at});`,
    );
  });
  return lines.join("\n");
}

/**
 * 词块遮罩升起。要求目标内部结构为 .msk > .ch。
 * 初始位移必须用 tl.set 在 0 时刻写入（CSS 不写 transform，避免与 tween 冲突）。
 */
export function maskRise(targets, o) {
  const { start, gap = 0.08, ease = "power3.out" } = o;
  const sels = targets.map((t) => (typeof t === "string" ? t : t.sel));
  const lines = [];
  lines.push(`tl.set("${sels.join(",")} .ch",{yPercent:112},0);`);
  sels.forEach((sel, i) => {
    const at = round(start + i * gap, 3);
    lines.push(
      `tl.to("${sel} .ch",{yPercent:0,duration:0.42,ease:"${ease}"},${at});`,
    );
  });
  return lines.join("\n");
}

/**
 * 从虚到实 + 微缩收紧（标题级升级入场）。
 * 注意：filter 用完即清，避免残留影响后续合成；禁用 letterSpacing tween（布局属性，逐帧取整抖动）。
 */
export function blurIn(targets, o) {
  const { start, gap = 0.1, ease = "power3.out" } = o;
  const sels = targets.map((t) => (typeof t === "string" ? t : t.sel));
  const lines = [];
  lines.push(`tl.set("${sels.join(",")}",{scale:1.05,transformOrigin:"left bottom"},0);`);
  sels.forEach((sel, i) => {
    const at = round(start + i * gap, 3);
    lines.push(`tl.to("${sel}",{autoAlpha:1,duration:0.12,ease:"none"},${at});`);
    lines.push(
      `tl.to("${sel}",{y:0,filter:"blur(0px)",scale:1,duration:0.34,ease:"${ease}"},${at});`,
    );
    lines.push(`tl.set("${sel}",{clearProps:"filter"},${round(at + 0.5, 3)});`);
  });
  return lines.join("\n");
}

export const ENTRANCE_KINDS = ["waterfall", "maskRise", "blurIn"];

/**
 * 按类型分派。
 * maskRise 需要 .msk>.ch 结构，只有布局族声明支持时才由 planner 选中。
 */
export function entrance(kind, targets, o) {
  switch (kind) {
    case "maskRise":
      return maskRise(targets, o);
    case "blurIn":
      return blurIn(targets, o);
    case "waterfall":
    default:
      return waterfall(targets, o);
  }
}
