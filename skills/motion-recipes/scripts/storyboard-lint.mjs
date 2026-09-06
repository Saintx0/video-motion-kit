#!/usr/bin/env node
/* storyboard-lint —— G1 分镜表静态机器门禁
 *
 * 原理:解析 workflow/storyboard.md(或指定 markdown 文件):
 *   ① 表格结构:提取分场表,必须具备 6 大基石列(序号/时间、屏显文案、骨架类型、资产方案、动效拍点、接缝转场),
 *      推荐包含景别与表现形式;
 *   ② 意图与规格:检查是否声明四大美学原型与画幅规格(9:16 或 16:9);
 *   ③ 资产落地:逐场检查资产列与骨架列是否非空且有明确方案(反裸写代码);
 *   ④ 节奏与防呆:单行文案字数警戒(>15 字建议三刀)、连续同景别/同表现形式单调预警。
 *   ⑤ 风格配方票(多样性运行时):检查 <!-- style-vote --> 配方票存在性,并对比用户级风格账本
 *      校验与近期成片结构性差异 ≥N 维(diversity.config.json 可调;examples/ 豁免)。
 *
 * 用法:node storyboard-lint.mjs [path/to/storyboard.md] [--strict]
 * 退出码:有 ERROR → 1(阻塞 G1 验收与 G4 编码)
 */
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { loadDiversityConfig, loadLedger, recentEntries, diffDimensions } from "./style-genome.mjs";

const args = process.argv.slice(2);
const isStrict = args.indexOf("--strict") >= 0;
const fileArg = args.find((a) => !a.startsWith("--"));
const file = fileArg || (existsSync("workflow/storyboard.md") ? "workflow/storyboard.md" : "storyboard.md");

if (!existsSync(file)) {
  console.error(`[storyboard-lint] 找不到分镜文件「${file}」。用法: node storyboard-lint.mjs [path/to/storyboard.md]`);
  process.exit(2);
}

const content = readFileSync(resolve(file), "utf8");
const lines = content.split("\n");

const findings = [];
function add(level, rule, msg) { findings.push({ level, rule, msg }); }

/* ---------- 1. 美学原型与画幅声明检查 ---------- */
const hasAspect = /1080\s*[×x*]\s*1920|1920\s*[×x*]\s*1080|9\s*:\s*16|16\s*:\s*9|竖屏|横屏/i.test(content);
if (!hasAspect) {
  add("E", "aspect-ratio", "未声明画幅规格（如 1080×1920、1920×1080、9:16 或 16:9）——规格决定字号梯队与网格");
}

const archetypeKeywords = [
  "precision tech", "曜石科技", "曜石",
  "lucid studio", "清透商业", "清透",
  "warm editorial", "温暖杂志", "编辑风",
  "brutalist lab", "硬核工业", "粗野", "大字报"
];
const hasArchetype = archetypeKeywords.some((kw) => content.toLowerCase().includes(kw));
if (!hasArchetype) {
  if (isStrict) {
    add("E", "aesthetic-archetype", "未声明四大美学原型（Precision Tech / Lucid Studio / Warm Editorial / Brutalist Lab）——G1 必须选定美学基准");
  } else {
    add("W", "aesthetic-archetype", "建议显式声明四大美学原型之一（Precision Tech / Lucid Studio / Warm Editorial / Brutalist Lab）以解耦视觉 Token");
  }
}

