# 纹理与玻璃渐变

打开条目后，在「纹理渐变总览」或「玻璃渐变总览」中点击任意一张动态预览卡片，即可进入同一套 WebGL2 实时「工作台」并加载该款预设的全套参数。工作台支持切换预设或勾选「只换表面」跨组混搭，也可导出长边 `2880px` 的 PNG、复制 CSS 变量，或一键复制提示词与当前样式。

## 原作与工作台

本条目（`gradient-studio`，编号 `051`）收录两位创作者在 X 发布的渐变素材，可以在同一套工作台里对照纹理与玻璃折光。

- **Sujin K 原作**（[@SujinBuilds](https://x.com/SujinBuilds)）于 2026-12-27 发布 [《i studied what makes a gradient feel alive》](https://x.com/SujinBuilds/status/2137077635113254967)，提出让渐变显得鲜活（feel alive）的关键在于表面纹理（texture），随后在 [作者首条回复](https://x.com/SujinBuilds/status/2137077757536612635) 中指向作者原站 [sujin.tech/prompts/gradients](https://sujin.tech/prompts/gradients)。Sujin 在原站公开展示了实时交互工具与通用提示词，十张 `744×4096` 原帖静图共用同一组五个 HEX，各幅的底色、构图与色带走向有所不同。本库复用其 [原始 WebGL2 片元程序](../../demos/materials/gradient-studio/assets/gradient.frag) 并完整保留十张静态原图、[原版英文提示词](../../demos/materials/gradient-studio/assets/gradient-cheat-sheet.txt) 以及原站页面与脚本快照（`source/upstream/gradients.html`、`source/upstream/3uusl3uno_1_v.js`）。
- **Areesha Fatima 原作**（[@areeshhaa](https://x.com/areeshhaa)）于 2026-12-28 发布 [《10 glass-inspired gradients》](https://x.com/areeshhaa/status/2137552043342701037)，给出十张 `744×4096` 静态原图与各自配套的五色色票。原图顶部印有 `05:40` 至 `23:50` 时刻标签，底部自带五段色票与 HEX 字样，每张各自更换一套五色色板与一种玻璃肌理。原帖与作者回复未附带生成器或源码。
- **本库整理与拟合部分** 两组总览的动态预览、工作台界面、二十张卡片的拟合参数初值、原帖浅底取色顺序的自制起点，以及十款玻璃的实时片元程序（[demo/glass.frag](../../demos/materials/gradient-studio/demo/glass.frag)）与中文玻璃提示词（[demo/glass-guide.txt](../../demos/materials/gradient-studio/demo/glass-guide.txt)），均由本库自行制作与拟合。两位作者发布的二十张原图均为静态图，未公布每张图的完整参数。总览按原图构图预先渲染，点击卡片后由 WebGL2 实时绘制单幅效果。拟合效果与静态原图可能有差异。原帖静图保留自带色条与顶底标签不变，可在工作台的「原图」弹窗、「并排对照」和本文档的原图链接中查看与下载。

## 三个入口与工作台用法

条目提供三个下拉入口，依次为「纹理渐变总览」「玻璃渐变总览」与「工作台」。

1. **从动态总览直达工作台**。两个总览各按原帖顺序排布十张动态预览卡片，每张上部呈现渐变主体，下部有带对应质感的五色色卡。纹理组的主体渐变和色卡都横向贯通，手机端可左右滑动浏览。总览支持暂停与手动播放，系统开启减弱动态时默认静止。点击任意一张卡片即进入实时 WebGL2 工作台，并装入该款的色序、形状、速度、偏移、尺度与初始时间。
2. **预设与「只换表面」**。工作台内提供「配色」「形状」「表面」三个独立面板，其中「表面」面板按纹理在前、玻璃在后分组。
   - **默认选款** 切换分组即加载该组代表预设（纹理组默认 `Smoke`，玻璃组默认 `Reeded`），在面板内点选具体款式与直接点击总览卡片共用同一套选款逻辑，会同步恢复对应款式的色序、形状、速度、偏移、尺度与初始时间。若已手动暂停，切换后会停在目标预设的首帧，点击播放即按该款速度运行。
   - **只换表面** 勾选「只换表面」后，再切换分组或点选任意表面款式时，保留自己当前的配色、形状、尺寸、速度、偏移等其余设置，只替换表面质感，用于跨组自由混搭。
   - **具体区别示例** 假设你从纹理组进入 `Smoke`，把配色改成 `Fishscale` 的青绿色板并将形状切为径向。若未勾选「只换表面」，此时直接切到玻璃组或点击 `Reeded`，画布会整套恢复为 `Reeded` 的蓝红五色、径向与拟合初值，之前的青绿配色会被覆盖。若先勾选「只换表面」再点击 `Reeded` 或 `Prism`，青绿色板、径向构图与当前速度都会保留下来，只把烟雾表面换成竖棱或棱镜切面。
   - **配色与形状范围** 「配色」包含 Sujin 原站四类共十二套预设（单色 Monochromatic、邻近色 Analogous、互补色 Complementary、点缀色 Accent）、按原帖浅底取色顺序整理的自制起点、Areesha 十组玻璃色板以及逐格自选五枚 HEX。「形状」提供线性（Linear）、径向（Radial）、网格（Mesh）与丝带（Ribbon）四种。
3. **动态控制与原图对照**。画布下方提供播放、暂停与「流动速度」（`0–2.5×`）。系统开启减弱动态时默认静止，点击播放或拖动滑块即可恢复流动。拖动画布可微调构图偏移。「并排对照」左侧显示原图上部的图案区，右侧以相同比例实时绘制。先暂停再点「重置」，即可定格在当前卡片的拟合首帧做细致对照。顶部「原图」按钮可随时查看并下载完整的 `744×4096` 静态原图。
4. **调参、导图与复制取材**。除尺寸、纹理尺度与玻璃折射强度滑块外，工作台支持保存长边 `2880px` 的 PNG、复制当前色板或十组玻璃色板的 CSS 变量（如 `--glass-frosted-1`），并可直接阅读与复制 Sujin 原版提示词、本库玻璃提示词，或一键复制带当前具体参数的样式说明。

每个总览播放一段 12 秒的本地无声循环。纹理组上部通过[全幅色带](../../demos/materials/gradient-studio/source/panorama.glsl)统一构图，下部使用[色卡片元程序](../../demos/materials/gradient-studio/source/swatches.frag)绘制五条带有表面质感的色带，HEX 文字单独叠加。纹理组按原图色序共用一组横贯十幅画面的色界，所有卡片共用横坐标和播放时钟。玻璃组的每幅画面使用各自的五枚色值。

在仓库根目录安装依赖并准备好 Edge 和 FFmpeg 后，运行 `node demos/materials/gradient-studio/source/render-previews.mjs` 可重新生成预览、静态首帧和条目封面。

## 纹理渐变十幅观察与色序差异（Sujin K）

把十张原图按 01 至 10 并排展开时，上方主色带连成一条起伏贯通的曲线。色带从 Clean 起步，经 Grain 向上抬升并在 Dither 一带达到高点，随后穿过 Halftone 与 Smoke 顺势下沉，在 Ribbed Glass 与 Silk 一带落到低点，再经 Pixel 向上扬起并延展至 Liquid Metal 与 Thread。十幅画面在奇数列与偶数列之间保持深浅底色交替，奇数栏以近黑 `#07080F` 铺底，偶数栏以浅米白 `#FFF0DC` 铺底，而贯穿其间的冷蓝与暖橙红色带在相邻边界自然衔接，使同一段光色在不同表面上形成连续对照。

纹理总览的动态预览由本库按上述原图走势拟合生成，Sujin 原帖发布的十张作品均为静态图像。十栏的横坐标首尾相接，共用一条随时间起伏的曲线。色带穿过各栏时依次呈现不同的表面质感。

点击卡片后，工作台会按当前画幅从该单幅预设的初值开始实时绘制。玻璃组十幅则各自保留图面时刻标签、独立五色色板与对应形状，每张卡片按自身预设分别排布。

Sujin 组的十张静态原图共用五色。色卡自上而下依次为 `#FFF0DC`、`#FF8F2B`、`#E8382C`、`#1F4BFF`、`#07080F`。

作者原站默认选中的互补色数组顺序则与底栏不同。传入着色器时程序在五色末尾补回第一色，形成六个色标、五段过渡，顺序为 `#07080F` → `#1F4BFF` → `#FFF0DC` → `#FF8F2B` → `#E8382C` → 回到 `#07080F`。浅米白 `#FFF0DC` 居中隔开冷蓝与暖橙并在 OKLab 空间插值，可避免中段发灰发脏，首尾回到近黑则让色带自然融入暗底。工作台保留了原站初始组合（`Complementary + Ribbon + Smoke`），也另外提供了对应浅底静图观感的拟合起点，两者在界面上彼此区分。

以下十条描述基于静态原图的肉眼观察，着色器具体像素数值统一列于后文对照表，不混作静图测量值。

### [01 · Clean](../../demos/materials/gradient-studio/assets/texture/01-clean.jpg)（纯净平滑）

- **观察与取用** 近黑底面上斜向舒展一道无明显肌理的弯曲色带，蓝、米白与橙红过渡平顺，适合极简界面或作为其余九种纹理的对照基线。

### [02 · Grain](../../demos/materials/gradient-studio/assets/texture/02-grain.jpg)（彩色颗粒）

- **观察与取用** 浅米白底面上拱起蓝黑橙红弧带，细密彩色散点直接打散相邻色阶，呈胶片或粗面纸质感，实现时应偏移像素取色位置，避免整幅叠加灰色半透明噪点层。

### [03 · Dither](../../demos/materials/gradient-studio/assets/texture/03-dither.png)（拜耳抖动）

- **观察与取用** 近黑底面上由密集整齐的小方格点阵拼出阶梯过渡，每格呈单一纯色，适合开发者工具、复古终端或电子音乐主题。动画播放时应保持网格静止。

### [04 · Halftone](../../demos/materials/gradient-studio/assets/texture/04-halftone.jpg)（半调网点）

- **观察与取用** 浅米白底面上铺开斜向排列的圆形网点阵，下一色圆点由小渐大直至覆盖前色，底栏色票交界同步呈斜排圆点，适合海报与轻盈活力的营销页。

### [05 · Smoke](../../demos/materials/gradient-studio/assets/texture/05-smoke.jpg)（烟雾云团）

- **观察与取用** 近黑上半幅下方腾起连续柔和的彩色云雾，云脊泛出米白高亮、云底沉入深红与暗影，边缘呈缕状散开。是作者原站与本库纹理组的默认代表款，适合深色首屏氛围托光。

### [06 · Ribbed Glass](../../demos/materials/gradient-studio/assets/texture/06-ribbed-glass.jpg)（长虹竖棱）

- **观察与取用** 浅米白底面与斜向彩色带被多道等宽竖直玻璃棱切开，每道棱内部压缩并斜向错开一段渐变，左缘泛细亮边、右缘带柔暗影，适合硬件与建筑风格头图。

### [07 · Silk](../../demos/materials/gradient-studio/assets/texture/07-silk.jpg)（丝绸褶皱）

- **观察与取用** 上半部大面积近黑仍保留柔和灰白高光勾勒的宽大褶皱，下半部彩色色带顺着起伏弯折，像松散铺开的深色缎面。暗区微光是避免黑底发闷的关键。

### [08 · Pixel](../../demos/materials/gradient-studio/assets/texture/08-pixel.png)（像素方格）

- **观察与取用** 浅米白底面上的斜向渐变被切分为粗大纯色方块，每格单一平涂，底栏色票交界呈利落阶梯锯齿，适合游戏、创意编码或数据徽章背景。

### [09 · Liquid Metal](../../demos/materials/gradient-studio/assets/texture/09-liquid-metal.jpg)（液态金属）

- **观察与取用** 近黑底面上色彩多次折返形成闭合回环，细窄米白亮线穿梭在宽阔蓝橙红液面之间，呈折叠镀铬反差，适合发布会封面主角，应与正文拉开距离。

### [10 · Thread](../../demos/materials/gradient-studio/assets/texture/10-thread.jpg)（丝线织纹）

- **观察与取用** 浅米白底面上密布顺着曲面走势排布的细长曲线，线条在色带中心变粗、向浅色边缘收细，适合出版物、音频隐喻或工艺感海报。

## Sujin 原版提示词、片元程序与参数核对

作者原站 `Copy prompt` 原文保存在 [gradient-cheat-sheet.txt](../../demos/materials/gradient-studio/assets/gradient-cheat-sheet.txt)，核心协作流程是先不让用户挑专业术语，只问渐变用途（网站、应用界面或社交配图）与是否有品牌色，再并排给出四个反差明显、各自带名称的方案供挑选，选定后完整实现。技术上拆成配色、形状、表面三项，推荐用单个 WebGL2 片元着色器做单次绘制（纯线性或径向无纹理时可用普通 CSS），在 OKLab 空间插值，形状以 10 到 20 秒一波慢速流动而纹理静止，适配高分屏与窗口缩放、离屏暂停、减弱动态静帧，暗部衬字并截屏自查。

核对原站脚本快照与 [gradient.frag](../../demos/materials/gradient-studio/assets/gradient.frag) 可确认以下细节。

- **形状实现** 线性（Linear）倾斜约 15 度，径向（Radial）圆心落在右下外缘附近，网格（Mesh）由 6 个柔光控制点按距离反比混合，丝带（Ribbon）宽约画高 40%，中心线由两项主要正弦波另加一项较小正弦波叠合而成。
- **滑块与 Copy style 换算** `Size`（`0.5–2.5`）缩放形状尺度，丝带下决定带宽（`40% * size`）。`Speed`（`0–2.5`）控制流动速度，在 `Copy style` 中当 `speed > 0` 时换算为约 `9 / speed` 秒经过一波，`speed = 0` 时输出静帧说明（`none, a still picture`）。`Texture`（`0.5–3`）缩放表面尺度，选中 `Clean` 时隐藏。`Copy style` 直接写入当前具体数值并附带通用说明，约定上方具体数值优先于下方通用说明。
- **十种表面对照** 竖棱宽在通用提示词写作约 `45px`，而原站着色器与 `Copy style` 在 `texture = 1` 时采用 `60px`（`60 * tex`），以具体数值优先。Smoke、Liquid metal、Silk 对应的约 `31%`、`31%`、`30%` 属于 `Copy style` 的尺度描述，并非实测像素等式。

| 表面名称 | 通用提示词描述 | 代码实现与 `Copy style`（`texture = 1`） | 着色器输出路径 |
| --- | --- | --- | --- |
| Clean | 无纹理，加不可见微噪防断层 | 无表面扰动，末尾补 `/170` 微抖动 | `ramp(T(px))` |
| Grain | `1–2px` 细噪点偏移取色 | 网格 `1.5px`，偏移标量并微调亮度 | 扰动标量后经 `ramp` 并加微亮度抖动 |
| Dither | `4–5px` 方格，8×8 Bayer | 网格 `4.5px`，8×8 Bayer 矩阵量化 | 直接按整数索引取 `K[...]` 离散纯色 |
| Pixel | 短边约 `16` 个大方块 | 格宽 `min(W, H) / 16` | 取方格中心坐标的 `ramp(T(...))` |
| Halftone | 圆点距约 `15px`，倾角约 `30°` | 间距 `15px`，倾角 `0.5 rad`（约 `28.6°`） | 采样 3×3 邻格后用圆点遮罩混合离散色 `K[...]` |
| Ribbed glass | 竖棱宽约 `45px` | 棱宽 `60px`（`Copy style` 优先） | 偏移采样坐标后在线性空间叠暗影与左缘亮边 |
| Thread | 细线距约 `10px`，顺形状弯曲 | 线距约 `10.9px`，屏幕导数抗锯齿 | 按线宽遮罩在 `K[0]` 与 `ramp(t)` 间混合 |
| Smoke | 4 层平滑噪声，大团约画高 1/3 | 4 层 FBM 噪声，`Copy style` 描述约画高 `31%` | 扰动形状后按顶光系数在线性空间与 `K[0]` 融合 |
| Liquid metal | 色表重复约 4 次，双层噪声扭曲 | 双层噪声域扭曲，`Copy style` 描述约画高 `31%` | 重映射重复区间后取 `ramp(pp)` 加高光，OKLab 混 `K[0]` |
| Silk | 平滑噪声弯折宽波，顶光照亮 | 折叠频度 `1150 / tex`，`Copy style` 描述约画高 `30%` | 由高度场算漫反射、高光与细织纹，暗区保留微光 |

## 玻璃渐变十幅观察与色板（Areesha Fatima）

Areesha 组静态原图上方标题与时刻标签大致占头部一成高度，底部五条色票大约从画面 73% 位置开始，且色票交界保留了与主画面一致的玻璃畸变。下文时刻均指原图自带的图面标签，时段联想与落地用法属本库整理。

### [01 · Reeded](../../demos/materials/gradient-studio/assets/glass/01-reeded.jpg)（长虹竖棱 · `05:40`）

- **五色色值** `#05060F`、`#0A3FA8`、`#2BA8E0`、`#FAD9CE`、`#FF4A48`
- **观察与取用** 细密等宽的垂直竖棱贯穿图案区，上半段沉在近黑与钴蓝里，中下段把浅桃白和珊瑚红拉成竖向光丝。是本库玻璃组的默认代表款，适合深色首屏与移动端启动页，顶部深蓝黑区域可留给白色标题。

### [02 · Frosted](../../demos/materials/gradient-studio/assets/glass/02-frosted.jpg)（磨砂柔光 · `07:00`）

- **五色色值** `#1B2C66`、`#2F7FF0`、`#A5DAFF`、`#FFF0E2`、`#FF9E78`
- **观察与取用** 全幅覆盖均匀细腻的喷砂柔焦，没有明显几何分界，左上靛蓝向右下天蓝、冰蓝与暖桃奶白平滑漫散。明暗过渡缓和，适合直接衬托文字与卡片内容。

### [03 · Hammered](../../demos/materials/gradient-studio/assets/glass/03-hammered.jpg)（锤纹水波 · `08:30`）

- **五色色值** `#14285C`、`#1C7FE6`、`#5EC2FF`、`#CDEEFF`、`#2257B8`
- **观察与取用** 表面铺满大小不一的有机凹坑小面，五枚色值全部落在蓝青色相内，高亮浅冰蓝聚在中下部后，最底端回落到中深蓝 `#2257B8`。适合水感或科技主题装饰底图，排正文时建议加半透明深蓝遮罩。

### [04 · Block](../../demos/materials/gradient-studio/assets/glass/04-block.jpg)（玻璃砖格 · `10:00`）

- **五色色值** `#0B4DF0`、`#45BDFF`、`#DDF7EC`、`#FFE45C`、`#FF8F24`
- **观察与取用** 两列厚实圆角方砖纵向叠排，每块砖边带暗色接缝、砖心折射柔化光斑，整体自宝蓝、浅青薄荷白过渡到明黄与暖橙。适合作为网格卡片或 Bento 模块的视觉参照。

### [05 · Prism](../../demos/materials/gradient-studio/assets/glass/05-prism.jpg)（棱镜切面 · `12:00`）

- **五色色值** `#BCE6FF`、`#FFFAE6`、`#FFD52E`、`#FF7417`、`#D9241C`
- **观察与取用** 规整菱形与三角切面组成强反光晶格，顶端是冰蓝与米白，中下部迅速转入明黄、橘橙与炽红，相邻小面反差锐利。适合活动主视觉或徽章装饰，不宜大面积铺在长文背后。

### [06 · Fishscale](../../demos/materials/gradient-studio/assets/glass/06-fishscale.jpg)（鱼鳞叠瓦 · `14:00`）

- **五色色值** `#F1F6C6`、`#B9E548`、`#1DB271`、`#0A6A70`、`#06243B`
- **观察与取用** 错位层叠的扇形鳞片带有清晰亮弧边，整体由浅黄绿与青柠色过渡到祖母绿、深青与近黑海蓝。底部 `#0A6A70` 与 `#06243B` 暗区对比度稳定，适合自然、健康或夏季专题。

### [07 · Bullseye](../../demos/materials/gradient-studio/assets/glass/07-bullseye.jpg)（牛眼同心 · `16:00`）

- **五色色值** `#FFE8C4`、`#FFB02A`、`#F05C1A`、`#A91C2F`、`#33082A`
- **观察与取用** 不计底部色票区，同心圆环的圆心落在图案区中部略偏下位置，向外逐圈扩散，色彩由暖米白经琥珀金、落日橙沉入酒红与深紫褐。环心具备视觉聚拢效果，适合放在产品主体图或主标语后方。

### [08 · Wave](../../demos/materials/gradient-studio/assets/glass/08-wave.jpg)（波纹曲棱 · `18:20`）

- **五色色值** `#241058`、`#B02A9A`、`#FF4B6E`、`#FF9440`、`#FFE6B0`
- **观察与取用** 与 01 Reeded 同样由细密连续棱纹构成，但整束竖纹弯成大幅 S 形波浪，深紫、品红、珊瑚粉、落日橙与浅金在起伏间交替显露。适合音乐、创意工具或品牌发布页背景。

### [09 · Rain](../../demos/materials/gradient-studio/assets/glass/09-rain.jpg)（雨痕垂流 · `20:00`）

- **五色色值** `#0A0A24`、`#2B2DA8`、`#6F8BFF`、`#FFB3C7`、`#F4482F`
- **观察与取用** 上半部深蓝夜色里浮现细长雨丝，下半部把靛紫、浅蓝紫、樱粉与朱红纵向拉出微糊垂流。上段深蓝区适合排白字，下段暖红与粉紫可承托底部按钮或光晕，也是原帖下读者专门点名偏爱的一款。

### [10 · Crackle](../../demos/materials/gradient-studio/assets/glass/10-crackle.jpg)（冰裂碎晶 · `23:50`）

- **五色色值** `#03040A`、`#0B1E5C`、`#1F4BFF`、`#92E4FF`、`#F3F1E4`
- **观察与取用** 大小悬殊的锐角多边形裂片拼满全幅，从顶部近黑碎裂成深海蓝、电光蓝、冰青与象牙白亮块，相邻裂片跳色强烈。适合封面边饰或纯视觉局部，不宜铺在表单或列表后方。

## 本库玻璃实时流动实现与提示词

本库为十款玻璃另行编写了片元程序 [demo/glass.frag](../../demos/materials/gradient-studio/demo/glass.frag) 与中文提示词 [demo/glass-guide.txt](../../demos/materials/gradient-studio/demo/glass-guide.txt)，沿用颜色、形状、表面三维度与 OKLab 插值架构，并加入玻璃折射强度滑块，便于与 Sujin 纹理在同一工作台组合。

玻璃实时效果完全由片元着色器程序生成，原图不参与绘制，参数均属本库拟合。主色带由时间驱动的两组波推动采样坐标穿过玻璃，1× 时基础相位 12 秒一周，但并非所有纹理都精确循环。几何玻璃单元保持稳定，光带穿行折射并带动高光游移，雨痕持续下落，波纹随相位弯曲，且色板、形状与表面可自由组合。

## 作者回复证据与核验范围

本次收录核验截至 `2026-12-29`（UTC+8），范围限公开可见对话，以下全部作者回复均已归档至 [source/texture.json](../../demos/materials/gradient-studio/source/texture.json) 与 [source/glass.json](../../demos/materials/gradient-studio/source/glass.json)，区分读者观点与作者本人的确认内容。

### Sujin K（共 13 条可见作者回复）

- **补充工具与提示词入口** [作者首条回复](https://x.com/SujinBuilds/status/2137077757536612635)（2026-12-27 14:46，UTC+8）直接给出 `Prompt: https://sujin.tech/prompts/gradients`。
- **澄清全部样式位于 Surface 标签** [作者回复 @veksenn](https://x.com/SujinBuilds/status/2137232777573745135)（2026-12-28 01:02，UTC+8），回应读者 `@veksenn` 在 [这条反馈](https://x.com/veksenn/status/2137229093079040293) 中反映页面缺少原帖一半样式，作者致歉并说明全部样式现已放进 `Surface` 标签页。
- **简短认同关于纹理的读者评论** 读者 `@astierun` 在 [这条评论](https://x.com/astierun/status/2137189513617387640) 中指出完美平滑的渐变正是许多 AI 设计显得像塑料的原因，[作者回复 @astierun](https://x.com/SujinBuilds/status/2137191492792021387) 简短认同（`Exactly`）。读者 `@vrajspace` 在 [这条评论](https://x.com/vrajspace/status/2137203932334309437) 中表示纹理让渐变更有生气，[作者回复 @vrajspace](https://x.com/SujinBuilds/status/2137205312834953607) 同样回复 `Exactly`。读者 `@danizeres` 在 [这条评论](https://x.com/danizeres/status/2137240309474205948) 中称赞渐变中的纹理表现，[作者回复 @danizeres](https://x.com/SujinBuilds/status/2137408250379489774) 回复 `Yesss` 附和。
- **回应读者点名 Halftone** 读者 `@Penly_dev` 在 [这条评论](https://x.com/Penly_dev/status/2137266088043761837) 中单独点名 `Halftone 🔥`，[作者回复 @Penly_dev](https://x.com/SujinBuilds/status/2137407935768854609) 表示这一款确实出彩（`yeah that one is too good`）。
- **其余七条致谢回复** 作者还分别向 [@JamesMalsawm](https://x.com/SujinBuilds/status/2137099382646538531)、[@rahulsinghh__](https://x.com/SujinBuilds/status/2137127628884848935)、[@daman76752](https://x.com/SujinBuilds/status/2137230393967587661)、[@suphalbochkar](https://x.com/SujinBuilds/status/2137230443644866607)、[@amnadesignn](https://x.com/SujinBuilds/status/2137407821658685450)、[@itsmaddlyn](https://x.com/SujinBuilds/status/2137408121165545892) 与 [@pearlaoshi](https://x.com/SujinBuilds/status/2137408600641532208) 致谢，其中回复 `@pearlaoshi` 时提到个人网站花了不少功夫搭建，均无额外算法参数补充。

### Areesha Fatima（共 2 条可见作者回复）

- [作者回复 @centmoins87 称赞 Rain 款](https://x.com/areeshhaa/status/2137584097396752480)（2026-12-29 00:18，UTC+8），回应读者 `@centmoins87` 在 [这条回复](https://x.com/centmoins87/status/2137582481603694775) 中偏爱 09 号作品（`rain >>>`），作者回复表情 `🙌🫡`。
- [作者回复 @Raam_Designs 的夸赞](https://x.com/areeshhaa/status/2137584007462486470)（2026-12-29 00:18，UTC+8），回应读者 `@Raam_Designs` 在 [这条回复](https://x.com/Raam_Designs/status/2137581078718406813) 中的夸赞（`Niceeeee`），作者回复 `thanks!`。两条回复均未补充制作工具或开放许可。

## 相似款区分与常见误区

| 易混组合 | 辨识关键 | 适配方向 |
| --- | --- | --- |
| Dither 与 Pixel | Dither 用有序小点阵离散取色模拟过渡，Pixel 用粗大纯色方块直接平涂 | 保留细腻层次选 Dither，强调几何色块选 Pixel |
| Smoke、Silk 与 Liquid Metal | Smoke 边缘缕状散开、Silk 宽褶柔和且暗区带绸光、Liquid Metal 色表多次折返呈镀铬亮线 | 氛围托光选 Smoke，织物低干扰选 Silk，强视觉焦点选 Liquid Metal |
| Ribbed Glass、Reeded 与 Wave | Ribbed Glass 棱宽明显且左亮右暗、Reeded 竖棱细密、Wave 呈连续 S 形弯曲 | 建筑秩序选 Ribbed Glass 或 Reeded，柔和流动选 Wave |
| Grain、Frosted 与 Rain | Grain 以彩色细散点打散色界、Frosted 全向均匀柔焦、Rain 带纵向垂流拉丝 | 胶片手作感选 Grain，通用文字衬底选 Frosted，夜景氛围选 Rain |
| Hammered 与 Crackle | Hammered 是圆润有机凹坑且同属冷蓝，Crackle 是锐角多边形碎裂且跳色强烈 | 清透柔和选 Hammered，锋利冲击选 Crackle |

落地时常见的四个误区如下。

- **在 RGB 空间直接插值互补色**。把 `#1F4BFF` 与 `#FF8F2B` 直接相连并在 sRGB 中混合容易发灰发暗，应保留浅过渡色居中并在 OKLab 空间插值。
- **把高对比锐利切面铺在密集文字下**。Liquid Metal、Prism、Crackle 与 Block 的亮暗交界都很急促，正文叠字优先改选 Smoke、Silk、Frosted 或 Rain 的暗区。
- **让固定纹理格网随动画一起闪烁**。颗粒、抖动、像素与几何玻璃单元应固定在屏幕坐标，只让底层形状缓慢流动（雨痕下落与波纹弯曲除外）。
- **混淆静态原图、动态预览与实时工作台**。原帖二十张均为 `744×4096` 静态长图且自带顶底标签，总览卡片是本库预渲染的短循环预览，工作台则是实时 WebGL2 绘制，切勿直接拉宽静图塞进横屏容器，也勿在未核对许可前对外商用原图。

## 可操作的落地例子

### 示例一 按工作台当前样式向 AI 下达清晰规格

```text
请为我的产品首屏做一个全屏 WebGL2 背景渐变，文字排在左侧暗区。
配色按顺序使用 #07080F, #1F4BFF, #FFF0DC, #FF8F2B, #E8382C, #07080F（六个色标、五段过渡），并在 OKLab 空间插值。
形状采用丝带，带宽约占画面高度的 40%，中心线由两项主要正弦波另加一项较小正弦波叠合缓动，约 9 秒经过一波（若设 Speed 为 0 则输出静帧）。
表面采用长虹竖棱，棱宽 60px，每道棱内部轻微压缩并斜向折射画面，左缘泛细亮边、右缘带柔暗影。
纹理本身保持静止不闪烁，离屏时暂停动画，系统开启减弱动态时定格在静帧。
```

### 示例二 参考一个片元着色器的单次绘制结构

将这套渲染方式迁入自己的组件时，可同时参考 [assets/gradient.frag](../../demos/materials/gradient-studio/assets/gradient.frag) 与 [demo/glass.frag](../../demos/materials/gradient-studio/demo/glass.frag)。着色器先计算像素在形状中的位置与色表索引，再按表面类型分支处理。连续型表面与玻璃折光会偏移采样坐标、扰动标量或叠加高光阴影后再走 OKLab 插值，而离散型表面各有独立路径，Dither 直接索引 `K[...]`，Halftone 在 3×3 邻格中用圆点遮罩混合离散色 `K[...]`，Pixel 取方格中心坐标再走 `ramp(T(...))`，最后仅对非离散表面补微弱抖动以消除暗部色带。

### 示例三 直接使用工作台复制的 CSS 变量构建柔光与竖棱背景

以下两段 CSS 沿用工作台复制出的 `--glass-frosted-1` 至 `--glass-frosted-5` 与 `--glass-reeded-1` 至 `--glass-reeded-5` 变量名，属于本库整理示例，作者原帖未附带代码。

```css
:root {
  --glass-frosted-1: #1B2C66;
  --glass-frosted-2: #2F7FF0;
  --glass-frosted-3: #A5DAFF;
  --glass-frosted-4: #FFF0E2;
  --glass-frosted-5: #FF9E78;
}

.hero-frosted {
  background:
    radial-gradient(90% 80% at 88% 85%, var(--glass-frosted-5) 0%, transparent 62%),
    radial-gradient(75% 70% at 72% 68%, var(--glass-frosted-4) 0%, transparent 58%),
    radial-gradient(85% 90% at 45% 40%, var(--glass-frosted-3) 0%, transparent 65%),
    linear-gradient(145deg, var(--glass-frosted-1) 0%, var(--glass-frosted-2) 68%, var(--glass-frosted-3) 100%);
}

:root {
  --glass-reeded-1: #05060F;
  --glass-reeded-2: #0A3FA8;
  --glass-reeded-3: #2BA8E0;
  --glass-reeded-4: #FAD9CE;
  --glass-reeded-5: #FF4A48;
}

.panel-reeded {
  background:
    repeating-linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.14) 0px,
      rgba(255, 255, 255, 0.02) 3px,
      rgba(5, 6, 15, 0.24) 10px,
      rgba(5, 6, 15, 0.04) 14px
    ),
    linear-gradient(
      180deg,
      var(--glass-reeded-1) 0%,
      var(--glass-reeded-2) 28%,
      var(--glass-reeded-3) 50%,
      var(--glass-reeded-4) 72%,
      var(--glass-reeded-5) 100%
    );
}
```
