# 设计语言（design language）——HTML/平面美学 → 视频转译

> **域声明**：管：视觉规范(OKLCH token 派生/字体层级/材质表/网格版式/构图算子)。不管：每条规范背后的文献(→aesthetic-research.md)


> 2026-08-29 长程调研第二轮（视觉设计方向）。视频本质是 HTML 渲染的帧序列——
> web/平面设计的成熟体系（色彩科学、材质语言、版式网格）可以直接迁移。
> 每条 = 「设计原理 → 视频转译 → 可操作参数 → 接入点」。

## 1. 色彩系统：从"选颜色"到"生成颜色"（OKLCH）

**原理**：OKLCH（亮度 L/彩度 C/色相 H）是**感知均匀**色彩空间——改一个分量，视觉结果可预测；
HSL 的问题：同"50%"亮度在蓝和黄上的视觉明度完全不同（蓝显得暗、黄显得刺眼）。
Evil Martians 的迁移宣言是权威参考；CSS 已原生支持 `oklch()`。

**视频转译——design.md 的 token 生成规则（告别拍脑袋配色）**：
- **强调色组**：固定 L、C，只转 H —— `oklch(0.78 0.12 H)`，H 相距 30~60° 的 2~3 个 = 和谐强调组；
- **层次阶梯**：固定 H、C，只降 L —— `L: 0.97 / 0.85 / 0.70 / 0.45 / 0.25` 五级 = 文字层次
  （各级对比度用 WCAG 验证）；
- **底色/照片罩层**：低 C（≤0.04）+ 中低 L —— 彩度压低才不与照片抢；
- **色板自检**：全片 token 的 L 值排序应该呈阶梯（无两个 token 挤在同一亮度带）。

