# 纹理与玻璃渐变

[纹理渐变总览](../../demos/materials/gradient-studio/index.html) · [玻璃渐变总览](../../demos/materials/gradient-studio/index.html?demo=glass) · [工作台](../../demos/materials/gradient-studio/index.html?demo=studio) · [许可与署名](../../demos/materials/gradient-studio/LICENSES.md)

Sujin K 用同一组五色展示十种纹理，Areesha Fatima 为十款玻璃各配了一组颜色。两组原作都是静态长图。总览播放按原图构图制作的 12 秒循环，点击任意卡片即可用 WebGL2 实时调整这一款。

## 使用工作台

- **选款与混搭**　默认载入所选款式的配色、形状、速度和构图。勾选「只换表面」后，试着把 Smoke 换成 Prism，观察同一条色带从烟雾变成棱镜折光。
- **配色与形状**　从十二套纹理色板、浅底色板和十套玻璃色板中选取，也可以自定义五个色值。形状有线性、径向、网格和丝带四种。
- **构图与流动**　拖动画布调整位置，用滑块调节尺寸、纹理尺度、玻璃折射强度和流速（`0–2.5×`）。开启系统「减弱动态」时，按播放键即可开始流动。
- **对照原图**　「并排对照」按相同画幅显示原图主体和实时画面。暂停后点「重置」可对照预设首帧。点「原图」查看或下载带色卡的 `744×4096` 长图。
- **导出与复制**　可导出长边 `2880px` 的 PNG，复制色板的 CSS 变量、通用提示词或带当前参数的样式说明。

## 纹理渐变 · Sujin K

十幅原图按顺序排开，主色带在 Grain 和 Dither 处抬高，穿过 Smoke 后下沉，到 Pixel 再次扬起。奇数栏以近黑色铺底，偶数栏以浅米色铺底。下方五条色卡的分界也跨栏衔接，便于比较同一条边缘经过不同表面后的变化。

原图色卡从上到下为 `#FFF0DC`、`#FF8F2B`、`#E8382C`、`#1F4BFF`、`#07080F`。Sujin 工作台的默认互补色按 `#07080F → #1F4BFF → #FFF0DC → #FF8F2B → #E8382C → #07080F` 排列。首尾同色让边缘融入暗底，浅米色隔开冷蓝和暖橙，避免中间发灰。

| 原图 | 纹理特征与用法 |
| --- | --- |
| [01 · 纯净平滑](../../demos/materials/gradient-studio/assets/texture/01-clean.jpg) | **Clean**　近黑底面上斜向舒展一道无明显肌理的弯曲色带，蓝、米白与橙红过渡平顺，适合极简界面或作为其余九种纹理的对照基线。 |
| [02 · 彩色颗粒](../../demos/materials/gradient-studio/assets/texture/02-grain.jpg) | **Grain**　浅米白底面上拱起蓝黑橙红弧带，细密彩色散点直接打散相邻色阶，呈胶片或粗面纸质感，实现时应偏移像素取色位置，避免整幅叠加灰色半透明噪点层。 |
| [03 · 拜耳抖动](../../demos/materials/gradient-studio/assets/texture/03-dither.png) | **Dither**　近黑底面上由密集整齐的小方格点阵拼出阶梯过渡，每格呈单一纯色，适合开发者工具、复古终端或电子音乐主题。动画播放时应保持网格静止。 |
| [04 · 半调网点](../../demos/materials/gradient-studio/assets/texture/04-halftone.jpg) | **Halftone**　浅米白底面上铺开斜向排列的圆形网点阵，下一色圆点由小渐大直至覆盖前色，底栏色票交界同步呈斜排圆点，适合海报与轻盈活力的营销页。 |
| [05 · 烟雾云团](../../demos/materials/gradient-studio/assets/texture/05-smoke.jpg) | **Smoke**　近黑上半幅下方腾起连续柔和的彩色云雾，云脊泛出米白高亮、云底沉入深红与暗影，边缘呈缕状散开。适合为深色首屏提供柔和背光。 |
| [06 · 长虹竖棱](../../demos/materials/gradient-studio/assets/texture/06-ribbed-glass.jpg) | **Ribbed Glass**　浅米白底面与斜向彩色带被多道等宽竖直玻璃棱切开，每道棱内部压缩并斜向错开一段渐变，左缘泛细亮边、右缘带柔暗影，适合硬件与建筑风格头图。 |
| [07 · 丝绸褶皱](../../demos/materials/gradient-studio/assets/texture/07-silk.jpg) | **Silk**　上半部大面积近黑仍保留柔和灰白高光勾勒的宽大褶皱，下半部彩色色带顺着起伏弯折，像松散铺开的深色缎面。暗区微光是避免黑底发闷的关键。 |
| [08 · 像素方格](../../demos/materials/gradient-studio/assets/texture/08-pixel.png) | **Pixel**　浅米白底面上的斜向渐变被切分为粗大纯色方块，每格单一平涂，底栏色票交界呈利落阶梯锯齿，适合游戏、创意编码或数据徽章背景。 |
| [09 · 液态金属](../../demos/materials/gradient-studio/assets/texture/09-liquid-metal.jpg) | **Liquid Metal**　近黑底面上色彩多次折返形成闭合回环，细窄米白亮线穿梭在宽阔蓝橙红液面之间，呈折叠镀铬反差，适合发布会封面主角，应与正文拉开距离。 |
| [10 · 丝线织纹](../../demos/materials/gradient-studio/assets/texture/10-thread.jpg) | **Thread**　浅米白底面上密布顺着曲面走势排布的细长曲线，线条在色带中心变粗、向浅色边缘收细，适合出版物、音频隐喻或工艺感海报。 |

