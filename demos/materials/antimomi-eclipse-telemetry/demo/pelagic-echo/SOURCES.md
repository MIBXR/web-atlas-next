# 深海回信 · Pelagic Echo

DeepSeek 娘在北太平洋的水下声道放出一枚探测脉冲。她用五指托起双层玻璃球，将它送到镜头前，另一只手拢在鳍耳边。等待的海水由薄荷白转入深靛色。4.60 秒后，鲸鸣抵达左侧声谱，亮色波前从记录到回声的位置穿过她的手和衣裙。图中的航线、站号、18 Hz 载频和返回时间属于这次虚构观测。

## 画面与动作

「仅人物＋网格线框」显示观测员和一张 36 × 24 格的三角参考网。它在人物纹理的位移坐标中取样，随发束、鲸尾、裙边与持球手一起运动。玻璃球和透明区域由各自的遮罩排除。

| 层 | 在画面中的作用 |
| --- | --- |
| 1 水下剖面 | 冷白水层和深靛水层共有一片弯曲的等深线。海床格网沿透视方向退去。 |
| 2 回声记录 | 左栏将频率扫过的形状画成叠置的声谱切片，青色读数线移动。鲸鸣归来时，一枚光点从声谱中央点亮。 |
| 3 声线 | 两个倾角不同的闭合声线位于水中。远侧弧被身体挡住，近侧弧经过袖口和掌前，亮点沿弧移动。 |
| 4 观测员 | 重新绘制的透明人物保留鳍耳、鲸尾、女仆裙、发带和围裙小鲸。纹理位移分别牵动发梢、尾鳍、裙边、前手与抬起的手。肤色、白棉布、蓝发和逆光轮廓按受光部位换色。 |
| 5 掌中玻璃球 | 透明外球包着蓝色内球。可见球面沿五指的遮挡轮廓从人物原画分离。一处珊瑚红光点随球移动，发射前亮斑收紧，玻璃上出现横向高光。 |
| 6 观测版面 | 左栏列出站徽、标题、载频和收发状态。上缘的航线和刻度标出剖面的位置。 |
| 7 双源波前与声程 | 暗波从球面红点扩展，返回亮波从声谱中发出。波前亮边沿人物轮廓换光，底边游标记录这趟声程。 |

## 文件与时间

[index.html](index.html) 加载 [透明角色原画](assets/deepseek.webp) 和 [实时绘制程序](poster.js)。从素材舞台可查看七层。空格暂停或继续，周期为 10 秒。1.00 秒为明场，5.40 秒为深场。

[画廊静帧](../../../../../previews/materials/antimomi-eclipse-telemetry/pelagic-echo.jpg) · [完整循环](../media/pelagic-echo.mp4)

两个触发点分别为 2.20 秒（球面红点发射）与 6.80 秒（鲸鸣返回）。2.75 秒为波前越过人物的过渡帧。画面固定为 16∶9。导出时使用本机 Microsoft Edge 逐帧定位。

`?t=2.75` 直接打开并暂停在指定秒数。页面提供 `window.poster`，先等待 `await poster.ready`，使用 `poster.resize(2560, 1440)` 设置导出尺寸、`poster.seek(seconds)` 定位并绘制、`poster.canvas` 读取帧。时间以秒计，按 10 秒取模。`poster.play()` 与 `poster.pause()` 控制播放。

## 来源

