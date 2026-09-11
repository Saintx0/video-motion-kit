/**
 * ambient.mjs — hold 期 ambient（预算 #3 的兜底：dead frames 头号处方）。
 *
 * 为什么必须有：任意 0.5s 窗口内画面必须有变化，否则成片被判死帧；
 * hyperframes check 也会因整片几何零变化而报 sweep_static 直接失败。
 *
 * 纪律区分（很重要）：
 *   信息元素（文字/数字/卡片）**禁止** idle 呼吸/漂浮/发光脉冲；
 *   环境层（光池/纹理/背景图形）的阈下 ambient 是**义务**。
 * 所以 ambient 只作用于布局族声明的 `*-amb` 装饰元素，绝不作用于文字。
 */

import { round } from "../core/rng.mjs";

export const AMBIENT_KINDS = ["drift", "light", "orbit"];

/**
 * @param {string} sel 装饰元素选择器（必须是布局族声明为环境层的元素）
 */
export function ambient(sel, o) {
  const { start, duration, kind = "drift", amount = 30, dir = 1 } = o;
  const a = Math.round(amount);

  switch (kind) {
    case "light":
      // 光池的亮度与尺度缓慢起伏（只动 opacity/scale，代价极低）
      return [
        `tl.fromTo("${sel}",{opacity:0.5,scale:1},{opacity:0.85,scale:1.12,duration:${round(duration / 2, 3)},ease:"sine.inOut",yoyo:true,repeat:1},${start});`,
        `tl.set("${sel}",{opacity:0.85},${round(start + duration, 3)});`,
      ].join("\n");
    case "orbit": {
      // 注意：所有数值必须在生成期插值成字面量。
      // 写成 `-6*dir` 会把 `dir` 当 JS 标识符发射进产物 → 浏览器 ReferenceError。
      const r = 6;
      return `tl.fromTo("${sel}",{rotation:${-r * dir},x:${-a * dir}},{rotation:${r * dir},x:${a * dir},duration:${duration},ease:"sine.inOut"},${start});`;
    }
    case "drift":
    default: {
      const x = Math.round(a * 0.6);
      return `tl.fromTo("${sel}",{y:${-a * dir},x:${-x * dir}},{y:${a * dir},x:${x * dir},duration:${duration},ease:"none"},${start});`;
    }
  }
}
