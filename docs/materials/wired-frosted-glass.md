# Wired Frosted Glass · 夹丝压花磨砂玻璃 WebGL2 着色器

[结构化条目](../../entries/materials/wired-frosted-glass.json) · [打开交互工作台](../../demos/materials/wired-frosted-glass/index.html)

本条目收录围绕 **Neilson Koerner-Safrata（`@neilsonks` / GitHub `neilsonnn`）** 公开的温室夹丝压花玻璃作品（[X 平台演示](https://x.com/neilsonks/status/2118757539957633115)与 [toy-rain-webgpu](https://github.com/neilsonnn/toy-rain-webgpu) 仓库），以及博主 **Hankz（`@hkz404`）** 在[夹丝磨砂玻璃解析页](https://shader02.hkz404.com/lessons/wired-frosted-glass/)中独立拆解并调配的**零外部依赖原生 WebGL2 渲染管线**与 **10 份完整 GLSL ES 3.00 着色器源码**。

依据仓库收录边界，本条目不收录解析页中的 Remotion 30fps 双画幅配音教学视频与时间轴播放器，工作台聚焦**压花夹丝磨砂玻璃本体**、**雨滴滑落湿润折射**与**三组实时 GPU 原理拆解实验**。

## 两层上游来源与架构对照

| 维度 | 原作者开源项目（Neilson · `toy-rain-webgpu`） | 解析与调配版（Hankz · NO.001） |
| --- | --- | --- |
| 运行技术栈 | React 19 + Three.js WebGL 温室场景 + **WebGPU** 计算着色器降雨模拟 | 零外部依赖原生 **WebGL2** + 10 份独立 GLSL ES 3.00 文件 |
| 场景与交互 | 完整温室植物程序化建模、WebGPU 交互式雨滴冲击/滑落、Orbit 轨道缩放与 Freesound 环境雨声 | 433 枚实例化 3D 逆光绿植、指针 3D 倾斜视角、Heartfelt 程序化雨滴与 7 项实时光学滑块 |
| 原理拆解能力 | 聚焦温室压花玻璃与 WebGPU 降雨主场景 | 内置深度感知模糊对比、Voronoi→法线演进、平镜 vs 微表面 GGX 实时分屏拆解 |
| 本库收录方式 | 保留仓库溯源、技术对照与原始缩略图 `neilson-wire-glass.jpg` | 完整保留 10 份 GLSL 源码与多 Pass 实时工作台（以站点 Arc UI 壳体统一封装） |

## 为什么普通毛玻璃很“平”，而真实夹丝压花玻璃有立体空间感？

常规网页毛玻璃往往只对整张背景套一层均匀的高斯模糊（如单层 `backdrop-filter: blur()`），贴在玻璃后的近景与远景糊成同一平面，既缺乏纵深，也少了老式压花玻璃那种随视角流动的微颗粒反光。

真实夹丝压花磨砂玻璃的质感来自五个串联的光学环节：**近清远雾的深度感知模糊**、**橘皮状 Smooth Voronoi 微表面法线**、**黄金角散射与 RGB 棱镜色散**、**受前表面法线微折射的夹层金属丝网**，以及**随视角实时跳动的双波瓣 GGX 微表面高光**。

## 多 Pass 原生 WebGL2 渲染管线

整套实现无需 Three.js，在支持 `EXT_color_buffer_float` / `EXT_color_buffer_half_float` 的设备上使用 `RGBA16F` 线性 HDR 帧缓冲（否则自动回退 `RGBA8`），串联四个阶段完成实时渲染：

| 阶段 | 着色器文件 | 分辨率与目标 | 核心职责 |
| --- | --- | --- | --- |
| 启动烘焙 | `fullscreen.vert.glsl` + `normal-bake.frag.glsl` | 1024×1024 `RGBA8`（Mipmap） | 启动时一次性烘焙无缝周期 Smooth Voronoi + 多频 Value Noise 贴图：RG 存切线法线、B 存凸包高度、A 存拉普拉斯曲率 |
| Pass 1a | `forest-backdrop.{vert,frag}.glsl`（或 `custom-background.frag.glsl`） | 全分辨率 HDR | 绘制温室阳光林冠虚化背景，并将远景归一化光学深度 `Alpha = 1.0` 写入场景缓冲 |
| Pass 1b | `foliage.{vert,frag}.glsl` | 全分辨率 HDR + 16-bit 深度 | 实例化绘制 433 枚弯曲 3D 绿叶（双频风动、主脉/侧脉、逆光次表面透光），将每像素到玻璃的距离归一化写入 `Alpha` 通道 |
| Pass 2 | `kawase-blur.frag.glsl` | 1/2 → 1/4 → 1/8 → 1/16（4 级 8-Pass） | 对场景缓冲做 4 级 Ping-Pong Dual Kawase 模糊，同时平滑过滤 RGB 颜色与 Alpha 光学深度，构建连续模糊金字塔 |
| Pass 3 | `glass.{vert,frag}.glsl` | 全分辨率 LDR（ACES + sRGB） | 倾斜 3D 玻璃面板，采样双尺度压花法线、按深度混合 4 级金字塔并做 8 点黄金角色散采样、叠加夹层丝网、双波瓣 GGX 高光、雨滴与原理拆解模式 |

## 核心图形学机制拆解

### 1. 深度感知模糊（Depth-Aware Frost）与 4 级 Kawase 金字塔

Pass 1 将每个前景像素距离玻璃平面的实际光学深度（`vRigDepth`）归一化存入 `tScene.a`。Pass 3 先用压花法线微偏移探测坐标 `probeUv`，结合 4 邻域最小深度保护紧贴玻璃的清晰叶片边缘（避免远处散射光渗入近景轮廓），再按 `pow(opticalDepth, 0.72)` 计算每像素的 `effectiveFrost`，在 `tScene` 与 `tBlur1`–`tBlur4` 间平滑插值，实现“近贴玻璃叶脉清晰、远处林冠化作柔雾”的真实空间感。

### 2. Smooth Voronoi + Value Noise 法线烘焙与双尺度旋转

- **为什么用 Smooth Voronoi**：普通 Voronoi 细胞边界存在锐利折角，像硬质多面体。`normal-bake.frag.glsl` 在计算最近特征点距离时引入多项式平滑最小（`smin`），将棱角柔化成老式压花玻璃的圆润橘皮凸包，再叠入低频宏观起伏与高频细纹 Value Noise。
- **有限差分与四通道编码**：对烘焙高度场做邻域中心差分得到切线空间法线（写入 RG），并把高度（B）与拉普拉斯曲率（A）一并打包进同一张 1024×1024 无缝平铺贴图，供片元阶段零开销计算凸包透镜焦散。
- **双尺度旋转防重复**：片元阶段以原尺度与 `1.63×` 尺度（经 37° 旋转矩阵 `rot37` 错开并通过转置矩阵 `rot37T` 还原梯度方向）叠加两次采样，彻底消除平铺规律感。

### 3. 8 点黄金角圆盘散射、RGB 色散与凸包焦散

在折射后的 UV 周围，片元以屏幕坐标哈希驱动的随机旋转角沿**黄金角（`2.399963 rad`）**做 8 点圆盘采样，并分别对 R/G/B 施加 `1 + chroma` / `1` / `1 - chroma` 的微小偏移模拟玻璃棱镜色散，同时依据烘焙的曲率与高度为透射光叠入柔和的微透镜明暗浮雕。

### 4. 嵌入玻璃内部的金属丝网（Embedded Wire Mesh）

若直接用屏幕或平面 UV 绘制网格，丝网会显得“浮在玻璃表面”。`glass.frag.glsl` 在计算网格坐标前先叠加前表面压花法线偏移：

```glsl
vec2 wireSpace = glassCoord * uWireDensity + refractN * uWireRefract * uWireDensity * 0.024;
```

让每根金属细丝顺着玻璃凹凸微微弯折，再用 `fwidth` 做屏幕空间抗锯齿，配以丝网暗晕、交叉焊点微增亮与金属半程高光，使其真正“嵌”进玻璃夹层中。

### 5. 双波瓣 GGX 微表面高光与 Heartfelt 雨滴系统

- **双波瓣 GGX**：用固定世界空间光源与倾斜玻璃面板的 TBN 法线计算 `V`、`L`、`H`，将较宽的柔和散射高光（`broadRough`）与锐利的小凸包闪光（`crispRough`）配合 Schlick 菲涅尔叠加；移动指针倾斜面板时，只有法线恰好对准半程向量的微凸包逐颗亮起。
- **雨滴滑落（`DropsField`）**：基于经典的 Heartfelt 雨滴思路组合静态微凝珠与两层重力滑落水珠。水珠及滑落尾迹会局部清除 `effectiveFrost`（将磨砂变清透），同时把凸起水珠的梯度转为局部水透镜法线，增强折射与锐利水珠高光。

## 工作台三大核心样例

| 样例 ID | 名称 | 核心机制 | 交互看点 |
| --- | --- | --- | --- |
| `wired-glass` | **夹丝压花玻璃**（主线复刻） | 4 级 Kawase 深度模糊 + 双尺度 Voronoi 折射 + 嵌入丝网 + 双波瓣 GGX | 移动指针体验 3D 压花高光流动，支持原景/玻璃分屏与 7 项光学参数调配 |
| `rain-glass` | **雨滴滑落模式**（湿润折射） | 动态水滴透镜法线 + 尾迹清雾遮罩 + 夹丝压花底板 | 观察重力水珠沿压花玻璃滑落时冲开磨砂雾面并折射背后绿植 |
| `pipeline-lab` | **原理分屏实验**（GPU 拆解） | 直接驱动 `uViewMode = 1 / 2` 与 `uFlatNormalMix` | 交互验证深度感知 vs 均匀模糊（含深度热力图）、Voronoi→平滑圆包→烘焙法线→折射色散 5 阶段演变与平镜 vs 压花 GGX |

## 运行、性能与许可说明

- **入口参数**：支持 `index.html?demo=wired-glass`、`rain-glass`、`pipeline-lab`；外围 Arc UI 壳体通过 `embed-theme.js` 自动同步浅深色主题，画布舞台保持光学暗室。
- **完整源码查阅**：点击工具栏「查看完整 GLSL 源码」可在弹窗中切换阅读全部 10 份 `.glsl` 原文件，并支持单文件或一键复制全部 10 份源码。
- **节能与降级**：渲染循环最高按 60 FPS 节流；画布离屏（`IntersectionObserver`）、页面隐藏（`visibilitychange`）、主动暂停或系统开启 `prefers-reduced-motion` 时自动停止 `requestAnimationFrame`，调参或移动指针时即时单帧重绘；无浮点 FBO 扩展时自动回退 `RGBA8`，WebGL2 不可用时显示静态后备提示。
- **许可与署名边界**：原作者仓库 `neilsonnn/toy-rain-webgpu` 与 Hankz 解析页均未附带独立开源协议文件，本条目仅作个人非商业学习与技术参考归档，完整出处见 [LICENSES.md](../../demos/materials/wired-frosted-glass/LICENSES.md)。
