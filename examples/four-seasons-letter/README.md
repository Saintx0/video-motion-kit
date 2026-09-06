# four-seasons-letter — 山中来信

> **这课教什么**：letter-open（拆信封）形态 + broadsheet-1920 泛黄报纸印刷风 + **标准逐 clip 显隐契约**
> 的落地样本（与相机 rig 片 aerospace-countdown 互为镜像）。16:9 · 30s · BPM 80 · 五场全落小节线。

## 教学点

1. **letter-open 形态**（forms/forms.json）：信封→信纸→折页分栏→夹层车票→折回，逐层释放；
2. **标准逐 clip 架构**：5 个 clip 显隐契约三件套（对比 aerospace-countdown 的单 clip rig 架构）；
3. **Track 0 贯穿元素**（bg-video 双轨架构变体）：信纸+信文+邮戳+车票放 root 层 paper-group（z20），
   章节 clips（z5）只提供季节大字与前景道具——切点全部藏在前景动作后（invisible cut）；
4. **质感三件套（V3/V4）**：泛黄纸底 + grain 9%（T0.9）+ 暗角 + 离机窗光；
5. **慢速 KB 接力**（镜头语言载体）：el-s1 → paper-group → el-s3 → el-s4 四段 SlowMo 同方向渐进；
6. **印章复用**（highlights #3 正样本回流实例）：邮戳 1922/1923 盖落 + 火漆「山」印；
7. **paper-group 纵推**：S3 起 group y -460 让折页/夹层入画（KB 与内容的对位）；
8. **字体角色全栈**（design-language §1.5）：Serif 900 报头 / KaiTi 信文 / DengXian Light 标签 / Bahnschrift 票号；
9. **16:9 双轨排版**（design-language §3.5）：黄金分割 38.2（季节大字）/ 61.8（信纸），横屏字号下限。

## 怎么跑

```bash
npm run check examples/four-seasons-letter
# 打开 preview.html（?t=20 直达车票夹层）
```

## 对应 references

`forms/forms.json`（letter-open）· `motion-patterns.md`（§缓动性格分配 / §hold 期 ambient）
· `design-language.md`（§3.5 横屏双轨 / §1.5 字体角色 / §2 材质）· `audio-pacing.md`（BPM 80 拍线）