### 原版提示词与着色器参数

Sujin 的[原版英文提示词](../../demos/materials/gradient-studio/assets/gradient-cheat-sheet.txt)适用于全部十种纹理。它先询问用途和品牌色，再提供四个方案。选定后，按配色、形状和表面三项组合出效果。点「复制当前样式」会把当前的色值、尺寸、速度和表面参数附在通用说明之前。

[纹理着色器](../../demos/materials/gradient-studio/assets/gradient.frag)用以下参数控制画面。

- **形状实现** 线性（Linear）倾斜约 15 度，径向（Radial）圆心落在右下外缘附近，网格（Mesh）由 6 个柔光控制点按距离反比混合，丝带（Ribbon）宽约画高 40%，中心线由两项主要正弦波和一项较小的正弦波叠合而成。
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

## 玻璃渐变 · Areesha Fatima

每幅原图下方的五条色卡延续了上方的玻璃肌理。时刻和色值取自原图，色值按从上到下的顺序排列。

| 原图 | 色板 | 玻璃肌理与用法 |
| --- | --- | --- |
| [05:40](../../demos/materials/gradient-studio/assets/glass/01-reeded.jpg) | `#05060F` `#0A3FA8` `#2BA8E0` `#FAD9CE` `#FF4A48` | **Reeded · 长虹竖棱**　细密等宽的垂直竖棱贯穿图案区，上半段沉在近黑与钴蓝里，中下段把浅桃白和珊瑚红拉成竖向光丝。适合深色首屏与移动端启动页，顶部深蓝黑区域可留给白色标题。 |
| [07:00](../../demos/materials/gradient-studio/assets/glass/02-frosted.jpg) | `#1B2C66` `#2F7FF0` `#A5DAFF` `#FFF0E2` `#FF9E78` | **Frosted · 磨砂柔光**　全幅覆盖均匀细腻的喷砂柔焦，没有明显几何分界，左上靛蓝向右下天蓝、冰蓝与暖桃奶白平滑漫散。明暗过渡缓和，适合直接衬托文字与卡片内容。 |
| [08:30](../../demos/materials/gradient-studio/assets/glass/03-hammered.jpg) | `#14285C` `#1C7FE6` `#5EC2FF` `#CDEEFF` `#2257B8` | **Hammered · 锤纹水波**　表面铺满大小不一的有机凹坑小面，五枚色值全部落在蓝青色相内，高亮浅冰蓝聚在中下部后，最底端回落到中深蓝 `#2257B8`。适合水感或科技主题装饰底图，排正文时建议加半透明深蓝遮罩。 |
| [10:00](../../demos/materials/gradient-studio/assets/glass/04-block.jpg) | `#0B4DF0` `#45BDFF` `#DDF7EC` `#FFE45C` `#FF8F24` | **Block · 玻璃砖格**　两列厚实圆角方砖纵向叠排，每块砖边带暗色接缝、砖心折射柔化光斑，整体自宝蓝、浅青薄荷白过渡到明黄与暖橙。适合作为网格卡片或 Bento 模块的视觉参照。 |
| [12:00](../../demos/materials/gradient-studio/assets/glass/05-prism.jpg) | `#BCE6FF` `#FFFAE6` `#FFD52E` `#FF7417` `#D9241C` | **Prism · 棱镜切面**　规整菱形与三角切面组成强反光晶格，顶端是冰蓝与米白，中下部迅速转入明黄、橘橙与炽红，相邻小面反差锐利。适合活动主视觉或徽章装饰，不宜大面积铺在长文背后。 |
| [14:00](../../demos/materials/gradient-studio/assets/glass/06-fishscale.jpg) | `#F1F6C6` `#B9E548` `#1DB271` `#0A6A70` `#06243B` | **Fishscale · 鱼鳞叠瓦**　错位层叠的扇形鳞片带有清晰亮弧边，整体由浅黄绿与青柠色过渡到祖母绿、深青与近黑海蓝。底部 `#0A6A70` 与 `#06243B` 暗区对比度稳定，适合自然、健康或夏季专题。 |
| [16:00](../../demos/materials/gradient-studio/assets/glass/07-bullseye.jpg) | `#FFE8C4` `#FFB02A` `#F05C1A` `#A91C2F` `#33082A` | **Bullseye · 牛眼同心**　不计底部色票区，同心圆环的圆心落在图案区中部略偏下位置，向外逐圈扩散，色彩由暖米白经琥珀金、落日橙沉入酒红与深紫褐。环心具备视觉聚拢效果，适合放在产品主体图或主标语后方。 |
| [18:20](../../demos/materials/gradient-studio/assets/glass/08-wave.jpg) | `#241058` `#B02A9A` `#FF4B6E` `#FF9440` `#FFE6B0` | **Wave · 波纹曲棱**　与 01 Reeded 同样由细密连续棱纹构成，但整束竖纹弯成大幅 S 形波浪，深紫、品红、珊瑚粉、落日橙与浅金在起伏间交替显露。适合音乐、创意工具或品牌发布页背景。 |
| [20:00](../../demos/materials/gradient-studio/assets/glass/09-rain.jpg) | `#0A0A24` `#2B2DA8` `#6F8BFF` `#FFB3C7` `#F4482F` | **Rain · 雨痕垂流**　上半部深蓝夜色里浮现细长雨丝，下半部把靛紫、浅蓝紫、樱粉与朱红纵向拉出微糊垂流。上段深蓝区适合排白字，下段暖红与粉紫可承托底部按钮或光晕。 |
| [23:50](../../demos/materials/gradient-studio/assets/glass/10-crackle.jpg) | `#03040A` `#0B1E5C` `#1F4BFF` `#92E4FF` `#F3F1E4` | **Crackle · 冰裂碎晶**　大小悬殊的锐角多边形裂片拼满全幅，从顶部近黑碎裂成深海蓝、电光蓝、冰青与象牙白亮块，相邻裂片跳色强烈。适合封面边饰或纯视觉局部，不宜铺在表单或列表后方。 |

