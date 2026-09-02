# 转场分类学（transition taxonomy）——完整技法库与统一框架

> **域声明**：管：转场六大族分类、20+ 总索引、选型算法 v2。不管：工艺代码(→transitions-lab.md、morph-kit.md)


> 2026-08-29 长程转场研究。与 `transitions-lab.md`（丝滑工艺）互补：本章回答
> **「有哪些转场、什么在连续、何时用哪个、参数怎么调」**。
> 电影转场六大族（StudioBinder/Wikipedia 分类，按「什么在连续」重组）+ motion graphics 转译。

## §0 总原则：转场的本质是「管理连续性」

观众对转场的感知 = **哪里断了、哪里没断**。丝滑 = 让该连续的连续（空间/物体/运动/亮度），
让该断的断得**有意义**（章节/对比/冲击）。选转场先回答：两场之间，**什么在连续？**

## §1 六大族（按连续性维度）

### 族 A · 硬切族——靠「信息连接」缝合
| 成员 | 原理 | 参数 | 已实现 |
|------|------|------|--------|
| 标准切 | 零转场，直接换——**快缝 0.26s 就是一种标准切** | — | ✓ |
| 隐形切（invisible cut） | 切点藏在遮挡/运动/黑场里，观感为“一镜到底” | 切点落在注意力盲区 | ✓（擦除/遮挡系皆是） |
| 匹配切（match cut） | 上下场的**构图/形状/位置**呼应——四子型：构图匹配、动作匹配、主体匹配、**隐喻匹配**（茶杯→圆月） | 两场锚点元素 bbox 对齐 | ✓ 元素接力即其形态 |
| 冲击切（smash cut） | 亮度/音量/情绪的骤变——故意的不连续 | 落在强拍；深↔亮对切 | 部分（断言大字入场） |

### 族 B · 光学溶解族——「时间在流逝」的呼吸感
| 成员 | 原理 | 参数 | 已实现 |
|------|------|------|--------|
| 交叉溶解（cross dissolve） | 双场 opacity 交叉 ≥0.35s | 0.45~0.7s | ✓ 颜色场 |
| Focus-Pull（模糊交叉） | 通过**失焦**过渡：旧场 blur↑、新场 blur↓ | 0.7s power2.inOut | ✓ lab 式① |
| Dip to Black/White | 通过黑/白/亮色过渡 | 0.4+0.55s | ✓ luma 交叉（过曝版） |
| Luma 交叉（过曝交叉） | 通过**极亮色**交叉——进入更亮世界 | overlay 峰值 0.85 | ✓ lab 式③ |

### 族 C · 机械擦除族——「图形/遮挡」的几何语言
| 成员 | 原理 | 参数 | 已实现 |
|------|------|------|--------|
| 直线擦除（inset） | 四向 inset clip | 0.5~0.65s power3.inOut | ✓ 对角变体 |
| 圆形（iris） | circle 半径扩散，圆心=叙事锚点 | 0.6s | ✓ tea |
| **时钟擦除（clock wipe）** | conic-gradient 扫角度——表针扫过=时间转场 | `clip-path: circle` 换 `conic` 遮罩旋转 | **未实现**（时间主题候选） |
| **矩阵擦除（matrix wipe）** | 网格块交错揭示（stagger 的 checkerboard） | 0.7s，块 stagger 0.03 | **未实现**（bento 片候选） |
| **物体擦除（object wipe）** | 画面内元素扫过遮挡 | 0.9s SLOW + 前沿=新场 | ✓ lab 式② |
| **门/开口（portal）** | 门/窗/洞打开露出新世界 | 与 iris 同构，但遮挡物有叙事 | 未实现 |

### 族 D · 运镜族——「相机在动」的连续
| 成员 | 原理 | 参数 | 已实现 |
|------|------|------|--------|
| cut-the-curve（视差切） | 速度匹配的部分位移 | 0.26~0.56s | ✓ 视差版 |
| zoom-through / inverse | 推过/拉回 | 0.2+0.5s | ✓ sleep |
| rack-focus | 同面对焦切换（pan+blur） | 0.3+0.35s | ✓ sleep |
| **whip pan 甩镜** | 双场各自极速同向甩出/甩入+**方向模糊拖影**，中点硬切——速度感之王 | 0.15~0.25s each，位移 ≥60% 屏宽，blur 24px+skew 3° | **未实现**（动作/活力主题候选） |
| **speed ramp 变速坡** | 旧场减速→新场加速（时间被拉住再释放） | keyframes 分段 timescale | **未实现**（运动主题候选） |
| 视差推（parallax push） | 多层不同速推近，前景层先出画 | 前景 1.3×、中景 1.0×、背景 0.7× 速度 | ✓ 部分（视差接缝） |

