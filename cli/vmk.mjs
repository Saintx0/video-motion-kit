#!/usr/bin/env node
/**
 * vmk — video-motion-kit 命令行入口。
 *
 * 与旧库 17 个各自为政的脚本不同，这里只有 5 个子命令，
 * 全部走同一套运行时（不会出现"某个脚本永远 exit 0"或"某个检查平凡通过"）。
 *
 *   vmk new <slug>       生成一份 spec（Agent 写内容，不写结构）
 *   vmk build <spec>     规划 + 生成 index.html
 *   vmk verify <spec>    生成期不变量自检（契约/对比度/反呆板/反重复）
 *   vmk demo             两部不同 brief 的成片 + 差异报告（验收用）
 *   vmk ledger           查看风格账本（反重复的历史）
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

import { loadPacks } from "../kit/planner/styles.mjs";
import { loadLedger, recent, ledgerPath } from "../kit/planner/ledger.mjs";
import { planFilm } from "../kit/planner/plan.mjs";
import { buildComposition } from "../kit/build.mjs";
import { verify } from "../kit/verify/invariants.mjs";
import { diffDimensions, filmVector } from "../kit/planner/distance.mjs";
import { buildSrt, buildEditNotes } from "../kit/delivery.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));

/* ------------------------------------------------------------------ */
/* 小工具                                                              */
/* ------------------------------------------------------------------ */

const argv = process.argv.slice(2);
const cmd = argv[0];
const rest = argv.slice(1);
const flag = (name, def = null) => {
  const i = rest.indexOf(name);
  return i >= 0 && rest[i + 1] !== undefined && !rest[i + 1].startsWith("--") ? rest[i + 1] : def;
};
const has = (name) => rest.includes(name);
const positional = rest.filter((a, i) => !a.startsWith("--") && !(i > 0 && rest[i - 1].startsWith("--") && !rest[i - 1].includes("=")));

const C = {
  dim: (s) => `\x1b[2m${s}\x1b[0m`,
  b: (s) => `\x1b[1m${s}\x1b[0m`,
  g: (s) => `\x1b[32m${s}\x1b[0m`,
  y: (s) => `\x1b[33m${s}\x1b[0m`,
  r: (s) => `\x1b[31m${s}\x1b[0m`,
  c: (s) => `\x1b[36m${s}\x1b[0m`,
};

function loadSpec(p) {
  const abs = resolve(p);
  const file = existsSync(abs) && abs.endsWith(".json") ? abs : join(abs, "spec.json");
  if (!existsSync(file)) {
    console.error(C.r(`找不到 spec：${file}`));
    process.exit(2);
  }
  return { spec: JSON.parse(readFileSync(file, "utf8")), dir: dirname(file) };
}

function runPipeline(spec, { quiet = false } = {}) {
  const packs = loadPacks();
  const ledger = loadLedger();
  const plan = planFilm({ spec, packs, ledger });
  const built = buildComposition(plan);
  const check = verify(plan, built);
  if (!quiet) printReport(plan, built, check);
  return { plan, built, check };
}

function printReport(plan, built, check) {
  const f = plan.film;
  console.log("");
  console.log(C.b(`  ${f.title}`) + C.dim(`  (${f.slug})`));
  console.log(C.dim("  " + "─".repeat(64)));
  for (const n of check.notes) console.log("  " + C.dim("·") + " " + n);
  console.log("");
  console.log("  " + C.b("场次计划"));
  plan.scenes.forEach((s, i) => {
    console.log(
      `   ${C.c("S" + (i + 1))} ${String(s.start).padStart(5)}s +${String(s.netDuration).padStart(4)}s  ` +
        `${s.layout.padEnd(7)} ${s.form.padEnd(9)} ` +
        C.dim(`${s.motion.entrance}/${s.motion.camera || "无运镜"}/${s.motion.ambient}`) +
        (s.seam && s.seam.kind !== "cut" ? C.dim(`  ⇢${s.seam.kind}(${s.seam.overlap}s)`) : ""),
    );
  });
  console.log("");
  if (check.errors.length) {
    console.log("  " + C.r(`✗ ${check.errors.length} 个错误`));
    check.errors.forEach((e) => console.log("    " + C.r("✗") + " " + e));
  } else {
    console.log("  " + C.g("✓ 生成期不变量全部通过"));
  }
  if (check.warnings.length) {
    check.warnings.forEach((w) => console.log("    " + C.y("!") + " " + w));
  }
  console.log("");
}

/* ------------------------------------------------------------------ */
/* 命令实现                                                            */
/* ------------------------------------------------------------------ */

