# CHANGELOG

## v1.1 — 2026-08-31

- 重制示例 `skeletons-pilot`:《一双跑鞋的 42 公里》——四类骨架按当前工艺全部重做
  (OKLCH token、SlowMo 运镜、词块遮罩、count-up reveal、clip 显隐契约、split 纯图形双色、
  re-layout B 挪位、inverse zoom 收尾);PLAYBOOK 新增素材 ID 下载坑。
- README 面向公开发布重写(无本地路径)。

## v1.0 — 2026-08-30

首个打包版本。源自内部视频工作区长期沉淀的 motion-recipes 技能。

### 收录

- **技能** skills/motion-recipes:SKILL.md(五步工序+文件路由)+ references ×13
  (scene-skeletons / motion-patterns / transitions-taxonomy / transitions-lab / scroll-camera /
  variation / content-direction / design-language / aesthetic-research / anti-flat-audit /
  audio-pacing / morph-kit / storyboard-template)+ scripts ×4(audit / design-lint /
  velocity-gate / make-preview)+ assets/morph-kit.js
- **工作区文档**:PIPELINE.md(7-gate 通用版,自 AGENTS.md 蒸馏)、PLAYBOOK.md(经验手册+环境坑)
- **示范片 ×5**:skeletons-pilot / variants-tea-leaf / transitions-lab /
  scroll-camera-earth-core(含 review.mp4 + velocity-gate 前后报告)/ per-clip-recipes-reel

### 截至 v1.0 的关键经验(浓缩)

- 反呆板五步工序:差异化设计 → 骨架起步 → 照片层 → 动效预算 → 接缝选型;「像 PPT」的三个根因各有对应解法
- 平滑转场主力 = 同世界 re-layout(A 换血 / B 挪位 / A+B 组合);morph-kit 仅限三前提
- 滚动相机:速度连续 C¹ 接缝公式(expo.out 进站,T2=0.866·T1);共用组件(仪器/卷尺/波带)是高级感来源
- 三道机器门禁:check(结构)/ design-lint(规范)/ velocity-gate(运动连续性),错误清零才渲染
- 元素接力时机铁律;入场元素必配 CSS 初始隐藏(裸现重播三变体);装饰文字用 SVG data-URI

### 已知边界

- hyperframes layout checker 不适配长页 transform(滚动相机模式以截图人工验收替代)
- 装饰性低透明度文字过不了 text/contrast 检查,一律 SVG data-URI 背景实现
- Windows:WDAC 可能拦截未签名 chrome-headless-shell,用 Edge 替代(见 PLAYBOOK.md §四)