- 角色识别依据为社区人设图《04_正常比例_DeepSeek大肥鱼.jpg》。插画采用新姿态和新视角，双层玻璃球为本作道具。
- 画风和七层双态组织参考 Antimomi《TIMELESS ∞ NASCENCE》。制作时查看了原作明场、暗波、深场和亮波四帧，以及任务指定的七层复刻源码。[原作](https://x.com/Antimomi642/status/2126632207024316540)
- 人物由内置 ImageGen 生成。站徽、声谱、等深线、声线、分层动画、版面和双源波前在本作中绘制。字体使用 Windows 本机 Bahnschrift、Consolas、Georgia。

## 持球手与球体局部绘制

局部参考为角色原画中持球手、袖口和球体的裁切图。内置 ImageGen 在同一视角绘制五指和玻璃球，按袖褶配准到原人物。球面红点同时作为动画脉冲的发射中心。

> Precise local object edit of the attached exact 1024×1024 cropped anime illustration. Return a square crop with identical camera, scale, pose, framing, sleeve, ruffles, fabric and background geometry so the rectangle can be placed back into the parent illustration. Revise only the forward hand and its blue sphere. The ball remains centered at approximately (616,444), diameter 455 px. It is a closed completely smooth double-walled transparent glass orb. The outer shell is clear, thin and glossy, showing a visible transparent gap around a smaller rich blue translucent watery inner sphere with softly refracted cyan light at its bottom. Include exactly one tiny pinpoint coral-red indicator glint near (665,478) on its front. Remove all three vented metal caps completely; seamless glass everywhere, no holes, fittings, bands, grills or repeated red accents. Show a convincing gently curled five-digit grasp: the thumb at the upper-left contacts the sphere around ten o’clock; the index, middle, ring and smaller little finger fan out across the lower rim and its right flank with their four clearly visible separate fingertip pads, four distinct trajectories tracing into the same palm. Retain the foreshortened hand cupping the sphere from below, viewed from palm side. Keep the original hand scale, wrist, object perspective, and delicate pale cel-shaded skin with fine rosy outlines. Refine the four lower fingers' individual lengths and spatial overlaps to read naturally. The fifth fingertip must be countable, without an extra arm, floating digit or duplicated joint. Original frame completely filled, maintaining the fabric surrounding the hand everywhere; do not zoom, move or recompose the crop. Clean modern hand-drawn anime cel coloring matches the original. Do not add text or diagram labels.

## 人物生成提示词

第一幅输入图为委托提供的人设，第二幅输入图为原作明场截图。生成参数 `transparent_background: true`。

> Concept art, landscape wide transparent PNG, a standalone production cel asset to be animated in a 16:9 ocean-acoustics observation poster. Use image 1 ONLY for character identity (DeepSeek-chan, blue long hair, sapphire expressive eyes, small fin ears with pale fluffy insides, navy Victorian maid dress, frilly white headband, white apron with tiny whale emblem, navy ribbon and blue gem, a long dark-blue whale tail with horizontal flukes). Image 2 ONLY for standard of contemporary Japanese anime key visual rendering: precise delicate colored ink, clean complex cel-shadow shapes, airy gradient bounce light, luminous fine hair and painted cloth. Design an entirely NEW striking pose. Single appealing young adult whale listener suspended sideways in clear water as if weightless; eyes half curious and lips parted in concentration, gazing down toward a single compact SONAR TRANSDUCER she holds toward the viewer. It is a palm-sized glass-and-blue-metal listening capsule, like a small scientific spherical microphone with three inset silver acoustic vents and a tiny hot coral indicator, no cable. Camera three-quarter close and low with strong but beautiful foreshortening; the foreground hand cradles the capsule between fingers at the lower middle LEFT, hand anatomy precise; large luminous face a little RIGHT of canvas center in the upper third, her other hand loosely raised to her fin ear; bodice curves to left, huge lifted pleated navy skirt and white scalloped apron sweep/move left with a beautiful open S silhouette, indigo tail and whale flukes silhouette coming out in the far LEFT below hem. Long ink-to-aquamarine blue locks drift as beautifully drawn separate elegant ribbons to the far RIGHT; distinguish wet, cool glossy hair, crisp porcelain cotton ruffles, midnight matte satin and small brass fasteners. Waist-up close with leftward dress/tail to thigh; fill the entire landscape canvas almost to edges, face large and graphic, approximately one quarter the image height, clean luminous peach skin, blue-violet shadows and pale aqua edges, individually drawn indigo lashes; energetic, contemporary high-end 2D anime MV cel with pristine clear color separation. CHARACTER ON TRUE TRANSPARENT ALPHA, deep negative gaps between floating hair strands, no background, NO letters, no UI, no decorative rings/effects, no paper grain or retro treatment, no frames, no poster typography, no floor shadow, no bubbles. Finish all visible silhouette edges. Landscape 3:2 or wider.