/* ---------- 1.5 风格配方票与账本差异检查（多样性运行时，Phase 0） ---------- */
const dcfg = loadDiversityConfig();
const normFile = file.replace(/\\/g, "/");
if (dcfg.lint.exempt.some((p) => normFile.includes(p))) {
  /* 豁免目录（examples/ 等历史示范片）：跳过配方票检查 */
} else {
  const mVote = content.match(/<!--\s*style-vote\s*([\s\S]*?)-->/);
  if (!mVote) {
    const lvl = dcfg.lint.missingVote === "error" ? "E" : "W";
    add(lvl, "style-vote", "未找到风格配方票（<!-- style-vote … -->）——运行 pick-style.mjs --slug <项目slug> 生成并粘贴到分镜表头（读用户级风格账本自动避让近期风格，机器反重复）");
  } else {
    let vote = null;
    try {
      // 皮实解析：取票内第一个 { 到最后一个 } 之间（容忍粘贴时多包一层注释）
      const raw = mVote[1];
      const start = raw.indexOf("{"), end = raw.lastIndexOf("}");
      if (start < 0 || end <= start) throw new Error("票内未找到 JSON 对象");
      vote = JSON.parse(raw.slice(start, end + 1));
    } catch (e) { add("E", "style-vote", `配方票 JSON 解析失败：${e.message}——请用 pick-style.mjs 重新生成，勿手改`); }
    if (vote) {
      const missing = ["schema", "slug", "form", "family", "variant", "skeletons", "transitions"].filter((k) => vote[k] == null);
      if (missing.length) {
        add("E", "style-vote", `配方票缺字段：${missing.join(", ")}——请用 pick-style.mjs 重新生成`);
      } else if (!Array.isArray(vote.skeletons) || !Array.isArray(vote.transitions)) {
        add("E", "style-vote", "配方票 skeletons / transitions 必须为数组——请用 pick-style.mjs 重新生成");
      } else {
        const ledger = loadLedger(dcfg);
        const others = recentEntries(ledger, dcfg, dcfg.compareRecent).filter((e) => e.slug !== vote.slug);
        for (const entry of others) {
          const d = diffDimensions(vote, entry, dcfg);
          const need = Math.min(dcfg.minDiffDimensions, d.comparable);
          if (d.count < need) {
            const same = d.dims.filter((x) => x.counted && !x.different).map((x) => `${x.name}（${x.why}）`);
            add(dcfg.lint.badDiff === "error" ? "E" : "W", "style-diff",
              `与近期成片「${entry.slug}」仅 ${d.count}/${d.comparable} 维结构性不同（达标线 ${need}）——相同维度：${same.join("；")}。用 pick-style.mjs --seed 换签重选，或人工重设计后再进入 G4`);
          }
        }
      }
    }
  }
}

/* ---------- 2. 表格解析 ---------- */
const allTables = [];
let curStart = -1, curHeader = [];

for (let i = 0; i < lines.length; i++) {
  const l = lines[i].trim();
  if (l.startsWith("|") && l.endsWith("|")) {
    if (curStart < 0) {
      if (i + 1 < lines.length && /^\|(\s*:?-+:?\s*\|)+$/.test(lines[i + 1].trim())) {
        curStart = i;
        curHeader = l.split("|").map((c) => c.trim()).filter(Boolean);
        i++; // 跳过分隔线
      }
    }
  } else if (curStart >= 0) {
    allTables.push({ start: curStart, end: i, headers: curHeader });
    curStart = -1;
    curHeader = [];
  }
}
if (curStart >= 0) {
  allTables.push({ start: curStart, end: lines.length, headers: curHeader });
}

