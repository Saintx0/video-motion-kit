/**
 * seams — 接缝库。接缝是"两部片像不像"最强的信号之一，因此它也是一个抽样维度。
 *
 * 实现方式：让相邻两个 clip 在时间上**重叠** s 秒
 * （clip 可见窗口是半开区间 [start, start+duration)，重叠即双场同渲），
 * 再对两场的场景包裹层做速度匹配的出入场。
 *
 *   cut          无重叠硬切（速度可以不连续，用于真正的新世界）
 *   ctc          cut-the-curve：同方向、速度匹配的推拉接力
 *   zoomThrough  穿越式：出场放大淡出、入场从更大尺度收回
 *   mask         clip-path 擦除
 *
 * 全部只动 transform/opacity/clipPath，seek-safe。
 */

export const SEAM_KINDS = ["cut", "ctc", "zoomThrough", "mask"];

/** 各接缝的默认重叠时长（秒）。cut 为 0。 */
export function seamOverlap(kind) {
  switch (kind) {
    case "cut":
      return 0;
    case "zoomThrough":
      return 0.55;
    case "mask":
      return 0.5;
    case "ctc":
    default:
      return 0.42;
  }
}

/**
 * 生成一条接缝的 JS。
 *
 * **为什么全部用 set+to 而不用 fromTo**（本内核实测踩过）：
 * 中间场景既是上一条接缝的 inSel、又是下一条接缝的 outSel。
 * GSAP 对 fromTo 的 from 值是在**编写时**（immediateRender）就写入元素作为静止态，
 * 于是"作为出场方"的那个 from 会覆盖"作为入场方"的隐藏态，
 * 导致下一场在接缝开始前就提前可见（lint 报 gsap_repeated_fromto_without_baseline）。
 *
 * set 是定位在时间轴上的补间，不会污染编写时状态；而"接缝开始前不可见"这件事
 * 本来就由框架的 clip 可见窗口保证（incoming clip 的 data-start 恰好等于本接缝时刻），
 * 不需要我们再写 CSS 基线。
 *
 * @param {object} o
 * @param {string} o.outSel  上一场的场景包裹层（如 "#slug-s1 > .scene"）
 * @param {string} o.inSel   下一场的场景包裹层
 * @param {number} o.at      接缝开始时刻（秒）
 * @param {number} o.dur     重叠时长
 * @param {number} o.dir     方向 -1|1
 * @param {number} o.travel  位移距离 px（速度匹配用）
 */
export function seam(o) {
  const { outSel, inSel, at, dur, dir = 1, travel = 90, kind = "ctc" } = o;

  if (kind === "cut" || dur <= 0) {
    return `/* seam: cut (无重叠硬切) */`;
  }

  switch (kind) {
    case "zoomThrough":
      return [
        `tl.to("${outSel}",{scale:1.14,opacity:0,duration:${dur},ease:"power2.in"},${at});`,
        `tl.set("${inSel}",{scale:1.18,opacity:0},${at});`,
        `tl.to("${inSel}",{scale:1,opacity:1,duration:${dur},ease:"power2.out"},${at});`,
      ].join("\n");

    case "mask":
      return [
        `tl.set("${inSel}",{clipPath:"${dir > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)"}"},${at});`,
        `tl.to("${inSel}",{clipPath:"inset(0 0% 0 0%)",duration:${dur},ease:"power2.inOut"},${at});`,
        `tl.to("${outSel}",{x:${-travel * 0.35 * dir},opacity:0.3,duration:${dur},ease:"power2.in"},${at});`,
      ].join("\n");

    case "ctc":
    default:
      // 同方向、速度匹配：出场滑出 + 入场自同侧滑入，中间不留静止
      return [
        `tl.to("${outSel}",{x:${-travel * 1.6 * dir},opacity:0,duration:${dur},ease:"power2.in"},${at});`,
        `tl.set("${inSel}",{x:${travel * 1.6 * dir},opacity:0},${at});`,
        `tl.to("${inSel}",{x:0,opacity:1,duration:${dur},ease:"power2.out"},${at});`,
      ].join("\n");
  }
}
