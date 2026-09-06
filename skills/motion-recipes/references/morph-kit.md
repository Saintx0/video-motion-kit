# morph-kit —— 共享元素平滑转场（条件苛刻，先读失败模式）

> **域声明**：管：morph-kit 共享元素飞行库(三前提/失败模式/API/铁律)。不管：常规接缝(→transitions.md)、re-layout(→../skeletons/relayout.md)


> `assets/morph-kit.js` 是 20260826-morph-kit-demo 项目留下的成品库（渲染验证过不炸），
> 但**该 demo 的实际视觉效果被用户判定为不好**。本文第一节就是原因。
> 原则：想要 PPT"平滑"，先用 [`../skeletons/relayout.md`](../skeletons/relayout.md) 同世界 re-layout；
> morph-kit 只在三个前提全满足时使用。

## 一、失败模式（为什么 demo 效果差——先对号入座）

**实证**：demo 接缝窗口中后段（bt-12.30.png），画面 80% 是纯色底，
只剩一张小图在右上角飞行——观感是"闪空"，不是"平滑"。

| 失败模式 | 根因 | 症状 |
| --- | --- | --- |
| **清场飞行**（demo 犯的） | 两场布局差异大、配对元素少，默认 `worldFade` 把非共享元素全淡出 | 飞行中后段大面积空场，孤儿飞行物 |
| 退化成交叉淡化 | 配对 ≤1 组时 morph 失去意义，剩下就是 fade | 比 cut-the-curve 还平庸，且违背 motion-doctrine"禁 crossfade" |
| 文字飞行变形 | 文字节点参与 scale 飞行，从大飞小/小飞大时字形被拉伸 | 字糊、发虚 |
| 交接跳变 | `handoff: "snap"` 用在样式/文字有差异的配对上 | 终点一帧切换可见 |

PPT Morph 好看的前提是：**两页共享大量元素和同一个环境，转场是"世界重排"**。
两场本来就长得不一样时，任何飞行都是孤儿飞行。

## 二、三个前提（缺一 = 不够格 morph，降级 re-layout 或 cut-the-curve）

1. **环境延续**：两场的 L0 背景/底色/容器是同一个东西（同图连续 KB 或同底色同容器）。
   若做不到，改用 re-layout（根本不切场）。
2. **配对 ≥3 组**且是"实体"（卡片/照片/芯片/徽章），两场布局本来相近。
   背景**绝不参与 fade**——要么延续，要么开场前就在（`worldFade: false`，见 §四）。
3. **文字不飞行**：标题/正文类文字不进 morph 配对（用 re-layout 换血或 waterfall 进场），
   只允许短 chip/徽章级文字跟随容器飞行。

## 三、安装与最小示例

1. 复制 `assets/morph-kit.js`（本 skill 目录下）到项目 `assets/`；
2. 在 gsap 之后加载：`<script src="assets/morph-kit.js"></script>`；
3. 元素用 `data-mf="shared-id"` 标注（**同场内唯一、不许嵌套、from/to 同 HTML 标签**）；
4. 声明 seam 并 build。

```js
/* 两场各有一个 data-mf="photo" 的元素、data-mf="chip" 的芯片 → 3 组起 */
var mf = MorphKit.create({
  root: "#root",
  tl: tl,                                   // 全片唯一 paused timeline
  defaults: { duration: 0.7, handoff: "auto", worldFade: false }  // 见 §四
});
mf.seam({ from: "#el-s3", to: "#el-s4", type: "morph", duration: 0.8 });
mf.enter("#s4-num", 1.2, { y: 56 });        // 场景局部时刻；模块自动避开转场窗口
mf.build().then(function (report) {
  console.log("[morph-kit]", JSON.stringify(report.seams));
  window.__timelines["main"] = tl;          // 必须 build 完成后再注册（build 异步预载字体/图片后测量）
}).catch(function (err) { console.error(err); });
```

## 四、关键参数与开关

| 参数 | 默认 | 说明 |
| --- | --- | --- |
| `type` | `morph` | 另有 `fade / slide / zoom / wipe`（后四个与 cut-the-curve 重复，没必要用） |
| `duration` | 0.6 | 转场全窗口；**必须 ≤ 较短那场的时长**，相邻接缝窗口不许重叠（脚本自检会 fail） |
| `handoff` | `auto` | 飞行终点交接方式：`snap`（同款样式配对，一帧换）/ `crossfade`（0.12×D 交叉）。样式或文字有差异时 auto 会选 crossfade |
| `worldFade` | `true` | **几乎总该设 `false`**（防清场飞行）。设 false 后非配对元素的出入场由你自己写——方向匹配出入场（cut-the-curve §3 参数） |
| `maxFlyers` | 30 | 超出的配对降级 crossfade |
| `mf.enter(sel, localT, vars)` | — | 写**场景局部时刻**，模块自动顺延到转场窗口之后 |

build 时模块会自动改写两场的 `data-start/data-duration`（各让出半个转场窗）、设 z-index
（from 场 40 压 to 场 20）、飞行补间用代理对象驱动 `translate+rotate+scale` 固定序合成，
颜色走 OKLab 插值（bg/color/borderRadius/boxShadow/子 img 的 objectPosition 都会插值）。

## 五、铁律（脚本会 fail，别试）

- 配对元素**禁用静态 `transform: translate` 定位**——用布局（left/top/flex/grid）定位，
  飞行自己合成位移。指南针指针那种 `rotate` 静态 transform 是唯一例外。
- **禁止嵌套配对**：父容器 data-mf 了，子元素不能再 data-mf。
- `data-mf` 同场唯一；from/to 节点必须是同标签（div→div 可以，div→img 会降级 crossfade 并 warn）。
- 飞行配对的 KB（子 img 的 GSAP 缓推）要**跨接缝连续**：to 场缓推的 from 值 = from 场在
  切点的终值，否则飞行途中内容跳变：

```js
/* S3 img 缓推 1.10→1.16 结束于切点 → S4 从 1.16 起推，飞行全程内容连续（缓动统一 SlowMo） */
tl.fromTo("#s3-photo img", { scale: 1.10 }, { scale: 1.16, duration: X, ease: "slow(0.75, 0.5, false)", immediateRender: false }, t0);
tl.fromTo("#s4-photo img", { scale: 1.16 }, { scale: 1.24, duration: Y, ease: "slow(0.75, 0.5, false)", immediateRender: false }, t1);
```

- seam 声明后 build 会挪 data-start/data-duration——**之后不要再手工改这两场的时序**。

## 六、与流水线的关系

- ledger.json 里 morph 接缝写 `intent: morph`，不计入"转场词汇 ≤3"预算，但**仍然登记**
  （seam-gate 需要全接缝覆盖）；morph 接缝的零重叠/载体连续由 morph-kit 自身的校验保证，
  seam-gate 数值验证若报 carrier 断裂，优先怀疑 KB 不连续（§五最后一条）。
- G1 分镜表就该给每条接缝标注：`同世界重排（re-layout）/ 真同元素跨场（morph，列明配对组数）/ 新世界（cut-the-curve）`。
  分镜时答不出的，默认 cut-the-curve。
