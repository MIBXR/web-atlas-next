# 《双像测光》 · Double Refraction

Gemini 娘在测光仪前举起一枚方解石，把导星对准晶体。暗场中，接收面上出现寻常光与非寻常光的两道峰。晶体回到近轴位置，光点重新重合，接收面发出一次归零脉冲。角色动作、界面读数和时间均属虚构观测。英文 o 与 e 分别标记寻常光与非寻常光。

## 七层构图

1. 冷白校准场与靛蓝暗场共用一块带星点和叠光的光学底板。
2. 方解石的放大轮廓、层叠切面与光轴刻线定位手中晶体，晶体是暗场波源。
3. 入射光从右上方抵达晶体，出射光在人物袖口前分开，落到左侧接收面。
4. Gemini 娘以原创透明角色图绘制。拇指和食指分别接触晶体的下端和上端，中指和无名指弯向掌心，小指自掌外侧斜向下舒展，三处指尖各自清晰。手掌连同晶体绕腕部轻转，发梢与下摆按各自的柔度摆动。明暗两态分别处理肤色、头发、衣料、晶体与外轮廓。
5. 方解石按食指和拇指的遮挡边界从原画分出。可见晶面和主反光随手轻转，接收面的光斑随两束出射光分开。两像重新会合时，接收面成为返白波源。
6. 左侧读出双像剖面。峰间距与画面的两束出射光共用同一角度变化量。
7. 观测编号、标尺、两态名称与时间指示围绕光路布置。两道扩张前沿按抵达位置依次切换背景、人物、字与测光图。

人物使用 54 列 × 38 行网格，每格由右上到左下分成两个三角形。网格显示沿每个已形变三角形的纹理坐标着色，与手腕、发梢和下摆共用同一组顶点。只显示人物可见部分的边线，手中的方解石由独立遮罩排除。

## 图像与视觉参考

角色识别依据为社区人设图《03_正常比例_Gemini娘.jpg》。人设图提供猫耳、双侧发髻、紫蓝长发、异色瞳、四角星发饰及服装配色。

