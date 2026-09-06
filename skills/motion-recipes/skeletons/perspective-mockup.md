> 📦 骨架库文件（v0.5.0 拆分，一骨架一文件）· 索引与选型：[../references/scene-skeletons.md](../references/scene-skeletons.md) · 合成契约与公共件：[../core/contracts.md](../core/contracts.md) · 坑表 A/B：见索引文件

## 骨架十一 `perspective-mockup` 3D 空间漫游与倾斜长网页展示场

适用：SaaS 产品演示、官网/长网页深度走读、课程宣传片包装、媒体资讯热榜、现代作品集展示（对应高质感 3D 倾斜长网页动画，彻底消灭平面感）。  
核心结构：高饱和通透渐变深空 + 3D 空间倾斜悬浮画卷（带立体漫反射投影与镜面扫光）+ 画卷内部长网页自主丝滑向下滚动 + 关键部件沿 Z 轴抽拉悬浮视差。

```html
<div id="el-s11" class="clip" data-start="48.0" data-duration="6.0" data-track-index="1">
  <div class="scene perspective-scene">
    <!-- 背景层：高饱和微光渐变（蓝紫/暖金科技空间），带微弱透镜光晕 -->
    <div class="ambient-gradient-purple"></div>
    <div class="ambient-spotlight"></div>

    <!-- 3D 透视视界容器 (perspective: 1400px) -->
    <div class="mockup-viewport">
      <div class="mockup-world" id="s11-world">
        <!-- 3D 悬浮投影层：投射在虚拟地面的柔和深空阴影 -->
        <div class="mockup-shadow" id="s11-shadow"></div>

        <!-- 3D 主体画卷卡片 (带倾斜角度、立体厚度与金属微光) -->
        <div class="mockup-board" id="s11-board">
          <!-- 顶部镜面反光光扫条 -->
          <div class="board-specular-bar"></div>

          <!-- 内部独立滚动视窗 (overflow: hidden 保障卡片圆角边缘整洁) -->
          <div class="mockup-scroll-window">
            <!-- 真实丰富长网页内容 (在 3D 面内丝滑下滚) -->
            <div class="mockup-longpage" id="s11-page">
              <!-- 顶部横排相册 -->
              <div class="page-top-gallery">
                <div class="gallery-col col-1"><img src="assets/ph-gal1.jpg" alt="模特"></div>
                <div class="gallery-col col-2"><img src="assets/ph-gal2.jpg" alt="休闲"></div>
                <div class="gallery-col col-3"><img src="assets/ph-gal3.jpg" alt="户外"></div>
              </div>

              <!-- 核心资讯与 24 小时热榜表格 -->
              <div class="page-body-section">
                <div class="page-rank-title">
                  <span class="rank-line"></span>
                  <span class="rank-txt">24小时热门排行</span>
                  <span class="rank-line"></span>
                </div>
                <div class="page-rank-grid">
                  <div class="rank-item"><b>1</b><span>夏天一到，女明星集体翻牌这条裙子？</span></div>
                  <div class="rank-item"><b>2</b><span>什么是白女又开始卷这个？</span></div>
                  <div class="rank-item"><b>3</b><span>怎么越时尚，越爱穿这种T恤？</span></div>
                  <div class="rank-item"><b>4</b><span>“路易号”泊驻上海，呈现零售、美食与展览</span></div>
                  <div class="rank-item"><b>5</b><span>谁能不爱上这种“经济上行”的美？</span></div>
                  <div class="rank-item"><b>6</b><span>一眼惊艳的秘密，女明星们都快懂</span></div>
                  <div class="rank-item"><b>7</b><span>刘亦菲度一次假，我的行李箱清单就+1</span></div>
                  <div class="rank-item"><b>8</b><span>甜美又迷人，这波时髦你也抓得住</span></div>
                  <div class="rank-item"><b>9</b><span>看似不起眼的时尚单品，竟然有这么多讲究...</span></div>
                </div>

                <!-- 品牌标志与分类导航 -->
                <div class="page-brand-bar">
                  <span class="nav-sub">事件话题 · 娱乐新闻</span>
                  <span class="brand-logo-txt">明星娱乐 <i>STAR</i></span>
                  <span class="nav-sub">影剧综艺 · 明星大咖</span>
                </div>
              </div>

              <!-- 底部视频/课程卡片展台 -->
              <div class="page-video-cards">
                <div class="vid-card"><img src="assets/ph-vid1.jpg" alt="剪辑课"><div class="vid-title">@ 详细而完备的剪辑课</div></div>
                <div class="vid-card"><img src="assets/ph-vid2.jpg" alt="海报"></div>
                <div class="vid-card"><img src="assets/ph-vid3.jpg" alt="人物"></div>
              </div>
            </div>
          </div>

          <!-- Z 轴悬浮突出部件：沿 Z 轴抽拉出表面 36px，产生强烈视差厚度 -->
          <div class="mockup-float-badge" id="s11-badge">
            <span class="badge-dot"></span>
            <span class="badge-text">LIVE STREAMING · 实时热点</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
```

