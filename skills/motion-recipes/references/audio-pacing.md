# 音频与节奏（audio & pacing）——audio-first 工作流

> **域声明**：管：audio-first 工作流/BPM 网格/音乐结构映射/混音命令。不管：视觉节奏(→variation.md)


> 2026-08-29 调研回流；2026-09-06（v0.6.0）升级为 **audio-first**：节拍从"后期参考"变成
> "驱动时间轴的一等公民"。音频本身仍在**渲染后叠加**（composition 保持无声确定性），
> 但拍线从 G1 排分镜那天起就决定接缝落点。

## §audio-first 工作流（v0.6.0，节拍驱动时间轴）

**次序反转**：先选 BGM → 出拍线 → 排接缝落拍 → 配音——而不是先排画面再找音乐：

1. **G0/G1 就定 BGM**：super-video-maker（ElevenLabs Music / Suno）生成或选曲，**同时记下 BPM 与调性**；
2. **出拍线表**：`node scripts/beat-grid.mjs --bpm 96 --dur 32 --scenes 6` → 小节线 + 吸附网格 + 场次落拍建议，贴进分镜表头；
3. **接缝落拍**：每条接缝的时间轴位置 = `BeatGrid.snap(设计时刻, BPM, offset)`（composition 内 API 见 `assets/beat-grid.js`）；
   快缝落 1/2 音符，重缝落小节线；
4. **on-beat 动效**：重拍放大动效、半拍只放 chip/tick；数字 count-up、进度条 tick、词块瀑布按拍线排点。
   **分工（S1）**：场景切在重拍、元素动在弱拍/半拍——两者共用同一拍点 = 新的机械感；
   全片每拍都切 = 只有切没有流；
5. 配音照常后置（jtxvideo SRT 流程），旁白压缩见 §技术管线。

**检验**：preview 里开节拍器（或心里数拍）——接缝全部踩在拍上 = 过关；任何一条"差半拍"都要 snap。

## §剪映适配（用户后期选曲工作流，v0.6.0）

**现实约束**：成片在剪映里加 BGM，而剪映网络素材库的曲子**无法下载**——audio-first 需要的 BPM
似乎拿不到。解法是把"选曲"这件事按四种路径重新排位（按推荐排序）：

1. **选曲前置（默认路径，习惯不变、次序提前）**：开工前在剪映素材库逛一圈，按情绪弧收藏 2~3 首候选，
   **记下曲名**告诉 agent——曲名可外部查 BPM（songbpm / tunebat / 网易云标注），或在剪映内开「踩点」
   数出 10 秒拍数 ×6 估算。BPM 一到 → `beat-grid` 出拍线 → audio-first 正常走。
   选曲只是从"最后一步"挪到"第一步"，你仍然用剪映的库。
2. **导出音频 → 自动测 BPM（曲子已定时，最快路径）**：剪映对含音频的草稿可直接**仅导出音频**
   （导出面板选音频；无此选项的版本用黑色背景卡 + BGM 导出 MP4 兜底）→ 把文件交给 agent：
   `npm run bpm -- bgm-ref.m4a` 自动估计 BPM + 首拍偏移（纯波形分析，无需曲名查询）→
   `beat-grid` 出拍线 → audio-first 闭环。精度声明：电子/流行/嘻哈可靠，无鼓点独奏置信度低时以曲名外部查询交叉验证。
3. **节奏契约 + 选曲卡（不前置选曲的兜底）**：配方票的形态自带 `tempo` 档位（如 fake-trailer → 130-145）。
   我们按**档位中值**渲染全片拍线，交付「选曲卡」：目标 BPM（±10% 容差）/ 结构地图（哪里要 build、哪里 drop）/
   接缝时刻表 / 情绪弧建议。你在剪映任选氛围相近的库内曲 → **变速（勾选"不变调"）拉到目标 BPM**
   → 拖动对齐首拍 → 站内「踩点」辅助微调。±8~10% 内变速听感无损；差距太大就换曲，别硬拉。
4. **我们直接交付 BGM**：super-video-maker（Suno / ElevenLabs Music）生成，BPM 可指定、与拍线 100% 对齐，
   剪映本地导入即用；库曲作备选替换。

> 四条路径共同的前提：**接缝按拍线渲染**这件事不变——变的只是"拍线从哪来"。
> 路径 3 的数学基础：接缝落在档位中值的节拍网格上，任何该档位 ±10% 的曲子经变速后都能对齐。

## §BPM 网格——接缝与拍点对齐音乐节拍

**原理**：音乐 BPM 给出天然的剪辑节奏网格（120 BPM = 0.5s/拍）；剪在节拍上的剪辑"感觉更顺"
（社区与教程共识：Reddit r/VideoEditing、Cora Music、Solveig——BPM 是剪辑节奏的天然模板）。

