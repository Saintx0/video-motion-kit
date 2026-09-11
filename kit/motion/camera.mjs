/**
 * camera.mjs — 运镜（预算 #1：静帧入场视同失败）。
 *
 * 教条：缓动一律用起手加速→匀速→收手减速（SlowMo），ease:none 的匀速是数控感。
 * 相邻镜头必须换方向与手法——同向运镜连发等于没有运镜。
 * 推镜全片占比要受控，所以 planner 会把类型当维度抽样。
 */

/**
 * 生成一段运镜 tween。
 *
 * @param {string} sel  目标（媒体层 img 或图形容器）
 * @param {object} o
 * @param {number} o.start    相对本场的起点（秒）
 * @param {number} o.duration 覆盖全场
 * @param {string} o.type     kenburns | push | pan | pull | drift
 * @param {number} [o.dir]    方向 -1 | 1
 * @param {number} [o.amount] 强度系数（来自基因 D）
 */
export function camera(sel, o) {
  const { start, duration, type = "kenburns", dir = 1, amount = 1.12 } = o;
  const ease = "slow(0.75, 0.5, false)";
  // 幅度控制在 6%~14%（超出即"推猛了"）
  const hi = Math.min(1.16, amount);
  const lo = Math.max(1.03, amount - 0.08);
  const x = Math.round(46 * dir);

  switch (type) {
    case "push":
      // 焦点推进：缩放同时把 origin 移向主体
      return `tl.fromTo("${sel}",{scale:${lo.toFixed(3)},transformOrigin:"50% 50%"},{scale:${(hi + 0.06).toFixed(3)},transformOrigin:"${dir > 0 ? "62%" : "38%"} 40%",duration:${duration},ease:"${ease}"},${start});`;
    case "pull":
      return `tl.fromTo("${sel}",{scale:${(hi + 0.04).toFixed(3)}},{scale:${lo.toFixed(3)},duration:${duration},ease:"${ease}"},${start});`;
    case "pan":
      // 横移 + 微 zoom 复合（单轴平移最像 PPT 自带动画）
      return `tl.fromTo("${sel}",{scale:${(lo + 0.04).toFixed(3)},x:${-x}},{scale:${(hi - 0.02).toFixed(3)},x:${x},duration:${duration},ease:"${ease}"},${start});`;
    case "drift":
      // 极缓的线性漂移（用于到站后不停死）
      return `tl.fromTo("${sel}",{x:${-x * 0.5},y:${Math.round(12 * dir)}},{x:${x * 0.5},y:${-Math.round(12 * dir)},duration:${duration},ease:"none"},${start});`;
    case "kenburns":
    default:
      return `tl.fromTo("${sel}",{scale:${lo.toFixed(3)},x:0},{scale:${hi.toFixed(3)},x:${x},duration:${duration},ease:"${ease}"},${start});`;
  }
}

export const CAMERA_TYPES = ["kenburns", "push", "pan", "pull", "drift"];
