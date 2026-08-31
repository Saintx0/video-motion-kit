# design.md — 《地心 6371》G2b 视觉规范(方向:熔炉 Ember)

## G2a moodboard 结论
三方向样张(moodboard.html):①熔炉 Ember ②地质图工笔 ③白热极简。**选定①熔炉**:
与素材六张的暖热基因最贴(麦田金/岩窗赭/熔岩橙无一冷场主角),且与过往五片(夜蓝金/暖咖啡/城市霓虹/青瓷绿/靛蓝夜空)零重合;
②③作为对照组存档。

## OKLCH token(感色空间直接派生)

| token | OKLCH | 兜底 HEX | 角色 |
|---|---|---|---|
| --bg | oklch(0.13 0.015 50) | #14100C | 全局底(不透明,防白闪) |
| --ink | oklch(0.94 0.012 85) | #F3EEE4 | 主文字(暖象牙) |
| --dim | oklch(0.72 0.03 70) | #C4B49E | 次级文字 |
| --ember | oklch(0.72 0.18 42) | #F08A3C | 熔橙·数字与图形强调(主 accent) |
| --hot | oklch(0.86 0.15 78) | #FFC46B | 金热·关键词 .hl |
| --rust | oklch(0.42 0.11 38) | #7E4426 | 锈棕·线条/边框 |
| --alert | oklch(0.58 0.19 25) | #E24C3A | 仅"180℃ 停钻"语义警示 |
| --whitehot | oklch(0.97 0.02 90) | #FFF6E3 | 白热·内核数字 |

## 光源方向(逐场唯一且连续)
S0 太阳(画面内,右上平射)→ S1 顶部光柱(唯一入口光,自上而下)→ S2 岩窗天光(右上开口)
→ S3 红脉自发光(裂隙内透)→ S4 液流自发光(满画面暖光)→ S5 地心径向内透光。
规律:**光随深度从"天外来光"渐变为"地心自光"**——色彩叙事的物理逻辑。

## 长页连续渐变(色彩叙事载体,12000px 一条出)
#241B12(表土棕)→ #201410 → #231310(岩锈)→ #291409 → #33150A → #431A08 → #57200A(熔炉底)。
间隔带与照片 scrims 必须落在此渐变上;固定层 #heat-glow(底部径向暖光)随深度 opacity 0→.4。
.dither 全页抗 banding + .grain 7%。

## 字体层级(@font-face 铁律,全部 local 声明)
| 角色 | 字体 | 用法 |
|---|---|---|
| 显示衬线 | Noto Serif SC / Source Han Serif SC 900 | kicker/headline/金句 |
| 数字 | Bahnschrift 800 tabular-nums | 一切数字 count-up |
| 标签 | DengXian Light 疏排 .18em | chip/eyebrow/HUD |
| 正文回退 | Microsoft YaHei | — |

## 版式规则
- 竖屏字号硬下限:大数字≥96 / headline 84~96 / 正文 34 / 标签 30,<30 禁止
- 停点构图:奇数停点文字块右置(left 8% 文字底 22%),偶数停点左置——相邻停点重心交替
- 信息组 ≤3;数字与相邻行 margin ≥44px;安全区 bottom≥25%(HUD 行除外,HUD 在 6%)
- 共用组件(v4):左缘深度卷尺+骑乘 chip(随相机同曲线生长/骑行,6371 后退场)+ 右缘标尺 + 顶部地震波带(到站脉冲);热光层(载体②)
- 材质:玻璃 chip(rgba ink .06 底+1px rust 边+内高光);间隔带水印=2px 描边空心字 opacity .12
- 动效性格:数字 count-up power1.inOut 1.2~1.5s;词块遮罩升起;条形 power3.out;圈层 draw-on
  (stroke-dashoffset);滚动双段到达 0.7 power1.in + 0.45 power3.out;KB 慢推 slow(0.75,0.5,false)