**操作规范**：
1. 选定 BGM 后先记 **BPM**，拍长 = 60/BPM（90→0.667s / 110→0.545s / 120→0.5s / 128→0.469s / 140→0.429s）；
2. **接缝时刻对齐拍线**（整数拍或半拍）：26s 片配 120BGM → 接缝取 6.0/13.0（12/26 拍）而非 6.3；
3. 重拍（downbeat）放大动效，半拍只放小动效（chip/tick）——密度分层；
4. **不要机械每拍切**：在音乐的"戏"处下重手——drum fill、build-up 顶点、breakdown 之前
   （Reddit 共识：cut when the music does something interesting）；
5. **音乐能量驱动剪辑密度**：高能段允许快缝密集，平缓段长镜慢 KB。

## §J/L-cut 与音效（20260906 外部研究 S2/S3——声画缝合的最后两块，剪映层执行）

**J-cut（声音先行）**：新场景的旁白**提前 0.3-0.5s** 进入——切点定在旁白句首**前 0.3s** 而非句首；
提前量 >1s 观众找不到画面锚点。**L-cut（声音延续）**：旧场景的 BGM/环境声/尾音**延后 10-20 帧**
拖入新场景。音画同帧硬切是最机械的切换。
（我们的 composition 无声渲染——J/L 在剪映里执行：旁白轨前移、BGM 跨缝不切。
交付说明的接缝时刻表 + 各场首尾声音意图就是为此准备的。）

**音效反馈（S3）**：whoosh/impact/riser 给运动"重量"，无声的位移"飘"——转场缝配 whoosh、
数字落定配 impact、build 段配 riser。音效应在**排分镜时就设计**（creative driver 而非 afterthought）：
接缝表里标注哪些缝要 whoosh、哪些落点要 impact。来源：剪映音效库 / super-video-maker 生成；
音量层级 = BGM 之下、旁白之上。

## §音乐结构 ↔ 情绪弧映射

先听全曲、标结构（intro / verse / build / drop / breakdown / outro），再按**极性列**配场：

| 音乐段 | 情绪弧位置 | 我们的手法 |
|--------|-----------|-----------|
| intro（铺底） | S1 钩子（起） | KB 缓入 + 第一信息组 |
| verse（推进） | 展开（+1~+2） | staged reveal 主力段 |
| build（筑建） | 深潜/张力（0~-1） | 快缝密集、拍点加密 |
| drop/chorus（释放） | **峰值拍（60~85%）** | 全片最强强调落在此 |
| breakdown/outro（回落） | 收尾（+2 静收） | 慢 KB + 定格海报化 |

音乐进入时机即信号：**"start the music at important moments"**——BGM 从 S1 第一信息组起，
或从峰值拍前一个小节冷入，都是合法语法；全片从头铺到尾反而无重点。

## §技术管线（渲染后叠加）

1. BGM 生成：super-video-maker（ElevenLabs Music / Suno）——选曲时**同时定 BPM 与调性**
   （大调=明亮收尾，小调=紧张/悬疑；调性要与极性列一致）；
2. 混入（音量 15~20% 作背景，勿抢）：

```bash
ffmpeg -i renders/review.mp4 -i assets/bgm.mp3 \
  -filter_complex "[1:a]volume=0.18,afade=t=in:d=1.5,afade=t=out:st=<总长-2>:d=2[bg];[0:a][bg]amix=inputs=2:duration=first[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac renders/review-bgm.mp4
```

3. 有旁白时 BGM 自动压低（ducking）：`sidechaincompress`（旁白作 sidechain）；
4. 无声交付片：**在交付说明里标注 BGM 的 BPM 与情绪建议**——抖音等平台站内配乐时，用户可按
   BPM 网格对齐（我们的接缝时刻已落在拍线上，站内配乐同 BPM 即可对齐）。

## §与现有体系的关系

- 接缝节奏档（快/标准/慢）在 BPM 网格上取整；
- 情绪弧（variation.md 六弧）映射音乐结构（上表）；
- hyperframes-audio skill 负责合成内音频轨；本章只管**后期叠加与节奏对齐**。

## 来源

- [Reddit r/VideoEditing：切拍的专业技巧](https://www.reddit.com/r/VideoEditing/comments/v8jcys/best_techniques_to_edit_to_a_music_beat_like_a_pro/)、
  [Cora Music：Cut to the Beat](https://coramusic.com/blog/cut-to-the-beat-editing-tip)、
  [Solveig：剪辑中的节奏](https://www.solveigmm.com/blog/en/the-importance-of-rhythm-in-video-editing/)、
  [DIY Video Editor：音乐定节奏](https://diyvideoeditor.com/music-editing-timing-tips-to-control-pacing-intensity/)、
  [HookSounds：音乐心理学](https://www.hooksounds.com/blog/how-music-psychology-can-enhance-your-video-editing-and-storytelling/)
