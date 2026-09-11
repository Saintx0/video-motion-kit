/**
 * type.mjs — 字体角色与字号阶梯。
 *
 * 两条硬约束来自真实返工：
 *  1. 字号下限按画幅分别设定（竖屏是手机上看的，"太小的字没人看得到"）；
 *  2. 渲染器只解析有 @font-face 声明的字体族 —— 每个命名字体都要 local() 声明，
 *     并以通用族（serif/sans-serif/monospace）兜底，保证任何机器都能渲染。
 *
 * 字号随密度 N 收缩，但**永不低于下限**——下限是生命线，密度只能在上限侧让步。
 */

import { TYPE_FLOORS, ASPECTS } from "./contract.mjs";
import { clamp } from "./rng.mjs";

/** 字体栈：每个具体族后面都跟通用族兜底。 */
export const FONT_STACKS = {
  sans: '"Inter","Helvetica Neue","PingFang SC","Microsoft YaHei",system-ui,sans-serif',
  serif: '"Source Han Serif SC","Noto Serif SC","Songti SC","SimSun",Georgia,serif',
  mono: '"JetBrains Mono",Consolas,"SF Mono","Courier New",monospace',
  condensed: '"Oswald","Arial Narrow","PingFang SC",sans-serif',
};

/** 需要写 @font-face 的具名族（通用族不需要）。 */
const DECLARED_FAMILIES = [
  "Inter",
  "Source Han Serif SC",
  "Noto Serif SC",
  "Songti SC",
  "JetBrains Mono",
  "Oswald",
  "PingFang SC",
  "Microsoft YaHei",
  "SimSun",
];

/**
 * 生成 @font-face 声明块。
 * 全部用 local()：不依赖网络、不依赖随包字体文件，装了就用、没装就落到兜底族。
 */
export function fontFaceCss() {
  return DECLARED_FAMILIES.map(
    (f) => `@font-face{font-family:"${f}";src:local("${f}");font-display:swap;}`,
  ).join("\n");
}

/**
 * 依据基因选字体角色。
 * 曲率低/质感粗 → 衬线或窄体，曲率高/质感细 → 无衬线几何体。
 */
export function fontRoles(genome) {
  const { R, T, C } = genome;
  const display = T > 0.55 ? "serif" : C > 0.7 && R > 0.5 ? "condensed" : "sans";
  return {
    display,
    body: "sans",
    num: R < 0.4 ? "mono" : "condensed",
    label: "sans",
  };
}

/**
 * 字号阶梯。base 与 density 决定整体大小，但每一项都被下限夹住。
 * @param {'portrait'|'landscape'|'square'} aspect
 * @param {number} density 0=大留白 → 1=高密度
 */
export function typeScale(aspect, density = 0.5) {
  const f = TYPE_FLOORS[aspect] || TYPE_FLOORS.portrait;
  const shrink = 1 - clamp(density, 0, 1) * 0.18; // 最多收 18%
  const at = (v, floor) => Math.max(floor, Math.round(v * shrink));
  const { width, height } = ASPECTS[aspect] || ASPECTS.portrait;
  const short = Math.min(width, height);

  return {
    hero: at(f.hero, f.heading),
    heading: at(f.heading, f.heading),
    sub: at(short * 0.042, f.body + 6),
    body: at(short * 0.032, f.body),
    label: at(short * 0.028, f.label),
    num: at(short * 0.16, f.hero),
    numUnit: at(short * 0.045, f.body),
    floors: f,
  };
}

/** 生成 CSS 自定义属性形式的字号与字体角色。 */
export function typeTokens(aspect, genome) {
  const roles = fontRoles(genome);
  const s = typeScale(aspect, genome.N);
  const lines = [
    `--font-display:${FONT_STACKS[roles.display]};`,
    `--font-body:${FONT_STACKS[roles.body]};`,
    `--font-num:${FONT_STACKS[roles.num]};`,
    `--font-label:${FONT_STACKS[roles.label]};`,
    `--fs-hero:${s.hero}px;`,
    `--fs-heading:${s.heading}px;`,
    `--fs-sub:${s.sub}px;`,
    `--fs-body:${s.body}px;`,
    `--fs-label:${s.label}px;`,
    `--fs-num:${s.num}px;`,
    `--fs-num-unit:${s.numUnit}px;`,
  ];
  return { css: lines.join(""), scale: s, roles };
}
