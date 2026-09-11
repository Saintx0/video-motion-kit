# 内容导演（content direction）——文案提炼、形式选择、景别节奏

> **域声明**：管：内容导演(文案三刀/信息形式决策树/景别五型)。不管：版式视觉(→design-language.md)


> 2026-08-29 调研回流。配方库此前强在「场景怎么呈现」，本章补「**放什么内容、怎么提炼、用什么形式**」
> ——从文案到分镜之间的导演决策层。PPT 感的内容层根源：每场都是「标题+一句话」的 slide 结构，
> 表现形式单一（文字+数字），景别无变化。

## §1 文案三刀——从原始素材到屏显文案的提炼流程

**依据**：屏显文本规范（legibility.info：每行 ≤30 字符、同屏 ≤3 行；UC Davis：文字多时配旁白）+
中文行宽（≤10 字/行）。**屏显文案 ≠ 旁白稿的抄写**——它是旁白的信息骨架。

**三刀**（对每条原始素材依次执行）：

1. **切口语**：删虚词、连接词、语气词，只留信息核。
   「世界上除了水以外，人们消费得最多的饮品就是茶了」→「除水之外 · 消费最广」；
2. **量化转译**：形容词必须换成数字或对比物——「很多人喝」→「每天 20 亿杯」；
   「很大」→「相当于 XX 个足球场」。**换不出数字的形容词，删**；
3. **一行一事**：每行只承载一个信息点（≤10 字已有硬规范）；一个场次最多承载 **1 个主信息 + 2 个辅信息**。

**三刀之后仍超长的内容**：拆成两场（staged reveal），或转为视觉形式（见 §2）——**字数不是删出来的，
是转成图形省出来的**。

## §2 信息→形式决策树（「这条信息用什么表现」）

**依据**：图表选择共识（Datawrapper/Atlassian/NN/g：对比→条形、趋势→线、关系→散点、
部分整体→环（少用）、坚持基础类型）；我们已验证的形态（bento/环形谱系/分屏/浮窗）纳入。

对每条信息问四问，按序命中即停：

| 信息性质 | 形式（motion graphics 转译） | 已实现骨架 |
|----------|------------------------------|------------|
| 单一数字/统计 | 大数字容器 + count-up + numbar | 骨架二 `data-hero` (coffee S2、pilot S2) |
| 排名/多类对比 | 横向条形依次伸长（按值排序，冠军高亮） | earth-core S2 人类 12.3 vs 地壳 35 |
| 趋势/变化/收敛 | 路径生长 + 随动 HUD 指示器与数值联动 | **骨架八 `diagram-reveal`** |
| 部分整体 | 环形进度/环分段 | tea 发酵环 |
| 多类并列（≥3） | bento 网格 / 三联竖排 / 色片序列 | tea S2、city-night S2 |
| 对比/前后 | split 分屏 / 左右不对称 / 前后叠化 | 骨架三 `split-compare` |
| 过程/时序/因果链路 | SVG 能量管道流动 + 节点脉冲激活 | **骨架七 `process-flow`** |
| 系统架构/软硬件层级 | 2.5D 透视倾斜 + 沿 Z 轴爆炸抽拉 | **骨架九 `isometric-stack`** |
| 代码/全景细节走读 | 2.5x 大画卷 + 摄影机极速俯冲聚焦 + 景深虚化 | **骨架十 `focus-pan`** |
| 流程演示 | 分步演示：动作分解 + 逐步标注（oversized-cursor 配合） | coffee S4 部分 |
| 引述/金句 | closer 词块 + 金线 | 骨架四 `closer` |
| 极奢实景/长镜头 | Track 0 全画幅慢动作视频 + Baton 晶体卡片 | 骨架五 `bg-video` |
| 重磅发布/概念揭幕 | 纯白特黑巨幕大字 + 3D 模型微压字 15%~20% | 骨架六 `brutalist-poster` |
| 无形式可套 | 大字卡（最后手段——同片 ≤2 次，且需词块/强调配合） | pilot S1 |

**规则**：连续两场使用同一形式 = 形式单调预警（与变化系统联动——**表现形式也是变化维度**，纳入差异清单）。