// 在所有表格中定位真正的分镜分场表(特征:同时包含时间/场次与骨架/手艺/文案/画面/拍点)
let targetTable = allTables.find((t) =>
  t.headers.some((h) => /#|时间|场次|轴/i.test(h)) &&
  t.headers.some((h) => /骨架|形式|手艺|文案|屏显|画面构成|拍点/i.test(h))
);
if (!targetTable) {
  targetTable = allTables.find((t) => t.headers.some((h) => /骨架|手艺/i.test(h)));
}
if (!targetTable && allTables.length > 0) targetTable = allTables[0];

let tableStart = targetTable ? targetTable.start : -1;
let tableEnd = targetTable ? targetTable.end : -1;
let headerCols = targetTable ? targetTable.headers : [];

if (tableStart < 0 || !headerCols.length) {
  add("E", "table-structure", "未找到标准 Markdown 分镜表格（必须包含表头与 |---| 分隔线）");
} else {
  // 列映射(支持常见自然语言变体)
  const findCol = (regex) => headerCols.findIndex((c) => regex.test(c));
  const colTime = findCol(/#|时间|场次|轴/i);
  const colText = findCol(/文案|屏显|画面构成/i);
  const colSkel = findCol(/骨架|形式|手艺/i);
  const colAsset = findCol(/照片|资产|素材/i);
  const colBeats = findCol(/拍点|动效/i);
  const colSeam = findCol(/接缝|转场/i);
  const colScale = findCol(/景别/i);
  const colForm = findCol(/表现形式|手艺/i);

  // 必须列检验
  if (colTime < 0) add("E", "req-column", "分镜表缺失「时间轴/场次」列");
  if (colText < 0) add("E", "req-column", "分镜表缺失「屏显文案/画面」列");
  if (colSkel < 0) add("E", "req-column", "分镜表缺失「骨架类型/形式」列（必须回答使用何种场景骨架）");
  if (colAsset < 0) add("E", "req-column", "分镜表缺失「资产方案/素材」列（无素材方案禁止进入构建）");
  if (colBeats < 0) add("E", "req-column", "分镜表缺失「动效拍点」列（必须标注动作发生时刻与节奏）");
  if (colSeam < 0) add("E", "req-column", "分镜表缺失「接缝/转场」列（必须规划场景衔接手法）");

  if (colScale < 0) add("W", "rec-column", "建议增加「景别」列（定场/主体/特写/插入/动势，防连续同景别）");
  if (colForm < 0) add("W", "rec-column", "建议增加「表现形式」列（数字/对比/并列/过程/金句等）");

  // 数据行提取
  const scenes = [];
  for (let i = tableStart + 2; i < tableEnd; i++) {
    const raw = lines[i].trim();
    if (!raw.startsWith("|") || !raw.endsWith("|")) continue;
    const cells = raw.split("|").map((c) => c.trim()).slice(1, -1);
    if (cells.length < 3) continue;
    scenes.push({ lineIdx: i + 1, cells });
  }

  if (!scenes.length) {
    add("E", "table-rows", "分镜表中未检测到有效的分场数据行");
  } else {
    // 逐场检查
    let lastScale = "", lastForm = "";
    scenes.forEach((sc, sIdx) => {
      const sNum = `第 ${sIdx + 1} 场(L${sc.lineIdx})`;
      
      // 1. 资产列检查
      if (colAsset >= 0) {
        const val = sc.cells[colAsset] || "";
        if (!val || /^(待定|无|tbd|暂无|[-—]+)$/i.test(val)) {
          // 若填了纯图形或有明确图解骨架替代
          const skelVal = colSkel >= 0 ? (sc.cells[colSkel] || "") : "";
          const textContent = colText >= 0 ? (sc.cells[colText] || "") : "";
          const isGraphicExplicit = /纯图形|色块|diagram|flow|isometric|快闪|标题|条形|圈层|bento|3d|图纸/i.test(val) ||
                                    /纯图形|split|process-flow|diagram-reveal|isometric-stack|focus-pan|大字报|条形|圈层|bento|3d|钩子|重排|对比/i.test(skelVal) ||
                                    /快闪|标题卡|双条形|四同心圆|玻璃格|翻转/i.test(textContent);
          if (!isGraphicExplicit) {
            add("E", "asset-readiness", `${sNum} 资产方案为空或待定（「${val || "空"}」）——无素材/图解方案禁止进入构建`);
          }
        }
      }

      // 2. 骨架列检查
      if (colSkel >= 0) {
        const val = sc.cells[colSkel] || "";
        if (!val || /^(待定|tbd|[-—]+)$/i.test(val)) {
          add("E", "skeleton-spec", `${sNum} 骨架类型未定义`);
        }
      }

      // 3. 文案字数警戒
      if (colText >= 0) {
        const textVal = (sc.cells[colText] || "").replace(/[^\u4e00-\u9fa5]/g, ""); // 纯汉字
        if (textVal.length > 16) {
          add("W", "copy-length", `${sNum} 屏显汉字达 ${textVal.length} 字（建议过文案三刀精简，单屏不超过 12~14 字）`);
        }
      }

      // 4. 景别连续性检查
      if (colScale >= 0) {
        const scaleVal = (sc.cells[colScale] || "").trim();
        if (scaleVal && scaleVal === lastScale) {
          add("W", "monotone-scale", `${sNum} 与上一场同为「${scaleVal}」景别——连续同景别易产生视觉疲劳`);
        }
        lastScale = scaleVal;
      }

      // 5. 表现形式连续性检查
      if (colForm >= 0) {
        const formVal = (sc.cells[colForm] || "").trim();
        if (formVal && formVal === lastForm) {
          add("W", "monotone-form", `${sNum} 与上一场同为「${formVal}」表现形式——建议丰富信息形态节奏`);
        }
        lastForm = formVal;
      }
    });

    // 6. S1 钩子标注检查
    if (scenes.length > 0) {
      const s1Row = scenes[0].cells.join(" ");
      const hasHook = /钩|数据冲击|悬念|奇观|反常识|hook/i.test(s1Row);
      if (!hasHook) {
        add("W", "hook-spec", "S1 建议在拍点或形式中注明钩子类型（数据冲击/悬念提问/视觉奇观/反常识断言）以锁定前 3s 留存");
      }
    }
  }
}

/* ---------- 输出 ---------- */
const errs = findings.filter((f) => f.level === "E");
const warns = findings.filter((f) => f.level === "W");

console.log(`[storyboard-lint] ${file}：${errs.length} E / ${warns.length} W`);
for (const e of errs) console.log(`  ✗ [${e.rule}] ${e.msg}`);
for (const w of warns) console.log(`  ⚠ [${w.rule}] ${w.msg}`);
console.log(errs.length ? `[storyboard-lint] ❌ ${errs.length} ERROR（G1 分镜未达标，禁止进入 G4 构建）` : `[storyboard-lint] ✅ 无 ERROR（${warns.length} 项 W 供人工确认）`);

process.exit(errs.length ? 1 : 0);
