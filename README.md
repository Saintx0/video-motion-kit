# Video Motion Kit

**给任何 AI Agent 的视频动效生产工具包** —— 把「HTML + GSAP → MP4」视频生产中沉淀的配方、规范、检测工具与示范成片,装进一个可直接克隆的仓库。经过 7 部成片验证,专治视频「像 PPT」。

- 技术栈:HyperFrames,声明式时间轴的 HTML 合成,确定性逐帧渲染
- 版本:v0.3.1 · 2026-09-03(成片库彻底重置:清退旧成片,重构四大美学宇宙旗舰示范展厅) · 变更清单见 [CHANGELOG.md](CHANGELOG.md)
- 许可:MIT,示例照片来自 Unsplash License

```bash
git clone https://github.com/Saintx0/video-motion-kit.git
```

---

## 快速开始

按你的 Agent 能力三选一:

**A. 支持 SKILL.md 技能发现** —— 把 `skills/motion-recipes/` 整个目录拷进技能目录。之后凡遇「做视频」,先通过 30 秒意图转译表锁定美学原型与骨架组合,按需加载 reference。

**B. 无技能机制** —— 把本 README 与 `skills/motion-recipes/SKILL.md` 附给 Agent 作为工作指令。SKILL.md 内含完整文件路由表,做哪一步读哪一篇,按需加载。

**C. 只查答案** —— 按主题翻 `skills/motion-recipes/references/`,或直接读 `examples/` 里能跑的成片源码。

## 目录结构

```
video-motion-kit/
├── package.json         ★ 统一工程化 CLI 入口 (npm test / npm run check / npm run lint:*)
├── .github/workflows/   GitHub Actions CI(基于 npm test 的全量门禁回归)
├── README.md            入口与接入指引
├── PIPELINE.md          7-Gate 生产流水线(流程唯一权威)
├── PLAYBOOK.md          血泪叙事 + 本机环境坑(只叙不规)
├── CONTRIBUTING.md      ★ 反哺流程:新经验写进哪个文件、怎么提交
├── CHANGELOG.md         版本与收录清单
├── skills/
│   └── motion-recipes/  可直接安装的技能
│       ├── references/  13 篇收敛于四大能力域:
│       │                🎬 编导与分镜域 (storyboard-template / content-direction / variation)
│       │                🎨 视觉系统域 (design-language / aesthetic-research)
│       │                ⚡ 动效与机位域 (scene-skeletons / motion-patterns / transitions-* / scroll-camera / morph-kit)
│       │                🔍 审计与质检域 (anti-flat-audit / audio-pacing)
│       ├── scripts/     gate-check 一体化通关 / storyboard-lint 分镜机器门禁 / design-lint 设计规范检查 /
│       │                velocity-gate 运动门禁 / saliency-audit 视觉显著性审计 / audit 渲染审计 / make-preview 网页预览
│       └── assets/      viz-dsl.js 动态图解DSL / morph-kit.js 共享元素飞行库
└── examples/            四部全新旗舰示范成片(每课含 README,标准见 examples/README.md,索引见 examples/INDEX.md)
    ├── perspective-web-showcase/    ★ Lucid Studio 清透商业:3D 空间漫游与长网页走读(通透蓝紫深空+自主下滚)
    ├── precision-tech-hardware/     ★ Precision Tech 曜石科技:极奢硬件空间发布会(2.5D抽拉+动态拉焦+芯片记分牌)
    ├── warm-editorial-lifestyle/    ★ Warm Editorial 温暖杂志:东方茶道人文美学(古典大留白+胶片微粒+双色对比)
    ├── brutalist-algorithm-topology/★ Brutalist Lab 硬核工业:分布式推理架构拓扑(能量管道+折线生根+纯图解置换)
    └── cyber-neural-terminal/       ★ Cyber Terminal 赛博霓虹:量子智能体终端(美学生长实证+双色霓虹+3D悬浮终端)
```

## 想反哺你的实战经验?

新经验(坑/规范/流程/示例)写进哪个文件、怎么提交 → 读 [CONTRIBUTING.md](CONTRIBUTING.md)。
规则很简单:每个经验只有一个宿主文件,先 grep 再写,禁止双头编辑——本仓库就是这样防止"哪个文件都有"的。

## 五条底线

全部来自真实返工,不碰会返工——但请记住:**底线只保"不难看",不锁"多好看"**。
规则的完整分级(铁律/门槛/默认/创作区)见 SKILL.md「规则的规则」:

1. **先意图转译与 moodboard，后代码** —— 选定四大美学原型之一与画幅，三个方向样张选定基准，再动手写第一行;
2. **照片层或动态图解过半** —— 实拍题材照片层过半（照片是主角）；纯抽象/业务链路题材由四大动态图解骨架（管道拓扑/趋势/2.5D/微观漫游）等价置换，严禁硬插不相干实拍图;
3. **三场试点再批量** —— 先精做代表场景出预览定调,禁止一次写完所有场景;
4. **三道机器门禁全绿** —— 结构检查、设计规范检查（横竖自适应）、运动连续性检查,错误清零才渲染;
5. **渲染授权门** —— 没有 `preview.html` 且未经人工确认满意,禁止导出 MP4;日常迭代走零渲染网页预览,渲染只留给用户点头的最终交付。

## 工具依赖

Node.js 跑全部检测脚本,无额外 npm 依赖;GSAP 走 CDN;ffmpeg 用于审计抽帧;截图/预览用 hyperframes 自缓存浏览器(`npx hyperframes browser ensure`)。各脚本用法见文件头注释,环境坑见 [PLAYBOOK.md](PLAYBOOK.md)。

## 三条工作习惯

同样是血泪换来的:

- 改 `index.html` 前必须重读文件,凭记忆改必翻车;
- 抽帧验证的 URL 必须加时间戳参数,headless 对相同地址走磁盘缓存;
- 用户否掉任何效果,当轮完成「症状 → 根因 → 修法」回流进 reference——这套配方库就是这样长出来的。

## 文档地图

| 想了解 | 去看 |
|--------|------|
| 生产流程与每步必读文件 | [PIPELINE.md](PIPELINE.md) |
| 场景骨架、落地坑表、平滑转场配方 | skills/motion-recipes/references/scene-skeletons.md |
| 转场怎么选、怎么做得丝滑 | skills/motion-recipes/references/transitions-taxonomy.md + transitions-lab.md |
| 滚动相机结构与速度连续性 | skills/motion-recipes/references/scroll-camera.md |
| 配色字体版式的设计决策 | skills/motion-recipes/references/design-language.md |
| 每条规范的美学研究依据 | skills/motion-recipes/references/aesthetic-research.md |

## License

[MIT](LICENSE)。