**电影调色叠加**（Noam Kroll / StudioBinder 的导演视角）：四大杠杆 = 色相/饱和度/明度/**对比**；
类型有惯例色（teal-orange 动作、去饱和惊悚、粉彩梦境）——**借鉴惯例的"方向"而不是具体色值**；
色彩叙事：颜色转变预示剧情/章节——与贯穿载体"色彩叙事"直接挂钩（升级：不只 stage 底色变，
**grade 罩层同步变**——暖金片尾的 grade 里加入金的 tint）。

## 1.5 字体角色标准（font roles）——中英文标准栈

**原则**：六种角色各司其职，一部片全用上即「字体丰富且统一」；字体文件下载到 `assets/fonts/` 统一管理。
**特黑力量感铁律**：严禁裸用系统默认 `Microsoft YaHei`（大字号字形松散、900 特黑粗度缺失）。重磅标题与粗野大字报一律使用 `Noto Sans SC Variable`（思源黑体 900 特黑）或 `Noto Serif SC 900`（思源宋体 900 特黑）。

| 角色 | 中 | 英/数字 | 气质 | 来源 |
|------|----|---------|------|------|
| display 无衬线/大字报（标题） | **Noto Sans SC 900 (思源黑体)** | Archivo Black | 工业/先锋/重力量 | 本地+已装 |
| display 衬线（典雅标题） | Noto Serif SC 900（系统已装 VF） | Archivo Black（已下载 `assets/fonts/`） | 权威/杂志 | 本地+已下载 |
| 数字/代号 | — | Bahnschrift（DIN，Win10 自带） | 转播/精密 | 系统 |
| 标签（kicker/眉标） | DengXian Light 疏排 | Segoe UI | 轻盈/精致 | 系统 |
| 诗性/引述 | **KaiTi 楷体**（系统自带；可选升级霞鹜文楷） | — | 手写/人文温度 | 系统/可选下载 |
| 正文 | Noto Sans SC (500~700) / Microsoft YaHei | Segoe UI | 中性可读 | 系统 |
| 强调 | —— 不新增字体，用 .hl 变色/字重 | —— | —— | —— |

**fonts.css 模板**（@font-face local 声明必须逐个写——渲染器只解析声明过的族）：

```css
@font-face { font-family:"Noto Sans SC"; src:local("Noto Sans SC"), local("Noto Sans SC Variable"); font-display:swap; }
@font-face { font-family:"Noto Serif SC"; src:local("Noto Serif SC"); font-display:swap; }
@font-face { font-family:"Archivo Black"; src:local("Archivo Black"), url("assets/fonts/ArchivoBlack-Regular.ttf"); }
@font-face { font-family:"Bahnschrift"; src:local("Bahnschrift"); font-display:swap; }
/* KaiTi 楷体：local("KaiTi") 即用（Win 系统自带），诗句/引述/印章的柔美气质 */
```

**混排规则**：中文标题内嵌英文/数字时英文用 Bahnschrift（大小写+tabular）；引述/诗句整段用楷体；
英文 display（Archivo Black）只用于大写短语（SPRING/SUMMER…），不排长句。
**GSAP 补间铁律**：严禁在 GSAP 中对 `letterSpacing` 进行补间动画（会导致连续重排与 `gsap_non_transform_motion` 报错）；字距扩散与大字冲击一律使用 GPU `x / y / scale / opacity` 补间。

## 2. 材质语言（Materiality）——"premium 来自克制"

**原理**：NN/g——玻璃拟态的本质是**用半透明制造前景/背景的层级与深度**；
2025–26 趋势：设计从扁平走向**触觉材质**（tactile）——grain/noise 纹理（有机温暖、胶片感）、
grainy gradients（渐变+噪点=电影质感）、Apple Liquid Glass（高光随光反应的"活深度"）。
共识：**premium 的信号来自克制**——柔光、subtle blur、电影 grain、材质真实感，而非重拟物堆砌。

**视频转译——材质层级表（一部片 ≤2 种材质，多了变集市）**：
| 材质 | 参数配方 | 用于 |
|------|----------|------|
| 玻璃 | `backdrop-filter: blur(10~12px)` + 渐变半透明底 + **顶部 specular 高光边**（`border-top` 亮色 + `inset 0 1px 0 rgba(255,255,255,.08)`）+ 外投影 | 浮窗、卡片（主体容器） |
| 实心芯片 | 纯色深底 + 1px 描边 + 无 blur（与玻璃形成"哑光/亮面"对比） | chip、标签、facts |
| 胶片层 | grain 6~9% + grade 色罩（全片统一，勿逐场换配方） | L0 照片层 |
| 格内水印大字 | 容器右下角 170px 衬线单字水印（rgba(强调色, .09)，容器 overflow:hidden 裁切溢出）——填充大格空面积，东方/杂志感 | bento 格、宽幅卡片 |
| 高光扫过 | 一次性的 `linear-gradient` 亮带 translate 扫过（强调时刻专用，≤2 次/片） | 峰值拍 |

- **specular 高光边**（Liquid Glass 的微拟版）：容器顶部 1px 亮边 + 左上角内侧微光——
  深色底上的"受光缘"是 premium 感最大的单项杠杆（已有配方，此处确认为材质语言的一部分）；
- grain 是**质感层不是防呆噪点**：全片统一颗粒语言（同 size 同 opacity）， footage 感立刻上来。

## 3. 版式系统：瑞士网格 + 排版层级——竖屏也是页面

**原理**：瑞士风格（International Typographic Style）= 数学网格 + 客观排版 + 功能性限色；
排版层级六变量中**对比与间距是两个最强杠杆**（Pimp My Type/Smashing 的共识）；
web 语境用 CSS Grid 落地（层级网格：内容块宽度按重要性分配）。

**视频转译——竖屏 1080×1920 的网格系统**：
- **文案软化（技术参数 → 感知价值）**：避免冷硬工程参数轰炸（如冷硬数字值、系统内部工程代号），转换为生活体验感与感知价值词汇，将物理参数升华为高维生活方式；
- **12 列网格**：列宽 90px（1080/12），左右安全边距 = 2 列（180px，含安全区）；网格内取位全部
  以列对齐（left 8% ≈ 第 1 列起）——现有骨架的 8%/12% 已经隐含此网格，升级为**显式对齐约束**；
- **间距模数**：全部 margin/padding/gap 取 **8 的倍数**（24/32/40/56/80）——杂距=廉价感的第一来源；
- **层级对比**：headline:kicker 字号比 ≥2.8×（104:36 ✓）；同层级元素字号差 <10% 时应改为完全相等
  （模糊的"差一点"比"相等"更糟）；
- **行长**：中文单行 ≤10 字（1080 宽下 84px 字 = 9 字/行上限），超则强制断行——
  两行排比挤压一行的小字高级得多；
- **竖排**（writing-mode: vertical-rl）是中文独有的高级武器：用于三联/侧标/收尾词——
  每片 ≤1 处（city-night 的三联竖排已验证）。

## 4. 构图与视觉重量（编排层补充）

- **视觉重量三因素**：亮度（亮=重）、饱和（艳=重）、尺寸（大=重）——同帧让"重要的"最重，
  其余降权（压暗/去饱和/缩小）——grade 的另一个职责；
- **负空间是内容**：留白 ≥ 画面 30% 时才"透气"；文字块与照片主体的重叠 ≤1/3 主体面积；
- **对齐只留一种**：每场一个主导对齐（左对齐场内所有元素同左缘；居中场全居中）——
  混用对齐 = 场面失控（现有骨架已遵守，显式化为检查项）。

## 构图算子（消灭「猜坐标」——tea 印章三轮打架的教训）

定位关系用**固定模板**，不用手算：

| 算子 | 模板 | 例 |
|------|------|----|
| 骑缝章 | 印章放 root 层，GSAP `x = 被骑缘x - 印宽/2`，y 贴上缘 | tea S1：x552 骑文字/竖窗交界 |
| 贴顶跟随 | 印章/徽章贴某竖排顶：`y = 竖排top - 印高 - 间距`，水平居竖排 | tea：印章贴竖排顶上方 |
| 屏心聚拢 | 收缩容器 `transformOrigin` 指向屏心方向角，scale 收缩即向心 | tea 四格聚拢、city-night 变体 |
| 同缘对齐 | 同场文字元素共左缘（left 相同 %），间距取模数 | 各骨架 copy 组 |

**多规则打架的预防**：同一选择器只许一条 CSS 规则（design-lint E2 会抓）；定位优先用 GSAP x/y 绝对坐标
（left/top 百分比跨规则覆盖是隐性地雷）。

## 5. 粗野主义大字报排版（Brutalist Typography & Kinetic Overlay）

**原理**：瑞士国际主义风格与粗野主义（Brutalism）排版以**极致对比的巨幅文字**作为视觉空间的主宰骨架；
在视频场景中，单纯的小卡片列表显得单薄碎裂，通过引入 **220px~250px 纯白特黑大字**（Noto Sans SC 900），
将文字直接升华为场景的建筑级背景（Architectural Backdrop）。

**设计与动效法则**：
- **微压字景深穿插（15%~20% Overlap Rule）**：
  3D 实体/主体元素位于中景层，其顶部穹顶或外轮廓仅**轻微压住底层巨幅文字的底部 15%~20%**（约 20~35px 笔锋）。
  - 严禁压过 30%（会腰斩汉字笔画，造成严重阅读障碍）；
  - 严禁完全不压（文字与物体脱节，失去三维空间景深穿插感）；
- **层级重叠标记**：粗野重叠元素在 DOM 上必须声明 `data-layout-allow-overlap="true"`，通过技术校验；
- **大字报下方禁小英文**：大字报主打硬核视觉张力，巨字下方严禁放置细小密集的装饰性英文小字，防止视觉杂乱与重心分散。

---

## 6. 背景运镜解耦与顶层独立品牌标（Clean Dynamic Background + Decoupled Top-Brand Header）

**原理**：全片连贯运镜要求背景具有长镜头呼吸感（Ken Burns 缓慢推进 `scale 1.02 -> 1.10`）。
若背景图上直接印有品牌 LOGO 角标，运镜推进时角标会跟随位移、放大甚至被屏幕边缘裁切。

**架构解耦规范**：
- **Track 0 纯净底图**：底图使用 `clean` 无角标背景，独占 Track 0 进行全时长 60fps 平滑缩放；
- **顶层独立 HUD 常驻**：在舞台顶层设立独立 `<header id="top-brand">`，挂载官方纯白矢量 LOGO（如 `height: 44~48px`），
  固定在左上角安全区内（`top: 48px, left: 56px`），不受任何背景运镜或场景切场影响，常驻全局。

---

## 7. 文案去噪与反空洞虚空设计（Copy De-noising & Anti-Void Layout）

**原则**：
- **拒绝空洞口号堆砌**：删除如“三大盛事·盛启在即”、“运动特权向”等空泛次级副标，将单行核心主标题放大至 88px~96px，凝聚视线；
- **反空洞虚空（Anti-Void Rule）**：底部卡片群禁止盲目使用 `margin-top: auto` 或贴在 `y: 1450px+` 底部，防止在主体与卡片间形成 400px+ 的巨大纯色死区；卡片必须向上提拉紧凑咬合在主体下方（`margin-top: 16~24px`），将通透的呼吸空间留给全屏上下天地；
- **商业合规用词**：会员与服务消费场景一律使用“礼品”而非“奖品”，并在卡片右下方统一样式标星声明：`*礼品未全部标注，具体咨询客户经理`。

---

## 接入点总表

| 规范 | 接入 |
|------|------|
| OKLCH token 派生表 | design.md（G2b）生成规则；新项目配色必按此表 |
| 粗野主义大字报 + 15%~20% 微压字 | scene-skeletons 骨架六 `brutalist-poster`；G6 审计 |
| 独立品牌标顶层解耦架构 | HTML Track 0/HUD 顶层结构 |
| Noto Sans SC 900 特黑力量感栈 | CSS `@font-face` 声明；严禁裸用微软雅黑 |
| 色彩叙事 → 调色弧（grade 同步变） | 贯穿载体；grade 层配方 |
| 材质层级表（≤2 种材质）+ specular 高光边 | scene-skeletons 公共件；G6 审计 |
| grain = 电影质感层 | L0 照片层公共件（已有，定性升级） |
| 12 列网格 + 8 倍数间距 + 反空洞紧凑咬合 | scene-skeletons 骨架默认值；G6 审计 |
| 中文行长 ≤10 字、竖排 ≤1 处/片 | 骨架；variation 变体 |
| 视觉重量/负空间/单一对齐 | audit 人工条目 |

## 来源

- OKLCH：[oklch.com](https://oklch.com/)、[Evil Martians 迁移宣言](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl)、[Wikipedia Oklab](https://en.wikipedia.org/wiki/Oklab_color_space)
- 电影调色：[Noam Kroll 调色心理学](https://noamkroll.com/the-psychology-of-color-grading-its-emotional-impact-on-your-audience/)、[StudioBinder 50 例片配色](https://www.studiobinder.com/blog/how-to-use-color-in-film-50-examples-of-movie-color-palettes/)、[No Film School 色彩心理](https://nofilmschool.com/color-psychology-in-film)
- 材质：[NN/g Glassmorphism](https://www.nngroup.com/articles/glassmorphism/)、[Kittl Grainy Blur](https://www.kittl.com/blogs/grainy-blur-effect-stl/)、[Pixelmatters 2025 UI 趋势](https://www.pixelmatters.com/insights/8-ui-design-trends-2025)
- 版式：[The Swiss Grid (Poster House)](https://swissgrid.posterhouse.org/)、[Smashing 排版层级](https://www.smashingmagazine.com/2022/10/typographic-hierarchies/)、[Pimp My Type](https://pimpmytype.com/hierarchy/)、[CSS Grid with the Swiss](https://pavellaptev.medium.com/learning-css-grid-with-the-swiss-2bd02e913fa)