赛璐珞画法、人物占画比例、轨迹遮挡和明暗波前参考 Antimomi《TIMELESS ∞ NASCENCE · 昼 ⇄ 夜》的昼态、夜态及两帧过渡。海报中的放大晶体、光路、读出图与排版均为本作绘制。[原作者作品](https://x.com/Antimomi642/status/2126632207024316540)

## 播放与导出

从素材舞台打开海报可逐层检视。空格键暂停或继续。一个循环为 10 秒。1.45 秒为单像明场；3.00 秒晶体触发暗波，4.28 秒完成覆盖，5.75 秒可见双像。7.94 秒接收面触发亮波，9.26 秒恢复明场。

[画廊静帧](../../../../../previews/materials/antimomi-eclipse-telemetry/double-refraction.jpg) · [完整循环](../media/double-refraction.mp4)

页面支持 `index.html?t=3.58&w=2560` 打开指定时刻并设置内部画布宽度。等待 `window.__motion.ready` 后，调用 `window.__motion.seek(秒数)` 即可暂停并同步绘制全部图层。从 `window.__motion.canvas` 读取当帧，调用 `window.__motion.play()` 恢复播放。

## 生图提示词

人物使用内置 ImageGen 单独绘制，透明原画位于 [assets/gemini.webp](assets/gemini.webp)。角色形变与双态受光在 [portrait.js](portrait.js) 中计算。提示词如下。

```text
Use case: identity-preserve / illustration-story. Create a completely NEW professional Japanese anime key-animation cel of the character in attachment 1. Attachment 1 is Gemini's ID/costume sheet ONLY. Attachment 2 is a completely different character; use 2 ONLY for visual finish: wafer-fine colored linework, page-filling expressive anatomy, soft atmospheric gradient inside beautifully designed cel-shadow shapes, individual hair wisps and garment folds. DO NOT copy attachment 2's pose, clothing, page design or props. Final cutout must be on real RGBA transparent background; single continuous figure, no typography, no scenery, no light rings, no stars floating outside the body, no interface, no border. Landscape 3:2 transparent cel, generous space above ears, image extending to lower edge for an editorial waist-up portrait, do not show legs. The figure fills this canvas. New distinctive pose seen at a slight camera tilt, a three-quarter close portrait: her face in the upper-right-center, turned toward the left, both eyes visible, the nearer hand is held in the LEFT half of the image near eye level delicately pinching a small 3cm transparent sharply faceted rhombohedral calcite sample by two edges between her anatomically correct thumb and index finger. We should clearly see the crystal's broad diamond face from front with a tiny violet and ice-blue internal reflection. The hand, crystal and bent wrist are enlarged in foreground perspective. She studies it intently with slightly parted lips, quiet intelligent concentration. Her torso angles to the lower right, her opposite relaxed arm disappears below crop. Her detached near sleeve's luxurious bell cuff cascades from raised wrist in a large foreshortened sweep toward lower middle. The action has strong silhouette. Long hair streams OUT to the RIGHT in rhythmical, fine tapering curls and ribbons, mostly right of head, extending visibly to frame edge. Maintain identity: periwinkle hair with a blue-violet to lilac iridescent gradient, softly triangular periwinkle cat ears with pale inner tufts, two small rolled side buns, amber eye on viewer's right and magenta eye on viewer's left, four-point iridescent star barrette on viewer-right bang. Tail if naturally visible. Original dark midnight-indigo and pearly white sleeveless high-collar costume, gold edges, detached dark indigo and ivory layered bell sleeves, purple sash, tiny prismatic four-point gemstone clasps. Bright pearl-cool daylight from upper left; gently peachy luminous skin, rich smooth cobalt cel shadows on fabric, limited soft luminous blue-violet bounce in hair, confident slender modern line and a few sharp highlights, restrained graphic cel surfaces. Face is large and beautifully drawn; costume folds may crop generously at lower edge. Full-color clean modern premium Japanese anime film still cel cutout. No flat retro print, no speckling, no halftone, no paper texture, no heavy black strokes, no chibi, no 3D, no plastic shine, no airbrushed gacha bloom, no generic standing character sheet, no duplicate hands or figures.
```

## 持晶手的局部素材

手形采用内置 ImageGen 根据透明角色图的持晶局部绘制。成品只合成小指和相邻掌面的纹理，沿用角色原始透明通道与动画网格。实际编辑提示词如下。

```text
Precise local anatomy correction of the supplied transparent anime hand crop. This is an edit of the existing pixels, not a new pose. Keep the 1:1 canvas, current crop coordinates, same wrist, sleeve, hair fragments, exact faceted diamond size/position, same pinch, same skin color, lavender shadows, fine outlines and cel lighting. The original has four visible digits: the top index touching the crystal, thumb supporting its bottom, one descending middle finger, and a lower folded ring finger. Add the missing fifth digit ONLY: a separate, short and slender pinky curling naturally just BELOW and screen-LEFT of that folded ring finger, rooted on the ulnar outer edge of the same palm, with a clearly visible small knuckle and tapered fingertip. Pinky bends toward the palm, is smaller than the ring finger, and has its own readable end and tiny nail. Preserve the ring finger's separate nail. There should be exactly five cleanly countable digit ends: top index, descending middle, folded ring, visibly separate curled little finger, and lower thumb. Join each to the same palm with natural bone lengths. Match the user's image precisely including the existing trapezoidal wrist position and framing so this small repair will register over the original drawing. Real transparent background, keep the existing transparency, no background boxes, edits to the crystal, text, symbols, extra fingers, second hand or new decorations.
```

### 小指的比例与弯曲

小指的近节从掌边斜向内侧，末端落在无名指指尖下方。以下两条提示词用于绘制指形与衔接掌面阴影。

内置 ImageGen 以五指版角色图的持晶手局部为输入。生成的指形与原手透视配准，仅合成小拇指及相邻掌面的纹理。

```text
Anatomical correction: redraw the single lowest folded finger, the little finger, on this already five-fingered hand. It looks infant-sized compared with the ring finger immediately above it. Replace the WHOLE pinky from its base knuckle through ALL THREE phalanges with a normally proportioned adult anime little finger. The little finger must be clearly substantially LONGER and THICKER than the tiny stub in the input. Its length at this perspective is about 70–75% of the ring finger, its shaft width about 78–85% of the ring finger, with a normally scaled fingertip and nail. Extend the finger's visible arc downward across the palm and slightly outward: show a long sloping proximal phalanx from the outer (image left) side of the palm, a second distinct bent phalanx, and a gently tapered distal phalanx with a small but easily legible nail. Relax its knuckles, with its tip ending visibly BELOW and well away from the ring fingertip, in the currently-empty pink central palm area. Draw the fifth finger as a complete connected digit with soft joint folds, not an extra tip. Image space guide in the supplied 580x580 crop: old little tip at approximately (154,340), new little tip around (175,375). Its base should be near (40,370) and first knuckle near (118,315), with natural form, not a geometric angle. Keep a clean visible boundary and screen space between ring and little distal phalanges. Only five digits total. Keep the original ring finger immediately above, the middle finger, the index and thumb pinch with their exact crystal contact, the crystal itself, all other forms, wrist and sleeve exactly pixel-aligned to the reference. Same Japanese anime drawing, color steps, lighting, subtle pastel contours, skin hues, image registration and crop. The new pinky must read immediately as a normally-sized adult little finger even at thumbnail size. Actual transparent background.
```

局部阴影清稿使用以下提示词。

```text
This image is a precise anime animation cleanup drawing. Keep the exact 580×580 crop, crystal and five fingers in exactly their present positions and sizes. Clean ONLY the small dark triangular skin gap between the two lowest folded fingers, close to their base on the left half of the picture. That gap currently contains a stray pale curved sliver and a duplicate crease directly below the curled ring finger and above the extended little finger. Remove the stray sliver as an inking cleanup: replace it with a single quiet triangular patch of gently shaded pink palm, smooth cel-shadow tone and no fingertip, no nail, no new outlines inside the gap. Preserve the curled ring fingertip which points lower-left, the full extended lowest finger which points down-right, their existing clear contours, and every other finger. Keep the little finger long and slightly separated just as in the input, including its knuckles, outline, nail and cast shadow. Keep anatomical count at exactly five. Preserve all other pixels, transparency, alignment, line weight and colors. Transparent background.
```

### 小指的等比缩放

小指沿原有轮廓从 1536 × 1024 的五指人物纹理中抠出，保留线稿、指甲和贴掌投影。以原纹理坐标（163，444）的指根为支点，宽高均乘以 1.20，旋转为 0°。指尖伸出掌缘的部分使用透明边界，蓝色光轴仍由独立图层绘制。

从本作品目录运行 `node ../../source/double-refraction/scale-finger.cjs` 可重建 `assets/gemini.webp`。使用 Node.js 和 ImageMagick 7，`magick` 命令需可执行。输入为 [五指底图](../../source/double-refraction/gemini-hand.webp)、[小指轮廓](../../source/double-refraction/little-finger.png)、[贴掌投影](../../source/double-refraction/contact-shadow.png) 和 [无名指保护区](../../source/double-refraction/ring-finger.png)。三张遮罩均为 580 × 580，对应原纹理中以（90，120）为左上角的局部，局部指根坐标为（73，324）。[图像处理脚本](../../source/double-refraction/scale-finger.cjs)
