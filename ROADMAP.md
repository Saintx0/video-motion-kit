# ROADMAP — 破局计划（2026-09-06 启动的长程任务）

> **为什么有这份文件**：v0.5.0 完成了"防重复"（多样性运行时），但复盘确认系统存在**无法通往惊艳**的结构性掣肘。
> 本文件是破局的总台账：问题清单、工作流、验收标准、进度。跨会话续作以本文件为准，做完一项勾一项，变更清单进 CHANGELOG。
> 原则延续 CONTRIBUTING：每个改动一个宿主，本文件只管"计划与状态"，不承载规范本体。

## 问题清单（2026-09-06 复盘结论）

| # | 掣肘 | 一句话 | 对应工作流 |
|---|---|---|---|
| P1 | 骨架是场景级，影片级叙事形态没有选项空间 | 任何片都能用同一批骨架拼出来 | W1 |
| P2 | 库只有负面清单（坑），没有正面清单（惊艳） | 反哺只触发于"被否"，被夸无人记录 | W2 |
| P3 | "好"没有度量 | 门禁全防错，无标杆、无自评、无记忆点检验 | W2 |
| P4 | 单答案创作，无变体-选择循环 | agent 永远只交一版构图 | W3 |
| P5 | 5 维基因全是表面处理维度 | 版式网格/信息密度不在参数空间 | W4 |
| P6 | 音频不是一等公民 | 先排画面后配音，节拍不驱动动画 | W6 |
| P7 | 表现力技术栈天花板 | CSS+SVG+GSAP 之外（canvas/three.js）零入口 | W7 |
| P8 | 素材精确性瓶颈 | 图库关键词搜不到"精确叙事的图"，生成能力未接入主流程 | W8 |
| P9 | 迭代摩擦限制尝试次数 | 无自动"本版 vs 上版"关键帧 diff | W9 |

## 工作流与状态

### W1 影片级叙事形态池 ✅（v0.6.0）
- `skills/motion-recipes/forms/forms.json`：12 种叙事形态（标准弧/倒计时/卷宗/拆信/伪直播/通关HUD/伪一镜到底/数据纪录片/对决晋级/时间轴竞速/伪预告片/倒叙回放），每种含节拍结构/钩子/骨架亲和/关键词/坑。
- pick-style 增加形态抽签（brief 打分 + 账本冷却），配方票新增 `form` 维度（机器差异检查升为 9 维）。
- 账本回填 form 字段（23 条历史）；diversity.config 增加 `cooldown.form`。
- **验收**：同 slug 确定性 ✓；连续两部不撞形态 ✓；storyboard-lint 校验票含 form ✓。

### W2 正面清单 + 好的度量 ✅（v0.6.0）
- `references/highlights.md`：惊艳手法登记处（手法/为什么有效/怎么复用/出处），对称于坑表；首批 8 条从历史成片提炼。
- 标杆锚点：examples 定位升级为"10 分锚点片"，G6 增加自评三问（最可能被记住的镜头/对标差距/最不满意镜头）写入 PIPELINE。
- 反哺规则双向化：被否 → 坑表；被夸/自评惊艳 → highlights（PIPELINE 反馈回流节更新）。
- **验收**：反哺规则含双向触发 ✓；G6 必答三问 ✓。

### W3 变体-选择循环 ✅（v0.6.0）
- `scripts/make-variants.mjs`（`npm run variants -- v1.html v2.html v3.html`）：多版构图并排预览页（iframe + 同步 ?t= 时间滑杆）。
- PIPELINE G4.5 升级为"变体-选择"协议：钩子场（至少）做 2-3 版构图变体并排给用户挑，变体菜单 = variation.md 骨架变体库。
- **验收**：variants.html 生成 ✓；`?t=` 同步 ✓；零渲染 ✓。

### W4 DNA 补维度 ✅（v0.6.0）
- pack.json 基因扩展可选轴：`G`（版式网格 0=自由拼贴→1=严格模数网格）、`N`（信息密度 0=大留白→1=高密度）。16 包已标定。
- aesthetic-seed 的 design.md 输出版式网格与密度指引；pick-style 差异维度增加"版式密度"。
- **验收**：schema 文档更新 ✓；seed 输出新指引 ✓；缺失轴默认 0.5 向后兼容 ✓。

### W6 audio-first 工具链 ✅（v0.6.0，含 W6b/W6c 剪映适配与 BPM 自动检测）
- `scripts/beat-grid.mjs`（`npm run beats`）：BPM→拍线表 + 接缝落拍建议（纯 Node，无依赖，确定性）。
- `assets/beat-grid.js`：composition 内取拍线/吸附 API，接缝与重拍对齐。
- audio-pacing.md 升级为 audio-first 工作流：先选 BGM → 出拍线 → 排接缝落拍 → 配音。
- **W6b 剪映适配**：forms 带 `tempo` 档位；选曲卡四路径（选曲前置 / 仅导出音频 / 节奏契约+变速对齐 / 生成 BGM）。
- **W6c BPM 自动检测**：`scripts/bpm-detect.mjs`（`npm run bpm`）——剪映仅导出音频 → 波形自相关估计 BPM + 首拍偏移
  （确定性，无 npm 依赖，内置 128BPM 自检通过；无鼓点独奏置信度低时以曲名查询交叉验证）。
  W9 的"波形 BPM 自动检测"桩就此拔除。
