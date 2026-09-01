# CHANGELOG

## v1.3 — 2026-08-31

- **字符级物理重组蜕变（Kinetic Glyph Recombination Morphing）**：
  - 新增 `§glyph-morph` 动效配方：在总价（如 `¥ 9,980`）到折合单价（如 `¥ 99.8 / 月`）或大数字到小数字换算时，彻底废弃整块容器切场与眼花缭乱的暴力倒数。
  - 采用**同世界字符级物理重排**：主容器与 `¥` 空间绝对锁定，逗号向内折叠消失（`width: 0, scale: 0`），小数点在数字之间破土生长出（`width: 34px, scale: 0 -> 1, back.out(2.2)`），末尾 0 优雅缩回消散，单位从右侧自然展开，剩余字符平滑渐变为钛金色高光。
- **去 AI 菱形同质化：纯粹悬浮 Baton 系统（Keynote 级极简微排版）**：
  - 摒弃泛滥滥用的 `✦` 菱形星标与厚重外壳；
  - 确立**纯粹悬浮 Baton 系统（Pure Floating Baton Tag）**：3px 悬空微光能量柱（垂直立骨）+ 0.22em 宽字距 + 古典实心中圆点（`·`）+ 0 下划线通透呼吸，呈现纯正 Apple Keynote 级极简高级感。
- **W3C CLReq §3.2.2 中西文混排规范落地**：
  - 在全片中西文/数字交界处规范化注入 0.22em 四分之一全角空格（`.en-gap`），严格锁定西文数字与汉字字谷的基线一致性。
- **文案与容器去重互补分工**：
  - 确立同屏层级法则：大标题承载情感主张与敬意，卡片承载稀缺定标与具体名额，严禁同屏文字信息冗余重复。

## v1.2 — 2026-08-31

- **动态真实视频背景双轨架构（Video Multi-Track Architecture）**：
  - 沉淀真实航拍/动态视频背景骨架，`<video>` 元素直挂 `#root`（Track 0），UI 场景挂 Track 1（`z-index: 10`），彻底根除 `video_nested_in_timed_element` 嵌套校验错误。
- **播放器原生硬件解码调度（make-preview.mjs 2.0）**：
  - 废弃 GSAP 逐帧 seek 视频属性的反模式（解决 5~10fps 解码器堵塞卡顿），重构为浏览器原生 `.play()`/`.pause()` 驱动，自动调度当前活跃场景视频播放并暂停后台视频，实现 60fps 满帧丝滑网页预览。
- **跨场景同世界连续长镜头（Same-World Continuous Long-Shot）**：
  - 规范相邻同源机位场景（如 S3 数据场 → S4 硬件 Bento）的长镜头方案：60fps 原片 0.8x 电影级慢动作延伸，单一 `<video>` 轨道无缝跨场，消除切场画面倒带与重播感。
- **圆角与胶囊美学（Pill & Organic Curves）**：
  - 规范高端/极奢深色场景的容器曲率：标签统一定制为 `border-radius: 40px` Pill 胶囊形态（单行不换行、顶部 1px Specular 镜面高光），卡片采用 `border-radius: 20~24px`，告别生硬方框表格感。
- **文案软化原则（Feature-to-Benefit Softening）**：
  - 确立高端生活健康类视觉文案规范：将生硬的工程技术参数转译为生活体感词汇。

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
