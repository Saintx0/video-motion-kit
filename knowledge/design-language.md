# 设计语言（design language）——HTML/平面美学 → 视频转译

> **域声明**：管：视觉规范(OKLCH token 派生/字体层级/材质表/网格版式/构图算子)。不管：每条规范背后的文献(→aesthetic-research.md)


> 2026-08-29 长程调研第二轮（视觉设计方向）。视频本质是 HTML 渲染的帧序列——
> web/平面设计的成熟体系（色彩科学、材质语言、版式网格）可以直接迁移。
> 每条 = 「设计原理 → 视频转译 → 可操作参数 → 接入点」。

## 0. 四大美学原型矩阵（Aesthetic Archetypes）——从"默认黑金"到自洽设计宇宙

> **为什么需要原型解耦**：此前的规范深度绑定了暗黑底色、金色 HUD、胶囊卡片。虽然在体育/科技/奢华场景极佳，但在日常生活、商业 SaaS、人文艺术、算法极客等题材下显得违和、生硬，极易滑向“套模板”。
> **原则**：场景骨架只定义**空间构图与时间轴语法**，视觉皮肤由四大美学原型注入。**开工前根据 Brief 选定原型，严禁部部默认黑金**。

| 原型 | 核心气质 | 适用题材 | 底色与氛围 | 强调色与对比 | 材质与投影 | 典型字体与版式 |
|---|---|---|---|---|---|---|
| **A. Precision Tech (曜石科技/发布会)** | 极奢、硬核、未来、精密 | 空间发布、跑鞋/汽车/硬件、大事件、体育 | 曜石暗黑（`#0A0E1A`），Top-down 聚光灯（Spotlight） | 激光青（`#00F2FE`）/ 香槟金（`#D8B45A`） | 毛玻璃（12px blur）、1px Specular 顶部高光、Dither 抗色带 | 思源黑体 900 特黑 / 思源宋体 900、Bahnschrift 等宽数 |
| **B. Lucid Studio (清透演播/现代商业)** | 明朗、专业、透气、高效 | SaaS 软件、企业财报、效率工具、咨询报告 | 纯净雪白（`#F8FAFC`）、微暖浅灰（`#F1F5F9`） | 电光皇室蓝（`#2563EB`）/ 天青（`#0EA5E9`） | 亚光白卡、多阶柔和弥散阴影（Diffuse Shadow）、无高光硬边 | 现代高字重无衬线（Inter / 思源黑体）、纯净网格、极简分割 |
| **C. Warm Editorial (温暖杂志/人文生活)** | 典雅、温度、手作、呼吸 | 美食茶饮、文化历史、图书艺术、随笔访谈 | 燕麦暖白（`#F4EFEA`）/ 焙烤深褐（`#2C2623`） | 泥金、红泥赭石（`#C25E3E`）/ 竹青（`#4A5844`） | 细密胶片 Grain（7%~9%）、柔和单侧暗角（Vignette）、印章 | 思源宋体、KaiTi 楷体引述、古典不对称大留白 |
| **D. Brutalist Lab (硬核工业/蓝图极客)** | 理性、犀利、结构暴露、解构 | 算法推演、代码走读、架构原理、工程图纸 | 极客深灰（`#0D1117`）/ 工程纸白（`#E6E8EA`） | 警戒橙（`#FF5E00`）/ 终端荧光绿（`#00FF66`） | 细密坐标网格（1px 标尺）、0px 直角冷硬卡片、引线 Callout、无阴影 | 纯 Mono 等宽字体（Consolas/JetBrains Mono）、工业报表 |

### 四大原型 CSS Token 样板（直接写入 `design.md`）

