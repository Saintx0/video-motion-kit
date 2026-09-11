/**
 * kernel.test.mjs — 运行时自测。
 *
 * 旧库没有任何单元测试：它的"测试"是拿 7 部 example 跑门禁，
 * 而那些门禁里有两个是平凡通过、一个是永远 exit 0。
 * 这里给运行时本身建立可回归的断言。
 *
 * 运行：node test/kernel.test.mjs
 */

import { strict as assert } from "node:assert";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { loadPacks } from "../kit/planner/styles.mjs";
import { loadLedger } from "../kit/planner/ledger.mjs";
import { planFilm } from "../kit/planner/plan.mjs";
import { buildComposition } from "../kit/build.mjs";
import { verify, smokeEval } from "../kit/verify/invariants.mjs";
import { palette } from "../kit/core/tokens.mjs";
import { normalizeGenome } from "../kit/core/genome.mjs";
import { contrast } from "../kit/core/color.mjs";
import { diffDimensions, filmVector } from "../kit/planner/distance.mjs";
import { makeRng } from "../kit/core/rng.mjs";
import { checkContract } from "../kit/core/contract.mjs";
import { LAYOUT_IDS } from "../kit/layouts/index.mjs";
import { FORM_IDS, allowedLayouts } from "../kit/forms/index.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const packs = loadPacks();
const ledger = loadLedger();

let passed = 0;
let failed = 0;
const results = [];

function test(name, fn) {
  try {
    fn();
    passed++;
    results.push(["ok", name, ""]);
  } catch (e) {
    failed++;
    results.push(["fail", name, e.message]);
  }
}

/* ------------------------------------------------------------------ */
/* 1. 确定性随机                                                        */
/* ------------------------------------------------------------------ */

test("rng: 同 seed 产出同序列", () => {
  const a = makeRng("abc");
  const b = makeRng("abc");
  for (let i = 0; i < 50; i++) assert.equal(a.float(), b.float());
});

test("rng: derive 子流不受主流消耗影响", () => {
  const a = makeRng("xyz").derive("camera").float();
  const b = makeRng("xyz");
  for (let i = 0; i < 20; i++) b.float(); // 主流先消耗
  assert.equal(a, b.derive("camera").float());
});

test("rng: 不同 seed 产出不同序列", () => {
  assert.notEqual(makeRng("a").float(), makeRng("b").float());
});

/* ------------------------------------------------------------------ */
/* 2. 对比度由构造保证                                                   */
/* ------------------------------------------------------------------ */

test("contrast: 16 个风格包全部达标", () => {
  assert.ok(packs.length >= 16, `风格包不足：${packs.length}`);
  for (const pk of packs) {
    const p = palette(normalizeGenome(pk.dna), pk.hue, "complementary");
    for (const r of p.contrastReport) {
      assert.ok(r.ratio >= 4.5, `${pk.id} ${r.label} = ${r.ratio}`);
    }
  }
});

test("contrast: 广域扫描无死区（中明度带也不破）", () => {
  const rels = ["analogous", "complementary", "split", "triadic"];
  let worst = 99;
  let worstAt = "";
  for (let L = 0; L <= 1.0001; L += 0.05) {
    for (let C = 0; C <= 1.0001; C += 0.2) {
      for (const hue of [0, 45, 90, 135, 180, 225, 270, 315]) {
        const rel = rels[(Math.round(L * 20) + Math.round(C * 5) + hue / 45) % 4];
        const p = palette(normalizeGenome({ L, C, R: 0.5, T: 0.5, D: 0.5, G: 0.5, N: 0.5 }), hue, rel);
        for (const r of p.contrastReport) {
          if (r.ratio < worst) {
            worst = r.ratio;
            worstAt = `L=${L.toFixed(2)} C=${C.toFixed(1)} H=${hue} ${r.label}`;
          }
        }
      }
    }
  }
  assert.ok(worst >= 4.5, `最差对比度 ${worst.toFixed(2)} @ ${worstAt}`);
});

test("contrast: 自算值与 WCAG 公式一致", () => {
  assert.equal(Math.round(contrast("#000000", "#ffffff")), 21);
  assert.equal(Math.round(contrast("#ffffff", "#ffffff")), 1);
});

/* ------------------------------------------------------------------ */
/* 3. 形态 × 布局的约束关系                                             */
/* ------------------------------------------------------------------ */

