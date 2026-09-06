# PIPELINE — 视频生产 7-Gate 流水线(通用版)

> 通用视频生产工作流。技能文件位于本包 `skills/motion-recipes/`。
> 每道 gate 对应必须加载的技能文件;上一环产物未经用户确认,不得进入下一环。

## Gate 总览

| Gate | 做什么 | 必读(skills/motion-recipes/ 下) |
|---|---|---|
| G0 路由 | 确认 brief,选工作流(faceless-explainer / product-launch / motion-graphics / general-video 兜底) | hyperframes 入口技能(若你的环境有);否则与用户确认三要素:主题/时长/竖横屏 |
| G1 素材与分镜 | 产出 `workflow/storyboard.md`:分场表(时间轴/文案/景别/表现形式/骨架/资产清单/动效拍点/接缝/停留自查);**按配方票形态的 beats 铺场次结构(形态管顺序,骨架管版式)** | references/storyboard-template.md + content-direction.md + variation.md(**Step 0 意图转译**) + **`scripts/pick-style.mjs`(多样性选型:叙事形态+风格配方票,读账本机器反重复)** + `scripts/storyboard-lint.mjs`(**G1 机器门禁:含配方票差异校验，全绿才进 G4**) |
| G2a 美术指导 | 选定四大美学原型之一(Precision Tech / Lucid Studio / Warm Editorial / Brutalist Lab);moodboard 三方向样张供选定;「高级感」清单(光源方向/三层景深/非对称/单屏≤3组/照片或图解层≥50%/无连续3场同构图) | design-language.md |
| G2b 视觉规范 | `design.md`:对应原型 CSS token、16:9横屏/9:16竖屏双轨字号层级(@font-face local 铁律)、材质/版式 | design-language.md + aesthetic-research.md |
| G3 运镜总纲 | 多场景像一台连续运镜的摄影机;静帧入场视同失败 | motion-patterns.md;滚动结构另读 scroll-camera.md |
| G4 构建 | 从骨架复制起步(禁裸 div);每场过动效预算表(不达标不进 G5) | **references/scene-skeletons.md(索引/坑表) + skeletons/<骨架id>.md(代码)** + motion-patterns.md;接缝按 references/transitions.md 选型 |
| G4.5 试点+变体选择 | 多场项目先精做 3 场出 preview;**钩子场(至少)做 2-3 版构图变体并排给用户选**(变体菜单=variation.md 骨架变体库),`node scripts/make-variants.mjs index-v1.html index-v2.html` 生成并排预览页 | make-preview.mjs + make-variants.mjs |
| G5 校验 | 三道机器门禁错误清零:首选 `node scripts/gate-check.mjs` 一键串联(storyboard-lint + design-lint + velocity-gate 并自动刷新生成 preview.html) | scripts/gate-check.mjs 及各子脚本文件头用法注释 |
| G6 出片验收 | 反呆板审计 + **自评三问(记忆点/对标/憾点,见 highlights.md)** + preview 交付 + 用户确认后才渲染;渲后 audit.mjs;ffprobe 验收双轨;**当轮惊艳回流** | anti-flat-audit.md + highlights.md + scripts/audit.mjs |

## 结构选择:逐 clip vs 滚动相机

- **逐 clip**(标准):信息密度高、每场独立设计。⚠ 必须遵守「场景 DOM 契约三件套」
  (id 在 class 前 + data-track-index + CSS 默认隐藏/时间轴 set 显隐)——详见 core/contracts.md,缺一预览全叠。
- **滚动相机**:连续叙事/流程/一镜到底;整页一条相机 y tween,丝滑是结构性的。
  ⚠ 速度必须过 C¹ 接缝公式(expo.out 进站),滚动片 G5 加跑 velocity-gate。

## 输出目录约定

```
OUT/<YYYYMMDD>-<slug>/
├── assets/      原始素材(照片下载后必须逐张目检主题)
├── workflow/    storyboard.md 等审核文件
├── design.md    G2 产物
├── index.html   合成(渲染入口)
├── preview.html 网页预览(make-preview.mjs 生成,预览专用)
├── renders/     成片(review.mp4 → final-*.mp4)
└── snapshots/   关键帧审核图(按版本分子目录)
```

禁止在 OUT/ 之外散落项目文件;禁止 `ls | head -1` 取渲染产物(用 `ls -t`)。

## 反馈回流（硬规则，双向）

用户**否掉**任何效果(像 PPT/呆板/卡/回弹/不像)时,**当轮**完成三件事:
1. 「症状 → 根因 → 修法」三列写进对应 reference 的坑表;
2. 能脚本判定的,给 audit.mjs / velocity-gate.mjs 加检测(参照现有写法);
3. 可复用的骨架/配方提升进 skill 资产,禁止只留在项目文件夹。

用户**夸赞**任何效果("这个绝了/帅/有那味儿"),或 G6 自评发现值得沉淀的新手法时,**当轮**登记进
`references/highlights.md`（手法 + 为什么有效 + 怎么复用 + 出处;写不出"为什么有效"不予登记）。
正面清单与坑表对称,库才双向生长（v0.6.0 起,详见 highlights.md）。

## 渲染与验收

**渲染授权门(强制,禁止绕过)**:任何导出 MP4 的请求,执行前必须同时满足——
① 项目 `preview.html` 存在且与当前 `index.html` 同版(make-preview.mjs 重新生成过);
② 用户已在本会话明确满意;改视频同规则,改完先出新 preview 给人看;
③ 三道门禁绿(check + design-lint + 滚动片 velocity-gate)。
缺 preview 或缺用户确认 → 先出 preview 等确认,禁止直接开渲。渲染中断后重跑同样先核对授权。

- 日常迭代:`node skills/motion-recipes/scripts/make-preview.mjs index.html preview.html`,网页里看,满意才谈渲染;
  改动前后对比用 `npm run shot-diff -- 旧版.html index.html`(同帧截图+像素 diff 报告,差异包围盒直接定位改动落点);
- 最终交付(授权后):`npx hyperframes render <项目目录> -o renders/<名>.mp4`(0.8.30+:输出用 `-o`,画幅由 index.html 根容器 `data-width/height` 声明,根容器必须带 `data-composition-id` 三件套——见 core/contracts.md 渲染管线契约),渲后跑 `audit.mjs`,`ffprobe` 验 h264+aac 双轨与时长;
- 进剪映前:`npm run delivery -- <项目目录>` 生成 `delivery/`(subtitles.srt 画面字幕骨架 + edit-notes.md 剪映对接卡:场次入出点/接缝落拍候选/音频四路径速查)——画面轨到成片之间的交接物,配音字幕以配音稿为准;
- 改动触及场景首尾 ~1s 时重开接缝审计。