```css
/* 原型 A: Precision Tech */
:root[data-theme="tech"] {
  --bg-stage: #0A0E1A; --bg-surface: rgba(18,24,42,0.7); --border-card: rgba(255,255,255,0.12);
  --accent: #D8B45A; --accent-glow: rgba(216,180,90,0.35); --text-main: #F5F2E9; --text-sub: rgba(245,242,233,0.7);
  --card-radius: 20px; --card-shadow: 0 16px 40px rgba(0,0,0,0.6); --specular: inset 0 1px 0 rgba(255,255,255,0.15);
}

/* 原型 B: Lucid Studio */
:root[data-theme="studio"] {
  --bg-stage: #F8FAFC; --bg-surface: #FFFFFF; --border-card: #E2E8F0;
  --accent: #2563EB; --accent-glow: rgba(37,99,235,0.18); --text-main: #0F172A; --text-sub: #64748B;
  --card-radius: 16px; --card-shadow: 0 12px 32px -4px rgba(15,23,42,0.06), 0 4px 12px -2px rgba(15,23,42,0.03); --specular: none;
}

/* 原型 C: Warm Editorial */
:root[data-theme="editorial"] {
  --bg-stage: #F4EFEA; --bg-surface: #FAF7F2; --border-card: rgba(44,38,35,0.1);
  --accent: #C25E3E; --accent-glow: rgba(194,94,62,0.15); --text-main: #2D2724; --text-sub: #786F6A;
  --card-radius: 8px; --card-shadow: 0 8px 24px rgba(45,39,36,0.05); --specular: none;
}

/* 原型 D: Brutalist Lab */
:root[data-theme="lab"] {
  --bg-stage: #0D1117; --bg-surface: #161B22; --border-card: #30363D;
  --accent: #FF5E00; --accent-glow: rgba(255,94,0,0.3); --text-main: #F0F6FC; --text-sub: #8B949E;
  --card-radius: 0px; --card-shadow: none; --specular: none;
}
```

### 0.2 全片统一调色与重打光管线（Global Color LUT & SVG Filters）

> **为什么需要统一调色**：实拍素材（照片/视频）往往来自不同摄制组或图库，色温冷暖不一、曝光反差迥异。硬拼在一起会瞬间割裂全片沉浸感。
> **解法**：在 HTML `<svg>` 中声明原型调色 LUT 矩阵，直接挂载到舞台或素材容器上（`filter: url(#lut-xxx)`），0 外部图片资源依赖，纯 GPU 硬件着色，全片素材色调毫秒级归一。

```html
<!-- 贴在 index.html <body> 开头（无视觉占位） -->
<svg style="position: absolute; width: 0; height: 0; overflow: hidden;" aria-hidden="true">
  <defs>
    <!-- 调色矩阵 A: Precision Tech (曜石冷调/暗部压黑/高光冷冽) -->
    <filter id="lut-tech">
      <feColorMatrix type="matrix" values="
        1.05  0.00  0.00  0.00 -0.02
        0.00  1.02  0.00  0.00 -0.01
        0.00  0.00  1.15  0.00  0.02
        0.00  0.00  0.00  1.00  0.00" />
      <feComponentTransfer>
        <feFuncR type="linear" slope="1.08" intercept="-0.03"/>
        <feFuncG type="linear" slope="1.05" intercept="-0.02"/>
        <feFuncB type="linear" slope="1.12" intercept="0.01"/>
      </feComponentTransfer>
    </filter>

    <!-- 调色矩阵 B: Lucid Studio (清透演播/去阴霾/明亮通透) -->
    <filter id="lut-studio">
      <feColorMatrix type="matrix" values="
        1.02  0.00  0.00  0.00  0.01
        0.00  1.02  0.00  0.00  0.01
        0.00  0.00  1.06  0.00  0.02
        0.00  0.00  0.00  1.00  0.00" />
      <feComponentTransfer>
        <feFuncR type="linear" slope="1.04" intercept="0.02"/>
        <feFuncG type="linear" slope="1.04" intercept="0.02"/>
        <feFuncB type="linear" slope="1.06" intercept="0.03"/>
      </feComponentTransfer>
    </filter>

    <!-- 调色矩阵 C: Warm Editorial (温暖杂志/胶片S曲线/红泥暖光) -->
    <filter id="lut-editorial">
      <feColorMatrix type="matrix" values="
        1.12  0.00  0.00  0.00  0.03
        0.00  1.04  0.00  0.00  0.01
        0.00  0.00  0.92  0.00 -0.02
        0.00  0.00  0.00  1.00  0.00" />
      <feComponentTransfer>
        <feFuncR type="linear" slope="1.05" intercept="0.02"/>
        <feFuncG type="linear" slope="1.02" intercept="0.01"/>
        <feFuncB type="linear" slope="0.95" intercept="0.00"/>
      </feComponentTransfer>
    </filter>

    <!-- 调色矩阵 D: Brutalist Lab (工程蓝图/去饱和/高反差硬核) -->
    <filter id="lut-lab">
      <feColorMatrix type="matrix" values="
        0.45  0.45  0.10  0.00 -0.04
        0.40  0.45  0.15  0.00 -0.04
        0.35  0.40  0.25  0.00 -0.02
        0.00  0.00  0.00  1.00  0.00" />
      <feComponentTransfer>
        <feFuncR type="linear" slope="1.25" intercept="-0.08"/>
        <feFuncG type="linear" slope="1.25" intercept="-0.08"/>
        <feFuncB type="linear" slope="1.25" intercept="-0.08"/>
      </feComponentTransfer>
    </filter>
  </defs>
</svg>
```

