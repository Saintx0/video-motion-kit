# 分镜表 — 山中来信（broadsheet-1920 · 拆信封 · 16:9）

<!-- style-vote
{
  "schema": "style-vote/1",
  "slug": "20260906-four-seasons-letter",
  "seed": "20260906-four-seasons-letter",
  "generatedAt": "2026-09-06T13:00:00Z",
  "form": "letter-open",
  "family": "editorial",
  "variant": "broadsheet-1920",
  "dna": { "L": 0.85, "C": 0.1, "R": 0, "T": 0.9, "D": 0.1, "G": 0.95, "N": 0.9 },
  "hue": 50,
  "aspect": "16:9",
  "scenes": 5,
  "skeletons": ["brutalist-poster", "data-hero", "split-compare", "data-hero", "closer"],
  "transitions": ["kb-relay", "mask", "color-field"],
  "carrier": { "type": "camera-language", "note": "全片同方向缓推 + 信纸贯穿" },
  "rhythm": "accelerate",
  "layout": "asymmetric",
  "tempo": "78-92"
}
-->

- **美学原型**：Warm Editorial（broadsheet-1920 泛黄报纸印刷，hue 50）
- **风格配方票**：如上（pick-style 生成；editorial 族 + letter-open 形态，vs 近期成片 8/8 维不同）
- **画幅规格**：1920×1080（16:9 横屏）
- **基本参数**：30fps · 总长 30s · 场景数 5（标准逐 clip 显隐契约 · BPM 80 · 小节 3s · 接缝全落小节线）
- **结构说明**：拆信封形态——信封→信纸→分栏信文→夹层车票→折回，逐层释放；
  信纸为 Track 0 贯穿元素（bg-video 双轨架构变体），所有 clip 切换藏在前景元素动作之后（invisible cut）；
  转场词汇 = kb-relay / mask / color-field（≤3 ✓）；零实拍合法（信件为文字载体，无硬插照片）；
  节奏 = 递进加速的拆信语境变体：场长均匀 6s，**打开动作逐层提速**。

| # | 时间轴 | 屏显文案（三刀精简 ≤14字） | 景别 | 表现形式 | 骨架类型 | 资产清单 | 动效拍点 | 接缝 | 停留自查 |
|---|--------|----------------------------|------|----------|----------|----------|----------|------|----------|
| S1 | 0–6.0 | 山中来信 / **一九二二—一九二五** | 特写 | 封闭悬念（报头+火漆） | brutalist-poster（报头变体） | 纯图形场：报纸网点纹理 + 信封 + 火漆印（CSS 绘制） | 0.5 报头词块 → 2.0 信封 rise + KB 缓推 → 3.4 火漆预备蓄力 → 4.2 火漆裂开 → 5.2 信纸露头 | mask（裂口揭示，藏切点） | 火漆裂 4.2 → 6.0 = 1.8s ✓ |
| S2 | 6.0–12.0 | 见字如面 / **春山的雪化了** | 主体 | 信纸两栏排版 | data-hero | 纯图形场：信纸升起（Track 0 贯穿）+ 春季苔绿 tint | 5.8 信纸升起(kb-relay, 提前overlap) → 6.6 抬头 mask → 7.6 春山段 reveal → 10.0 邮戳 1922 盖落 | kb-relay @6.0（小节线） | 信文 8.2 → 12.0 = 3.8s ✓ |
| S3 | 12.0–18.0 | 夏夜萤火 / **秋霜柿红** | 主体 | 折页展开·分栏对照 | split-compare | 纯图形场：信纸延展折页 + 双栏文字 + 萤火光点 | 12.0 折页真折叠展开(rotationX -100→0) → 13.4 夏夜段 → 14.2 秋霜段 → 15.6 邮戳 1923 盖落 → 17.8 萤火退场 | mask（翻页藏切点）@12.0 | 段落 15.6 → 18.0 = 2.4s ✓ |
| S4 | 18.0–24.0 | 夹层 / **入山车票 · 冬雪将至** | 特写 | 隐藏物 reveal | data-hero | 纯图形场：信纸掀角 + 车票滑出（锯齿票边） | 17.8 掀角(提前overlap) → 18.6 车票滑出(跟随) → 19.6 车票定格 KB → 21.0 冬雪文案 reveal | mask（掀角藏切点）@18.0 | 车票 19.6 → 24.0 = 4.4s ✓ |
| S5 | 24.0–30.0 | 山中来信 / **待启** | 定场 | 折回+落款 | closer | 纯图形场：color-field 纸色合拢 + 火漆复位 | 24.2 color-field 合拢 → 25.8 信封合上 → 27.0 火漆复位 → 28.2 落版（settle 1.8s） | color-field @24.0（小节线） | 落版 29.0 → 30.0 = 1.0s+settle ✓ |

## 填写自查

- **letter-open 节拍**：封闭容器特写（悬念）→ 第一层（信纸）→ 逐层（折页/分栏）→ 最内层（车票）→ 全景折回 payoff ✓；
- **hold 期 ambient**：窗光（静态离机光源）+ 浮尘 20 颗（canvas draw(t)）+ S3 萤火——运动源 = KB 1 + 浮尘 1 + 萤火 1 = 3 ≤4 ✓；
- **质感三件套（V3/V4）**：泛黄纸底 + grain 9% + 暗角 + 离机窗光（broadsheet T0.9 全开）；
- **慢速 KB**：全片信封/信纸缓推 scale 1.0→1.06 SlowMo（T0.9 温润缓动，曲线按角色 = 出场 power2.in）；
- **印章复用**（highlights #3 正样本）：邮戳 1922/1923 两次盖落 + 火漆「山」印——positive 回流实例；
- **构图**：16:9 黄金分割 38.2（左侧季节大字）/ 61.8（信纸主体）；横屏字号下限（信文 40px ≥24）；
- **字体角色**：Noto Serif SC 900 报头 / KaiTi 信文（诗性引述）/ DengXian Light 标签 / Bahnschrift 年份票号；
- **节奏**：场长均匀 6s，打开动作逐层提速（letter-open 变体）；转场全部藏在前景动作后（invisible cut）；
- **与上一部差异化**：明色纸底 vs 暗底 HUD；逐 clip 显隐 vs 相机 rig；楷体信文 vs 等宽仪表；16:9 vs 9:16（九维 ≥4 ✓）。
