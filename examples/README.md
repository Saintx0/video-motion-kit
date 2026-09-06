# examples — 示范成片库规范与课程表

本目录收录 **五部旗舰示范成片**，全面验证并覆盖四大美学原型、画幅双轨（16:9 与 9:16）、核心场景骨架、下一代电影级动效，以及美学参数化生长体系。

## 每课的目录标准

```
examples/<slug>/
├── README.md                 ★ 这课教什么、对应哪些 references、怎么跑
├── index.html                合成源码（通过 gate-check 全部门禁）
├── preview.html              网页自适应预览（make-preview.mjs 自动生成）
├── assets/                   素材或图解 DSL 库
├── workflow/storyboard.md    分镜证据（通过 storyboard-lint 机器门禁，0 ERROR）
└── design.md                 视觉规范与 CSS Token 证据
```

## 课程表

| 课程 | 画幅 | 美学原型 | 示范的手艺 | 对应 references |
|---|---|---|---|---|
| `perspective-web-showcase` | 16:9 横屏 | Lucid Studio | 骨架十一：3D 空间漫游与长网页走读 + Z 轴气泡悬浮 + 柔和漫反射投影 | `skeletons/perspective-mockup.md`（骨架十一）+ scene-skeletons.md（坑表） |
| `precision-tech-hardware` | 9:16 竖屏 | Precision Tech | 骨架一+二+九（2.5D 硬件分层抽拉）+ 动态拉焦 + 晶体记分牌 count-up | `motion-patterns.md` (§rack-focus, §focus-relay) |
| `warm-editorial-lifestyle` | 16:9 横屏 | Warm Editorial | 骨架一+三+四（双色对比与宋体金句海报）+ 暖调胶片 LUT + 胶片微粒 8% | `design-language.md` (原型C, 暖调LUT) |
| `brutalist-algorithm-topology` | 16:9 横屏 | Brutalist Lab | 骨架七+八（能量管道拓扑与动态趋势图）+ `viz-dsl.js` + 纯图解无实拍高级置换 | `viz-dsl.js`, `skeletons/process-flow.md` + `diagram-reveal.md` |
| `cyber-neural-terminal` | 16:9 横屏 | Cyber Terminal | 美学生长实证：`aesthetic-seed` 5维参数化自衍生 + 霓虹双色光晕 + CRT 扫描线 + 3D 终端卡片悬浮 | `aesthetic-growth.md`, `aesthetic-seed.mjs` |

## 怎么跑

- **一键通关门禁**：`node ../../skills/motion-recipes/scripts/gate-check.mjs .`
- **浏览器看片**：浏览器打开 `preview.html`（Space 播放，`?t=秒` 直达）