```css
/* 用法：在图片层、视频层或整个 .scene 上挂载对应原型滤镜 */
.scene[data-theme="tech"] img, .scene[data-theme="tech"] video {
  filter: url(#lut-tech);
}
.scene[data-theme="editorial"] img {
  filter: url(#lut-editorial);
}
```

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
- grain 是**质感层不是防呆噪点**：全片统一颗粒语言（同 size 同 opacity）， footage 感立刻上来；
- **离机光源（20260906 外部研究 V4）**：均匀照明是"平面物"信号——叠
  `radial-gradient(ellipse at 30% 20%, rgba(255,255,255,.08), transparent 60%)` 制造离机主光，
  双色光（左暖右冷）是 teal&orange 思路的平价版；
- **暗角（V4）**：镜头属性层，**永不参与动画**——`radial-gradient(ellipse, transparent 52%, rgba(0,0,0,.38) 100%)`
  （透明起点 45-60%、末端 0.25-0.45）或 `inset box-shadow 0 0 120px 40px`；
- **颗粒参数细调（V3）**：feTurbulence `baseFrequency 0.6-0.9 / numOctaves 3-4 / stitchTiles=stitch`；
  噪声层提纯 `contrast(170%) brightness(1000%)`；混合 `mix-blend-mode: multiply` + 外层 `isolation: isolate`；
  动态闪烁用 steps() 切 2-3 张噪声图且以帧号为种子（确定性）——contracts 公共件 `.grain/.dither` 的深化方向。

## 3. 版式系统：瑞士网格 + 排版层级——竖屏也是页面

**原理**：瑞士风格（International Typographic Style）= 数学网格 + 客观排版 + 功能性限色；
排版层级六变量中**对比与间距是两个最强杠杆**（Pimp My Type/Smashing 的共识）；
web 语境用 CSS Grid 落地（层级网格：内容块宽度按重要性分配）。

**视频转译——竖屏 1080×1920 的网格系统**：
- **竖屏安全区（抖音 1080×1920，20260906 外部研究 V2）**：关键元素避让平台 UI——顶部 130px、
  底部 484px（约 25% 高度被平台按钮遮；`kit/core/contract.mjs` 取更保守的 18% 以免浪费画幅）、右侧 140px；
  **运镜终点构图**按安全区校验、过程可穿越；可常驻一层编辑可见/渲染隐藏的安全区参考框；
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

## 3.5 横屏 16:9（1920×1080）画幅双轨系统（大屏/B站/YouTube/发布会）

> **画幅平权原则**：竖屏（9:16）是垂直流视线，横屏（16:9）是**水平画卷与电影宽幅视线**。绝不是简单把参数等比缩放，而是完全不同的排版空间决策。

