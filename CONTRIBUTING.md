# 反哺指南 CONTRIBUTING —— 你的实战经验如何回到本仓库

本仓库的全部内容都来自**实战反哺**：每个坑表行、每条规范、每个 gate 都始于一次真实返工。
你的一次改进提交，就是下一个用户少踩的一个坑。本指南回答一件事：**新经验该写进哪个文件，怎么提交。**

## 反哺决策树（第一问：这是什么类型的经验？）

```
用户反馈 / 实战翻车 / 新做法见效
  │
  ├─ 是"写场景/动效时翻车"？        → scene-skeletons.md 坑表 A 或 B
  │     （transform 冲突/布局塌缩/显隐/预隐藏 → 坑表 A；
  │       视频背景/大字报/发布会排版 → 坑表 B）
  ├─ 是"机器/环境问题"？            → PLAYBOOK.md §四 技术坑速查
  │     （浏览器启动/截图缓存/路径/网络/本机工具）
  ├─ 是"长什么样"的规范？           → design-language.md
  │     （颜色/字体/版式/材质/景深——已有条目则更新原条目）
  ├─ 是"步骤/流程"问题？            → PIPELINE.md
  ├─ 是"新场景骨架/改骨架"？        → skeletons/（一骨架一文件，索引表同步加行）
  ├─ 是"新叙事形态/改形态"？        → forms/forms.json（九字段齐全含 tempo，pitfall 必填）
  ├─ 是"新美学风格"？              → styles/ 新增 pack（见 styles/_schema.md）
  ├─ 是"怎么写场景/动效怎么做"？     → skeletons/<id>.md 骨架 或 motion-patterns.md 配方
  ├─ 是"转场/接缝"？                → references/transitions.md（选型+工艺，v0.5.0 起合并）
  ├─ 是"被夸的/惊艳的手法"？        → references/highlights.md（手法+为什么有效+怎么复用，v0.6.0 起与坑表对称）
  ├─ 是"滚动相机"？                 → scroll-camera.md
  ├─ 是"怎么检查/审计"？            → anti-flat-audit.md 或 scripts/（可脚本化的加检测）
  ├─ 是"验证过的完整手法/骨架"？     → 提升进 references 或 examples（见下）
  ├─ 是"教训故事/项目历史"？         → PLAYBOOK.md（只叙不规，不放新规范）
  └─ 是"版本/发布记录"？            → CHANGELOG.md
```

## 级别标注（防"硬编码"的根子）

每条入库的规则必须标注它属于哪一级（见 SKILL.md「规则的规则」）：

| 标注 | 含义 | 入库要求 |
|------|------|----------|
| 🔒 铁律 | 违反=机器翻车 | 必须写"为什么"(违反会出什么错),不写原因的铁律会被拒 |
| 📏 门槛 | 违反=必然难看 | 写明这是**下限不是上限**,并给"上限往哪开"的一句提示 |
| 🎨 默认 | 大概率好,可打破 | 必须写**打破条件**——什么情况下可以不用它、用了替代品怎么验收 |
| ✨ 创作区 | 未验证的新选项 | 带实测项目名,通过渲染验证后入变体库 |

**禁止入库的写法**:"碰到 X 就只能 Y"——一律改成"X 的默认是 Y,打破条件是 Z"。
默认值的意义是省决策,不是消灭决策。

## 单一权威原则（防"哪个文件都有"的根子）

1. **先 grep 再写**：动手前搜索关键词（中英文都试），经验已存在 → **更新原处**，禁止另起炉灶；
2. **一个经验只有一个宿主**：宿主文件里的完整表述是权威；其他文件最多一句指针（`见 XX.md`）；
3. **本仓库是唯一权威（v0.5.0 起）**：所有内容（含 16 变体基因数据）只维护一份——变体在 `styles/` 风格包、
   骨架代码在 `skeletons/`、转场在 `references/transitions.md`、合成契约在 `core/contracts.md`。
   本机安装副本（如 `.agents/skills/motion-recipes`）由 `npm run sync` 单向生成，**禁止在副本里直接改**（会被下次 sync 覆盖）；
