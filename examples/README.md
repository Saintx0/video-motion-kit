# examples — 示例规范与索引

每个示例 = 一「课」：示范**一个还没被别的示例覆盖的配方**，并标注它对应哪些 references。
贡献新示例前读 `../CONTRIBUTING.md` 的「例子怎么贡献」。

## 每课的目录标准

```
examples/<slug>/
├── README.md                 ★ 这课教什么、对应哪些 references、怎么跑
├── index.html                合成源码（通过三道门禁：check / design-lint / velocity-gate）
├── preview.html              网页预览（make-preview.mjs 生成；渲染授权门的第一道）
├── assets/                   素材（主题目检过，来源记录在 storyboard）
├── workflow/storyboard.md    分镜证据（含修订记录与门禁数据）
└── design.md                 规范证据（纯图形早期示例可缺，README 注明）
```

## 怎么跑

- 看：浏览器打开 `preview.html`（Space 播放，`?t=秒` 直达）；预览坏了先重生成：
  `node ../../skills/motion-recipes/scripts/make-preview.mjs index.html preview.html`
- 验：`npx hyperframes check` + design-lint + velocity-gate（滚动相机片）
- 渲（授权门通过后）：`npx hyperframes render . renders/review.mp4 --resolution portrait`

## 课程表

| 课程 | 示范的手艺 | 对应 references |
|------|-----------|-----------------|
| skeletons-pilot | 基础四骨架当前工艺（hero/data/split/closer）+ re-layout B + inverse zoom | scene-skeletons.md、motion-patterns.md |
| variants-tea-leaf | 变化系统实战：同一配方库的第二种长相 | variation.md、design-language.md |
| transitions-lab | 转场词汇演示（早期示例：仅 index+preview，无 design/storyboard） | transitions-taxonomy.md、transitions-lab.md |
| scroll-camera-earth-core | 滚动相机正式作品：C¹ 双段进站、HUD 五体同步、共用组件 | scroll-camera.md |
| per-clip-recipes-reel | 十项手艺展示片 + clip 显隐契约三件套 | scene-skeletons.md（契约与坑表） |
