# examples 索引 — 四大美学旗舰示范成片

本目录收录 **四部全新旗舰示范成片**，分别对应四大美学宇宙、画幅双轨（16:9 与 9:16）、核心骨架与电影级动效，每部均严格按照「分镜表 (storyboard.md) → 视觉规范 (design.md) → 合成源码 (index.html) → 网页预览 (preview.html)」完整落地，并通过 7-Gate 全量门禁校验。

| 目录 | 画幅规格 | 美学原型 | 学什么（核心手艺与经验） | 关键文件 |
|---|---|---|---|---|
| `perspective-web-showcase/` | 16:9 横屏 | **Lucid Studio** (清透商业) | ★ **3D 空间漫游与长网页走读**（骨架十一）：CSS 3D 透视大倾角、双轴协同动力学（长页内部自主丝滑下滚）、Z 轴悬浮气泡视差、柔和漫反射地面投影 | `index.html`、`design.md`、`workflow/storyboard.md` |
| `precision-tech-hardware/` | 9:16 竖屏 | **Precision Tech** (曜石科技) | ★ **极奢硬件与空间发布会**：曜石暗黑+激光青+顶部聚光灯、骨架一（特写缓推）+ 骨架二（晶体记分牌 count-up）+ 骨架九（2.5D 硬件分层抽拉悬浮）、`§rack-focus` 动态拉焦、视线接力与明暗调光 | `index.html`、`design.md`、`workflow/storyboard.md` |
| `warm-editorial-lifestyle/` | 16:9 横屏 | **Warm Editorial** (温暖杂志) | ★ **东方茶道与人文生活美学**：燕麦暖白+焙烤深褐+红泥暖调、胶片微粒 8%、骨架一（人文慢推）+ 骨架三（非对称双色对比）+ 骨架四（宋体大金句+印章盖印）、古典大留白构图 | `index.html`、`design.md`、`workflow/storyboard.md` |
| `brutalist-algorithm-topology/` | 16:9 横屏 | **Brutalist Lab** (硬核工业) | ★ **分布式推理架构与数据走势**：极客深灰+警戒橙+终端绿、坐标网格标尺、调用 `viz-dsl.js` 生成发光流动能量管道与动态生长折线面积图+随动 HUD 指示器、零实拍图纯图解高级置换 | `index.html`、`design.md`、`workflow/storyboard.md` |

## 运行与门禁验证

- **一键全量门禁检验**：进入任意示例目录运行 `node ../../skills/motion-recipes/scripts/gate-check.mjs .`；
- **网页零渲染预览**：直接用浏览器打开任意目录下的 `preview.html`（按 `Space` 播放/暂停，`←` / `→` 逐帧微调，`?t=秒` 直达任意时刻）。
