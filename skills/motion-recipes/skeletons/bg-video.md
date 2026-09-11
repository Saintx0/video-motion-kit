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



### 3. 实拍商业视频动态包装模式（去框立骨 · 四阶深空阴影 · 大字号行动转化，2026-09-11 实测）

适用：探店实拍、场馆宣传、商业活动招募、品牌成片二次包装。  
核心：**0 实心卡片框、0 遮光 scrim 依赖、去无意义假洋气英文装饰**，文字直接裸浮在画面上，依靠四阶深空文字阴影确保 100% 激光级辨识度，辅以单边 6px 高亮立骨线与 64px~84px 超大转化字号。

```css
/* 实拍视频动态包装核心 CSS */
:root {
  --c-volt: #D4FF00;      /* 电光黄绿强调色 */
  --c-white: #FFFFFF;     /* 皓白大字 */
  --c-deep: #0A0E1A;      /* 纯黑深底 */
  --font-display: "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif;
  --font-mono: "Bahnschrift", "Segoe UI", monospace;
  /* 四阶深空阴影堆栈：0 实心卡片下，在任何高反光球场顶棚/复杂运动背景下实现 100% 激光级文字轮廓 */
  --shadow-deep-4: 
    0 2px 4px rgba(0,0,0,0.9),
    0 6px 16px rgba(0,0,0,0.8),
    0 16px 36px rgba(0,0,0,0.7),
    0 24px 60px rgba(0,0,0,0.6);
}

/* 巨幅通透大字 */
.headline-display {
  font-family: var(--font-display);
  font-weight: 900;
  line-height: 1.08;
  letter-spacing: -0.01em;
  color: var(--c-white);
  text-shadow: var(--shadow-deep-4);
}
.hl-volt {
  color: var(--c-volt);
  text-shadow: 
    0 0 24px rgba(212,255,0,0.45),
    var(--shadow-deep-4);
}

/* 单边 6px 高亮立骨线（取代闭合实心卡片框） */
.accent-rail {
  width: 6px;
  height: 100%;
  min-height: 72px;
  background: var(--c-volt);
  box-shadow: 0 0 16px rgba(212,255,0,0.5);
  border-radius: 3px;
  flex-shrink: 0;
}

/* 64px 核心转化行动项 */
.cta-metric-pure {
  display: flex;
  align-items: center;
  gap: 24px;
}
.cta-num {
  font-family: var(--font-mono);
  font-size: 44px;
  font-weight: 900;
  color: var(--c-volt);
  line-height: 1;
  text-shadow: var(--shadow-deep-4);
}
.cta-title {
  font-family: var(--font-display);
  font-size: 64px;
  font-weight: 900;
  color: var(--c-white);
  line-height: 1.1;
  text-shadow: var(--shadow-deep-4);
  white-space: nowrap;
}
.cta-desc {
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 600;
  color: rgba(255,255,255,0.95);
  text-shadow: var(--shadow-deep-4);
  margin-top: 6px;
}

/* 商业文案弹性解耦行：标签 + 副标（中圆点分隔，绝不断行） */
.lead-row {
  display: inline-flex;
  align-items: center;
  gap: 16px;
  flex-wrap: nowrap;
}
.cta-badge {
  display: inline-flex;
  align-items: center;
  background: var(--c-volt);
  color: #0A0E1A;
  font-size: 24px;
  font-weight: 900;
  padding: 6px 18px;
  border-radius: 6px;
  box-shadow: 0 4px 16px rgba(212,255,0,0.3);
  white-space: nowrap;
}
.sub-lead {
  font-size: 32px;
  font-weight: 700;
  color: #FFFFFF;
  text-shadow: var(--shadow-deep-4);
  white-space: nowrap;
}
```

---