```css
/* 3D 舞台与透视空间 (16:9 与 9:16 自适应) */
.perspective-scene { position: relative; width: 100%; height: 100%; overflow: hidden; }
.ambient-gradient-purple {
  position: absolute; inset: -10%;
  background: radial-gradient(circle at 80% 20%, #7B42F6 0%, #4028B8 35%, #180D48 70%, #08031A 100%);
  filter: blur(40px); opacity: 0.92;
}
.ambient-spotlight {
  position: absolute; width: 900px; height: 900px; left: 10%; top: -10%;
  background: radial-gradient(circle, rgba(255,100,240,0.25) 0%, rgba(0,0,0,0) 70%);
  pointer-events: none; mix-blend-mode: screen;
}

/* 透视视口：声明物理景深与 3D 上下文 */
.mockup-viewport {
  position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
  perspective: 1400px; perspective-origin: 50% 48%;
}
.mockup-world {
  position: relative; width: 1100px; height: 680px;
  transform-style: preserve-3d; will-change: transform;
}

/* 底部漫反射投影：伴随卡片倾斜产生巨大柔和悬浮感 */
.mockup-shadow {
  position: absolute; width: 1060px; height: 640px; left: 20px; top: 80px;
  background: rgba(0, 0, 0, 0.58); border-radius: 28px;
  filter: blur(55px); transform: translateZ(-80px) rotateX(22deg) rotateY(-16deg);
  opacity: 0.85; pointer-events: none;
}

/* 3D 倾斜主体画卷 */
.mockup-board {
  position: absolute; inset: 0;
  background: #FFFFFF; border-radius: 22px;
  border: 1px solid rgba(255, 255, 255, 0.4);
  box-shadow: -20px 30px 80px rgba(10, 2, 35, 0.45), 0 10px 30px rgba(0, 0, 0, 0.25);
  transform-style: preserve-3d;
  /* 初始 3D 姿态：大透视倾斜 */
  transform: rotateX(22deg) rotateY(-16deg) rotateZ(5deg);
  will-change: transform;
}
.board-specular-bar {
  position: absolute; top: 0; left: 0; right: 0; height: 2px;
  background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.9) 30%, rgba(255,255,255,0.2) 100%);
  border-radius: 22px 22px 0 0; z-index: 10;
}

/* 内部溢出裁切视窗与长网页 */
.mockup-scroll-window {
  position: absolute; inset: 0; border-radius: 22px; overflow: hidden;
}
.mockup-longpage {
  position: absolute; top: 0; left: 0; width: 100%;
  color: #1A1A1A; font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
  will-change: transform;
}

/* 长网页内部细节 (图1 精准复刻) */
.page-top-gallery { display: flex; height: 240px; width: 100%; gap: 6px; overflow: hidden; }
.gallery-col { flex: 1; overflow: hidden; }
.gallery-col img { width: 100%; height: 100%; object-fit: cover; }
.page-body-section { padding: 24px 36px; background: #FFFFFF; }
.page-rank-title { display: flex; align-items: center; justify-content: center; gap: 16px; margin-bottom: 20px; }
.page-rank-title .rank-line { height: 1px; width: 90px; background: #222; }
.page-rank-title .rank-txt { font-weight: 700; font-size: 20px; letter-spacing: 2px; color: #111; }
.page-rank-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px 20px; }
.rank-item { font-size: 13px; color: #333; line-height: 1.4; display: flex; gap: 8px; border-bottom: 1px solid #EEE; padding-bottom: 8px; }
.rank-item b { color: #000; font-weight: 800; font-size: 15px; }
.page-brand-bar { display: flex; align-items: center; justify-content: space-between; margin-top: 24px; padding-top: 14px; border-top: 1px solid #E5E5E5; }
.brand-logo-txt { font-size: 26px; font-weight: 900; font-family: "Didot", "Times New Roman", serif; letter-spacing: 1px; }
.brand-logo-txt i { color: #D62424; font-style: normal; font-size: 28px; }
.nav-sub { font-size: 12px; color: #666; letter-spacing: 1px; }
.page-video-cards { display: flex; gap: 14px; padding: 18px 36px 40px; background: #111; }
.vid-card { flex: 1; height: 160px; border-radius: 8px; overflow: hidden; position: relative; }
.vid-card img { width: 100%; height: 100%; object-fit: cover; }
.vid-title { position: absolute; top: 12px; left: 12px; color: #FFF; font-size: 13px; text-shadow: 0 2px 8px rgba(0,0,0,0.8); }

/* Z 轴悬浮气泡标签 (跳出表面 36px) */
.mockup-float-badge {
  position: absolute; right: 28px; top: 200px; z-index: 25;
  background: rgba(18, 10, 40, 0.88); border: 1px solid rgba(255, 120, 240, 0.6);
  padding: 8px 16px; border-radius: 30px; display: flex; align-items: center; gap: 8px;
  color: #FFF; font-size: 13px; font-weight: 700;
  box-shadow: 0 16px 32px rgba(0, 0, 0, 0.45);
  transform: translateZ(36px);
  will-change: transform;
}
.mockup-float-badge .badge-dot { width: 8px; height: 8px; border-radius: 50%; background: #FF3B88; box-shadow: 0 0 10px #FF3B88; }
```