- **验收**：拍线输出确定性 ✓；自检 128BPM 检出 127.8 ✓；96BPM+半拍 hat 检出 95.8/高置信 ✓。

### W7 表现力扩展（canvas 先行）✅（v0.6.0 基础版）
- `assets/canvas-kit.js`：确定性 canvas 动效工具（seeded PRNG、value noise、粒子/流场，帧 = f(t, seed)）。
- `references/canvas-motion.md`：何时用/铁律（禁内部累加状态与 Math.random）/性能预算/与 viz-dsl 分工；core/contracts.md 补 canvas 铁律条目。
- **验收**：确定性纪律成文 ✓。✅ 真渲染时序一致性已实测（20260906 motionblur-probe：make-shots
  截图帧与 MP4 抽帧一致，星尘随 t 正确演化）——canvas-motion.md 坑位预警已回写。
- **three.js 立桩**：需要一次完整试点（CDN 引入 + 确定性相机路径 + 渲染实测）再写配方，暂缓。

### W8 生成式素材接入 ✅（v0.6.0 指引层）
- 分镜资产列新增"生成式素材"路径：图库搜不到精确叙事图 → super-video-maker（Seedance）生成，prompt 五要素模板（主体+动作+光位+镜头+风格锚）。
- 落点：storyboard-template.md 资产列规则 + SKILL Step 2 + PIPELINE G1。
- **验收**：模板成文 ✓。prompt 效果回归 → 随项目实测回流。

### W9 迭代摩擦 ✅（v0.6.4）
- **shot-diff 已落地**：`scripts/shot-diff.mjs`（`npm run shot-diff -- 旧版.html 新版.html`）——
  两版 composition 同帧截图 + 像素 diff + 自包含 HTML 报告（old/new/红标叠加三联 + 差异率 + 差异包围盒）。
  纯 Node PNG 解码/编码（零 npm 依赖），复用 make-shots 截图机制；
  **确定性已验证：同文件自比全帧 0.00%**。
- ~~波形 BPM 自动检测~~ → 已由 W6c 完成（bpm-detect.mjs）。
- three.js 试点（真机桩）；平台数据回流（超出 kit 边界，需产品侧配合）。

### W10 外部研究吸收（research/20260906-html-video-ppt-feel）
- **P1 批次 ✅（v0.6.1）**：hold 期 ambient + 预算 #9/#10 修订、时长体系修订（废 UI 时基）、
  曲线按角色、overshoot 纪律、stagger 非均匀化、预烘焙景深（rack-focus 重写 + 铁律自相矛盾修复）、
  扁平化五触发器补全。
- **P2 批次 ✅（v0.6.2）**：预备与跟随、呼吸配方（3-5s 重音）、重叠启动、Ken Burns 纪律、
  运镜注意力税、手持微晃、视差安全带、两种文字节奏、on twos 分层拍率、count-up 单位锚定、
  切/移判断式、接力公式、FLIP/match cut/speed ramp 参数、构图三件套、竖屏安全区、帧率分流、
  J/L-cut 与音效、竖屏专项分镜规则。
- **P3 批次 ✅（v0.6.3，配方/清单层）**：C1 相机 rig 配方就绪（`references/camera-rig.md`，world 容器 +
  对焦数学 + 编排纪律 + 待实测清单）；E3/E4 性能附录入 contracts；
  B2 拉片清单入册（`references/ecosystem.md`）。
- **两项真机验证桩均已清（v0.6.5）**：
  - 相机 rig 试点 ✅ —— examples/aerospace-countdown（v0.6.4）即首个试点，单轴 y-dolly 成立，
    三项发现（前景道具穿越/`.rv` 漏 reveal/velocity-gate 平凡通过）已回写 camera-rig.md 试点回写节；
    scale 缩放文字清晰度等三项归入第二个试点（camera-rig.md 遗留待验证节）；
  - motion blur 能力验证 ✅ —— OUT/20260906-motionblur-probe：HyperFrames 确认无原生 motion blur
    （逐帧截图管线）；三种 DOM 模拟技法同帧对比后 **ghost 残影法为首选**（方向性最好、本体可读），
    blur+scaleX 限短峰值、无处理仅限 ≤0.3s 快移；配方入 motion-patterns §快移运动模糊，
    对渲染耗时零增量；CanvasKit 子帧叠加扩展**不再需要**（DOM 技法已够，成本为零）。
- **顺带产出（v0.6.5）**：hyperframes 0.8.30 版本漂移实测——`--resolution` 已移除（画幅由 root
  `data-width/height` 声明）、composition root 三件套缺失即 `HF_DE_COMPOSITION_ROOT_MISSING`
  静默失败；渲染管线契约入 core/contracts.md，两部旗舰示例 index.html 已补三件套。
- 对照清单与宿主分配：`research/20260906-html-video-ppt-feel/ABSORPTION.md`（44 卡全部落地，
  真机验证桩已清零）。

## 破局的判定标准（三个月内回看）

1. 连续 5 部片叙事形态不重复（账本可查）；
2. highlights.md 每部片至少 +1 条（惊艳成为流程产物而非偶然）；
3. 至少 1 部片使用了非标准弧形态 + canvas 层；
4. 每部片钩子场经过 ≥2 版变体选择。
