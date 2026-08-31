# design.md — 《配方巡礼》G2b(方向:图纸 Blueprint)

## G2a 三方向
①图纸 Blueprint(选定)②胶片 Laboratories(琥珀+胶片框)③杂志 Editorial(米白底黑字)。
选定①:展示片的语义就是「工艺规格书」,工程图纸美学与内容同构;且近黑+电青+网格纸在本区五部成片中零重合(夜蓝金/暖咖啡/霓虹/青瓷/熔炉橙)。②③存档。

## OKLCH token
| token | 值 | 角色 |
|---|---|---|
| --bg | #0B0F14 | 近黑蓝图底(不透明防白闪) |
| --ink | #EDF3F6 | 主文字 |
| --dim | #93A8B4 | 次级/标注 |
| --cy | #57D7E8 (oklch .82 .12 200) | 电青·强调/网格高亮/条形 |
| --amb | #F0B35C | 琥珀·hl 关键词(与电青互补,占比 <10%) |
| --line | rgba(87,215,232,.16) | 网格纸线 |

## 网格纸背景(固定层)
8px 细格 + 96px 主格 双层 repeating-linear-gradient,opacity .5;四角留 white space 呼吸。dither+grain 照常。

## 字体(@font-face local 铁律)
- 显示:Noto Serif SC 900(标题/金句)
- **规格标注:Consolas mono(段号/spec chip/参数——工程图纸语义,本区首次启用)**
- 正文回退:Microsoft YaHei

## 版式规则
- 居中规格书版式:标题居中,四角信息(角标 TL 段号/TR tape/BL spec chip/BR 进度%)
- 竖屏字号下限:标题 84+/spec chip 30/注解 34;数字 tabular
- 玻璃卡:rgba(14,20,26,.62)+1px rgba(87,215,232,.35) 边+内高光+backdrop-blur 6px(渲染器不支持 backdrop 时退化为半透明,无碍)
- 动效性格:词块 slam(0.16s expo)+ 双段进站(C¹)+ KB SlowMo + 挪位 power2.inOut + 翻转 power3.inOut
