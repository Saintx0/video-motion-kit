# aerospace-countdown — 夸父七号 · 五次轨道机动

> **这课教什么**：timeline-race 形态 + 全片虚拟相机 rig（`references/camera-rig.md` 的首个试点）
> + v0.6.x 全部新纪律的落地样本。9:16 · 31.2s · **单 clip 连续相机（零硬切）** · BPM 100 ·
> brutalist-mono（hue 25 警戒橙）。

## 教学点（每条都在代码里有对应实现）

1. **叙事形态 timeline-race**（forms/forms.json）：长轴贯穿 + 事件逐点点亮 + 拉远 payoff；
   形态管顺序、骨架管版式；
2. **相机 rig**（references/camera-rig.md）：`#world` 纵向 dolly、6 站 SlowMo、
   到站时刻全落小节线（beat-grid `T()` API）；
3. **hold 期 ambient**（motion-patterns）：canvas 星尘 30 颗（draw(t) 确定性）+ 光斑脉动 yoyo，
   同屏运动源 3 处 ≤4（预算 #10）；
4. **预烘焙景深（C7）**：行星弧 CSS 静态 blur + hook 离场 sharp/blur 双层交叉淡化（只动 opacity）；
5. **预备与跟随（T4/T5）**：M5 卡反向蓄力 12% 后释放；M1 chips 落定后延迟跟随；
6. **overshoot 纪律（T6）**：全片唯一 back.out 在 M5 节点点亮；
7. **on twos（E7）**：遥测读数 steps(8)，仪表跳变语义；
8. **count-up 单位锚定（V8）**：m/s 单位 span 不滚动；
9. **stagger from:center（T7）**：M4/M5 双卡；
10. **竖屏纪律**：纵移 dolly、底部 484px 安全区无信息、变化频率 3s 下限；
11. **图文分离（V7）**：全片图形式（无旁白），按拍点进出。

## 怎么跑

```bash
npm run check examples/aerospace-countdown        # G1+G5 门禁 + 刷新 preview
# 打开 preview.html（?t=12 直达任意时刻；Space 播放）
npm run shot-diff -- <旧版.html> index.html        # 改动回归对比
# 渲染（授权后）:
npx hyperframes render examples/aerospace-countdown renders/review.mp4 --resolution portrait
```

## 对应 references

`camera-rig.md`（试点）· `motion-patterns.md`（§hold 期 ambient / §预备与跟随 / §on twos / §rack-focus）
· `design-language.md` §8（帧率分流）· `audio-pacing.md`（audio-first）· `forms/forms.json`（timeline-race）