**16:9 横屏排版决策规则**：
- **16 列黄金网格**：列宽 120px（1920/16），左右安全边距各留 1 列（120px）；
- **黄金分割左右叙事（38.2% : 61.8%）**：
  - 左侧 38.2%（约 730px）：核心叙事区（主标题、Kicker、核心数据）；
  - 右侧 61.8%（约 1190px）：视觉奇观区（3D 模型、拓扑图解、动量视窗、全出血视频）；
- **横屏字号下限阶梯（区别于竖屏）**：
  | 层级 | 16:9 横屏字号 | 9:16 竖屏字号（对照） |
  |---|---|---|
  | 主标题 (Headline) | **64px ~ 76px** | 88px ~ 104px |
  | 次标题 / 数据数字 | **48px ~ 56px** | 72px ~ 96px |
  | 正文 / 描述段落 | **24px ~ 28px**（下限 24px） | 34px ~ 40px（下限 34px） |
  | 标签 / Kicker / 提示 | **18px ~ 20px**（下限 18px） | 30px（下限 30px） |
- **横屏安全区**：
  - 顶部 8%（约 86px，避开窗口栏与顶部浮层）；
  - 底部 10%（约 108px，避开进度条与播放控制器）；
  - 左右各 6%（约 115px，避开侧边推荐或全屏留白）。

## 4. 构图与视觉重量（编排层补充）

- **视觉重量三因素**：亮度（亮=重）、饱和（艳=重）、尺寸（大=重）——同帧让"重要的"最重，
  其余降权（压暗/去饱和/缩小）——grade 的另一个职责；
- **负空间是内容**：留白 ≥ 画面 30% 时才"透气"；文字块与照片主体的重叠 ≤1/3 主体面积；
- **对齐只留一种**：每场一个主导对齐（左对齐场内所有元素同左缘；居中场全居中）——
  混用对齐 = 场面失控（现有骨架已遵守，显式化为检查项）。

**影视构图三件套（20260906 外部研究 V1——网页式全屏居中卡片 = 单帧幻灯片）**：
- **三分法压主体**：主体压网格线/交点（竖屏标题基线 y≈1/3），不全屏居中；
- **Lead room**：运动方向侧留白——人物/元素朝哪看、往哪动，哪侧留空；
- **前景遮挡**：虚化前景形状占画面 10-20%（"透过什么看什么"= 瞬间产生纵深）；
- **四问自查**：①三层景深？②主体压网格线？③方向性留白？④黑白看仍有一眼焦点？

## 构图算子（消灭「猜坐标」——tea 印章三轮打架的教训）

定位关系用**固定模板**，不用手算：

| 算子 | 模板 | 例 |
|------|------|----|
| 骑缝章 | 印章放 root 层，GSAP `x = 被骑缘x - 印宽/2`，y 贴上缘 | tea S1：x552 骑文字/竖窗交界 |
| 贴顶跟随 | 印章/徽章贴某竖排顶：`y = 竖排top - 印高 - 间距`，水平居竖排 | tea：印章贴竖排顶上方 |
| 屏心聚拢 | 收缩容器 `transformOrigin` 指向屏心方向角，scale 收缩即向心 | tea 四格聚拢、city-night 变体 |
| 同缘对齐 | 同场文字元素共左缘（left 相同 %），间距取模数 | 各骨架 copy 组 |

**多规则打架的预防**：同一选择器只许一条 CSS 规则（`kit/verify` 会抓同选择器多规则）；定位优先用 GSAP x/y 绝对坐标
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

## 8. 帧率与快门（20260906 外部研究 E7——叙事 24/30 vs UI 60，按内容分流）

**"流畅"不是帧率的唯一裁判**：24fps + 180° 快门（曝光 1/48s）= 观众看了一个世纪的"电影感"本体——
运动自带模糊与抖动韵律；60fps 是 UI 演示/产品操作的语汇（锐利、无抖动、像屏幕录制）；30fps 是通用折中。

