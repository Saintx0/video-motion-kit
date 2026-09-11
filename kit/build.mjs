/**
 * build.mjs — 计划 → 合成 HTML。运行时的组装环节。
 *
 * 分工很干净：
 *   布局族说"有什么、在哪"，规划器说"用什么参数"，本文件说"怎么动、怎么接"，
 *   emit 说"怎么落成 HTML"。
 */

import { renderDocument, sceneClip } from "./core/emit.mjs";
import { baseCss } from "./core/layers.mjs";
import { tokenCss, palette } from "./core/tokens.mjs";
import { fontFaceCss } from "./core/type.mjs";
import { ASPECTS, sid } from "./core/contract.mjs";
import { round } from "./core/rng.mjs";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { standaloneRunnerJs } from "./core/standalone.mjs";

/** 确定性 canvas 运行时源码（用到时才内联进产物）。 */
const CANVAS_RUNTIME_PATH = join(dirname(fileURLToPath(import.meta.url)), "graphics", "canvas-runtime.js");
import { LAYOUTS } from "./layouts/index.mjs";
import { entrance } from "./motion/entrance.mjs";
import { camera } from "./motion/camera.mjs";
import { ambient } from "./motion/ambient.mjs";
import { emphasize, ruleDraw, countUp } from "./motion/emphasis.mjs";
import { seam } from "./seams/index.mjs";

/** 每个承运载体的实现。 */
const CARRIERS = {
  "progress-rail": {
    css: `.carrier-rail{position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--rule);z-index:3;}
.carrier-fill{position:absolute;inset:0;background:var(--accent);transform-origin:top center;}`,
    html: (slug) => `<div class="carrier-rail"><div class="carrier-fill" id="${slug}-carrier"></div></div>`,
    js: (slug, dur) => `tl.fromTo("#${slug}-carrier",{scaleY:0},{scaleY:1,duration:${dur},ease:"none"},0);`,
    hueShiftPerScene: 0,
  },
  "camera-language": {
    css: "",
    html: () => "",
    js: () => "",
    hueShiftPerScene: 0,
    sameCameraDir: true,
  },
  "color-narrative": {
    css: "",
    html: () => "",
    js: () => "",
    hueShiftPerScene: 26,
  },
  "symbol-recur": {
    css: `.carrier-dot{position:absolute;width:14px;height:14px;border-radius:50%;background:var(--accent);z-index:3;}`,
    html: () => "",
    js: () => "",
    hueShiftPerScene: 0,
    perSceneMark: true,
  },
};

/**
 * 参与重叠接缝的场景，其入场文字块会被标上 data-layout-allow-overlap。
 *
 * 为什么必须这么做：接缝的实现方式就是让相邻两个 clip 在时间上重叠（双场同渲做交叉淡化）。
 * 落在这段窗口里的文字，几何上必然与上一场的文字重叠——这是**刻意的分层**，
 * 不是排版事故。平台为此提供了 data-layout-allow-overlap 这个逃生舱，
 * 并明确建议"在构造时就标记，而不是等 check 报出来再补"。
 *
 * 范围刻意收窄到**入场目标元素**（真正参与动画的那几块文字），
 * 而不是整个场景/根容器——后者会连带关掉与该场景无关的碰撞审计。
 */
function markSeamLayering(html, built, scene) {
  if (!scene.seam || scene.seam.kind === "cut") return html;
  const ids = new Set(
    [...built.normal, ...(built.mask || [])]
      .map((t) => t.sel)
      .filter((s) => s.startsWith("#") && !s.includes(" "))
      .map((s) => s.slice(1)),
  );
  let out = html;
  for (const id of ids) {
    // 只在元素自己的开标签上注入一次，且只在还没有该属性时注入
    const re = new RegExp(`(<[a-z0-9]+)([^>]*\\bid="${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}")`);
    out = out.replace(re, (m, tag, rest) =>
      rest.includes("data-layout-allow-overlap") ? m : `${tag} data-layout-allow-overlap${rest}`,
    );
  }
  return out;
}

/**
 * @param {object} plan planFilm() 的产物
 * @returns {{ html:string, report:object }}
 */