### 玻璃折射与流动

本库为十款玻璃另行编写了片元程序 [demo/glass.frag](../../demos/materials/gradient-studio/demo/glass.frag) 与中文提示词 [demo/glass-guide.txt](../../demos/materials/gradient-studio/demo/glass-guide.txt)，沿用颜色、形状、表面三维度与 OKLab 插值架构，并加入玻璃折射强度滑块，便于与 Sujin 纹理在同一工作台组合。

玻璃实时效果完全由片元着色器程序生成，原图不参与绘制，参数均属本库拟合。主色带由时间驱动的两组波推动采样坐标穿过玻璃，1× 时基础相位 12 秒一周，但并非所有纹理都精确循环。几何玻璃单元保持稳定，光带穿行折射并带动高光游移，雨痕持续下落，波纹随相位弯曲，且色板、形状与表面可自由组合。

## 如何选用相近的表面

| 易混组合 | 辨识关键 | 适配方向 |
| --- | --- | --- |
| Dither 与 Pixel | Dither 用有序小点阵离散取色模拟过渡，Pixel 用粗大纯色方块直接平涂 | 保留细腻层次选 Dither，强调几何色块选 Pixel |
| Smoke、Silk 与 Liquid Metal | Smoke 边缘缕状散开、Silk 宽褶柔和且暗区带绸光、Liquid Metal 色表多次折返呈镀铬亮线 | 氛围托光选 Smoke，织物低干扰选 Silk，强视觉焦点选 Liquid Metal |
| Ribbed Glass、Reeded 与 Wave | Ribbed Glass 棱宽明显且左亮右暗、Reeded 竖棱细密、Wave 呈连续 S 形弯曲 | 建筑秩序选 Ribbed Glass 或 Reeded，柔和流动选 Wave |
| Grain、Frosted 与 Rain | Grain 以彩色细散点打散色界、Frosted 全向均匀柔焦、Rain 带纵向垂流拉丝 | 胶片手作感选 Grain，通用文字衬底选 Frosted，夜景氛围选 Rain |
| Hammered 与 Crackle | Hammered 是圆润有机凹坑且同属冷蓝，Crackle 是锐角多边形碎裂且跳色强烈 | 清透柔和选 Hammered，锋利冲击选 Crackle |