| 内容 | 帧率 | 理由 |
|---|---|---|
| 产品/UI 演示、界面走读（jtxvideo 2K60 口播属此类） | 60fps | 锐利操作感，管线不变 |
| 剧情/情绪/氛围叙事片 | 24 或 30fps | 电影感；30 通用折中 |
| 手绘/定格风格 | 24fps + on twos | 打点顿挫（配方见 motion-patterns §on twos） |

- **快门感**：24fps 叙事片理想快门 180°——HTML 无物理快门，靠限制逐帧位移量（≤0.5%/帧）与
  预烘焙运动模糊近似（HyperFrames 无 CameraMotionBlur 组件，能力验证在 ROADMAP P3）；
- **破规则要有目的**：更锐 = 紧张，更糊 = 梦幻；
- G0 定画幅时同时定帧率，写进分镜规格行。

---

## 接入点总表

| 规范 | 接入 |
|------|------|
| 四大美学原型矩阵（Tech/Studio/Editorial/Lab） | design.md（G2b）皮肤生成规则；G1 分镜前必选 |
| 16:9 横屏黄金网格与字号下限阶梯 | 横屏项目排版与运行时字号下限 |
| OKLCH token 派生表 | design.md（G2b）生成规则；新项目配色必按此表 |
| 粗野主义大字报 + 15%~20% 微压字 | `../kit/layouts/index.mjs` 的 anchor 族；G6 审计 |
| 独立品牌标顶层解耦架构 | HTML Track 0/HUD 顶层结构 |
| Noto Sans SC 900 特黑力量感栈 | CSS `@font-face` 声明；严禁裸用微软雅黑 |
| 色彩叙事 → 调色弧（grade 同步变） | 贯穿载体；grade 层配方 |
| 材质层级表（≤2 种材质）+ specular 高光边 | kit/core/contract.mjs 公共件；G6 审计 |
| grain = 电影质感层 | L0 照片层公共件（已有，定性升级） |
| 12 列网格 + 8 倍数间距 + 反空洞紧凑咬合 | `../kit/layouts/index.mjs` 的布局参数默认值；G6 审计 |
| 中文行长 ≤10 字、竖排 ≤1 处/片 | 骨架；variation 变体 |
| 视觉重量/负空间/单一对齐 | audit 人工条目 |
| 影视构图三件套（三分/lead room/前景遮挡）+ 四问自查 | G2a 构图决策；G6 审计 |
| 竖屏安全区数值（顶 130/底 484/右 140） | `kit/core/contract.mjs` 的安全区配置；运镜终点构图校验 |
| 帧率分流（24/30/60）+ on twos | G0 定画幅时定帧率；motion-patterns §on twos |
| 离机光源/暗角/颗粒参数细调 | stage 罩层配方；G6 审计 |

## 来源

- OKLCH：[oklch.com](https://oklch.com/)、[Evil Martians 迁移宣言](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl)、[Wikipedia Oklab](https://en.wikipedia.org/wiki/Oklab_color_space)
- 电影调色：[Noam Kroll 调色心理学](https://noamkroll.com/the-psychology-of-color-grading-its-emotional-impact-on-your-audience/)、[StudioBinder 50 例片配色](https://www.studiobinder.com/blog/how-to-use-color-in-film-50-examples-of-movie-color-palettes/)、[No Film School 色彩心理](https://nofilmschool.com/color-psychology-in-film)
- 材质：[NN/g Glassmorphism](https://www.nngroup.com/articles/glassmorphism/)、[Kittl Grainy Blur](https://www.kittl.com/blogs/grainy-blur-effect-stl/)、[Pixelmatters 2025 UI 趋势](https://www.pixelmatters.com/insights/8-ui-design-trends-2025)
- 版式：[The Swiss Grid (Poster House)](https://swissgrid.posterhouse.org/)、[Smashing 排版层级](https://www.smashingmagazine.com/2022/10/typographic-hierarchies/)、[Pimp My Type](https://pimpmytype.com/hierarchy/)、[CSS Grid with the Swiss](https://pavellaptev.medium.com/learning-css-grid-with-the-swiss-2bd02e913fa)
