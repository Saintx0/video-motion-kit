/**
 * layouts — 空间语法（怎么摆）。这是"反模板"的关键层。
 *
 * 与旧库 skeleton 的根本差别：
 *   旧：11 份写死的完整 HTML，Agent 复制 → 换汤不换药。
 *   新：4 个布局族 × 连续参数（对齐位置 / 分割比 / 密度 / 景深 / 网格），
 *       抽样的是**参数**，所以两次都抽到 anchor 也不会产出同一画面。
 *
 * 每个族返回一份"声明"：
 *   html / css      结构
 *   normal / mask   入场目标（按先后排列，带 weight）
 *   camera / ambient 运镜与环境层的作用对象
 *   emphasis/countUp 强调与数据挂点
 *
 * 布局只管"有什么、在哪"，不管"怎么动"——动效由 motion 层按抽样结果决定。
 */

import { esc } from "../core/emit.mjs";
import { round } from "../core/rng.mjs";
import { mapSeries, trendSvg, topologySvg, barsSvg, cursorDot, gridLines } from "../graphics/svg.mjs";

/* ------------------------------------------------------------------ */
/* 安全区                                                              */
/* ------------------------------------------------------------------ */

/**
 * 平台安全区（占画幅比例）。竖屏右侧留出更多空间（短视频平台的互动按钮列）。
 * 数值取自旧库实测规范（顶 130 / 底 484 / 右 140 @1080×1920），
 * 但底部收敛到 18%，避免在非短视频场景浪费四分之一画幅。
 */
export function safeArea(aspect) {
  if (aspect === "portrait") return { top: 0.075, bottom: 0.18, left: 0.075, right: 0.13 };
  if (aspect === "square") return { top: 0.07, bottom: 0.09, left: 0.07, right: 0.07 };
  return { top: 0.08, bottom: 0.1, left: 0.065, right: 0.065 };
}

/** 把 `{{词}}` 标记转成强调色 span。先转义再替换，避免注入。 */
export function rich(s) {
  return esc(s).replace(/\{\{([^}]+)\}\}/g, '<span class="hl">$1</span>');
}

/** 内容规整：缺失字段一律给安全默认，布局不必到处判空。 */
export function normalizeContent(c = {}) {
  return {
    eyebrow: c.eyebrow || "",
    kicker: c.kicker || "",
    headline: c.headline || "",
    support: Array.isArray(c.support) ? c.support.filter(Boolean) : [],
    stat: c.stat || null,
    items: Array.isArray(c.items) ? c.items : [],
    sides: Array.isArray(c.sides) ? c.sides : [],
    quote: c.quote || null,
    media: c.media || null,
    // 图解族用
    series: Array.isArray(c.series) ? c.series.filter((n) => Number.isFinite(n)) : [],
    unit: c.unit || "",
  };
}

/** 场景包裹层：接缝动画作用在这一层（不会被布局的定位 transform 干扰）。 */
const sceneOpen = () => `<div class="scene">`;
const sceneClose = () => `</div>`;

/**
 * 环境层装饰元素：所有 ambient 只作用在它身上（绝不作用于文字）。
 * data-layout-ignore：它是纯装饰的光斑，位置天然在画面边缘之外，
 * 不属于"内容溢出"——让布局审计跳过它，而不是关掉整棵子树的审计。
 */
function amb(id, style) {
  return `<div class="amb" id="${id}" data-layout-ignore style="${style}"></div>`;
}

/* ------------------------------------------------------------------ */
/* 族 1 — anchor：单一主块 + 可选支撑                                    */
/* ------------------------------------------------------------------ */

