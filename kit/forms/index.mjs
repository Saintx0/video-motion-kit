/**
 * forms — 语义形态（说什么）。
 *
 * 这是从旧库 11 份 skeleton 里**抽出来的那一半**：skeleton 把"说什么"和"怎么摆"捆死了，
 * 于是换布局就等于换信息形态。拆开之后，同一个"对比"可以用对分/阵列/满幅三种摆法。
 *
 * 形态只定义两件事：① 这类内容合法用哪些布局族；② 内容必须提供什么。
 * 它**不**规定画面长什么样——那是布局族与规划器的自由度。
 */

export const FORMS = {
  statement: {
    id: "statement",
    label: "主张",
    layouts: ["anchor", "field", "split"],
    minDuration: 2.6,
    requires: ["headline"],
    hint: "一句主张 + 可选支撑点。开场钩子与收尾金句都用它。",
  },
  stat: {
    id: "stat",
    label: "数据",
    layouts: ["field", "anchor", "diagram"],
    minDuration: 3.0,
    requires: ["stat"],
    hint: "一个数字当主角。数字必须有图形容器，裸大数字会退化回文字堆。",
  },
  compare: {
    id: "compare",
    label: "对比",
    layouts: ["split", "stack", "diagram"],
    minDuration: 3.2,
    requires: ["sides"],
    hint: "A/B 对峙。需要正好两侧内容；也可用柱状图解等价表达。",
  },
  sequence: {
    id: "sequence",
    label: "序列",
    layouts: ["stack", "rail"],
    minDuration: 3.4,
    requires: ["items"],
    hint: "有序步骤 / 清单。单元数 2–4，超了就拆场。",
  },
  quote: {
    id: "quote",
    label: "引语",
    layouts: ["anchor", "field"],
    minDuration: 2.8,
    requires: ["headline"],
    hint: "金句 + 出处。收尾常用，保持收束静止。",
  },
  gallery: {
    id: "gallery",
    label: "罗列",
    layouts: ["mosaic", "stack", "field"],
    minDuration: 3.0,
    requires: ["items"],
    hint: "并列展示若干对象，不强调先后。",
  },
  trend: {
    id: "trend",
    label: "趋势",
    layouts: ["diagram", "anchor"],
    minDuration: 3.6,
    requires: ["series"],
    hint: "一条曲线讲一个故事。拐点必须与事件同屏因果联动，图和文两张皮就是图表 PPT。",
  },
  topology: {
    id: "topology",
    label: "拓扑",
    layouts: ["diagram", "stack"],
    minDuration: 3.6,
    requires: ["series"],
    hint: "系统/链路结构。活跃节点高亮，非活跃压暗（明暗调光引导）。",
  },
};

export const FORM_IDS = Object.keys(FORMS);

/** 形态允许的布局族（与调用方提供的可用族求交，保证永远有解）。 */
export function allowedLayouts(formId, available) {
  const f = FORMS[formId] || FORMS.statement;
  const legal = f.layouts.filter((l) => available.includes(l));
  return legal.length ? legal : available;
}

/** 内容自检：返回缺失的必需字段。 */
export function validateForm(formId, content) {
  const f = FORMS[formId] || FORMS.statement;
  const missing = [];
  for (const key of f.requires) {
    const v = content?.[key];
    const empty =
      v == null ||
      (Array.isArray(v) && v.length === 0) ||
      (typeof v === "string" && !v.trim()) ||
      (typeof v === "object" && !Array.isArray(v) && !v.label && v.value == null);
    if (empty) missing.push(key);
  }
  return missing;
}

/** 由内容自动推断形态——spec 里可以不写 form。 */
export function inferForm(content) {
  const c = content || {};
  if (c.stat) return "stat";
  if (Array.isArray(c.series) && c.series.length >= 3) return "trend";
  if (Array.isArray(c.sides) && c.sides.length >= 2) return "compare";
  if (Array.isArray(c.items) && c.items.length >= 2) {
    // 有图就考虑网格罗列，纯文字走序列
    return c.items.some((i) => i && i.media) ? "gallery" : "sequence";
  }
  if (c.quote) return "quote";
  return "statement";
}
