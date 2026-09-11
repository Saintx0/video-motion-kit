# 虚拟相机 Rig（camera rig）——让"场景切换"退化为"推拉摇移"

> **域声明**：管：全片级虚拟相机的 DOM 架构、对焦数学、GSAP 编排、与接缝体系的关系。不管：单场 Ken Burns（→motion-patterns §camera-with-intent）、滚动相机长卷（→scroll-camera.md）、转场族表（→transitions.md）
>
> **状态：单轴 y-dolly 曾在旧库的 aerospace-countdown 上试点验证（v0.6.4，该示例已随重写删除）**；
> scale 缩放与多轴待第二个试点。试点发现见文末「试点回写」。
> Remotion 官方至今没有统一 Camera 组件（issue #3310）——正路就是自写 rig，本文件给出本栈实现。

## 为什么需要第三态

现有两套运镜各管一段：逐 clip 片每场独立 KB（场与场之间是"切"）、滚动片整页一个相机（scroll-camera）。
缺的是中间态：**逐 clip 叙事但相机连续**——所有场景装进一个 `.world` 容器，对容器做 translate+scale，
推近 = 同一信息单元的展开揭示（transitions §0 的"移"），拉远 = 章节/新信息单元。相机成了转场本身。

## DOM 架构

```html
<div id="root">
  <div id="world">                            <!-- 相机唯一作用对象 -->
    <div id="el-s1" class="clip" data-start="0" data-duration="6">…</div>
    <div id="el-s2" class="clip" data-start="6" data-duration="6">…</div>
  </div>
  <!-- HUD/品牌标/暗角在 world 之外——不随相机移动 -->
</div>
```

```css
#world { position: absolute; inset: 0; transform-origin: 0 0; }
```

## 对焦数学

以画面点 (cx, cy) 为焦点、缩放 s（w/h = 舞台尺寸）：

```
transform-origin: 0 0
translate = ( w/2 − cx·s ,  h/2 − cy·s )
scale     = s
```

```js
/* 把相机对准 (cx, cy) 并推到倍率 s： */
function camTo(tl, cx, cy, s, at, dur) {
  tl.to("#world", {
    scale: s, x: 960 - cx * s, y: 540 - cy * s,      /* 1080p 例 */
    transformOrigin: "0 0", duration: dur, ease: "slow(0.75, 0.5, false)",
  }, at);
}
```

## 编排纪律

1. **相机是唯一主动运动源**（X11 注意力税）：world 在动时，场内 KB/环境 ambient 停用或降档（T10 叠加纪律）；
2. **C¹ 速度连续 + 到站不停死（20260906 试点回写）**：相邻相机段速度匹配（平台 `npx hyperframes check` 会抓运动突跳）；
   **驻留期不停死**——接线性微漂移（≤12px/s）再进入下一段 travel，速度阶跃 <0.5px/帧 不可感知
   （stop-and-go 电梯节奏被用户判"生硬"，见坑表 B）；
3. **五大扁平化触发器**（坑表 B）：`#world` 祖先链禁止 overflow(hidden)/clip-path/opacity<1/filter/mix-blend-mode——
   **相机容器上加 overflow:hidden 是头号坑**，裁切交给最外层 stage 视窗；
4. clip 显隐契约照旧：world 内场景仍按 `data-start/duration` + autoAlpha 显隐，相机 tween 与显隐 set 分离；
5. 与接缝体系的关系：rig **不替代** transitions 族表——它把"移"类转场结构化；真正的"切"（信息单元变更）
   仍然走 ctc/擦除等，只是切完相机在新场景继续自己的连续路径；
6. 场景内的坐标设计要预留相机行程（world 宽于舞台 10-20%，否则推拉没空间）。

## 试点回写（旧库 aerospace-countdown，20260906 实测；该示例已删，结论保留）

- **单轴 y-dolly 成立**：31.2s 六站 SlowMo，world 10240px，全程无卡顿无漂移；竖屏语境纵移正确
  （横移降效）；文字清晰度无问题（全程 scale=1）；
- **发现①（已入坑表 B 语义）**：world 内的**前景道具跟随相机穿越后续章节**——hook 的前景遮挡弧
  在到站后压暗了 M1 卡片。修法：前景遮挡元素必须随离场淡出（C9 出场义务的 rig 变体）；
- **发现②**：rig 片没有"clip 窗口遮蔽"兜底——`.rv` 隐藏元素**漏写 reveal tween 就是永久隐身**
  （遥测读数/金句各漏过一次，抽帧目检抓出）。自查口令：每个 `.rv` 必须能在时间轴里找到同名 fromTo；
- **发现③**：旧库的 velocity-gate 对单 clip rig 片是**平凡通过**（无 `.ph img`、无 #longpage）——这正是它被平台门禁取代的原因之一；
  相机连续性靠 `npx hyperframes snapshot` 抽帧目检；
- scale 缩放（推近的文字清晰度风险）待第二个试点。

## 遗留待验证（第二个试点）

- scale 缩放的文字清晰度（放大发虚？参照 focus-pan 的 1.5-2x 原生绘制铁律）——单轴 y-dolly 已验证无此问题；
- render 耗时增量量化（未单独计量）；
- audit.mjs 静帧检测与相机慢推的交互（本次 0.5s 窗口由内容节拍满足）。