```js
/* GSAP 动效配方：双轴协同动力学（空间运镜拉正缓推 + 平面内部长网页自主滚动 + Z轴悬浮视差） */
tl.set("#el-s11", { autoAlpha: 1 }, 48.0);

// 1. 空间相机运镜：从大倾角俯瞰，缓推拉正（X: 22° -> 12°, Y: -16° -> -6°, scale: 0.94 -> 1.05）
tl.fromTo("#s11-board",
  { rotateX: 24, rotateY: -18, rotateZ: 5, scale: 0.92 },
  { rotateX: 13, rotateY: -6, rotateZ: 2, scale: 1.04, duration: 6.0, ease: "slow(0.7, 0.5, false)" },
  48.0
);
// 投影伴随倾角与光线变化柔和变形
tl.fromTo("#s11-shadow",
  { rotateX: 24, rotateY: -18, x: 0, opacity: 0.75 },
  { rotateX: 13, rotateY: -6, x: 30, opacity: 0.92, duration: 6.0, ease: "slow(0.7, 0.5, false)" },
  48.0
);

// 2. 长网页自主滚动浏览：以 C¹ 连续曲线向下平滑推进 480px（带来身临其境的漫游感）
tl.fromTo("#s11-page",
  { y: 0 },
  { y: -440, duration: 5.2, ease: "power2.inOut" },
  48.4
);

// 3. Z 轴悬浮部件弹现与厚度拉伸
tl.fromTo("#s11-badge",
  { scale: 0.8, opacity: 0, z: 0 },
  { scale: 1.0, opacity: 1, z: 42, duration: 0.8, ease: "back.out(1.8)" },
  49.0
);

tl.set("#el-s11", { autoAlpha: 0 }, 54.0);
```

---
