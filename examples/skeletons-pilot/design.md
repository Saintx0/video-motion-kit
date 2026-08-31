# design.md — pilot-v2《一双跑鞋的 42 公里》(产品编辑风 Product-Editorial)

## 色彩:OKLCH(暖炭黑 + 猩红 + 象牙,与照片本体同源)
| token | 值 | 角色 |
|---|---|---|
| --bg | oklch(0.16 0.01 40) ≈ #1A1412 | 暖炭黑底 |
| --ink | oklch(0.93 0.015 70) ≈ #F1EAE2 | 象牙主文字 |
| --dim | oklch(0.68 0.03 60) ≈ #B3A396 | 次级 |
| --red | oklch(0.55 0.19 29) ≈ #D8402E | 猩红·强调(与 hero 照片同源) |
| --amb | oklch(0.75 0.13 60) ≈ #E89B55 | 橙金·hl(与台阶橙鞋呼应) |
| --line | rgba(241,234,226,.16) | 分隔线 |

注:S0/S4 实图为黑白棚拍鞋,猩红 token 由 S3 红底鞋特写与色块场承担。
材质:玻璃 chip 沿用;grain 7% + dither 抗 banding;全片照片统一 grade(压饱和 .65/对比 1.08/亮度 .78)。

## 字体
Noto Serif SC 900(标题)/ Bahnschrift(数字)/ DengXian Light(标签)——全量 @font-face local。

## 版式
竖屏下限:标题 84+ / 正文 34 / 标签 30;文案左下为主(S3 卡片右上挪位制造重心交替);
段间留呼吸,信息组 ≤3。
