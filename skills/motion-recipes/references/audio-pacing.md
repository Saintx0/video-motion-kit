# 音频与节奏（audio & pacing）——无声流水线的声音章节

> **域声明**：管：BPM 网格/音乐结构映射/混音命令。不管：视觉节奏(→variation.md)


> 2026-08-29 调研回流。我们的片至今无声交付——而观看体验里「高级感」的一半来自声音。
> 本章补齐：BPM 网格、音乐结构映射、技术管线。音频在**渲染后叠加**（composition 保持无声确定性）。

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
