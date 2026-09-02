# examples 索引 — 五部能跑的成片

多数为「分镜 → design 规范 → index.html 源码 → preview 预览」的完整对照物(早期示例 transitions-lab 仅 index+preview)。
看源码时配合 `skills/motion-recipes/references/scene-skeletons.md` 的骨架与坑表,效果最好。
注:技能 SKILL.md 里提到的 `OUT/...` 路径是源头工作区路径,在本包内对应本目录。

| 目录 | 学什么 | 关键文件 |
|------|--------|----------|
| `skeletons-pilot/` | ★ 四类骨架(hero/data/split/closer)的当前工艺示范:《一双跑鞋的 42 公里》——词块遮罩、count-up reveal、split 纯图形双色、re-layout B 挪位、inverse zoom 收尾 | index.html、workflow/storyboard.md |
| `variants-tea-leaf/` | 变化系统:OKLCH 青瓷绿、bento 网格、环形谱系、印章元素;同一配方库的第二种长相 | index.html、workflow/storyboard.md |
| `transitions-lab/` | 转场词汇演示:四季主题的丝滑转场合集(focus-pull/luma/物体擦除) | index.html |
| `scroll-camera-earth-core/` | ★滚动相机正式作品:12000px 长页、C¹ 速度匹配双段进站、深度 HUD 五体同步、地震波/卷尺共用组件;门禁前后数据记录在 storyboard.md 修订节 | index.html、workflow/storyboard.md(v4/v4.1 修订记录含门禁数据) |
| `per-clip-recipes-reel/` | ★逐 clip 展示片:十项手艺各一段(词块 slam/迷你滚动相机/re-layout A+B/条形/圈层/浮窗+光标/色彩叙事/bento/3D 翻转/zoom-through);**含 clip 显隐契约三件套的标准用法** | index.html、workflow/storyboard.md(修订记录) |

## 运行方式

- 网页预览:浏览器直接打开各目录 `preview.html`(Space 播放/暂停,←→ 跳帧,`?t=秒` 直达任意时刻);
- 重新生成预览:`node ../../skills/motion-recipes/scripts/make-preview.mjs index.html preview.html`;
- 正式渲染(授权门通过后):`npx hyperframes render <项目目录> <输出.mp4> --resolution portrait`(最新版 CLI)。