### 族 E · 世界连续族——最丝滑（同世界重排，**默认首选**）
| 成员 | 原理 | 已实现 |
|------|------|--------|
| 容器换血 | 容器不动，内容沿 current 滑出/滑入 | ✓ 变体 A |
| 元素挪位 | 同一 DOM 节点 transform 重排 | ✓ 变体 B |
| **聚拢-长出** | 旧内容向屏心收缩沉没，新内容自中心长出 | ✓ 变体 C |
| 元素接力（morph-lite） | 单标志元素飞成下一场标题/容器 | ✓ city-night |
| morph-kit 全套 | 多元素共享元素飞行 | ✓（窄场景） |
| 连续 zoom 穿越序列 | 穿越点=下一场构图中心，多场一镜到底 | ✓ lab 式④ |

### 族 F · 音频桥——归用户后期（交接清单）
J-cut / L-cut / sound bridge：**交付说明附「接缝时刻表 + 各场首尾声音意图」**，剪辑师即可做声音桥。
已并入 audio-pacing.md（BPM 网格 + 接缝时刻表）。

## §2 丝滑参数科学（深化）

- **三种隐藏切换点的机制**：①遮挡（切点被前景盖住）②极值（blur/亮度/缩放的极值帧处切换——
  峰值帧注意力最低）③运动（切点两侧运动方向一致，眼脑补完）。**高级转场=三机制的组合**；
- **交叉期亮度连续公式**：交叉中点两场亮度差应 <20%（否则感知为闪变）；
- **缓动组合行为**：位移类 in/out **对称**（power2/3.inOut）=丝滑；**抵达类不对称**（in 急出缓）=冲击。
  同一转场内混用对称与不对称=生硬；
- **时长-复杂度律**：转场元素越多/位移越大，时长越长（单元素 0.4s、全屏遮挡 0.8s、多元素聚拢 1.0s）。

## §3 叙事/情绪匹配矩阵

| 叙事目的 | 推荐族/成员 |
|----------|-------------|
| 时间流逝 | 族 B（溶解/focus-pull）+ clock wipe（时钟隐喻） |
| 空间转移 | 族 D（ctc/whip pan）+ 族 C（物体擦除） |
| 因果/动作衔接 | 族 A（match cut 动作匹配）+ 族 E（接力） |
| 章节/世界观切换 | 族 C（iris/portal）+ zoom 穿越序列 |
| 对比/冲击 | 族 A（smash cut）+ 反差 iris |
| 深潜/回忆 | 族 B（dip to black + focus-pull） |
| 抵达/收束 | 族 D inverse zoom + 族 E 长出 |

## §4 接缝选型算法 v2

```
1. 两场共享世界吗？
   是 → 族 E（re-layout：换血/挪位/聚拢-长出）【默认】
2. 不共享 → 什么在连续？
   空间连续（同方向运动）→ 族 D（ctc 视差 / whip pan 提速）
   物体/形状呼应 → 族 A match cut / 族 E 接力
   时间流逝 → 族 B 溶解 / clock wipe
   图形/遮挡呼应 → 族 C（iris/物体擦除/矩阵）
   情绪骤变 → 族 A smash cut
3. 参数按 §2 与接缝节奏档（快/标准/慢）取值；相邻接缝不同型；全片词汇 ≤3。
```

## 来源

- [StudioBinder 转场终极指南](https://studiobinder.com/blog/types-of-editing-transitions-in-film/)（含五种子 wipe 与 whip pan）
- [Wikipedia: Film transition](https://en.wikipedia.org/wiki/Film_transition)、[Match cut](https://en.wikipedia.org/wiki/Match_cut)、[J cut](https://en.wikipedia.org/wiki/J_cut)
- [Adobe: 转场类型](https://www.adobe.com/ca/creativecloud/video/discover/types-of-film-transitions.html)、[Adobe: L/J cut](https://www.adobe.com/creativecloud/video/post-production/cuts-in-film/l-and-j-cut.html)
- [NoFilmSchool: Whip Pan](https://nofilmschool.com/whip-pan-technique)（关键：机内完成，两侧镜头自带速度感）、[NoFilmSchool: 隐形切](https://nofilmschool.com/invisible-cut-film-technique)
