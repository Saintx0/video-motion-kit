# knowledge/ — 散文知识库

> **这里是什么**：九年返工换来的经验，是这套工具的**护城河**。
> 代码可以被重写，但这些"为什么"不行——所以它们被完整保留，只做了去重与过时修正。
>
> **这里不是什么**：**不是契约**。平台契约只写在机器可读的 `kit/core/contract.mjs` 里，
> 散文最多做指针。理由见 [pits.md](pits.md) G1——把契约抄进散文，它就会随平台版本腐烂
> （2026-09 重写时实测：旧文档整节在教的手写显隐逻辑，在 hyperframes 0.8.33 上早已由框架接管）。

## 权威边界（谁说了算）

| 问题 | 权威 | 散文的角色 |
|---|---|---|
| 合成契约、`data-*`、根元素要求 | `kit/core/contract.mjs`（机器可读 + 生成期自检） | 只解释"为什么" |
| 布局结构与参数 | `kit/layouts/index.mjs` | 只解释美学取向 |
| 动效配方写法 | `kit/motion/*.mjs` + [motion-patterns.md](motion-patterns.md) | 配方散文是主要载体 |
| 反重复策略 | `kit/planner/*.mjs` | [variation.md](variation.md) 解释设计意图 |
| 视觉规范 | `kit/core/tokens.mjs`（对比度由构造保证） | [design-language.md](design-language.md) 讲决策依据 |
| 踩过的坑 | [pits.md](pits.md) | 主要载体 |

## 索引

### 怎么写
| 文件 | 管什么 |
|---|---|
| [pits.md](pits.md) | **坑表**：症状 → 根因 → 修法。标 🔒 的已被运行时拦下，标 ⚠️ 的要靠人 |
| [motion-patterns.md](motion-patterns.md) | GSAP 动效配方：count-up / waterfall / 视线接力 / 明暗调光 / 拉焦 / 视差 / hold 期 ambient |
| [transitions.md](transitions.md) | 转场六大族、选型算法、丝滑工艺与参数 |
| [scroll-camera.md](scroll-camera.md) | 滚动相机结构、速度剖面 C¹、连续铺满三要求 |
| [camera-rig.md](camera-rig.md) | 全片虚拟相机 rig（world 容器 + 对焦数学） |
| [canvas-motion.md](canvas-motion.md) | 确定性 canvas 氛围层：适用边界、铁律、性能预算 |

### 长什么样
| 文件 | 管什么 |
|---|---|
| [design-language.md](design-language.md) | 视觉语言：OKLCH token 派生、字体层级、材质、网格版式、构图算子、画幅双轨 |
| [aesthetic-research.md](aesthetic-research.md) | 每条规范背后的认知科学与人因依据 |
| [aesthetic-growth.md](aesthetic-growth.md) | 七维基因 → Token/LUT/动效性格的编译原理 |
| [anti-flat-audit.md](anti-flat-audit.md) | 反呆板审计清单（该问自己的问题） |
| [highlights.md](highlights.md) | **正面清单**：被验证"惊艳"的手法、标杆锚点、自评协议 |

### 怎么编
| 文件 | 管什么 |
|---|---|
| [variation.md](variation.md) | 差异化设计：为什么"每部片都长一样"以及怎么破 |
| [content-direction.md](content-direction.md) | 内容导演法：文案三刀、景别决策、信息形式决策树 |
| [audio-pacing.md](audio-pacing.md) | audio-first 工作流、拍线对齐、J/L-cut |

### 参考
| 文件 | 管什么 |
|---|---|
| [ecosystem.md](ecosystem.md) | 值得拉片的开源项目与配套基建 |

## 怎么反哺

发现新坑 → 写进 [pits.md](pits.md)（必须带症状/根因/修法三列）；
发现值得复用的手法 → 写进 [highlights.md](highlights.md)（写不出"为什么有效"不予登记）。
一件事只有一个宿主文件：动手前先 grep，已存在就**更新原处**，不要另起炉灶。
