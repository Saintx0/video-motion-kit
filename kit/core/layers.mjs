/**
 * layers.mjs — 三层景深体系与画面处理公共件。
 *
 * 三层语法（每场都按这个顺序叠，z 依次向上）：
 *   L0 媒体层  照片/视频/生成式图解 —— 主角，不是纹理
 *   L1 图形层  色罩/遮罩/分隔线/角标/网格
 *   L2 文字层  标题/正文/数字/标签
 *
 * 这些类只定义一次、由所有布局族共享——这正是"不再逐份复制 CSS"的落点。
 * 旧库每个 skeleton/example 都要重抄一遍这几段，是 30–45% 重复的直接来源。
 */

/** 抗 banding 的细噪声（深色渐变在 8bit 压缩下必出色带）。 */
const NOISE_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)' opacity='.62'/%3E%3C/svg%3E\")";

/** 更细的抖动噪声，专叠在舞台渐变上。 */
const DITHER_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96'%3E%3Cfilter id='d'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.4' numOctaves='1'/%3E%3C/filter%3E%3Crect width='96' height='96' filter='url(%23d)' opacity='.5'/%3E%3C/svg%3E\")";

/**
 * 全片共享的基础 CSS。只输出一次，所有场景复用。
 * @param {object} paletteObj
 * @param {{width:number,height:number}} frame
 */
export function baseCss(paletteObj, frame) {
  return `
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:${paletteObj.bg};}
#root{
  position:relative;width:${frame.width}px;height:${frame.height}px;overflow:hidden;
  background:var(--bg);color:var(--text);font-family:var(--font-body);
  -webkit-font-smoothing:antialiased;
}
/* clip 只给全幅盒；显隐由框架按 data-start/data-duration 接管，不写任何 visibility/opacity */
.stage{position:absolute;inset:0;background:var(--bg);z-index:0;}
.clip{position:absolute;inset:0;overflow:hidden;z-index:1;}
.scene{position:absolute;inset:0;}

/* ---- L0 媒体层 ---- */
.media{position:absolute;inset:0;overflow:hidden;}
.media img{width:100%;height:100%;object-fit:cover;display:block;
  filter:saturate(.74) contrast(1.06) brightness(.82);}
.grade{position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(180deg,color-mix(in srgb,var(--bg) 30%,transparent) 0%,transparent 45%,color-mix(in srgb,var(--bg) 62%,transparent) 100%);}
.scrim-l{position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(90deg,var(--bg) 0%,color-mix(in srgb,var(--bg) 88%,transparent) 40%,color-mix(in srgb,var(--bg) 34%,transparent) 64%,transparent 84%);}
.scrim-r{position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(270deg,var(--bg) 0%,color-mix(in srgb,var(--bg) 88%,transparent) 40%,color-mix(in srgb,var(--bg) 34%,transparent) 64%,transparent 84%);}
.scrim-u{position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(0deg,var(--bg) 0%,color-mix(in srgb,var(--bg) 88%,transparent) 40%,color-mix(in srgb,var(--bg) 34%,transparent) 64%,transparent 84%);}
.scrim-d{position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(180deg,var(--bg) 0%,color-mix(in srgb,var(--bg) 88%,transparent) 40%,color-mix(in srgb,var(--bg) 34%,transparent) 64%,transparent 84%);}

/* ---- 氛围纹理 ---- */
/* 确定性 canvas 氛围层（粒子场 / 流场线）。draw(t) 是纯函数，由时间轴 onUpdate 驱动，
   不受 seek/回退影响——这是它敢进渲染管线的唯一理由。 */
.fx{position:absolute;inset:0;pointer-events:none;}
.grain{position:absolute;inset:0;pointer-events:none;opacity:var(--grain-opacity);
  background-image:${NOISE_URI};}
.dither{position:absolute;inset:0;pointer-events:none;opacity:.02;
  background-image:${DITHER_URI};}
.vignette{position:absolute;inset:0;pointer-events:none;
  background:radial-gradient(120% 90% at 50% 45%,transparent 42%,color-mix(in srgb,var(--bg) 78%,transparent) 100%);}

/* ---- L2 文字层角色 ---- */
/* 入场元素必须预隐藏：clip 由框架显隐，但**元素自身**的入场态归我们管。
   不预隐藏的话，clip 出现到 tween 起跑之间会闪一帧原生可见态。 */
.rv{opacity:0;}
.hero{font-family:var(--font-display);font-size:var(--fs-hero);line-height:1.06;
  font-weight:800;letter-spacing:-.01em;color:var(--text);}
.heading{font-family:var(--font-display);font-size:var(--fs-heading);line-height:1.12;
  font-weight:700;color:var(--text);}
.sub{font-family:var(--font-body);font-size:var(--fs-sub);line-height:1.38;color:var(--text-dim);}
.body{font-family:var(--font-body);font-size:var(--fs-body);line-height:1.5;color:var(--text-dim);}
.label{font-family:var(--font-label);font-size:var(--fs-label);line-height:1.3;
  letter-spacing:.16em;color:var(--text-dim);text-transform:uppercase;}
.num{font-family:var(--font-num);font-variant-numeric:tabular-nums;
  font-size:var(--fs-num);line-height:1;font-weight:700;color:var(--text);}
.num-unit{font-family:var(--font-num);font-size:var(--fs-num-unit);color:var(--accent-text);}
.hl{color:var(--accent-text);}
.rule{display:block;height:2px;background:var(--accent);transform-origin:left center;}

/* ---- L1 图形层公共件 ---- */
.eyebrow{display:inline-flex;align-items:center;gap:12px;font-family:var(--font-label);
  font-size:var(--fs-label);letter-spacing:.18em;color:var(--accent-text);text-transform:uppercase;}
.eyebrow::before{content:"";width:38px;height:2px;background:var(--accent);}
.chip{display:inline-block;padding:12px 20px;border:1px solid var(--rule);border-radius:var(--radius);
  background:color-mix(in srgb,var(--surface) 78%,transparent);
  font-family:var(--font-body);font-size:var(--fs-label);color:var(--text);}
.corner{position:absolute;width:28px;height:28px;border:2px solid var(--accent);opacity:.7;}
.corner.tl{top:26px;left:26px;border-right:0;border-bottom:0;}
.corner.br{bottom:26px;right:26px;border-left:0;border-top:0;}
`.trim();
}

/** 媒体层片段（照片/视频）。没有素材时返回 null，由布局族决定改用图形层。 */
export function mediaLayer(id, src, { scrim = "l", grade = true, vignette = false } = {}) {
  if (!src) return { html: "", css: "" };
  const parts = [`<div class="media" id="${id}"><img src="${src}" alt=""></div>`];
  if (grade) parts.push(`<div class="grade"></div>`);
  if (scrim && scrim !== "none") parts.push(`<div class="scrim-${scrim}"></div>`);
  if (vignette) parts.push(`<div class="vignette"></div>`);
  return { html: parts.join(""), css: "" };
}

/** 氛围纹理层（grain + dither）。 */
export function textureLayer() {
  return `<div class="grain"></div><div class="dither"></div>`;
}

export const NOISE = { NOISE_URI, DITHER_URI };
