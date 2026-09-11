# 合成契约（contracts）—— 现状与操作须知

> ⚠️ **契约的权威不是这份文件**，是 `kit/core/contract.mjs`（机器可读，且被生成期自检与平台 `lint` 双重把关）。
> 这份文件只讲**为什么**和**平台层须知**，不重复字段表。
>
> 本文件于 2026-09-12 在生产环境的 hyperframes **0.8.33** 上重新实测后重写。
> 旧版曾用大段篇幅教人手写 clip 显隐逻辑——那份指导已经**过时且有害**，已删除。

## 一、已经由框架接管的事（不要再自己做）

| 你以为要做的 | 现状 |
|---|---|
| 给 clip 写 CSS `opacity:0; visibility:hidden` | ❌ **不要**。框架按 `data-start`/`data-duration` 接管显隐 |
| 在时间轴上 `tl.set(clip,{autoAlpha:1/0},t)` 控制场景出入 | ❌ **不要**。同上，且会撞 lint 的 clip visibility 规则 |
| 给每个 clip 手动算可见窗口 | ❌ **不要**。可见窗口是半开区间 `[start, start+duration)` |

**实测证据**（2026-09-12 探针）：两份 clip 各 3s、`data-start` 分别为 0 与 3，
全程**未写任何隐藏逻辑**；逐帧采样底色像素得——
t=0/1.28/2.56 显示场景一，t=3.84/5.12 显示场景二，t=6.208（超过根 `data-duration`）为黑。
框架显隐完全正确。

**仍然要做的**：**元素自身**的入场初始态归你管——凡有入场 tween 的元素，
CSS 一律先给 `.rv{opacity:0}`，tween 的 from/to 都要带 `autoAlpha`。
不然 clip 出现到 tween 起跑之间会闪一帧原生态。

## 二、运行时已经保证的事（不必记）

由 `kit/core/contract.mjs` 在生成期保证，并由 `kit/verify` 复查：

- 根元素四件套：`data-composition-id="main"` + `data-width` + `data-height` + `data-duration`
- 时间轴注册键与 composition-id 对齐：`window.__timelines["main"]`
- 每个定时元素都带 `class="clip"` 与 `data-duration`，且 `id` 写在 `class` 之前
- 不产出 `crossorigin`、不产出 `repeat:-1`、不产出 `Date.now()`/`Math.random()`
- 产物脚本在生成期被**冒烟求值**跑一遍，`ReferenceError` / 语法错误当场失败

## 三、平台层操作须知

### 渲染管线（0.8.30+）

- 输出用 `-o`：`npx hyperframes render <项目目录> -o renders/<名>.mp4`
- **画幅完全由根元素的 `data-width`/`data-height` 决定**；旧的 `--resolution portrait` 已不存在
- 缺根元素四件套会静默失败：`HF_DE_COMPOSITION_ROOT_MISSING`，页面 console 无任何报错，只能从渲染日志定位

### 验收门禁

- 日常：`npx hyperframes check`（一次 Chrome 启动，跑 lint + runtime + layout + motion + contrast）
- 首次完整：`npx hyperframes check --snapshots`，看图比看告警更准
- 注意：**lint 有 error 时布局与对比度审计会被关掉**，此时 `check` 报 `0 sample(s)`/`0/0 text checks`——
  看着像"干净"，其实什么都没跑。先清 error 再信那些数字

### 布局审计的逃生舱（用于"这是刻意的"）

| 属性 | 用途 |
|---|---|
| `data-layout-ignore` | 纯装饰元素永不审计（运行时已给环境光斑、canvas 层、装饰点标注） |
| `data-layout-allow-overflow` | 溢出是刻意的。**会连带**压掉该子树的多项检查，注意爆炸半径 |
| `data-layout-allow-overlap` | 刻意的文字分层。运行时已给**参与重叠接缝的入场文字块**标注 |
| `data-layout-allow-caption-zone` | 有意的下三分之一字幕带内容 |

`content_overlap` 跨样本持续出现时是 **error**；只出现一次（入场/出场瞬态）会降级为 info。

### 性能（排查方向表，不是教程）

| 症状 | 诊断 | 修法 |
|---|---|---|
| 预览掉帧 | DevTools Performance 找紫色 Layout 块与 Forced Reflow | 读写分离、动画只动 transform/opacity |
| GPU 内存暴涨 | DevTools Layers 数图层（>50 层可疑） | `will-change` 只给真动画元素；blur/阴影/渐变静态化或预烘焙 |
| 渲染吞吐暴跌（预览正常） | 逐帧 blur 插值 / 大面积 filter / 超大素材 | 预烘焙交叉淡化；素材预降采样（4K 进 1080p 先降 2K 内）、png→jpeg |
| 同帧画面不确定 | 随机/时间源泄漏 | 随机一律 seed 化，时间一律取时间轴 t |

耗时基线：5s 竖屏 30fps 单场景 ≈15s（worker 启动与编码占大头）。
filter blur / ghost 副本 / canvas 氛围层对耗时**无可见增量**。

## 四、独立浏览器播放（可选）

时间轴契约要求 `paused: true`（逐帧求值需要），所以**直接双击 `index.html`** 打开时，
普通浏览器里画面会停在第 0 帧、也没有声音。

运行时为此准备了可选的独立播放驱动：在 spec 里写 `"standalone": true` 即注入。
它带三层环境守卫（headless 渲染进程 / hyperframes 环境），命中即退出，不污染渲染。

**为什么默认关闭**：`npx hyperframes preview`（Studio）同样是用浏览器打开 `index.html`，
在没有可靠信号区分"人双击"与"Studio 打开"之前，默认注入有挡住 Studio 界面的风险。
日常看片请优先用 `npx hyperframes preview`。