test("forms: 每个形态都有合法布局（不会抽到空集）", () => {
  for (const f of FORM_IDS) {
    const legal = allowedLayouts(f, LAYOUT_IDS);
    assert.ok(legal.length > 0, `${f} 没有合法布局`);
  }
});

test("forms: 对比形态不会落到单元素布局", () => {
  const legal = allowedLayouts("compare", LAYOUT_IDS);
  assert.ok(!legal.includes("anchor"), "compare 不应允许 anchor");
});

/* ------------------------------------------------------------------ */
/* 4. 冒烟求值（拼接 bug 的兜底）                                        */
/* ------------------------------------------------------------------ */

const wrap = (js) => `<html><body><div id="root"></div><script>\n${js}\n</script></body></html>`;
const OK_JS = 'var tl = gsap.timeline({paused:true}); tl.fromTo("#a",{x:-104},{x:0,duration:1},0.2); window.__timelines["main"]=tl;';

test("smokeEval: 正常脚本通过", () => {
  assert.equal(smokeEval(wrap(OK_JS)).length, 0);
});

test("smokeEval: 未插值标识符被捕获", () => {
  const r = smokeEval(wrap('var tl = gsap.timeline({paused:true}); tl.fromTo("#a",{x:-6*dir},{x:0},0); window.__timelines["main"]=tl;'));
  assert.equal(r.length, 1, "应捕获 dir is not defined");
});

test("smokeEval: 语法错误被捕获", () => {
  assert.equal(smokeEval(wrap('var tl = gsap.timeline({paused:true}; window.__timelines["main"]=tl;')).length, 1);
});

test("smokeEval: 调用未定义函数被捕获", () => {
  assert.equal(smokeEval(wrap('var tl = gsap.timeline({paused:true}); tl.to(nope(1),{}); window.__timelines["main"]=tl;')).length, 1);
});

/* ------------------------------------------------------------------ */
/* 5. 端到端：规划 → 生成 → 自检                                        */
/* ------------------------------------------------------------------ */

const specA = {
  slug: "t-hardware",
  title: "硬件",
  brief: "硬件 发布会 科技 产品",
  aspect: "portrait",
  scenes: [
    { form: "statement", content: { eyebrow: "A", headline: "{{更冷的芯片}}", kicker: "功耗降低。" } },
    { form: "stat", content: { stat: { value: 43.2, unit: "TOPS", label: "端侧算力", decimals: 1 } } },
    { form: "compare", content: { sides: [{ heading: "上代", body: "18.6" }, { heading: "本代", body: "43.2" }] } },
    { form: "quote", content: { headline: "{{算力不该浪费在散热上。}}" } },
  ],
};

const specB = {
  slug: "t-tea",
  title: "茶事",
  brief: "美食 文化 手作 生活 东方",
  aspect: "landscape",
  scenes: [
    { form: "statement", content: { eyebrow: "霜降", headline: "{{水沸了三次}}", kicker: "一片叶子。" } },
    { form: "sequence", content: { items: [{ label: "萎凋" }, { label: "揉捻" }, { label: "焙火" }] } },
    { form: "compare", content: { sides: [{ heading: "盖碗", body: "鲜" }, { heading: "紫砂", body: "醇" }] } },
    { form: "quote", content: { headline: "{{慢，是唯一快得起来的方式。}}" } },
  ],
};

const planA = planFilm({ spec: specA, packs, ledger });
const builtA = buildComposition(planA);
const checkA = verify(planA, builtA);

test("e2e: 生成期不变量零错误", () => {
  assert.equal(checkA.errors.length, 0, checkA.errors.join(" | "));
});

test("e2e: 产出满足平台合成契约", () => {
  const issues = checkContract(builtA.html);
  assert.equal(issues.length, 0, issues.join(" | "));
});

test("e2e: 根元素时长与场景时间轴一致", () => {
  const m = builtA.html.match(/data-duration="([\d.]+)"/);
  assert.ok(m, "缺少 data-duration");
  assert.equal(Number(m[1]), planA.film.duration);
});

test("e2e: 每场 clip 都带 duration 且不超出片长", () => {
  const clips = builtA.html.match(/<div id="[^"]*" class="clip"[^>]*>/g) || [];
  assert.ok(clips.length >= 3, `clip 数量异常：${clips.length}`);
  for (const c of clips) {
    const s = Number(c.match(/data-start="([\d.]+)"/)[1]);
    const d = Number(c.match(/data-duration="([\d.]+)"/)[1]);
    assert.ok(Number.isFinite(s) && Number.isFinite(d), `clip 时间缺失: ${c}`);
    assert.ok(s + d <= planA.film.duration + 0.5, `clip 超出片长: ${s}+${d} > ${planA.film.duration}`);
  }
});