4. **指针优于复述**：你发现同一规则出现在第 3 个文件时，把新增处改成指针，并 PR 清理旧处；
5. **改完跑 `npm run check:links`**：结构重组后断链是最大的静默回归源，CI 也会拦。

## 例子怎么贡献（examples/）

每个示例 = 一「课」，目录标准：

```
examples/<slug>/
├── README.md           ★ 必须：这课教什么手艺、对应哪些 references、怎么跑（模板见 examples/README.md）
├── index.html          合成源码（必须通过三道门禁）
├── preview.html        网页预览（make-preview.mjs 生成）
├── assets/             素材（主题必须目检过，来源记录在 storyboard）
├── workflow/storyboard.md   分镜证据
└── design.md           规范证据（纯图形早期示例可缺，README 注明）
```

新示例先精做 **3 场**出 preview 定调，再补完；示例不求新主题，求**示范一个还没示范过的配方**。

## 提交前自查(渲染机准备)

- 新增/修改字体引用时:只允许 `local()` 或 `local()+url(随包 OFL 字体)` 双源写法,
  禁止只写 `url()` 外部链接(渲染机可能无网/跨域);新字体入清单见 PLAYBOOK §五点五;
- 新增/修改示例时:`make-preview.mjs` 重新生成 preview 一并提交(渲染授权门①要求 preview 与 index 同版);
- 改 scripts/ 后跑一遍 smoke(如 make-shots 抽 1 帧、velocity-gate 跑一个示例)再提交。

## 提交规范

- **分支**：`git checkout -b backflow/<你的主题>`，完成后 PR；
- **commit message** 前缀表：
  - `feat(recipes):` 新配方/新骨架/新示例（进 references/examples）
  - `fix(pits):` 坑表行（必须带实测项目名与证据：`recipes-reel 实测`）
  - `gate(scripts):` 检测脚本改动（必须能自测跑通）
  - `docs(structure):` 流程/路由/文档治理
  - `chore(release):` 版本发布与 CHANGELOG
- **证据纪律**：坑与规范必须写来源（哪个项目/哪个反馈），禁止无源条目——无源条目无法验证，会被拒；
- **同步**：改完跑一遍 `git diff --stat` 自查；涉及 scripts 的改动必须本地跑通对应 gate。

## 验证与合并

- 维护者合并前检查三件事：①决策树命中正确宿主 ②无重复（grep 过）③有实测来源；
- 合并后由维护者 bump 版本（**0.y.z 语义**：小改 → patch +1 即 0.1.x+1；结构级(新 reference/流程重构) → minor +1 即 0.2.0；
  内容稳定结构冻结后 → 1.0.0。策略详见 CHANGELOG 顶部）并同步 `skills/` 与源头；
- 你的名字会进入 CHANGELOG 对应条目（默认取 git 身份）。

## 结构总览（哪里找什么）

| 你想找 | 去 |
|--------|-----|
| 快速开始/接入 | README.md |
| 流程怎么走 | PIPELINE.md |
| 场景骨架代码 | skills/motion-recipes/skeletons/（一骨架一文件） |
| 骨架索引/坑表 A+B/规格适配 | skills/motion-recipes/references/scene-skeletons.md |
| 合成契约与公共件 | skills/motion-recipes/core/contracts.md |
| 新美学风格包 | skills/motion-recipes/styles/（格式见 styles/_schema.md） |
| 动效配方 | references/motion-patterns.md |
| 视觉规范 | references/design-language.md |
| 转场选型/工艺 | references/transitions.md（原 taxonomy+lab 已合并） |
| 滚动相机 | references/scroll-camera.md |
| 环境坑/血泪史 | PLAYBOOK.md |
| 检测脚本 | skills/motion-recipes/scripts/ |
| 每篇管什么 | skills/motion-recipes/SKILL.md 文件路由表（唯一入口索引） |
| 反哺流程（本文件） | CONTRIBUTING.md |
