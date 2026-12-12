# Libraries.dev 界面特效取用指南

先确定用户在等什么。操作刚提交时，沿按钮边缘移动的光带可以标明正在处理哪一项。结果要接替当前内容时，波纹可以从刚按下的按钮出发。若结果是一张图片，直接让占位区域里的色块收拢成图片，视线就能留在原处。

## 从一次语音对话开始

1. 选择 [Voice](../../demos/materials/libraries-dev/index.html?demo=voice)，点「调节参数」和 Play。把 Type 从 Chat input 换到 Mobile，观察相同音量信号在两种容器里占用的空间。Demo voice 是数值曲线，没有声音。
2. 在 [Voice ring](../../demos/materials/libraries-dev/index.html?demo=voice-ring) 切换 Listening、Processing 和 Speaking。Listening 与 Speaking 都能跟随音量，两者在视觉上很接近。接入产品时，让“正在听”和“正在回答”的文字同时随状态切换。
3. 没有稳定音量信号的等待阶段，可以用 [Thinking orbs](../../demos/materials/libraries-dev/index.html?demo=orbs) 的 Searching。切成 20px 放到状态文字旁，任务结束时用结果替换它。已有助手身份时，也可用 [Bot avatars](../../demos/materials/libraries-dev/index.html?demo=bots) 的 Working 代替小球。

两个语音样例都可以直接用模拟输入。选择 Microphone 才会请求访问麦克风，暂停或切回 Demo voice 可停止采集。预览中的句子是固定演示文案。接入自己的播放器时，可把实时音量归一到 0–1，经 `level` 传给组件。

## 看清触发与结果

| 要解决的问题 | 在样例中试一次 | 取用时保留什么 |
| --- | --- | --- |
| 标记正在处理的输入区 | [Border beam](../../demos/materials/libraries-dev/index.html?demo=beam) 选 Rotate → Line，再对照 Pulse → Pulse Inner | 原有输入框与焦点环，任务结束时关闭光带 |
| 让同组操作展开、合拢 | [Gooey](../../demos/materials/libraries-dev/index.html?demo=gooey) 点加号，再拖动 Move、Bend 和 Melt | 对背景轮廓做融合，让文字与点击区域保持清晰 |
| 让结果从操作处出现 | [Distortion waves](../../demos/materials/libraries-dev/index.html?demo=waves) 先点 Confirm，再选 Center 并点 Buy | 真实触发元素的引用、结果内容和可反向切换的状态 |
| 让按钮映亮邻近元素 | [Metal](../../demos/materials/libraries-dev/index.html?demo=metal) 切换 No Glow 和 No Reflection | 需要接收反光的相邻元素引用 |
| 让占位自然过渡到结果 | [Image](../../demos/materials/libraries-dev/index.html?demo=image) 点 Play、Reveal image、Regenerate | 图片实际就绪信号、稳定的卡片尺寸和静态原图 |

## 从预览取代码

调参区下方的复制按钮取得当前 JSX 片段。片段里的 `Card`、`Review`、`yourLevel` 等由使用页面提供。要连同事件、计时和素材一起迁移，打开[源码版本与入口表](../../demos/materials/libraries-dev/source/README.md)，从对应的 TSX 文件开始。

官网和 npm 的版本可能不同。以边框为例，官网源码 `border-beam@1.6.0` 支持 `look="dither"`，npm 的 `1.4.1` 没有这个选项。需要与预览一致时，使用条目内的源码。各项授权见[许可索引](../../demos/materials/libraries-dev/LICENSES.md)。
