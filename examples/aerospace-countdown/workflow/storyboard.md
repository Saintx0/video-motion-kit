# 分镜表 — 夸父七号 · 五次轨道机动（timeline-race · 相机 rig 试点）

<!-- style-vote
{
  "schema": "style-vote/1",
  "slug": "20260906-aerospace-countdown",
  "seed": "20260906-aerospace-countdown",
  "generatedAt": "2026-09-06T12:00:00Z",
  "form": "timeline-race",
  "family": "lab",
  "variant": "brutalist-mono",
  "dna": { "L": 0.06, "C": 0.7, "R": 0, "T": 0.2, "D": 0.3, "G": 0.9, "N": 0.6 },
  "hue": 25,
  "aspect": "9:16",
  "scenes": 5,
  "skeletons": ["brutalist-poster", "data-hero", "diagram-reveal", "isometric-stack", "closer"],
  "transitions": ["element-relay", "waterfall-cut", "re-layout"],
  "carrier": { "type": "symbol-recur", "note": "轨道轴贯穿全片，节点逐点点亮" },
  "rhythm": "accelerate",
  "layout": "asymmetric",
  "tempo": "100-118"
}
-->

- **美学原型**：Brutalist Lab（硬核工业 / brutalist-mono，hue 25 警戒橙）
- **风格配方票**：如上（pick-style 生成；lab 族 + timeline-race 形态，vs 近期成片 8/9 维不同）
- **画幅规格**：1080×1920（9:16 竖屏）
- **基本参数**：30fps · 总长 31.2s · 场景数 5（单 clip 连续相机 · BPM 100 · 全部到站时刻落小节线）
- **结构说明**：单 clip + world 纵向相机 rig（camera-rig.md 试点）——5 章是相机"到站"节拍而非硬切；
  图形式文字（无旁白）；全片转场词汇 = 连续相机（0 切）+ element-relay（M5 卡接力）≤3 ✓

| # | 时间轴 | 屏显文案（三刀精简 ≤14字） | 景别 | 表现形式 | 骨架类型 | 资产清单 | 动效拍点 | 接缝 | 停留自查 |
|---|--------|----------------------------|------|----------|----------|----------|----------|------|----------|
| S1 | 0–9.6 | 夸父七号 / **五次轨道机动** + M1 Δv 43.2 | 定场 | 大字报+轴全景+数字 | brutalist-poster | 纯图形场：1px 网格 + canvas 星尘(30颗) + 前景虚化行星弧(遮挡10-20%) | 0.5 词块遮罩（视觉奇观钩子）→ 2.0 轴亮出 → 2.8 相机出发 → 4.8 M1 点亮+count-up → 7.6 chips 跟随 | 连续相机 @4.8 到站（小节线） | 数字落定 5.9 → 出发 8.0 = 2.1s ✓ |
| S2 | 9.6–14.4 | M2 倾角修正 / **速度曲线** | 特写 | 趋势+遥测读数 | diagram-reveal | 纯图形场：SVG 曲线 partial reveal + steps 遥测读数 | 9.45 卡入场(提前overlap) → 9.9 曲线生长 1.4s → 11.5 遥测读数 on twos → 12.4 相机出发 | 连续相机 @9.6 到站（小节线） | 曲线落定 11.3 → 出发 12.4 = 1.1s+读数延续 ✓ |
| S3 | 14.4–19.2 | M3 姿态重组 / **三层太阳翼** | 主体 | 架构分层 | isometric-stack | 纯图形场：2.5D 三层抽拉（preserve-3d + 文字 billboard） | 14.25 卡入场 → 15.0 三层抽拉 1.2s → 16.2 定格 → 17.2 相机出发 | 连续相机 @14.4（小节线） | 抽拉落定 16.2 → 出发 17.2 = 1.0s+定格延续 ✓ |
| S4 | 19.2–24.0 | M4 引力弹弓 / **M5 最终入轨 Δv156** | 特写 | 双卡 from:center | data-hero | 纯图形场：双事件卡 + M5 预备蓄力 | 19.05 双卡 from:center → 19.8 M5 预备蓄力 → 20.2 释放 → 21.0 M5 节点点亮(全片唯一overshoot) | 连续相机 @19.2（小节线） | M5 点亮 21.0 → 出发 22.4 = 1.4s ✓ |
| S5 | 24.0–31.2 | 五点全亮 / **追光者，抵达** | 定场 | 金句+全轴点亮 | closer | 纯图形场：全轴 minimap 逐段点亮 + mask 金句 | 24.3 全轴逐段点亮(stagger from:start) → 26.0 金句 mask reveal → 28.5 落版定格（settle 2.7s） | 连续相机 @24.0 到 payoff（小节线） | 金句清晰 27.0 → 31.2 = 4.2s ✓ |

## 填写自查

- **节奏结构**：递进加速（9.6 → 4.8×3 → 7.2 收尾最长）——加速段用 2 小节/场，payoff 3 小节；
- **hold 期 ambient**：canvas 星尘（30 颗 ≤0.25）常驻 + 光斑脉动（7s yoyo）——环境层与信息层分离（预算 #9/#10：运动源 = 相机 1 + 粒子 1 + 光斑 1 = 3 ≤4 ✓）；
- **overshoot 纪律**：全片唯一 back.out 在 S5 之前 M5 节点点亮（21.6s），色彩/透明度无过冲 ✓；
- **预烘焙景深**：S1 行星弧前景为 CSS 静态 blur（永不动画）；S1 离场时大字 sharp/blur 双层交叉淡化（C7）；
- **预备与跟随**：M5 事件卡预备蓄力（反向 8-12%）后释放；M1 chips 落定后跟随 +0.15s；
- **on twos**：S3 遥测读数 steps(8)（仪表跳变语义），其余 on ones；
- **构图**：标题基线 y≈1/3、运动方向侧 lead room、前景遮挡行星弧；底部 484px 安全区无信息元素；
- **景别配比**：定场→特写→特写→主体→定场（无连续同景别 ✓）；
- **图形式文字**（无旁白）：全片按拍点进出，不走字幕式。