test("e2e: 接缝重叠被真实写进时间轴（相邻 clip 时间上有交叠）", () => {
  const clips = (builtA.html.match(/<div id="[^"]*" class="clip"[^>]*>/g) || []).map((c) => ({
    s: Number(c.match(/data-start="([\d.]+)"/)[1]),
    d: Number(c.match(/data-duration="([\d.]+)"/)[1]),
  }));
  const overlapping = clips.some((c, i) => i < clips.length - 1 && c.s + c.d > clips[i + 1].s);
  assert.ok(overlapping, "所有接缝都是硬切——接缝抽样没生效");
});

/* ------------------------------------------------------------------ */
/* 6. 确定性（同 spec 跑两次字节相同）                                   */
/* ------------------------------------------------------------------ */

test("determinism: 同 spec 两次生成字节相同", () => {
  const p2 = planFilm({ spec: specA, packs, ledger });
  const b2 = buildComposition(p2);
  assert.equal(b2.html.length, builtA.html.length, "长度不同");
  assert.ok(b2.html === builtA.html, "内容不同——存在非确定性来源");
});

test("determinism: 计划中不含 NaN / Infinity", () => {
  const bad = [];
  (function walk(v, path) {
    if (typeof v === "number") {
      if (!Number.isFinite(v)) bad.push(`${path}=${v}`);
      return;
    }
    if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${path}[${i}]`));
    if (v && typeof v === "object") return Object.entries(v).forEach(([k, x]) => walk(x, path ? `${path}.${k}` : k));
  })(planA, "");
  assert.equal(bad.length, 0, `非法数值: ${bad.join(", ")}`);
});

/* ------------------------------------------------------------------ */
/* 7. 反重复：两部不同的 brief 必须在结构上不同                           */
/* ------------------------------------------------------------------ */

test("diversity: 两个不同 brief 至少 6 维不同", () => {
  const working = { version: 2, entries: [...(ledger.entries || [])] };
  const pA = planFilm({ spec: specA, packs, ledger: working });
  working.entries.push({
    ...pA.film,
    slug: specA.slug,
    date: "2026-12-30",
    layouts: pA.scenes.map((s) => s.layout),
    entrances: [...new Set(pA.scenes.map((s) => s.motion.entrance))],
    cameras: [...new Set(pA.scenes.map((s) => s.motion.camera).filter(Boolean))],
    seams: [...new Set(pA.scenes.map((s) => s.seam?.kind).filter(Boolean))],
    forms: pA.scenes.map((s) => s.form),
  });
  const pB = planFilm({ spec: specB, packs, ledger: working });
  const d = diffDimensions(filmVector(pA), filmVector(pB));
  assert.ok(d.count >= 6, `只有 ${d.count}/${d.comparable} 维不同：\n` + d.rows.map((r) => `  ${r.different ? "≠" : "="} ${r.dim} ${r.note}`).join("\n"));
});

test("diversity: 同一 spec 不会被抽到与历史完全同款", () => {
  const d = planA.diversity;
  assert.ok(d, "缺少 diversity 报告");
  assert.ok(d.count >= d.minDiff, `差异 ${d.count} < ${d.minDiff}`);
});

test("diversity: 相邻场不会同布局", () => {
  for (let i = 1; i < planA.scenes.length; i++) {
    assert.notEqual(planA.scenes[i].layout, planA.scenes[i - 1].layout, `S${i + 1} 与 S${i} 同布局`);
  }
});

/* ------------------------------------------------------------------ */
/* 8. 内容校验：缺必需字段必须报错，而不是产出空壳片                       */
/* ------------------------------------------------------------------ */

test("validate: 缺 stat 的 stat 形态被拒绝", () => {
  assert.throws(
    () => planFilm({ spec: { slug: "bad", title: "bad", scenes: [{ form: "stat", content: { headline: "没有数字" } }] }, packs, ledger }),
    /缺少字段/,
  );
});

/* ------------------------------------------------------------------ */
/* 9. 布局族覆盖：每一族都必须能真的生成并通过自检                        */
/* ------------------------------------------------------------------ */

const LAYOUT_FIXTURES = {
  anchor: { form: "statement", content: { eyebrow: "E", headline: "{{标题}}", kicker: "副题", support: ["甲", "乙"] } },
  split: { form: "compare", content: { eyebrow: "对比", sides: [{ heading: "A", body: "甲方案" }, { heading: "B", body: "乙方案" }] } },
  stack: { form: "sequence", content: { eyebrow: "步骤", headline: "三步", items: [{ label: "一", body: "x" }, { label: "二", body: "y" }, { label: "三", body: "z" }] } },
  field: { form: "stat", content: { eyebrow: "数据", stat: { value: 432, unit: "TOPS", label: "{{算力}}", decimals: 0 }, kicker: "说明" } },
  rail: { form: "sequence", content: { eyebrow: "历程", headline: "演进", items: [{ label: "起点", body: "a" }, { label: "转折", body: "b" }, { label: "现在", body: "c" }] } },
  diagram: { form: "trend", content: { eyebrow: "趋势", headline: "{{增长}}", series: [12, 28, 22, 45, 38, 62, 74] } },
  mosaic: { form: "gallery", content: { eyebrow: "画廊", headline: "四件", items: [{ label: "一" }, { label: "二" }, { label: "三" }, { label: "四" }] } },
};

for (const layoutId of LAYOUT_IDS) {
  const fx = LAYOUT_FIXTURES[layoutId];
  test(`layout: ${layoutId} 可生成且自检通过`, () => {
    assert.ok(fx, `缺少 ${layoutId} 的测试夹具`);
    const spec = {
      slug: `t-${layoutId}`,
      title: layoutId,
      brief: "测试",
      aspect: layoutId === "mosaic" || layoutId === "rail" ? "landscape" : "portrait",
      scenes: [
        { ...fx, layout: layoutId },
        { form: "quote", content: { headline: "{{收尾。}}" }, layout: "anchor" },
      ],
    };
    const plan = planFilm({ spec, packs, ledger });
    assert.equal(plan.scenes[0].layout, layoutId, `布局建议未被采纳（fallback 到 ${plan.scenes[0].layout}）`);
    const built = buildComposition(plan);
    const check = verify(plan, built);
    assert.equal(check.errors.length, 0, check.errors.join(" | "));
    assert.ok(built.html.includes(`class="clip"`), "缺少 clip");
  });
}

for (const kind of ["trend", "topology", "bars"]) {
  test(`diagram: ${kind} 图解可生成`, () => {
    const spec = {
      slug: `t-dg-${kind}`,
      title: kind,
      aspect: "landscape",
      scenes: [
        {
          form: "trend",
          layout: "diagram",
          content: { eyebrow: "图解", headline: "{{数据}}", series: [10, 34, 22, 48, 61], items: [{ label: "甲", value: 10 }, { label: "乙", value: 34 }] },
        },
      ],
    };
    const plan = planFilm({ spec, packs, ledger });
    plan.scenes[0].params.kind = kind; // 直接注入以覆盖三个分支
    const built = buildComposition(plan);
    const check = verify(plan, built);
    assert.equal(check.errors.length, 0, check.errors.join(" | "));
    assert.ok(built.html.includes("<svg"), `${kind} 未产出 SVG`);
  });
}

test("standalone: 开启独立播放驱动后仍可生成且自检通过", () => {
  const spec = { ...specA, slug: "t-standalone", standalone: true };
  const plan = planFilm({ spec, packs, ledger });
  const built = buildComposition(plan);
  const check = verify(plan, built);
  assert.equal(check.errors.length, 0, check.errors.join(" | "));
  assert.ok(built.html.includes("initStandaloneBrowserRunner"), "未注入独立播放驱动");
});

test("standalone: 默认关闭（不遮挡 Studio）", () => {
  assert.ok(!builtA.html.includes("initStandaloneBrowserRunner"), "默认不应注入播放层");
});

/* ------------------------------------------------------------------ */

const line = "─".repeat(70);
console.log("");
console.log("  kit 自测");
console.log("  " + line);
for (const [state, name, msg] of results) {
  const tag = state === "ok" ? "\x1b[32m✓\x1b[0m" : "\x1b[31m✗\x1b[0m";
  console.log(`   ${tag} ${name}`);
  if (msg) console.log(`      \x1b[31m${msg.split("\n").join("\n      ")}\x1b[0m`);
}
console.log("  " + line);
console.log(`  ${passed} 通过 / ${failed} 失败`);
console.log("");
process.exit(failed === 0 ? 0 : 1);