export function buildComposition(plan) {
  const { film, scenes } = plan;
  const aspect = film.aspect;
  const frame = ASPECTS[aspect] || ASPECTS.portrait;
  const basePal = palette(film.genome, film.hue, film.hueRelation);
  const token = tokenCss(basePal, aspect, film.genome);
  const carrier = CARRIERS[film.carrier] || CARRIERS["progress-rail"];

  const clips = [];
  const sceneCss = [];
  const js = [];
  const contrastPairs = [...basePal.contrastReport];

  scenes.forEach((scene) => {
    const clipId = sid(film.slug, scene.index);
    // 色彩叙事载体：逐场色相偏移，零新增元素即可形成贯穿线索
    const shift = carrier.hueShiftPerScene * scene.index;
    const pal = shift ? palette(film.genome, (film.hue + shift) % 360, film.hueRelation) : basePal;

    const ctx = {
      id: (part) => `${clipId}-${part}`,
      clipId,
      content: scene.content,
      params: { ...scene.params, maskRise: scene.motion.entrance === "maskRise" },
      frame,
      aspect,
      pal,
      genome: film.genome,
      typeScale: token.type.scale,
    };

    const built = LAYOUTS[scene.layout].build(ctx);
    sceneCss.push(built.css);

    const D = scene.clipDuration;
    const T0 = scene.start;
    const lead = 0.28;

    /* --- 入场 --- */
    // 布局没产出 .msk>.ch 结构时，maskRise 会 tween 到不存在的元素上 → 静默退化为 waterfall。
    // 这是"布局声明能力、动效据此选择"的具体体现，而不是让动效去猜。
    const kind = scene.motion.entrance === "maskRise" && !built.maskReady ? "waterfall" : scene.motion.entrance;
    let targets = kind === "maskRise" ? built.mask : built.normal;
    // count-up 自己负责数字的显形，避免与入场 tween 抢同一个 autoAlpha
    if (built.countUp) targets = targets.filter((t) => t.sel !== built.countUp.sel);
    const gap = round(Math.min(0.09, 0.4 / Math.max(1, targets.length)), 3);
    if (targets.length) {
      js.push(entrance(kind, targets, {
        start: round(T0 + lead, 3),
        gap,
        ease: token.personality.entryEase,
      }));
    }

    /* --- 运镜（照片/图形层），全场持续 --- */
    if (built.camera) {
      const dir = carrier.sameCameraDir ? 1 : scene.cameraDir;
      js.push(camera(built.camera, {
        start: T0,
        duration: round(D, 3),
        type: scene.motion.camera,
        dir,
        amount: token.personality.cameraScale,
      }));
    }

    /* --- 环境层 ambient（预算 #3：hold 期不出现死帧） --- */
    if (built.ambient) {
      js.push(ambient(built.ambient, {
        start: T0,
        duration: round(D, 3),
        kind: scene.motion.ambient,
        amount: 26 + film.genome.D * 34,
        dir: scene.ambientDir,
      }));
    }

    /* --- 数字 count-up（配 reveal 与落定 tick） --- */
    if (built.countUp) {
      const stat = scene.content.stat;
      js.push(countUp(built.countUp.sel, 0, built.countUp.to, {
        start: round(T0 + lead + 0.25, 3),
        duration: 1.1,
        decimals: built.countUp.decimals,
      }));
      if (stat && stat.unit) js.push(`tl.set("#${clipId}-unit",{autoAlpha:1},${round(T0 + lead + 0.35, 3)});`);
    }

    /* --- 图解族：路径 draw-on / 柱状生长 / 游标推进 / 轨道充能 --- */
    // 这几项是「场内持续运动」在抽象题材上的等价物：
    // 没有照片可推镜时，让图形自己长出来、让游标自己走完。
    if (built.draws?.length) {
      built.draws.forEach((d, i) => {
        js.push(`tl.to("${d.sel}",{strokeDashoffset:0,duration:0.9,ease:"power2.inOut"},${round(T0 + lead + 0.2 + i * 0.1, 3)});`);
      });
    }
    if (built.bars?.length) {
      built.bars.forEach((b, i) => {
        js.push(
          `tl.fromTo("${b.sel}",{scaleX:0},{scaleX:1,duration:0.55,ease:"power3.out",transformOrigin:"left center",immediateRender:false},${round(T0 + lead + 0.15 + i * 0.09, 3)});`,
        );
      });
    }
    if (built.cursor) {
      js.push(
        `tl.fromTo("${built.cursor.sel}",{x:0,y:0},{x:${built.cursor.dx},y:${built.cursor.dy},duration:${round(D * 0.52, 2)},ease:"power1.inOut",immediateRender:false},${round(T0 + lead + 0.3, 3)});`,
      );
    }
    if (built.railFill) {
      const axis = built.railFill.vertical ? "scaleY" : "scaleX";
      js.push(
        `tl.fromTo("${built.railFill.sel}",{${axis}:0},{${axis}:1,duration:${round(D * 0.82, 2)},ease:"none",immediateRender:false},${round(T0 + lead, 3)});`,
      );
    }

    /* --- 确定性 canvas 氛围层（可选）--- */
    // 位置在 .scene 的最底层：它是氛围，不是内容。
    // 驱动方式是"把时间轴时刻喂给纯函数 draw(t)"——seek/回退后逐帧像素一致，
    // 所以它敢进渲染管线（内部累加状态或 Math.random 的 canvas 一律禁止）。
    if (scene.params.canvas && scene.params.canvas !== "none") {
      const fxId = `${clipId}-fx`;
      built.html = built.html.replace(
        '<div class="scene">',
        `<div class="scene"><canvas class="fx" id="${fxId}" data-layout-ignore></canvas>`,
      );
      const seed = 7 + scene.index * 13;
      const opts = scene.params.canvas === "particles"
        ? `{seed:${seed},count:${Math.round(60 + film.genome.N * 50)},color:"${pal.accent}66",dpr:2}`
        : `{seed:${seed},lines:${Math.round(16 + film.genome.C * 12)},color:"${pal.accent}55",dpr:2}`;
      js.push(`var _fx${scene.index} = CanvasKit.${scene.params.canvas}(document.getElementById("${fxId}"),${opts});`);
      js.push(`var _fxt${scene.index} = { t: 0 };`);
      js.push(
        `tl.to(_fxt${scene.index},{t:${round(D + 0.5, 3)},duration:${round(D + 0.5, 3)},ease:"none",onUpdate:function(){_fx${scene.index}.draw(_fxt${scene.index}.t);}},${T0});`,
      );
    }

    /* --- 强调（预算 #5：≥1 处强调，落定帧触发） --- */
    if (built.emphasis) {
      const at = round(T0 + D * 0.62, 3);
      js.push(emphasize(built.emphasis.sel, { start: at, accent: pal.accentText }));
      const ruleSel = `#${clipId}-rule`;
      if (built.normal.some((t) => t.sel === ruleSel)) {
        js.push(ruleDraw(ruleSel, { start: round(at + 0.05, 3) }));
      }
    }

    /* --- 贯穿载体的场次级标记 --- */
    if (carrier.perSceneMark) {
      const mx = [16, 78, 34, 62][scene.index % 4];
      const my = [22, 64, 82, 38][scene.index % 4];
      built.html = `<div class="carrier-dot" data-layout-ignore style="left:${mx}%;top:${my}%;"></div>` + built.html;
    }

    clips.push(
      sceneClip({
        id: clipId,
        start: round(T0, 3),
        duration: round(D, 3),
        // 每场一条独立 lane：Studio 时间轴可读，也避免 lint 的 timeline_track_too_dense
        trackIndex: scene.index + 1,
        inner: markSeamLayering(built.html, built, scene),
      }),
    );

    /* --- 接缝（两场重叠 s 秒，速度匹配的出入场） --- */
    if (scene.seam && scene.seam.kind !== "cut" && scene.index < scenes.length - 1) {
      js.push(seam({
        kind: scene.seam.kind,
        outSel: `#${clipId} > .scene`,
        inSel: `#${sid(film.slug, scene.index + 1)} > .scene`,
        at: round(T0 + scene.netDuration, 3),
        dur: scene.seam.overlap,
        dir: scene.cameraDir,
        travel: token.personality.travel,
      }));
    }
  });

  /* --- 贯穿载体 --- */
  const carrierHtml = carrier.html(film.slug);
  if (carrier.js) js.push(carrier.js(film.slug, film.duration));

  // 只在真有场景用到 canvas 时才把运行时内联进产物
  const usesCanvas = scenes.some((s) => s.params.canvas && s.params.canvas !== "none");
  const inlineRuntime = usesCanvas ? readFileSync(CANVAS_RUNTIME_PATH, "utf8") : "";

  // 独立浏览器播放驱动（可选）：让双击 index.html 也能播
  if (plan.film.standalone) js.push(standaloneRunnerJs());

  const html = renderDocument({
    title: film.title,
    frame,
    duration: film.duration,
    fps: film.fps,
    fontFaceText: fontFaceCss(),
    tokenCssText: token.css,
    baseCssText: baseCss(basePal, frame) + "\n" + carrier.css,
    sceneCssText: sceneCss.join("\n"),
    clips: carrierHtml ? [carrierHtml, ...clips] : clips,
    timelineJs: js.join("\n"),
    inlineRuntime,
  });

  return {
    html,
    report: {
      film,
      contrastPairs,
      sceneCount: scenes.length,
      duration: film.duration,
      jsLines: js.length,
    },
  };
}
