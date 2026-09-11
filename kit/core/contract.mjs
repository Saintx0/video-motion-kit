/**
 * contract.mjs — HyperFrames 合成契约的**唯一权威**（kit 侧的机器可读版本）。
 *
 * 为什么单独成文件：
 * 旧库把契约写进散文（core/contracts.md），结果随平台版本腐烂——
 * 本次实测确认 0.8.33 已由框架接管 clip 显隐，而旧文档还在教人手写 CSS 预隐藏和 autoAlpha set。
 * 契约必须由运行时表达，散文只做指针。
 *
 * 实测基线：hyperframes 0.8.33（2026-09-12 探针 hf-contract-probe）
 */

/** 合成根 id。必须与 window.__timelines 的键一致。 */
export const COMPOSITION_ID = "main";

/** 根元素的 DOM id（生态惯例，供 CSS 用 #root 选择）。 */
export const ROOT_ID = "root";

/** 画幅预设。宽高直接写进根元素 data-width/height。 */
export const ASPECTS = {
  portrait: { width: 1080, height: 1920, label: "9:16", orientation: "vertical" },
  landscape: { width: 1920, height: 1080, label: "16:9", orientation: "horizontal" },
  square: { width: 1080, height: 1080, label: "1:1", orientation: "square" },
};

/**
 * 字号下限（px）。竖屏是手机观看，字号是可读性生命线。
 * 取自旧库 scene-skeletons.md 的规格适配表（用户反馈"太小的字没人看得到"后定的硬规范）。
 */
export const TYPE_FLOORS = {
  portrait: { min: 30, body: 34, label: 30, heading: 84, hero: 112 },
  landscape: { min: 24, body: 28, label: 24, heading: 64, hero: 88 },
  square: { min: 28, body: 30, label: 28, heading: 72, hero: 96 },
};

/**
 * 由 slug + 场景序号生成唯一 id。
 * 契约要求整页 id 唯一；同时 id 必须写在 class 之前（工具链正则依赖顺序）。
 */
export function sid(slug, sceneIndex, part) {
  return `${slug}-s${sceneIndex + 1}${part ? `-${part}` : ""}`;
}

/**
 * 契约自检：生成后的 HTML 必须满足的硬性条件。
 * 返回问题数组（空数组 = 通过）。verify 会调用它。
 */
export function checkContract(html) {
  const issues = [];

  const must = (cond, msg) => {
    if (!cond) issues.push(msg);
  };

  must(
    /data-composition-id="main"/.test(html),
    "根元素缺少 data-composition-id（渲染静默失败 HF_DE_COMPOSITION_ROOT_MISSING）",
  );
  must(/data-width="\d+"/.test(html), "根元素缺少 data-width");
  must(/data-height="\d+"/.test(html), "根元素缺少 data-height");
  must(/data-duration="[\d.]+"/.test(html), "根元素缺少 data-duration");
  must(/window\.__timelines\["main"\]/.test(html), "未注册 window.__timelines['main']");

  // 框架接管 clip 显隐 —— 自己写隐藏逻辑是错的（会撞 lint 的 clip visibility 规则）
  must(
    !/\.clip\s*\{[^}]*visibility\s*:\s*hidden/.test(html),
    "clip 上出现 visibility:hidden —— 0.8.33 由框架接管显隐，不应手写（旧库遗留做法）",
  );
  must(
    !/crossorigin/.test(html),
    "出现 crossorigin 属性 —— lint 无条件拒绝（media_crossorigin_breaks_preview）",
  );
  must(!/\brepeat\s*:\s*-1\b/.test(html), "出现 repeat:-1 —— 确定性渲染禁止无限循环");
  must(!/Date\.now\(|Math\.random\(/.test(html), "出现 Date.now()/Math.random() —— 破坏确定性渲染");

  // 每个 clip 必须有 duration，否则它会一直显示到片尾
  // 注意：根元素自己也带 data-start，必须先排除，否则误判为"缺 class=clip"
  const allTimed = html.match(/<div[^>]*data-start="[^"]*"[^>]*>/g) || [];
  const clips = allTimed.filter((c) => !/data-composition-id=/.test(c));
  for (const c of clips) {
    if (!/data-duration=/.test(c)) {
      issues.push(`clip 缺少 data-duration（会显示到片尾）: ${c.slice(0, 80)}`);
    }
    if (!/class="[^"]*\bclip\b/.test(c)) {
      issues.push(`定时元素缺少 class="clip"（lint 警告 timed_element_missing_clip_class）: ${c.slice(0, 80)}`);
    }
    // id 必须在 class 之前
    const idAt = c.indexOf("id=");
    const classAt = c.indexOf("class=");
    if (idAt >= 0 && classAt >= 0 && idAt > classAt) {
      issues.push(`clip 的 id 写在 class 之后（工具链正则解析不到）: ${c.slice(0, 80)}`);
    }
  }

  return issues;
}
