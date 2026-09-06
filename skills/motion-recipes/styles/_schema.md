# 风格包（Style Pack）—— 多样性引擎的内容侧，加风格 = 加一个目录

> **域声明**：管：风格包格式契约（pack.json 字段、目录结构、校验规则）。不管：基因→Token 的编译算法（→aesthetic-growth.md §三）、选型冷却规则（→../scripts/diversity.config.json）

> 2026-09-06（v0.5.0）起，16 个美学变体的**唯一权威数据源**是本目录的 pack.json——
> `aesthetic-seed.mjs`（基因→design.md 编译器）与 `pick-style.mjs`（多样性选型器）都从这里加载，
> `aesthetic-growth.md` 保留美学原理与 OKLCH 色彩科学，不再维护变体清单。
> **新增一个风格不需要改任何核心文件**：建目录 → 写 pack.json →（可选）登记 CHANGELOG。完。

## 目录结构

```
styles/
├── _schema.md            # 本文件：格式契约
└── <family>/<variantId>/
    └── pack.json         # 必需。family ∈ tech | studio | editorial | lab（自由衍生用 family:"custom" 并直接放 styles/custom/）
```

## pack.json 字段

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `id` | string | ✓ | 变体唯一 id（kebab-case），必须与目录名一致 |
| `name` | string | ✓ | 中文展示名 |
| `family` | string | ✓ | 四大族之一：`tech` / `studio` / `editorial` / `lab`（族冷却按此计） |
| `dna` | object | ✓ | 七维基因，各 ∈ [0,1]。基础五维 `L/C/R/T/D`（明暗张力/色彩能量/几何曲率/材质质感/空间景深）+ v0.6.0 扩展轴 `G`（版式网格：0=自由拼贴→1=严格模数网格）、`N`（信息密度：0=大留白极简→1=高密度）。G/N 缺省按 0.5 处理（向后兼容） |
| `hue` | number | ✓ | 基底色相 ∈ [0,360)，OKLCH 种子色相（选型器色相冷却按此计） |
| `font` | string | ✓ | 字体性格建议：`sans-serif` / `serif` / `monospace` |
| `summary` | string | ✓ | 一句话视觉配方（表面/光/强调色/特征件） |
| `genres` | string[] | ✓ | 适用题材（人读） |
| `keywords` | string[] | ✓ | 题材关键词（机读，pick-style 用 brief 做族打分；中英混合） |
| `example` | string | — | kit 内示例片相对路径（如 `examples/precision-tech-hardware`） |
| `transitionPrefs` | string[] | — | 覆盖默认转场偏好（id 见 `../scripts/style-genome.mjs` TRANSITIONS；通常留空由基因动力学推导） |

## 消费方（改 pack 会影响谁）

- `scripts/pick-style.mjs`：候选池、brief 族打分、色相/变体冷却 → `npm run pick`；
- `scripts/aesthetic-seed.mjs`：`--mood <id>` 预设生长 → `npm run seed`；
- `scripts/ledger.mjs` / `ledger-seed.json`：账本条目的 `family/variant` 与 pack 对账（variant=pack.id，`*` 后缀=近亲变异）。

## 校验规则（自检清单）

1. `id` 与目录名一致、全库唯一；
2. `dna` 五个值都在 [0,1]；`hue` 在 [0,360)；
3. `family` 必须是四族之一（自由混合风格放 `styles/custom/`，family 填 `custom`——族冷却对 custom 不生效）；
4. 同族至少保留 1 个 pack（族冷却需要候选）；
5. 新增/修改 pack 后跑一遍回归：`npm run pick -- --slug smoke-test --brief "<题材>"` + `npm run seed -- --mood <id>`，再 `npm run check:links`。

## 设计约束（为什么 pack 只有数据）

风格包是**纯数据**，不是代码——编译算法（OKLCH→Token/LUT/缓动性格）在 `aesthetic-seed.mjs`，
反重复策略在 `diversity.config.json`，骨架亲和在 `style-genome.mjs` SKELETONS 表。
数据与算法分离，算法升级时全部 pack 自动受益；pack 之间禁止互相引用。
