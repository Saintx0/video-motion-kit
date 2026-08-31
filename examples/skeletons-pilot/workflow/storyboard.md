# 分镜表 — 《一双跑鞋的 42 公里》pilot-v2(1080×1920 · 30fps · 28s · 逐 clip 骨架教学片)

## 定位
四类骨架(hero / data / split / closer)的**当前工艺标准示范**——替换 20260829 旧 pilot 成为入门首选参考实现。
对比旧片的升级:OKLCH token、SlowMo 运镜、词块遮罩、count-up reveal、显隐契约三件套、CSS 全量预隐藏、
grade+scrim+grain+stair 质感、文案三刀、G6 三道门禁。

## Step 0 差异化(vs earth-core / recipes-reel / tea / city-night / coffee)
结构:逐 clip 五场(与 recipes-reel 十段展示片区分:本片是**单一叙事**);贯穿:全片同一 grade 与顺向缓推;
色彩:**暖炭黑+猩红+象牙**(产品编辑风,过往零重合);景别:特写开场(逆向叙事钩子)。

## 分场表

| # | 时间 | 骨架 | 屏显文案(三刀后) | 照片 | 动效拍点 | 接缝 |
|---|------|------|------|------|----------|------|
| S0 | 0–5.5 | hero-photo | MARATHON·42.195 KM / **从这一步开始** / 一双跑鞋的全程 | ph-start 红底红鞋 | 0.4 eyebrow→0.65 词块遮罩 headline→1.6 sub;KB slow 1.08→1.15 | 开场(特写钩子) |
| S1 | 5.5–11 | data-hero | 一双跑鞋的全程 / **55,519 步** count / 步幅 76 cm·4 小时完赛 | ph-run 台阶橙鞋(暗部 scrim) | 5.9 kicker→6.1 count 1.4s→8.0 双 chip→9.8 注脚 | ctc LEFT |
| S2 | 11–16 | split-compare(纯图形) | 前半程 **1:52** / 后半程 **2:05** / 撞墙·发生在 30 KM | 无(红黑双色块) | 11.4 线 draw→11.8 双 tag 依次→14.0 撞墙注脚 | ctc UP |
| S3 | 16–21.5 | hero+card(re-layout B) | SUB-3 破三 / **每公里 4 分 15 秒** / 连续 42.195 KM·不许慢一步 | ph-shoe 黑白棚拍 | 16.5 卡入场→17.6 挪位(右上,scale .78)→18.1 内容换血→20.0 spec | ctc LEFT |
| S4 | 21.5–28 | closer | **每一步 · 都算数** / EVERY STEP COUNTS | ph-start2 红底(首尾呼应) | 21.5 inverse zoom 1.25→1 → 22.3 金句词块→24.0 金线→定格 | inverse zoom-through |

## 资产清单(全部目检 ✓)
- ph-start.jpg:黑白棚拍跑鞋特写(S0/S4,cp 副本 ph-start2;逆光粉高光)
- ph-run.jpg:混凝土台阶+橙鞋(明度对比强,暗部信息足)
- ph-shoe.jpg:红底猩红跑鞋特写(S3,与 --red token 同源)
- 纯图形场 1/5=20% ✓;重复引用按坑表 cp 独立文件 ✓

## 指标换算
55,519 步 = 42,195 m ÷ 0.76 m 步幅;SUB-3 = 全马 3 小时内,配速 4:15/km;撞墙多发生于 30–35 km。