## 复用示例

### 用提示词描述当前样式

```text
请为我的产品首屏做一个全屏 WebGL2 背景渐变，文字排在左侧暗区。
配色按顺序使用 #07080F, #1F4BFF, #FFF0DC, #FF8F2B, #E8382C, #07080F（六个色标、五段过渡），并在 OKLab 空间插值。
形状采用丝带，带宽约占画面高度的 40%，中心线由两项主要正弦波另加一项较小正弦波叠合缓动，约 9 秒经过一波（若设 Speed 为 0 则输出静帧）。
表面采用长虹竖棱，棱宽 60px，每道棱内部轻微压缩并斜向折射画面，左缘泛细亮边、右缘带柔暗影。
纹理本身保持静止不闪烁，离屏时暂停动画，系统开启减弱动态时定格在静帧。
```

### 在一次绘制中处理形状和表面

将这套渲染方式迁入自己的组件时，可同时参考 [assets/gradient.frag](../../demos/materials/gradient-studio/assets/gradient.frag) 与 [demo/glass.frag](../../demos/materials/gradient-studio/demo/glass.frag)。着色器先计算像素在形状中的位置与色表索引，再按表面类型分支处理。连续型表面与玻璃折光会偏移采样坐标、扰动标量或叠加高光阴影后再走 OKLab 插值，而离散型表面各有独立路径，Dither 直接索引 `K[...]`，Halftone 在 3×3 邻格中用圆点遮罩混合离散色 `K[...]`，Pixel 取方格中心坐标再走 `ramp(T(...))`，最后仅对非离散表面补微弱抖动以消除暗部色带。

### 用色板的 CSS 变量构建柔光与竖棱背景

以下两段 CSS 沿用工作台复制出的 `--glass-frosted-1` 至 `--glass-frosted-5` 与 `--glass-reeded-1` 至 `--glass-reeded-5` 变量名。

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

## 生成总览与封面

纹理总览用[同一条曲线](../../demos/materials/gradient-studio/source/panorama.glsl)控制十栏的主色带，[色卡着色器](../../demos/materials/gradient-studio/source/swatches.frag)共用横坐标与播放时间。玻璃总览按各款预设分别折射各自的色板。

安装仓库依赖、Edge 和 FFmpeg 后，在仓库根目录运行 `node demos/materials/gradient-studio/source/render-previews.mjs` 可生成两段总览动画、静态首帧和封面。
