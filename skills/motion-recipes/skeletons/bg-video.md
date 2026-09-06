> 📦 骨架库文件（v0.5.0 拆分，一骨架一文件）· 索引与选型：[../references/scene-skeletons.md](../references/scene-skeletons.md) · 合成契约与公共件：[../core/contracts.md](../core/contracts.md) · 坑表 A/B：见索引文件

## 骨架五 `bg-video` 真实动态视频背景场（2026-08-31 新增）

适用场景：高端产品发布、空间展示、运镜大片、真实航拍/实拍视频作为背景的合成。

### 1. 分轨 DOM 架构契约（Multi-Track Architecture）

真实 `<video>` 元素必须作为直属子节点挂在 `#root` 下（Track 0），严禁嵌套在带 `data-start` 的场景容器内（否则触发 `video_nested_in_timed_element` 报错）；UI 与文字挂在 Track 1（`z-index: 10`）：

```html
<div id="root" data-composition-id="main" data-start="0" data-duration="30" data-width="1080" data-height="1920">
  <!-- Track 0：底层视频轨（直挂 root，独立声明时间） -->
  <video id="s1-vid" class="bg-video" src="assets/shot1.mp4" muted playsinline loop data-start="0" data-duration="6" data-media-start="0" data-track-index="0" data-layout-allow-overflow></video>
  <!-- 跨场景共享长镜头：一个 video 贯穿 S2 与 S3，中间不切断、不重置 -->
  <video id="s2-s3-vid" class="bg-video" src="assets/shot2_long.mp4" muted playsinline loop data-start="6" data-duration="12" data-media-start="0" data-track-index="0" data-layout-allow-overflow></video>

  <!-- 贯穿全局层：品牌栏、时间轴进度线 -->
  <div id="brand-bar">...</div>
  <div id="pline"><i id="pline-fill"></i></div>

  <!-- Track 1：UI 与动效场景轨（z-index: 10，独立编排） -->
  <div id="el-s1" class="clip scene-ui" data-start="0" data-duration="6" data-track-index="1">
    <div class="scene">
      <div class="scrim-up"></div>
      <div class="grade"></div>
      <div class="grain"></div>
      <div class="hero">...文字与 Pill 胶囊标签...</div>
    </div>
  </div>

  <div id="el-s2" class="clip scene-ui" data-start="6" data-duration="6" data-track-index="1">
    <div class="scene">
      <div class="scrim-left"></div>
      <div class="grade"></div>
      <div class="hero">...数据换血 / 卡片...</div>
    </div>
  </div>
</div>
```

```css
/* 视频层与 UI 层 CSS 规范 */
.bg-video {
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block;
  z-index: 2; filter: saturate(.85) contrast(1.08) brightness(.82); will-change: transform;
  opacity: 0; visibility: hidden;
}
#s1-vid { opacity: 1; visibility: visible; }
.scene-ui { position: absolute; inset: 0; z-index: 10; pointer-events: none; }
```

### 2. 动效与运镜配方（GSAP & CSS）

```js
/* 1. 镜头缓推（Ken Burns：CSS transform 在独立 Compositor 线程运行，120fps 丝滑） */
tl.fromTo("#s1-vid", { scale: 1.02 }, { scale: 1.08, duration: 6.0, ease: "slow(0.75, 0.5, false)", immediateRender: false }, 0);
tl.fromTo("#s2-s3-vid", { scale: 1.02 }, { scale: 1.10, duration: 12.0, ease: "slow(0.75, 0.5, false)", immediateRender: false }, 6.0);

/* 2. 切场接缝：视频平滑淡出交接 */
tl.set("#el-s2", { autoAlpha: 1 }, 6.0);
tl.set("#s2-s3-vid", { autoAlpha: 1 }, 6.0);
tl.to("#s1-vid", { opacity: 0, duration: 0.35, ease: "power2.in" }, 6.0);
tl.set("#el-s1", { autoAlpha: 0 }, 6.35);

/* 3. 同世界接缝（S2→S3 @12.0s）：底图视频 s2-s3-vid 纹丝不动继续播放，仅 UI 换血 */
tl.set("#el-s3", { autoAlpha: 1 }, 12.0);
tl.to("#el-s2 .hero", { x: -80, opacity: 0, duration: 0.35, ease: "power2.in" }, 12.0);
tl.set("#el-s2", { autoAlpha: 0 }, 12.35);
```

---