function templateSpec(slug, brief, aspect, sceneCount) {
  const scenes = [
    {
      form: "statement",
      content: {
        eyebrow: "开场",
        headline: `{{${brief || "核心主张"}}}`,
        kicker: "一句话把观众钉在屏幕上。",
        support: ["支撑点一", "支撑点二"],
      },
    },
    {
      form: "stat",
      content: {
        eyebrow: "关键数据",
        stat: { value: 23771, unit: "座", label: "{{一个必须被记住的数字}}", decimals: 0 },
        kicker: "数字是主角，必须有图形容器。",
      },
    },
    {
      form: "compare",
      content: {
        eyebrow: "对比",
        headline: "两种做法",
        sides: [
          { heading: "做法 A", body: "先写结构，再填内容。" },
          { heading: "做法 B", body: "先抄模板，再改颜色。" },
        ],
      },
    },
    {
      form: "sequence",
      content: {
        eyebrow: "怎么做",
        headline: "三步落地",
        items: [
          { label: "写 spec", body: "只描述内容与意图。" },
          { label: "跑 vmk build", body: "结构由运行时生成。" },
          { label: "过门禁", body: "契约/对比度/反呆板一次过。" },
        ],
      },
    },
    {
      form: "quote",
      content: {
        headline: "{{好片子不是拼出来的，是长出来的。}}",
        kicker: "收尾金句",
      },
    },
  ];
  return {
    slug,
    title: brief || slug,
    brief: brief || "",
    aspect: aspect || "portrait",
    fps: 30,
    scenes: scenes.slice(0, Math.max(3, Math.min(sceneCount || 4, 5))),
  };
}

function cmdNew() {
  const slug = positional[0];
  if (!slug) {
    console.error("用法: vmk new <slug> [--brief \"题材\"] [--aspect portrait|landscape] [--scenes N] [--out DIR]");
    process.exit(2);
  }
  const brief = flag("--brief", "");
  const aspect = flag("--aspect", "portrait");
  const scenes = Number(flag("--scenes", "4"));
  const out = resolve(flag("--out", process.cwd()));
  const dir = join(out, slug);
  mkdirSync(join(dir, "assets"), { recursive: true });
  const spec = templateSpec(slug, brief, aspect, scenes);
  writeFileSync(join(dir, "spec.json"), JSON.stringify(spec, null, 2), "utf8");
  console.log(C.g("✓") + ` 已生成 ${C.b(join(dir, "spec.json"))}`);
  console.log(C.dim(`  素材放 ${join(dir, "assets")}，在 spec 里用 "media": "assets/xxx.jpg" 引用`));
  console.log(C.dim("  下一步：编辑 spec.json 的内容字段（只写内容，不写结构），然后 `vmk build " + slug + "`"));
}

/**
 * 素材校验：产物引用的本地资源必须真实存在。
 * 缺图在浏览器里只表现为一块空白，肉眼很容易漏过去——所以在生成期就报错。
 */
