# 风格包（Style Pack）—— 多样性引擎的内容侧，加风格 = 加一个目录

> **域声明**：管：风格包格式契约（pack.json 字段、目录结构、校验规则）。
> 不管：基因→Token 的编译算法（→ `kit/core/tokens.mjs`、`kit/core/genome.mjs`；原理见 [aesthetic-growth.md](../knowledge/aesthetic-growth.md)）、
> 选型与冷却规则（→ `kit/planner/plan.mjs`）。

> 16 个美学变体的**唯一权威数据源**是本目录的 pack.json——
> 规划器（`kit/planner/styles.mjs`）从这里加载候选池，`aesthetic-growth.md` 保留美学原理与 OKLCH 色彩科学。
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
| `keywords` | string[] | ✓ | 题材关键词（机读，规划器做 brief 族打分；中英混合） |
| `example` | string | — | 历史字段：旧库示例片路径（示例已随重写删除，保留仅作溯源） |
| `transitionPrefs` | string[] | — | 覆盖默认转场偏好（id 见 `kit/seams/index.mjs` 的 `SEAM_KINDS`；通常留空，由基因动力学推导） |

## 消费方（改 pack 会影响谁）

- **`kit/planner/styles.mjs`**：加载全部 pack（加目录即被发现，不改任何代码）；
- **`kit/planner/plan.mjs`**：候选池、brief 族打分、族/变体/色相冷却，并在基底基因上做近亲变异；
- **`kit/planner/tokens.mjs` → `palette()`**：基因 + 色相 → 整套 CSS token，**对比度由构造保证**；
- **`kit/planner/ledger.mjs` / `ledger-seed.json`**：账本条目的 `family/variant` 与 pack 对账
  （variant = pack.id）。

## 校验规则（自检清单）

1. `id` 与目录名一致、全库唯一；
2. `dna` 七个值都在 [0,1]（`L/C/R/T/D` 必填，`G/N` 缺省按 0.5 处理）；`hue` 在 [0,360)；
3. `family` 必须是四族之一（`tech`/`studio`/`editorial`/`lab`；自由混合放 `styles/custom/`，
   family 填 `custom`——族冷却对 custom 不生效）；
4. 同族至少保留 1 个 pack（族冷却需要候选）；
5. 新增/修改 pack 后跑回归：
   ```bash
   node cli/vmk.mjs verify <任意 spec>   # 会为新 pack 解一遍配色，对比度必须达标
   npm test                               # 内测会扫描全部 pack 的对比度
   npm run check:links
   ```

## 设计约束（为什么 pack 只有数据）

风格包是**纯数据**，不是代码——编译算法（基因 → OKLCH token / LUT / 动效性格）在 `kit/core/tokens.mjs`
与 `kit/core/genome.mjs`，反重复策略在 `kit/planner/`，所以**算法升级时全部 pack 自动受益**；
pack 之间禁止互相引用。

⚠️ 因此 pack 里的 `dna` 不是"外观描述"而是**抽样空间里的一个点**：改一个数值，
所有下游（配色、字体角色、密度、动效幅度）都会跟着变——这是把"换风格"从"换一套写死的色值"
变成"在连续空间里挪一步"的关键。