const anchor = {
  id: "anchor",
  label: "锚点",
  build(ctx) {
    const { id, content: c, params: p, frame, pal } = ctx;
    const safe = safeArea(ctx.aspect);
    const left = round(frame.width * (safe.left + p.ax * (1 - safe.left - safe.right - 0.34)), 1);
    const top = round(frame.height * (safe.top + p.ay * (1 - safe.top - safe.bottom - 0.18)), 1);
    const width = Math.round(frame.width * p.width);
    const align = p.align;

    const head = c.headline
      ? p.maskRise
        ? `<h2 class="hero"><span class="msk"><span class="ch">${rich(c.headline)}</span></span></h2>`
        : `<h2 class="hero rv" id="${id("head")}">${rich(c.headline)}</h2>`
      : "";
    const kicker = c.kicker ? `<p class="sub rv" id="${id("kick")}">${rich(c.kicker)}</p>` : "";
    const eyebrow = c.eyebrow ? `<div class="eyebrow rv" id="${id("eye")}">${esc(c.eyebrow)}</div>` : "";
    const rule = `<span class="rule rv" id="${id("rule")}"></span>`;
    const support = c.support.length
      ? `<div class="support rv" id="${id("sup")}">${c.support.map((s) => `<span class="chip">${rich(s)}</span>`).join("")}</div>`
      : "";

    const media = c.media
      ? `<div class="media" id="${id("media")}"><img src="${esc(c.media)}" alt=""></div><div class="grade"></div><div class="scrim-${p.scrim}"></div>`
      : "";

    const css = `
#${ctx.clipId} .copy{position:absolute;left:${left}px;top:${top}px;width:${width}px;
  text-align:${align};${align === "center" ? `left:50%;transform:translateX(-50%);` : ""}}
#${ctx.clipId} .copy > *{margin-bottom:${Math.round(frame.height * 0.022)}px;}
#${ctx.clipId} .copy > *:last-child{margin-bottom:0;}
#${ctx.clipId} .support{display:flex;gap:14px;flex-wrap:wrap;${align === "center" ? "justify-content:center;" : ""}}
#${ctx.clipId} .rule{width:${Math.round(width * 0.28)}px;margin-bottom:${Math.round(frame.height * 0.024)}px;}
#${ctx.clipId} .amb{position:absolute;width:${Math.round(frame.width * 0.9)}px;height:${Math.round(frame.width * 0.9)}px;
  border-radius:50%;pointer-events:none;
  background:radial-gradient(circle,${pal.accent}22,transparent 68%);}`;

    const html = [
      sceneOpen(),
      media,
      amb(id("amb"), `left:${p.ambSide > 0 ? Math.round(frame.width * 0.42) : -Math.round(frame.width * 0.3)}px;top:${Math.round(frame.height * (p.ay > 0.5 ? -0.18 : 0.42))}px;`),
      `<div class="copy">${eyebrow}${head}${rule}${kicker}${support}</div>`,
      `<div class="grain"></div>`,
      sceneClose(),
    ].join("");

    const normal = [];
    if (c.eyebrow) normal.push({ sel: `#${id("eye")}`, weight: "light" });
    if (c.headline) normal.push({ sel: `#${id("head")}`, weight: "heavy" });
    normal.push({ sel: `#${id("rule")}`, weight: "light" });
    if (c.kicker) normal.push({ sel: `#${id("kick")}`, weight: "normal" });
    if (c.support.length) normal.push({ sel: `#${id("sup")}`, weight: "light" });

    return {
      html,
      css,
      normal,
      mask: c.headline && p.maskRise ? [{ sel: `#${ctx.clipId} .msk`, weight: "heavy" }] : normal,
      // maskReady 决定入场能否真用 maskRise：只有真产出了 .msk>.ch 结构才行，
      // 否则 maskRise 会去 tween 不存在的 `.ch`（GSAP 静默警告 + 入场丢失）
      maskReady: !!(c.headline && p.maskRise),
      camera: c.media ? `#${id("media")} img` : null,
      ambient: `#${id("amb")}`,
      emphasis: c.headline && /\{\{/.test(c.headline) ? { sel: `#${ctx.clipId} .hl`, kind: "color" } : null,
      countUp: null,
      supportsMedia: !!c.media,
    };
  },
};

/* ------------------------------------------------------------------ */
/* 族 2 — split：两区对峙                                              */
/* ------------------------------------------------------------------ */

const split = {
  id: "split",
  label: "对分",
  build(ctx) {
    const { id, content: c, params: p, frame, pal } = ctx;
    const safe = safeArea(ctx.aspect);
    const vertical = p.axis === "y";
    const ratio = p.ratio;
    const sides = c.sides.length === 2 ? c.sides : [
      { heading: c.headline || "", body: c.kicker || "" },
      { heading: c.support[0] || "", body: c.support[1] || "" },
    ];
    const drawable = Math.min(frame.width, frame.height) * 0.94;
    const aSize = Math.round(drawable * ratio);
    const bSize = Math.round(drawable * (1 - ratio));

    const media = c.media
      ? `<div class="media" id="${id("media")}"><img src="${esc(c.media)}" alt=""></div><div class="grade"></div>`
      : "";

    const col = (s, i) => `
      <div class="col col-${i}" id="${id("col" + i)}">
        <div class="eyebrow rv" id="${id("eye" + i)}">${esc(i === 0 ? c.eyebrow || "A" : "B")}</div>
        <h3 class="heading rv" id="${id("h" + i)}">${rich(s.heading || "")}</h3>
        <p class="body rv" id="${id("b" + i)}">${rich(s.body || "")}</p>
      </div>`;

    const css = `
#${ctx.clipId} .split{position:absolute;inset:0;display:flex;
  flex-direction:${vertical ? "column" : "row"};
  padding:${Math.round(frame.height * safe.top)}px ${Math.round(frame.width * safe.right)}px ${Math.round(frame.height * safe.bottom)}px ${Math.round(frame.width * safe.left)}px;
  gap:${Math.round(Math.min(frame.width, frame.height) * p.gap)}px;}
#${ctx.clipId} .col{flex:0 0 auto;display:flex;flex-direction:column;justify-content:center;gap:${Math.round(frame.height * 0.018)}px;}
#${ctx.clipId} .col-0{${vertical ? `height:${aSize}px;` : `width:${aSize}px;`}}
#${ctx.clipId} .col-1{${vertical ? `height:${bSize}px;` : `width:${bSize}px;`}${
      p.divider === "rule"
        ? vertical
          ? `border-top:2px solid var(--accent);padding-top:${Math.round(frame.height * 0.03)}px;`
          : `border-left:2px solid var(--accent);padding-left:${Math.round(frame.width * 0.03)}px;`
        : ""
    }}
#${ctx.clipId} .col-1 .heading{color:var(--accent-text);}
#${ctx.clipId} .amb{position:absolute;width:${Math.round(frame.width * 0.7)}px;height:${Math.round(frame.width * 0.7)}px;
  border-radius:50%;pointer-events:none;left:${p.ambSide > 0 ? -Math.round(frame.width * 0.2) : Math.round(frame.width * 0.6)}px;
  top:${Math.round(frame.height * 0.5)}px;
  background:radial-gradient(circle,${pal.accent}1f,transparent 70%);}`;

    const html = [
      sceneOpen(),
      media,
      amb(id("amb"), ""),
      `<div class="split">${col(sides[0], 0)}${col(sides[1], 1)}</div>`,
      `<div class="grain"></div>`,
      sceneClose(),
    ].join("");

    const normal = [
      { sel: `#${id("eye0")}`, weight: "light" },
      { sel: `#${id("h0")}`, weight: "heavy" },
      { sel: `#${id("b0")}`, weight: "normal" },
      { sel: `#${id("eye1")}`, weight: "light" },
      { sel: `#${id("h1")}`, weight: "heavy" },
      { sel: `#${id("b1")}`, weight: "normal" },
    ];

    return {
      html,
      css,
      normal,
      mask: normal,
      maskReady: false, // split 没有 .msk>.ch 结构
      camera: c.media ? `#${id("media")} img` : null,
      ambient: `#${id("amb")}`,
      emphasis: { sel: `#${id("h1")}`, kind: "color" },
      countUp: null,
      supportsMedia: !!c.media,
    };
  },
};

/* ------------------------------------------------------------------ */
/* 族 3 — stack：N 个单元的阵列                                         */
/* ------------------------------------------------------------------ */

const stack = {
  id: "stack",
  label: "阵列",
  build(ctx) {
    const { id, content: c, params: p, frame, pal } = ctx;
    const safe = safeArea(ctx.aspect);
    // 单元来源的优先级：items → sides（compare 形态落到阵列时的合法映射）→ support。
    // 缺了 sides 这一档，`compare` 抽到 stack 就会渲染出一个空网格（本内核实测踩过）。
    const items = (
      c.items.length
        ? c.items
        : c.sides.length
          ? c.sides.map((s) => ({ label: s.heading, body: s.body }))
          : c.support.map((s) => ({ label: s }))
    ).slice(0, p.max);
    const cols = Math.min(p.cols, Math.max(1, items.length));

    const card = (it, i) => `
      <div class="card card-${p.cardStyle}" id="${id("card" + i)}">
        <div class="card-idx num-sm" id="${id("idx" + i)}">${String(i + 1).padStart(2, "0")}</div>
        ${it.num != null ? `<div class="num num-inline" id="${id("num" + i)}">${it.num}</div>` : ""}
        <h4 class="heading-sm rv" id="${id("h" + i)}">${rich(it.label || "")}</h4>
        ${it.body ? `<p class="body rv" id="${id("b" + i)}">${rich(it.body)}</p>` : ""}
      </div>`;

    const css = `
#${ctx.clipId} .stack-wrap{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;
  padding:${Math.round(frame.height * safe.top)}px ${Math.round(frame.width * safe.right)}px ${Math.round(frame.height * safe.bottom)}px ${Math.round(frame.width * safe.left)}px;
  gap:${Math.round(frame.height * 0.035)}px;}
#${ctx.clipId} .stack-head{display:flex;flex-direction:column;gap:${Math.round(frame.height * 0.014)}px;}
#${ctx.clipId} .stack{display:grid;grid-template-columns:repeat(${cols},1fr);gap:${Math.round(Math.min(frame.width, frame.height) * p.gap)}px;}
#${ctx.clipId} .card{display:flex;flex-direction:column;gap:${Math.round(frame.height * 0.012)}px;padding:${Math.round(frame.height * 0.026)}px;}
#${ctx.clipId} .card-surface{background:var(--surface);border-radius:var(--radius);}
#${ctx.clipId} .card-outline{border:1px solid var(--rule);border-radius:var(--radius);}
#${ctx.clipId} .card-plain{border-left:3px solid var(--accent);padding-left:${Math.round(frame.width * 0.028)}px;}
#${ctx.clipId} .card-idx{font-family:var(--font-num);font-size:calc(var(--fs-label) * 1.1);color:var(--accent-text);letter-spacing:.1em;}
#${ctx.clipId} .num-sm{font-variant-numeric:tabular-nums;}
#${ctx.clipId} .num-inline{font-size:calc(var(--fs-num) * 0.46);}
#${ctx.clipId} .heading-sm{font-family:var(--font-display);font-size:calc(var(--fs-heading) * 0.52);line-height:1.16;color:var(--text);}
#${ctx.clipId} .amb{position:absolute;width:${Math.round(frame.width * 1.1)}px;height:${Math.round(frame.width * 0.6)}px;
  pointer-events:none;left:${p.ambSide > 0 ? Math.round(frame.width * 0.3) : -Math.round(frame.width * 0.4)}px;
  top:${Math.round(frame.height * 0.62)}px;
  background:radial-gradient(ellipse,${pal.accent}1c,transparent 70%);}`;

    const head = [
      c.eyebrow ? `<div class="eyebrow rv" id="${id("eye")}">${esc(c.eyebrow)}</div>` : "",
      c.headline ? `<h2 class="heading rv" id="${id("head")}">${rich(c.headline)}</h2>` : "",
    ].join("");

    const html = [
      sceneOpen(),
      amb(id("amb"), ""),
      `<div class="stack-wrap">`,
      `<div class="stack-head">${head}</div>`,
      `<div class="stack">${items.map(card).join("")}</div>`,
      `</div>`,
      `<div class="grain"></div>`,
      sceneClose(),
    ].join("");

    const normal = [];
    if (c.eyebrow) normal.push({ sel: `#${id("eye")}`, weight: "light" });
    if (c.headline) normal.push({ sel: `#${id("head")}`, weight: "heavy" });
    items.forEach((_, i) => {
      normal.push({ sel: `#${id("card" + i)}`, weight: "normal" });
    });

    return {
      html,
      css,
      normal,
      mask: normal,
      maskReady: false, // stack 没有 .msk>.ch 结构
      camera: null,
      ambient: `#${id("amb")}`,
      emphasis: items.length ? { sel: `#${id("idx0")}`, kind: "color" } : null,
      countUp: null,
      supportsMedia: false,
    };
  },
};

/* ------------------------------------------------------------------ */
/* 族 4 — field：满幅场 + 压角文案（照片主角，或生成式场）                */
/* ------------------------------------------------------------------ */

const field = {
  id: "field",
  label: "满幅",
  build(ctx) {
    const { id, content: c, params: p, frame, pal } = ctx;
    const safe = safeArea(ctx.aspect);
    const corner = p.corner; // tl tr bl br
    const top = corner[0] === "t";
    const leftSide = corner[1] === "l";
    const w = Math.round(frame.width * p.width);

    // 没有照片时用生成式渐变色场——不硬插不相干的实拍图（旧库明令的烂 PPT 操作）
    const bgLayer = c.media
      ? `<div class="media" id="${id("media")}"><img src="${esc(c.media)}" alt=""></div>`
      : `<div class="genfield" id="${id("media")}"></div>`;

    const statBlock = c.stat
      ? `<div class="statline">
           <span class="num rv" id="${id("num")}">0</span><span class="num-unit rv" id="${id("unit")}">${esc(c.stat.unit || "")}</span>
         </div>
         ${c.stat.label ? `<p class="sub rv" id="${id("statlbl")}">${rich(c.stat.label)}</p>` : ""}`
      : "";

    const css = `
#${ctx.clipId} .genfield{position:absolute;inset:0;
  background:
    radial-gradient(90% 70% at ${p.ambSide > 0 ? "78%" : "22%"} 26%, ${pal.accent}3a, transparent 62%),
    radial-gradient(70% 90% at ${p.ambSide > 0 ? "18%" : "82%"} 82%, ${pal.surface}, transparent 70%),
    linear-gradient(160deg,${pal.bg} 0%,${pal.surface} 100%);}
#${ctx.clipId} .grade{position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(180deg,color-mix(in srgb,var(--bg) 34%,transparent) 0%,transparent 46%,color-mix(in srgb,var(--bg) 66%,transparent) 100%);}
#${ctx.clipId} .scrim-${p.scrim}{position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(${p.scrim === "l" ? "90deg" : p.scrim === "r" ? "270deg" : p.scrim === "u" ? "0deg" : "180deg"},
    var(--bg) 0%,color-mix(in srgb,var(--bg) 86%,transparent) 38%,color-mix(in srgb,var(--bg) 30%,transparent) 62%,transparent 82%);}
#${ctx.clipId} .fieldcopy{position:absolute;${top ? `top:${Math.round(frame.height * safe.top)}px;` : `bottom:${Math.round(frame.height * safe.bottom)}px;`}
  ${leftSide ? `left:${Math.round(frame.width * safe.left)}px;` : `right:${Math.round(frame.width * safe.right)}px;`}
  width:${w}px;display:flex;flex-direction:column;gap:${Math.round(frame.height * 0.02)}px;
  ${leftSide ? "" : "text-align:right;align-items:flex-end;"}}
#${ctx.clipId} .statline{display:flex;align-items:baseline;gap:${Math.round(frame.width * 0.016)}px;}
#${ctx.clipId} .amb{position:absolute;width:${Math.round(frame.width * 0.8)}px;height:${Math.round(frame.width * 0.8)}px;
  border-radius:50%;pointer-events:none;${leftSide ? "right" : "left"}:-${Math.round(frame.width * 0.2)}px;
  top:${top ? Math.round(frame.height * 0.5) : -Math.round(frame.height * 0.15)}px;
  background:radial-gradient(circle,${pal.accent}1a,transparent 70%);}`;

    const head = c.headline
      ? p.maskRise
        ? `<h2 class="hero"><span class="msk"><span class="ch">${rich(c.headline)}</span></span></h2>`
        : `<h2 class="hero rv" id="${id("head")}">${rich(c.headline)}</h2>`
      : "";

    const html = [
      sceneOpen(),
      bgLayer,
      `<div class="grade"></div>`,
      `<div class="scrim-${p.scrim}"></div>`,
      amb(id("amb"), ""),
      `<div class="fieldcopy">`,
      c.eyebrow ? `<div class="eyebrow rv" id="${id("eye")}">${esc(c.eyebrow)}</div>` : "",
      head,
      statBlock,
      c.kicker ? `<p class="sub rv" id="${id("kick")}">${rich(c.kicker)}</p>` : "",
      `</div>`,
      `<div class="grain"></div>`,
      sceneClose(),
    ].join("");

    const normal = [];
    if (c.eyebrow) normal.push({ sel: `#${id("eye")}`, weight: "light" });
    if (c.headline) normal.push({ sel: `#${id("head")}`, weight: "heavy" });
    if (c.stat) normal.push({ sel: `#${id("num")}`, weight: "heavy" });
    if (c.stat && c.stat.label) normal.push({ sel: `#${id("statlbl")}`, weight: "normal" });
    if (c.kicker) normal.push({ sel: `#${id("kick")}`, weight: "normal" });

    return {
      html,
      css,
      normal,
      mask: c.headline && p.maskRise ? [{ sel: `#${ctx.clipId} .msk`, weight: "heavy" }] : normal,
      maskReady: !!(c.headline && p.maskRise),
      camera: `#${id("media")}`,
      ambient: `#${id("amb")}`,
      emphasis: c.headline && /\{\{/.test(c.headline)
        ? { sel: `#${ctx.clipId} .hl`, kind: "color" }
        : c.stat
          ? { sel: `#${id("unit")}`, kind: "color" }
          : null,
      countUp: c.stat
        ? { sel: `#${id("num")}`, to: c.stat.value, decimals: c.stat.decimals || 0 }
        : null,
      supportsMedia: true,
    };
  },
};

/* ------------------------------------------------------------------ */
/* 族 5 — rail：沿一条轨道的序列                                        */
/* ------------------------------------------------------------------ */

const rail = {
  id: "rail",
  label: "轨道",
  build(ctx) {
    const { id, content: c, params: p, frame, pal } = ctx;
    const safe = safeArea(ctx.aspect);
    const items = (c.items.length ? c.items : c.support.map((s) => ({ label: s }))).slice(0, p.max);
    const vertical = p.axis === "y";
    const padL = Math.round(frame.width * safe.left);
    const padR = Math.round(frame.width * safe.right);
    const padT = Math.round(frame.height * safe.top);
    const padB = Math.round(frame.height * safe.bottom);
    const trackLen = vertical ? frame.height - padT - padB : frame.width - padL - padR;
    const railPos = p.railPos; // 0..1 轨道在横向上的站位
    const trackAt = vertical
      ? Math.round(padL + (frame.width - padL - padR) * railPos)
      : Math.round(padT + (frame.height - padT - padB) * railPos);
    const step = items.length > 1 ? trackLen / (items.length - 1) : 0;
    const nodeW = Math.round(frame.width * 0.34);

    // 定位与动画必须**分属两个元素**（旧库坑表：CSS transform 居中 + GSAP y tween 同元素，
    // 居中会被整体覆盖，元素跳位）。所以这里外层 `.node-pos` 只负责定位且永不被补间，
    // 内层 `.node` 才是入场 tween 的目标。
    // 竖向居中不用 translateY(-50%)，改用"零高度 flex 容器 + align-items:center"——
    // 子元素自然以容器中线为中心，全程不写一个 transform。
    const nodes = items
      .map((it, i) => {
        const at = Math.round((vertical ? padT : padL) + step * i);
        const side = i % 2 === 0 ? -1 : 1;
        const off = Math.round(Math.min(frame.width, frame.height) * 0.07);
        const pos = vertical
          ? `top:${at}px;left:${trackAt + side * off}px;`
          : `left:${at}px;top:${trackAt + side * off}px;margin-left:-${Math.round(nodeW / 2)}px;`;
        return `
        <div class="node-pos" style="${pos}">
          <div class="node" id="${id("node" + i)}"${side > 0 ? ' style="text-align:left;"' : ' style="text-align:right;"'}>
            <div class="node-idx" id="${id("idx" + i)}">${String(i + 1).padStart(2, "0")}</div>
            <div class="node-label" id="${id("lbl" + i)}">${rich(it.label || "")}</div>
            ${it.body ? `<div class="node-body" id="${id("body" + i)}">${rich(it.body)}</div>` : ""}
          </div>
        </div>`;
      })
      .join("");

    const css = `
#${ctx.clipId} .rail-wrap{position:absolute;inset:0;}
#${ctx.clipId} .rail-track{position:absolute;background:var(--rule);
  ${vertical ? `left:${trackAt}px;top:${padT}px;width:2px;height:${Math.round(trackLen)}px;` : `top:${trackAt}px;left:${padL}px;height:2px;width:${Math.round(trackLen)}px;`}}
#${ctx.clipId} .rail-fill{position:absolute;background:var(--accent);
  ${vertical ? "left:0;top:0;width:100%;height:100%;transform-origin:top center;" : "left:0;top:0;width:100%;height:100%;transform-origin:left center;"}}
#${ctx.clipId} .node-pos{position:absolute;width:${nodeW}px;${
      vertical ? "height:0;display:flex;align-items:center;" : ""
    }}
#${ctx.clipId} .node{display:flex;flex-direction:column;gap:6px;width:100%;}
#${ctx.clipId} .node-idx{font-family:var(--font-num);font-size:var(--fs-label);color:var(--accent-text);letter-spacing:.12em;}
#${ctx.clipId} .node-label{font-family:var(--font-display);font-size:calc(var(--fs-heading) * 0.46);line-height:1.18;color:var(--text);}
#${ctx.clipId} .node-body{font-family:var(--font-body);font-size:calc(var(--fs-body) * 0.94);line-height:1.4;color:var(--text-dim);}
#${ctx.clipId} .rail-slug{position:absolute;left:${padL}px;top:${Math.round(padT * 0.42)}px;}
#${ctx.clipId} .amb{position:absolute;width:${Math.round(frame.width * 0.9)}px;height:${Math.round(frame.width * 0.7)}px;
  pointer-events:none;left:${p.ambSide > 0 ? Math.round(frame.width * 0.25) : -Math.round(frame.width * 0.35)}px;
  top:${Math.round(frame.height * 0.6)}px;
  background:radial-gradient(ellipse,${pal.accent}1c,transparent 70%);}`;

    const head = [
      c.eyebrow ? `<div class="eyebrow rv" id="${id("eye")}">${esc(c.eyebrow)}</div>` : "",
      c.headline ? `<h2 class="heading rv" id="${id("head")}">${rich(c.headline)}</h2>` : "",
    ].join("");

    const html = [
      sceneOpen(),
      amb(id("amb"), ""),
      `<div class="rail-wrap">`,
      `<div class="rail-slug" style="display:flex;flex-direction:column;gap:12px;">${head}</div>`,
      `<div class="rail-track"><div class="rail-fill" id="${id("fill")}"></div></div>`,
      nodes,
      `</div>`,
      `<div class="grain"></div>`,
      sceneClose(),
    ].join("");

    const normal = [];
    if (c.eyebrow) normal.push({ sel: `#${id("eye")}`, weight: "light" });
    if (c.headline) normal.push({ sel: `#${id("head")}`, weight: "heavy" });
    items.forEach((_, i) => {
      normal.push({ sel: `#${id("node" + i)}`, weight: "normal" });
    });

    return {
      html,
      css,
      normal,
      mask: normal,
      maskReady: false,
      camera: null,
      ambient: `#${id("amb")}`,
      emphasis: items.length ? { sel: `#${id("idx0")}`, kind: "color" } : null,
      countUp: null,
      // 轨道充能：全场持续运动，天然是贯穿载体
      railFill: { sel: `#${id("fill")}`, vertical },
      supportsMedia: false,
    };
  },
};

/* ------------------------------------------------------------------ */
/* 族 6 — diagram：数据图解（趋势 / 拓扑 / 柱状）                        */
/* ------------------------------------------------------------------ */

const diagram = {
  id: "diagram",
  label: "图解",
  build(ctx) {
    const { id, content: c, params: p, frame, pal } = ctx;
    const safe = safeArea(ctx.aspect);
    const padL = Math.round(frame.width * safe.left);
    const padR = Math.round(frame.width * safe.right);
    const padT = Math.round(frame.height * safe.top);
    const padB = Math.round(frame.height * safe.bottom);
    const box = {
      x: padL,
      y: Math.round(frame.height * (1 - safe.bottom - p.chartH) - frame.height * 0.04),
      w: frame.width - padL - padR,
      h: Math.round(frame.height * p.chartH),
    };

    const series = c.series.length
      ? c.series
      : c.items.length
        ? c.items.filter((i) => Number.isFinite(i.value)).map((i) => i.value)
        : [18, 26, 22, 41, 36, 58, 74];

    let svgBody = "";
    const draws = [];
    const bars = [];
    let cursor = null;

    if (p.kind === "bars") {
      const items = (c.items.length ? c.items : series.map((v, i) => ({ label: `#${i + 1}`, value: v })))
        .filter((i) => Number.isFinite(i.value))
        .slice(0, 5);
      const b = barsSvg({ items, box, barVar: "var(--accent)", idPrefix: id("bar") });
      svgBody = b.svg;
      items.forEach((_, i) => bars.push({ sel: `#${id("bar")}-b${i}` }));
    } else if (p.kind === "topology" && series.length >= 2) {
      // 环状拓扑：把数值序列摆成环，相邻连线
      const cx = box.x + box.w / 2;
      const cy = box.y + box.h / 2;
      const rad = Math.min(box.w, box.h) * 0.42;
      const nodes = series.map((v, i) => {
        const a = (i / series.length) * Math.PI * 2 - Math.PI / 2;
        return { x: round(cx + Math.cos(a) * rad, 2), y: round(cy + Math.sin(a) * rad, 2), v };
      });
      const edges = nodes.map((_, i) => [i, (i + 1) % nodes.length]);
      const t = topologySvg({ nodes, edges, idPrefix: id("topo"), r: Math.round(Math.min(box.w, box.h) * 0.022) });
      svgBody = t.svg;
      edges.forEach((_, i) => draws.push({ sel: `#${id("topo")}-e${i}` }));
    } else {
      const pts = mapSeries(series, box);
      const t = trendSvg({ points: pts, box, strokeVar: "var(--accent)", id: id("trend") });
      svgBody = gridLines({ box, count: 4 }) + t.svg;
      draws.push({ sel: `#${id("trend")}` });
      // 游标沿着折线推进：起终点由数据决定（cx/cy 定位起点，GSAP 只补相对位移）
      const first = pts[0];
      const last = pts[pts.length - 1];
      cursor = { sel: `#${id("cursor")}`, dx: round(last.x - first.x, 2), dy: round(last.y - first.y, 2) };
      svgBody += `<circle id="${id("cursor")}" cx="${first.x}" cy="${first.y}" r="7" fill="var(--accent)" stroke="var(--bg)" stroke-width="3"/>`;
    }

    const lastVal = series[series.length - 1];

    const css = `
#${ctx.clipId} .dg{position:absolute;inset:0;}
#${ctx.clipId} .dg-head{position:absolute;left:${padL}px;top:${padT}px;width:${Math.round(frame.width * 0.72)}px;
  display:flex;flex-direction:column;gap:${Math.round(frame.height * 0.016)}px;}
#${ctx.clipId} .dg-readout{display:flex;align-items:baseline;gap:${Math.round(frame.width * 0.014)}px;}
#${ctx.clipId} .dg-readout .num{font-size:calc(var(--fs-num) * 0.56);}
#${ctx.clipId} .dg-axis{position:absolute;left:${padL}px;top:${Math.round(box.y + box.h + frame.height * 0.012)}px;
  display:flex;gap:14px;font-family:var(--font-label);font-size:var(--fs-label);color:var(--text-dim);letter-spacing:.1em;}
#${ctx.clipId} .amb{position:absolute;width:${Math.round(frame.width * 1.1)}px;height:${Math.round(frame.width * 0.8)}px;
  pointer-events:none;left:${p.ambSide > 0 ? Math.round(frame.width * 0.2) : -Math.round(frame.width * 0.4)}px;
  top:${Math.round(frame.height * 0.28)}px;
  background:radial-gradient(ellipse,${pal.accent}20,transparent 68%);}`;

    const head = [
      c.eyebrow ? `<div class="eyebrow rv" id="${id("eye")}">${esc(c.eyebrow)}</div>` : "",
      c.headline ? `<h2 class="heading rv" id="${id("head")}">${rich(c.headline)}</h2>` : "",
      c.kicker ? `<p class="sub rv" id="${id("kick")}">${rich(c.kicker)}</p>` : "",
    ].join("");

    const readout = c.stat
      ? `<div class="dg-readout"><span class="num rv" id="${id("num")}">0</span><span class="num-unit rv" id="${id("unit")}">${esc(c.stat.unit || c.unit || "")}</span></div>`
      : "";

    const html = [
      sceneOpen(),
      amb(id("amb"), ""),
      `<div class="dg">`,
      `<svg viewBox="0 0 ${frame.width} ${frame.height}" preserveAspectRatio="none"
        style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" data-layout-ignore>${svgBody}</svg>`,
      `<div class="dg-head">${head}${readout}</div>`,
      `<div class="dg-axis"><span>${esc(c.unit || "")}</span></div>`,
      `</div>`,
      `<div class="grain"></div>`,
      sceneClose(),
    ].join("");

    const normal = [];
    if (c.eyebrow) normal.push({ sel: `#${id("eye")}`, weight: "light" });
    if (c.headline) normal.push({ sel: `#${id("head")}`, weight: "heavy" });
    if (c.kicker) normal.push({ sel: `#${id("kick")}`, weight: "normal" });

    return {
      html,
      css,
      normal,
      mask: normal,
      maskReady: false,
      camera: null,
      ambient: `#${id("amb")}`,
      emphasis: c.headline && /\{\{/.test(c.headline) ? { sel: `#${ctx.clipId} .hl`, kind: "color" } : null,
      countUp: c.stat ? { sel: `#${id("num")}`, to: c.stat.value, decimals: c.stat.decimals || 0 } : null,
      draws,
      bars,
      cursor,
      supportsMedia: false,
    };
  },
};

/* ------------------------------------------------------------------ */
/* 族 7 — mosaic：网格罗列（图片 / 卡片）                                */
/* ------------------------------------------------------------------ */

const mosaic = {
  id: "mosaic",
  label: "网格",
  build(ctx) {
    const { id, content: c, params: p, frame, pal } = ctx;
    const safe = safeArea(ctx.aspect);
    const items = (c.items.length ? c.items : c.support.map((s) => ({ label: s }))).slice(0, p.cols * p.rows);
    const cols = Math.min(p.cols, Math.max(1, items.length));
    const rows = Math.max(1, Math.ceil(items.length / cols));
    const padL = Math.round(frame.width * safe.left);
    const padR = Math.round(frame.width * safe.right);
    const padT = Math.round(frame.height * safe.top);
    const padB = Math.round(frame.height * safe.bottom);
    const gridW = frame.width - padL - padR;
    const headH = Math.round(frame.height * (c.headline ? 0.14 : 0.05));
    const gridH = frame.height - padT - padB - headH;
    const gap = Math.round(Math.min(gridW / cols, gridH / rows) * p.gap);
    const cellW = Math.round((gridW - gap * (cols - 1)) / cols);
    const cellH = Math.round((gridH - gap * (rows - 1)) / rows);

    const cell = (it, i) => {
      const inner = it.media
        ? `<div class="media" id="${id("media" + i)}"><img src="${esc(it.media)}" alt=""></div><div class="grade"></div>`
        : `<div class="cell-fill" id="${id("media" + i)}"></div>`;
      return `
      <div class="cell" id="${id("cell" + i)}">
        ${inner}
        <div class="cell-meta">
          <div class="cell-label" id="${id("lbl" + i)}">${rich(it.label || "")}</div>
          ${it.body ? `<div class="cell-body" id="${id("body" + i)}">${rich(it.body)}</div>` : ""}
        </div>
      </div>`;
    };

    const css = `
#${ctx.clipId} .mos{position:absolute;inset:0;padding:${padT}px ${padR}px ${padB}px ${padL}px;
  display:flex;flex-direction:column;gap:${gap}px;}
#${ctx.clipId} .mos-head{display:flex;flex-direction:column;gap:${Math.round(frame.height * 0.012)}px;}
#${ctx.clipId} .grid{display:grid;grid-template-columns:repeat(${cols},${cellW}px);
  grid-auto-rows:${cellH}px;gap:${gap}px;}
#${ctx.clipId} .cell{position:relative;overflow:hidden;border-radius:var(--radius);background:var(--surface);}
#${ctx.clipId} .cell-fill{position:absolute;inset:0;
  background:linear-gradient(150deg,${pal.surface},${pal.bg});}
#${ctx.clipId} .cell .media{position:absolute;inset:0;}
#${ctx.clipId} .cell .media img{width:100%;height:100%;object-fit:cover;display:block;
  filter:saturate(.78) contrast(1.05) brightness(.86);}
#${ctx.clipId} .cell-meta{position:absolute;left:0;right:0;bottom:0;padding:${Math.round(cellH * 0.12)}px;
  display:flex;flex-direction:column;gap:4px;
  background:linear-gradient(0deg,color-mix(in srgb,var(--bg) 88%,transparent),transparent);}
#${ctx.clipId} .cell-label{font-family:var(--font-display);font-size:calc(var(--fs-heading) * 0.32);line-height:1.2;color:var(--text);}
#${ctx.clipId} .cell-body{font-family:var(--font-body);font-size:calc(var(--fs-body) * 0.86);color:var(--text-dim);}
#${ctx.clipId} .amb{position:absolute;width:${Math.round(frame.width * 0.9)}px;height:${Math.round(frame.width * 0.9)}px;
  border-radius:50%;pointer-events:none;left:${p.ambSide > 0 ? Math.round(frame.width * 0.4) : -Math.round(frame.width * 0.3)}px;
  top:-${Math.round(frame.height * 0.15)}px;
  background:radial-gradient(circle,${pal.accent}18,transparent 70%);}`;

    const head = [
      c.eyebrow ? `<div class="eyebrow rv" id="${id("eye")}">${esc(c.eyebrow)}</div>` : "",
      c.headline ? `<h2 class="heading rv" id="${id("head")}">${rich(c.headline)}</h2>` : "",
    ].join("");

    const html = [
      sceneOpen(),
      amb(id("amb"), ""),
      `<div class="mos">`,
      `<div class="mos-head">${head}</div>`,
      `<div class="grid">${items.map(cell).join("")}</div>`,
      `</div>`,
      `<div class="grain"></div>`,
      sceneClose(),
    ].join("");

    const normal = [];
    if (c.eyebrow) normal.push({ sel: `#${id("eye")}`, weight: "light" });
    if (c.headline) normal.push({ sel: `#${id("head")}`, weight: "heavy" });
    items.forEach((_, i) => normal.push({ sel: `#${id("cell" + i)}`, weight: "light" }));

    return {
      html,
      css,
      normal,
      mask: normal,
      maskReady: false,
      // 有图片时给第一格挂轻微运镜，避免整场只有入场
      camera: items.some((i) => i.media) ? `#${id("media0")} img` : null,
      ambient: `#${id("amb")}`,
      emphasis: items.length ? { sel: `#${id("lbl0")}`, kind: "color" } : null,
      countUp: null,
      supportsMedia: items.some((i) => i.media),
    };
  },
};

export const LAYOUTS = { anchor, split, stack, field, rail, diagram, mosaic };
export const LAYOUT_IDS = Object.keys(LAYOUTS);