function checkAssets(html, dir) {
  const refs = [...html.matchAll(/src="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((s) => !/^(https?:)?\/\//.test(s) && !s.startsWith("data:"));
  const missing = [...new Set(refs)].filter((r) => !existsSync(join(dir, r)));
  return { refs: [...new Set(refs)], missing };
}

function cmdBuild() {
  const target = positional[0];
  if (!target) {
    console.error("用法: vmk build <spec.json|项目目录>");
    process.exit(2);
  }
  const { spec, dir } = loadSpec(target);
  const { built, check } = runPipeline(spec);
  const outFile = join(dir, "index.html");
  writeFileSync(outFile, built.html, "utf8");
  console.log(`  ${C.g("✓")} 已写出 ${C.b(outFile)}  ${C.dim(`(${(built.html.length / 1024).toFixed(1)} KB)`)}`);

  const assets = checkAssets(built.html, dir);
  if (assets.refs.length) {
    if (assets.missing.length) {
      console.log(`  ${C.r("✗")} 缺少 ${assets.missing.length} 个素材文件：`);
      assets.missing.forEach((m) => console.log(`      ${C.r(m)}`));
    } else {
      console.log(C.dim(`  素材 ${assets.refs.length} 个，全部存在`));
    }
  }

  console.log(C.dim(`  预览: npx hyperframes check "${dir}"   ·   渲染: npx hyperframes render "${dir}" -o renders/final.mp4`));
  if (check.errors.length || assets.missing.length) process.exit(1);
}

function cmdVerify() {
  const target = positional[0];
  if (!target) {
    console.error("用法: vmk verify <spec.json|项目目录>");
    process.exit(2);
  }
  const { spec } = loadSpec(target);
  const { check } = runPipeline(spec);
  console.log("");
  if (check.errors.length) {
    console.log(C.r(`✗ ${check.errors.length} 个错误`));
    process.exit(1);
  }
  console.log(C.g("✓ 全部通过") + C.dim(check.warnings.length ? `（${check.warnings.length} 条警告）` : ""));
}

function cmdDelivery() {
  const target = positional[0];
  if (!target) {
    console.error("用法: vmk delivery <spec.json|项目目录> [--out <delivery目录>]");
    process.exit(2);
  }
  const { spec, dir } = loadSpec(target);
  const { plan, built } = runPipeline(spec, { quiet: true });
  const outDir = resolve(flag("--out", join(dir, "delivery")));
  mkdirSync(outDir, { recursive: true });
  const srt = join(outDir, "subtitles.srt");
  const notes = join(outDir, "edit-notes.md");
  writeFileSync(srt, buildSrt(plan), "utf8");
  writeFileSync(notes, buildEditNotes(plan, built), "utf8");
  console.log(C.g("✓") + ` 已生成 ${C.b(srt)}（${plan.scenes.length} 条）`);
  console.log(C.g("✓") + ` 已生成 ${C.b(notes)}`);
  console.log(C.dim("  这是画面轨 → 成片的交接物；最终配音字幕以配音稿为准。"));
}

function cmdBeats() {
  const bpm = Number(flag("--bpm", "0"));
  const dur = Number(flag("--dur", "0"));
  if (!bpm || !dur) {
    console.error("用法: vmk beats --bpm <N> --dur <秒> [--offset 0.2] [--div 1|2|4] [--scenes N]");
    process.exit(2);
  }
  const args = rest.filter((a) => a !== "--beats");
  const r = spawnSync(process.execPath, [join(HERE, "..", "kit", "audio", "beat-grid.mjs"), ...args], { stdio: "inherit" });
  process.exit(r.status ?? 1);
}

function cmdBpm() {
  const r = spawnSync(process.execPath, [join(HERE, "..", "kit", "audio", "bpm.mjs"), ...rest], { stdio: "inherit" });
  process.exit(r.status ?? 1);
}

function cmdLedger() {
  const led = loadLedger();
  const entries = recent(led, Number(flag("--last", "8")));
  console.log("");
  console.log(C.b("  风格账本") + C.dim(`  ${ledgerPath()}`));
  console.log(C.dim("  " + "─".repeat(64)));
  entries.forEach((e) => {
    console.log(`  ${C.c(String(e.date || "—"))}  ${String(e.slug).padEnd(30)} ${C.dim(`${e.family}/${e.variant}  H${e.hue}  ${e.aspect}`)}`);
    console.log(C.dim(`             布局[${(e.layouts || []).join(", ")}]  载体 ${e.carrier || "—"}  节奏 ${e.rhythm || "—"}`));
  });
  console.log("");
  console.log(C.dim(`  共 ${(led.entries || []).length} 条。规划器读它来避开近期用过的手法。`));
  console.log("");
}

function cmdDemo() {
  const out = resolve(flag("--out", join(HERE, "..", "demo-out")));
  const packs = loadPacks();
  const ledger = loadLedger();

  const demos = [
    {
      slug: "demo-hardware-launch",
      title: "曜石硬件发布",
      brief: "硬件 发布会 产品 空间 高端 科技",
      aspect: "portrait",
      fps: 30,
      scenes: [
        { form: "statement", content: { eyebrow: "秋季发布", headline: "{{一块更冷的芯片}}", kicker: "把功耗压到上一代的 62%。" } },
        { form: "stat", content: { eyebrow: "性能", stat: { value: 43.2, unit: "TOPS", label: "{{端侧算力}}", decimals: 1 }, kicker: "不需要联网的推理。" } },
        { form: "compare", content: { eyebrow: "对比", sides: [{ heading: "上一代", body: "18.6 TOPS / 12W" }, { heading: "本代", body: "43.2 TOPS / 7.4W" }] } },
        { form: "quote", content: { headline: "{{算力应该被浪费在体验上，不是散热上。}}", kicker: "工程团队" } },
      ],
    },
    {
      slug: "demo-tea-ritual",
      title: "茶事",
      brief: "美食 文化 手作 情感 生活 茶 东方",
      aspect: "landscape",
      fps: 30,
      scenes: [
        { form: "statement", content: { eyebrow: "霜降", headline: "{{水沸了三次，茶才醒}}", kicker: "一片叶子要走完一整个秋天。" } },
        { form: "sequence", content: { eyebrow: "工序", headline: "萎凋 · 揉捻 · 焙火", items: [{ label: "萎凋", body: "散掉七成水汽。" }, { label: "揉捻", body: "把汁水逼到叶面。" }, { label: "焙火", body: "用余温封住香气。" }] } },
        { form: "compare", content: { eyebrow: "两种喝法", sides: [{ heading: "盖碗", body: "快出汤，喝的是鲜。" }, { heading: "紫砂", body: "闷得住，喝的是醇。" }] } },
        { form: "quote", content: { headline: "{{慢，是唯一快得起来的方式。}}", kicker: "手记" } },
      ],
    },
  ];

  // 关键：每生成一部，就把它当作"历史"喂给下一部。
  // 真实使用中账本会自然累积；demo 里必须模拟这一点，否则「第二部只跟旧账本比」
  // 会掩盖真正要验证的东西——**同一批生成的两部片彼此是否不同**。
  const working = { version: 2, entries: [...(ledger.entries || [])] };
  const results = [];
  let day = 30;
  for (const spec of demos) {
    const plan = planFilm({ spec, packs, ledger: working });
    const built = buildComposition(plan);
    const check = verify(plan, built);
    const dir = join(out, spec.slug);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "spec.json"), JSON.stringify(spec, null, 2), "utf8");
    writeFileSync(join(dir, "index.html"), built.html, "utf8");
    printReport(plan, built, check);
    results.push({ spec, plan, built, check, dir });

    working.entries.push({
      ...plan.film,
      slug: spec.slug,
      date: `2026-12-${day++}`,
      layouts: plan.scenes.map((s) => s.layout),
      entrances: [...new Set(plan.scenes.map((s) => s.motion.entrance))],
      cameras: [...new Set(plan.scenes.map((s) => s.motion.camera).filter(Boolean))],
      seams: [...new Set(plan.scenes.map((s) => s.seam?.kind).filter(Boolean))],
      forms: plan.scenes.map((s) => s.form),
      source: "demo",
    });
  }

  /* --- 差异报告：两部片到底哪里不一样 --- */
  console.log(C.b("  差异报告") + C.dim("  （反过拟合的验收：两部片必须在多个维度上真正不同）"));
  console.log(C.dim("  " + "─".repeat(64)));
  const a = filmVector(results[0].plan);
  const b = filmVector(results[1].plan);
  const d = diffDimensions(a, b);
  const dim = (s) => C.dim(s);
  d.rows.forEach((r) => {
    const mark = r.different ? C.g("≠") : C.y("=");
    console.log(`   ${mark} ${r.dim.padEnd(12)} ${dim(r.note.padEnd(34))} ${r.different ? C.g("不同") : C.y("相同")}`);
  });
  console.log("");
  console.log(
    `  ${d.count}/${d.comparable} 维不同` +
      (d.count >= 6 ? C.g("  ✓ 结构上确实是两部不同的片") : C.y("  ! 差异偏低")),
  );
  console.log("");
  console.log(C.dim(`  产物：${out}`));
  console.log(C.dim(`  逐部检查：npx hyperframes check "${join(out, "demo-hardware-launch")}"`));
  console.log("");
}