## §2.5 纯概念与抽象逻辑题材导演转译通道（无实拍照片时的反 PPT 解法）

> **为什么需要转译通道**：遇到算法、哲学、宏观金融、微服务等内容时，硬配商务实拍图是劣质 PPT 的根源。
> **原则**：**没有实体对象，图形与逻辑演变就是主角**。采用以下三步转译法：
> 1. **隐喻实体化（Visual Metaphors）**：把抽象概念映射为物理形态——“数据传输”映射为“脉冲管道”，“高可用分层”映射为“2.5D 玻璃板块”，“算法复杂度”映射为“趋势收敛曲线”；
> 2. **选择拓扑骨架**：直接选用 `process-flow` / `diagram-reveal` / `isometric-stack` / `focus-pan`，无需硬造照片层；
> 3. **动效代替风景**：原本靠 Ken Burns 照片缓推提供的镜头运动，转为靠“微透视自旋（Z-axis tilt）、坐标网格光斑扫描、路径能量灌注”提供，达成 100% 电影级高级感。

## §3 景别五型——运动图形的「镜头语言」（导演层核心）

**依据**：电影五镜头（Wide 定场 / Medium 主体 / Close-up 情绪 / Detail 细节 / Insert 插入）；
共识：「Wide 给语境、Medium 给交互、Close-up 给情绪」；**景别多样化 = 剪辑节奏**；
逆向叙事（先特写造悬念、后拉开给语境）是合法钩子。

**motion graphics 的景别转译**（景别 = 信息密度与视距）：

| 景别 | 场面形态 | 信息密度 | 情绪职能 |
|------|----------|----------|----------|
| **Establishing 定场** | 大场景照片/环境 + **极少文字**（≤1 行）或零文字 | 极低 | 氛围、地域、呼吸 |
| **Medium 主体** | 主体 + 文字组（现有主力骨架全是） | 中 | 叙事推进 |
| **Close-up 特写** | 主体充满画面（微距/大特写），细节可见 | 低-中 | 情绪、质感、冲击 |
| **Detail/Insert 插入** | 局部放大（一个物件/一个数字的极端特写） | 单点 | 强调、转场垫 |
| **Action 动势** | 元素运动本身即内容（re-layout/粒子/大位移） | — | 节奏变化 |

**景别节奏规则**：
- **连续 2 场 Medium 文字卡 = 单调预警**（四部片的通病——诊断成立）；
- 每片至少各 1 场 Establishing 与 Close-up（呼吸与情绪的两极）；
- 景别交替产生节奏：Wide → Medium → Close-up → Medium 是经典行进；
  逆向（Close-up 开场造悬念 → Wide 揭开）是合法钩子（呼应钩子类型学的「视觉奇观」）；
- 景别列纳入分镜模板与差异清单（**景别也是变化维度**）。

## 接入点总表

| 规范 | 接入 |
|------|------|
| 文案三刀（切口语/量化转译/一行一事） | G1 文案提炼工序；storyboard 文案列 |
| 信息→形式决策树 + 形式单调预警 | storyboard 新增「表现形式」列；variation 差异维度 |
| 景别五型 + 景别节奏 | storyboard 新增「景别」列；variation 差异维度 |
| 逆向叙事钩子 | 钩子类型学第 5 类（视觉奇观的子型） |

## 来源

- 屏显文本：[legibility.info 视频文字规则](https://legibility.info/rules-for-text-in-videos)、[UC Davis 文字规范](https://communicationsguide.ucdavis.edu/departments/video/best-practices/accessibility/text-on-screen)
- 图表选择：[Datawrapper 图表指南](https://www.datawrapper.de/blog/chart-types-guide)、[Atlassian 基础图表](https://www.atlassian.com/data/charts/essential-chart-types-for-data-visualization)、[NN/g 选择图表类型](https://www.nngroup.com/articles/choosing-chart-types/)
- 景别：[The Five Shots of Storytelling](https://digitalphotographycourses.com/the-five-shots-of-storytelling-as-explained-with-creative-ai-images/)、[Adobe 镜头类型](https://www.adobe.com/creativecloud/video/production/cinematography/camera-shots-and-angles.html)
