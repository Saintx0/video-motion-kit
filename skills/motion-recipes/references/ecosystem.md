# 生态对标与拉片清单（20260906 外部研究 B2 浓缩）

> **域声明**：管：外部开源项目里"值得拉片"的是什么。不管：本库配方本体。
> **用法**：发明新手法前先看这张表有没有人做过；学**编排思路**，不搬技术栈
> （Remotion=React、Motion Canvas=自有 DSL，我们是 HyperFrames+GSAP）。
> star 为 2026-09-06 快照；完整来源清单见外部研究报告 B2（工作区 `research/20260906-html-video-ppt-feel/`）。

| 项目 | star | 拉什么 |
|---|---|---|
| [motion-canvas](https://github.com/motion-canvas/motion-canvas) | 19.0k | **time-events**（命名节拍 + 波形拖拽 + 级联重排）——最可迁移的单点创新，audio-first 的终态形态；Camera/followCurve（只动机位） |
| [remotion-dev/skills](https://github.com/remotion-dev/skills) | 4.5k | **官方把"反 PPT 感"沉淀成机器可读规则库**——本库 lint 思路的外部对标锚点 |
| [revideo](https://github.com/redotvideo/revideo) | 4.0k | Remotion 思想的 MIT 实现（许可参考） |
| [pomber/stargazer](https://github.com/pomber/stargazer) | 1.4k | 单人运镜感的缓动节奏 |
| [github-unwrapped-2023](https://github.com/remotion-dev/github-unwrapped-2023) | 1.3k | 数据事件驱动场景编排标杆 |
| [Mockoops](https://github.com/IamManchanda/mockoops) | 583 | CSS perspective 低成本镜头感 |
| [template-audiogram](https://github.com/remotion-dev/template-audiogram) | 269 | 音频→字幕→波形时间耦合的最小样本 |
| [remotion-bar-race-chart](https://github.com/hylarucoder/remotion-bar-race-chart) | 70 | 数值补间 + 重排 stagger |
| [datavids_public](https://github.com/apsquared/datavids_public) | 33 | 每个数据事件一个场景 |
| [spring-loaded](https://github.com/JonnyBurger/spring-loaded) | 15 | 高密度 spring 编排的逐帧教材 |

**配套基建速查**（思路可移植性标注）：
- Remotion `@remotion/transitions`（接缝双场同渲 + 总长缩短）——我们的 C9 接力公式已有等价纪律；
- Remotion `spring(durationInFrames, durationRestThreshold)`——物理曲线拉伸到精确帧长（GSAP 无对应，原则已入 §曲线按角色）；
- Motion Canvas time-events——**建议作为 audio-first 的演进方向**（beat-grid 的拍线若能挂波形可视化，编排效率翻倍；ROADMAP 立项评估）；
- GSAP stagger（from/grid/axis/ease/amount）、Flip、CustomEase、SplitText（3.13+ 免费）——已在各配方引用。