/* ------------------------------------------------------------------ */

switch (cmd) {
  case "new":
    cmdNew();
    break;
  case "build":
    cmdBuild();
    break;
  case "verify":
    cmdVerify();
    break;
  case "demo":
    cmdDemo();
    break;
  case "delivery":
    cmdDelivery();
    break;
  case "ledger":
    cmdLedger();
    break;
  case "beats":
    cmdBeats();
    break;
  case "bpm":
    cmdBpm();
    break;
  default:
    console.log(`
${C.b("vmk")} — video-motion-kit 运行时

  ${C.c("vmk new")} <slug> [--brief "题材"] [--aspect portrait|landscape] [--scenes N]
      生成 spec：你写内容，结构交给运行时。

  ${C.c("vmk build")} <spec.json|目录>
      规划 + 生成 index.html，并跑生成期不变量自检与素材校验。

  ${C.c("vmk verify")} <spec.json|目录>
      只自检不写文件（契约 / 对比度 / 脚本可执行性 / 反呆板 / 反重复）。

  ${C.c("vmk demo")} [--out DIR]
      生成两部不同 brief 的成片并打印差异报告（验收反过拟合是否成立）。

  ${C.c("vmk delivery")} <spec.json|目录>
      从合成时间轴生成 delivery/（subtitles.srt + edit-notes.md 剪辑对接卡）。

  ${C.c("vmk ledger")} [--last N]
      查看风格账本——规划器读它来避开近期用过的手法。

  ${C.c("vmk beats")} --bpm <N> --dur <秒>        拍线表（接缝吸附到重拍）
  ${C.c("vmk bpm")} <音频文件>                    从波形估计 BPM
`);
    process.exit(cmd ? 2 : 1);
}
