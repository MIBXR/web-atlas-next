# Wired Frosted Glass · 夹丝压花磨砂玻璃 WebGL2 着色器（图文拆解）

[结构化条目](../../entries/materials/wired-frosted-glass.json) · [打开交互工作台](../../demos/materials/wired-frosted-glass/index.html) · [原作者仓库 (toy-rain-webgpu)](https://github.com/neilsonnn/toy-rain-webgpu) · [Hankz 视频解析页](https://shader02.hkz404.com/lessons/wired-frosted-glass/)

本篇将 **Neilson Koerner-Safrata（`@neilsonks`）** 的温室夹丝压花玻璃作品与博主 **Hankz（`@hkz404`)** 在《网络热门 Shader 解析 · NO.001 夹丝磨砂玻璃》中的视频拆解，完整整理为结构化的图文教程。不打开视频播放器，也能顺着清晰的光学原理图、真实 GPU 分屏实拍与关键 GLSL 片段，彻底看懂一块写实夹丝压花磨砂玻璃是如何一步步搭出来的。

---

## 一、原作溯源与两层上游架构对照

这项效果最早源自 Neilson Koerner-Safrata 在 X 平台发布的温室压花夹丝玻璃演示（[原帖](https://x.com/neilsonks/status/2118757539957633115)）及其公开仓库 [neilsonnn/toy-rain-webgpu](https://github.com/neilsonnn/toy-rain-webgpu)：贴近玻璃的叶片隐约可辨，远处绿植自然雾化，玻璃表面滚压出的细密橘皮颗粒随视角转动呈现流动光泽，夹层里还藏着一层细密的金属丝网。

![Neilson Koerner-Safrata 原作 toy-rain-webgpu 静态参考](../../previews/materials/wired-frosted-glass/neilson-wire-glass.jpg)

Hankz 的解析版不追求逐行照搬原仓库的 Three.js + WebGPU 架构，而是把所有核心光学技术点拆解出来，重写为**零外部依赖的原生 WebGL2 多 Pass 管线**（10 份独立 GLSL ES 3.00 文件），方便直接阅读、调参与复现：

| 维度 | 原作者项目（Neilson · `toy-rain-webgpu`） | 解析与调配版（Hankz · NO.001） |
| --- | --- | --- |
| 运行技术栈 | React 19 + Three.js WebGL 温室场景 + **WebGPU** 降雨计算着色器 | 零外部依赖原生 **WebGL2** + 10 份独立 GLSL ES 3.00 文件 |
| 场景与交互 | 温室植物程序化建模、WebGPU 交互式雨滴冲击、Orbit 缩放与 Freesound 雨声 | 433 枚实例化 3D 逆光绿植、指针 3D 倾斜视角、Heartfelt 程序化雨滴与 7 项光学滑块 |
| 原理拆解能力 | 聚焦温室压花玻璃与 WebGPU 降雨主场景 | 内置深度感知模糊对比、Voronoi→法线演进、平镜 vs 微表面 GGX 实时分屏拆解 |
| 本库收录方式 | 保留仓库溯源、架构对照与原作缩略图 `neilson-wire-glass.jpg` | 完整保留 10 份 GLSL 源码与多 Pass 实时工作台（聚焦压花夹丝玻璃 3 大核心视图） |

整套原生 WebGL2 管线先在启动时一次性烘焙 `1024×1024` 压花微表面贴图，再每帧串联 3 个阶段完成合成：

![Wired Frosted Glass 多 Pass 零依赖 WebGL2 光学管线](wired-frosted-glass/pipeline-architecture.svg)

| 阶段 | 着色器文件 | 分辨率与目标 | 核心职责 |
| --- | --- | --- | --- |
| 启动烘焙 | `fullscreen.vert.glsl` + `normal-bake.frag.glsl` | 1024×1024 `RGBA8`（Mipmap） | 启动时一次性烘焙无缝周期 Smooth Voronoi + Value Noise 四通道贴图（RG 法线、B 高度、A 曲率） |
| Pass 1a | `forest-backdrop.{vert,frag}.glsl`（或 `custom-background.frag.glsl`） | 全分辨率 HDR | 绘制温室阳光林冠虚化背景，并将远景光学深度 `Alpha = 1.0` 写入场景缓冲 |
| Pass 1b | `foliage.{vert,frag}.glsl` | 全分辨率 HDR + Depth16 | 实例化绘制 433 枚弯曲 3D 绿叶（风动、主/侧叶脉、逆光次表面透光），将离玻璃距离写入 `Alpha` 通道 |
| Pass 2 | `kawase-blur.frag.glsl` | 1/2 → 1/4 → 1/8 → 1/16（4 级 8-Pass） | 对场景缓冲做 4 级 Ping-Pong Dual Kawase 模糊，同步过滤 RGB 与深度 Alpha，生成 `tBlur1`–`tBlur4` |
| Pass 3 | `glass.{vert,frag}.glsl` | 全分辨率 LDR（ACES + sRGB） | 倾斜 3D 玻璃面板，采样双尺度压花法线、按深度混合金字塔并做 8 点黄金角色散采样、叠加夹层丝网、双波瓣 GGX 与雨滴 |

下面按视频的 **4 个核心拆解步骤** 逐层讲清整套光学实现：**深度感知模糊 → 橘皮压花法线与折射色散 → 半程向量与双波瓣 GGX 高光 → 夹层金属丝网与雨滴滑落**。

---

## 二、第一步 · 深度感知模糊：为什么普通毛玻璃很“平”？

### 1. 散射光锥决定「近清远雾」

很多人做磨砂玻璃，第一反应是给整张背景套一层均匀的高斯模糊（类似单层 `backdrop-filter: blur()`）。但左右放一起对比就会发现，均匀模糊显得非常平，彻底丢失了玻璃后的空间层次。

![夹丝压花磨砂玻璃光学剖面：散射光锥、半程向量与夹层丝网](wired-frosted-glass/optics-cone-and-wire.svg)

现实里，磨砂玻璃表面布满无数微小散射面，光线穿过玻璃后会按一定张角向外散开：
- **贴近玻璃的叶片**（光学深度 `d` 很小）：光锥还没来得及张宽，叶片轮廓与叶脉依然清晰可辨；
- **远离玻璃的树影**（光学深度 `d` 很大）：光锥覆盖的采样面积迅速张大，背后树影就被彻底揉成一团柔和光雾。

### 2. 低成本实现：4 级 Dual Kawase 模糊金字塔 + 深度插值

在着色器里不必每个像素现算超大卷积核，而是分两步极低成本还原「近清远雾」：

1. **写入光学深度（Pass 1）**：渲染绿植时，把每个前景像素距离玻璃平面的实际距离归一化写入 `tScene.a`（越近越趋近 `0.0`，远景背景为 `1.0`）；
2. **预建模糊金字塔 + 按深度插值（Pass 2 & Pass 3）**：先用 4 级 8-Pass Dual Kawase 模糊把原景做成从清晰到重雾的 4 级金字塔（`tBlur1`–`tBlur4`），并在玻璃片元中用邻域最小深度保护紧贴玻璃的清晰叶片边缘，再按 `pow(opticalDepth, 0.72) * uFrost` 在相邻两层金字塔间平滑插值：

```glsl
// 按像素离玻璃的光学深度 d，在 4 级模糊金字塔相邻层之间平滑插值
float frost = pow(opticalDepth, 0.72) * uFrost;
float lv = clamp(frost, 0.0, 1.0) * 4.0;
// samplePyramid() 在 tScene -> tBlur1 -> tBlur2 -> tBlur3 -> tBlur4 间平滑过渡
vec3 bg = samplePyramid(uv, frost).rgb;
```

![左均匀模糊 vs 右深度感知近清远雾，以及 Alpha 通道光学深度热力图](wired-frosted-glass/step1-depth-blur-and-heatmap.jpg)

> 在工作台切换到「原理分屏实验 → 深度感知模糊 vs 均匀模糊」，可以自由拖动分屏对照线，或拉高「光学深度热力图叠加」直接查看每个像素的 `Alpha` 深度值。

---

## 三、第二步 · 压花微表面：Voronoi + Value 噪声烘焙与折射色散

有了近清远雾，画面还像一块光滑雾面玻璃，缺少老式压花玻璃那种手工滚压的橘皮凹凸质感。这层微表面纹理如何从零推导出来？

![从原始 Voronoi 蜂窝、smin 平滑圆包、烘焙法线贴图到压花折射色散的四步演进](wired-frosted-glass/step2-voronoi-evolution.jpg)

### 1. Smooth Voronoi 柔和凸包 + Value 噪声域扭曲

1. **原始 Voronoi 蜂窝**：在周期网格内随机撒入特征点，计算每个像素到最近特征点的距离，得到蜂窝状细胞网格（图 ①）；
2. **平滑最小融合（`smin`）**：把硬取最小值 `min()` 替换为多项式平滑最小融合，尖锐的细胞棱角立刻圆润起来，就像工业压花滚筒压出的微小圆顶凸包（图 ②）；
3. **混入 Value 噪声**：在 `normal-bake.frag.glsl` 中，先用低频 Value 噪声对 UV 做轻微**域扭曲（Domain Warp）**打破规整感，再叠入低频宏观起伏、32 频主凸包、64 频次凸包与 120 频微细涟漪，构成完整压花高度场 `glassHeight(uv)`。

### 2. 邻域差分求法线 + 四通道打包烘焙

拿左右和上下相邻两点的高度直接做中心差分，就能得到每个微斜面的斜率（切线空间法线），同时把高度和拉普拉斯曲率打包进同一张 `1024×1024` 无缝平铺贴图 `tGlassNormal`（启动时只烘焙一次，渲染期零开销）：

```glsl
// Smooth Voronoi 凸包高度 -> 邻域中心差分法线
vec2 e = vec2(eps, 0.0);
float gx = glassHeight(uv - e) - glassHeight(uv + e);
float gy = glassHeight(uv - e.yx) - glassHeight(uv + e.yx);
vec3 n = normalize(vec3(vec2(gx, gy) * scale, 1.0));
// 四通道打包：RG = 切线法线，B = 凸包高度，A = 拉普拉斯曲率（供透镜焦散用）
```

### 3. 双尺度 37° 旋转抗平铺 + 8 点黄金角色散采样

为彻底消除贴图平铺重复感，片元阶段采样两次 `tGlassNormal`：原尺度叠加上经过 `37°` 旋转矩阵 `rot37` 错开的 `1.63×` 高频尺度，再通过转置矩阵 `rot37T` 把第二层法线梯度旋回统一空间（图 ③）。

随后直接用法线偏移背景采样坐标，让每颗压花凸包都像一枚微型凸透镜去扭曲背后树影，并叠加三处细节（图 ④）：
- **RGB 棱镜色散**：红、绿、蓝三通道分别施加 `1 + chroma`、`1`、`1 - chroma` 的微小偏移差异；
- **8 点黄金角圆盘散射**：绕折射 UV 以屏幕哈希随机旋角沿黄金角（`2.399963 rad`）做 8 点柔和散射采样，模拟磨砂玻璃的微角度扩散；
- **凸包焦散浮雕**：读取贴图 B/A 通道的高度与曲率，给透射光叠入细腻的微透镜明暗起伏。

> 在工作台切换到「原理分屏实验 → Voronoi 高度场 → 平滑圆包 → 烘焙法线 → 折射色散」，拖动 `演进阶段 (Phase)`（`0.0 → 4.0`）或点击阶段快捷按钮，就能一步步复现上面四格的完整演变。

---

## 四、第三步 · 视角流光：半程向量与双波瓣 GGX 微表面高光

静止看一块磨砂玻璃时它已经足够逼真，但真正让质感跃升的瞬间是**轻轻转动视角那一刻**——成百上千颗凹凸微颗粒上的光斑随之接力闪动。

![平整玻璃单调反光 vs 压花微表面双波瓣 GGX 颗粒流光对比](wired-frosted-glass/step3-flat-vs-pebble-glare.jpg)

把凹凸玻璃切开看它的侧面，秘密就在**法线与光照的联动**：

1. **半程向量（Half-Vector）**：取固定世界光源方向 `L` 与相机视线方向 `V` 的角平分线 `H = normalize(L + V)`。只要某颗压花小凸包斜坡的法线 `N_world` 恰好朝向 `H`，光线就会稳稳反射进眼睛，这颗颗粒随之亮起；
2. **平镜 vs 千枚微镜**：如果玻璃表面完全平整（左图），整块玻璃法线一致，你只会看到一块单调均匀的白色光斑；引入压花法线后（右图），整块玻璃就像由成千上万面微镜拼成，随着鼠标倾斜玻璃面板，不同朝向的微斜坡依次扫过 `H` 接住天光；
3. **双波瓣 GGX + Schlick 菲涅尔**：着色器叠加了一层宽泛柔和的散射光晕（`broadRough = 0.245`）与一层锐利的压花颗粒微闪（`crispRough = 0.132`），再乘以掠射角变亮的 Schlick 菲涅尔权重（`F0 = 0.045`），立体通透的高光流动便自然形成：

```glsl
vec3 H = normalize(L + V);
float ndh = max(dot(N_world, H), 0.0);
float fresnel = F_Schlick(max(dot(V, H), 0.0), 0.045);

// 宽柔光晕（主粗糙度 0.245）+ 锐利压花颗粒闪点（次粗糙度 0.132）
float specBroad = (D_GGX(ndh, broadRough) * G_broad) / (4.0 * ndv * ndl + 0.08) * ndl;
float specCrisp = (D_GGX(ndh, crispRough) * G_crisp) / (4.0 * ndv * ndl + 0.06) * ndl;
```

> 在工作台切换到「原理分屏实验 → 平面镜面 vs 压花微表面 GGX 高光」，切换「完全平镜 / 压花微表面」并移动指针倾斜面板，对比尤为直观。

---

## 五、第四步 · 点睛细节：夹层金属丝网与雨滴滑落

最后叠加两个与前表面光学完全同源的关键材质细节，让画面真正落地成「老式温室夹丝压花玻璃」：

![左夹层金属丝网法线微折射 vs 右雨滴滑落湿润清雾与水透镜折射](wired-frosted-glass/step4-wire-and-rain.jpg)

### 1. 让金属丝网真正“嵌”进玻璃内部

如果直接用平面 UV 画正方形网格，丝网一眼就会觉得「浮在玻璃表面」。让它藏进夹层的做法极其巧妙——**在计算网格坐标之前，先叠入一点前表面的压花法线偏移**：

```glsl
// 夹层金属丝网：叠加前表面压花法线，使细丝顺着玻璃凹凸微微弯折
vec2 wireSpace = glassCoord * uWireDensity + refractN * uWireRefract * uWireDensity * 0.024;
vec2 cellDist = abs(fract(wireSpace - 0.5) - 0.5);
vec2 fw = max(fwidth(wireSpace), vec2(0.001));
// fwidth 屏幕空间抗锯齿 + 暗晕 + 交叉焊点微增亮 + 金属半程高光
```

每根细丝都会顺着玻璃表面的橘皮凹凸微微弯折，再用 `fwidth` 消除远处摩尔纹，配以轻微的丝网暗晕、交叉焊点微增亮以及受 `N_world · H` 驱动的金属反光，丝网嵌在玻璃夹层里的层次感立刻成立。

### 2. 雨滴滑落模式：水珠透镜折射 + 湿痕填平消雾

切到「雨滴滑落模式」后，基于经典的 Heartfelt 雨滴思路（`DropsField`）组合静态细密凝珠与两层带重力滑落轨迹的水珠，光学处理与压花玻璃完全同源：

- **水珠透镜折射**：对水珠高度场求差分梯度 `rainGrad`，在有水珠的区域用凸起水珠法线替换原有压花法线，形成更强的局部透镜扭曲与锐利水珠高光；
- **湿痕填平消雾**：水膜填平了磨砂玻璃表面的微观粗糙微孔，水珠及滑落尾迹直接把对应位置的雾度系数大幅拉低（`effectiveFrost *= (1.0 - rainClear * 0.90)`），水滴滑过之处背后绿植立刻变得清透清晰。

---

## 六、底层思路提炼：光学三件套

回顾整块夹丝压花磨砂玻璃，可以把底层思路抽象为三个彼此解耦的光学零件：

```glsl
float frost = blurMask(uv);          // 1. 控雾遮罩（此处由光学深度 + 雨滴湿痕驱动）
vec2  n     = surfaceNormal(uv);     // 2. 折射法线场（此处由双尺度 Smooth Voronoi + 水珠驱动）
vec2  uvRef = uv + n * uRefract;
vec3  bg    = sampleChroma(uvRef, frost);
vec3  spec  = microSpecular(n, L, V);// 3. 微表面高光（双波瓣 GGX + Schlick 菲涅尔）
```

> 说明：上游 `glass.frag.glsl` 末尾附带了将这套三件套替换零件后的概念延伸分支（如替换法线源做圆角边缘折射、替换遮罩做起雾擦拭等）；为保持本条目聚焦**压花夹丝磨砂玻璃**本体，工作台仅开放下列 3 个核心交互视图，上游源码仍保持原字节留存供延伸阅读。

---

## 七、工作台三大核心样例与运行指南

| 样例 ID | 名称 | 核心机制 | 交互看点 |
| --- | --- | --- | --- |
| `wired-glass` | **夹丝压花玻璃**（主线复刻） | 4 级 Kawase 深度模糊 + 双尺度 Voronoi 折射 + 嵌入丝网 + 双波瓣 GGX | 移动指针体验 3D 压花高光流动，支持原景/玻璃分屏与 7 项光学参数调配 |
| `rain-glass` | **雨滴滑落模式**（湿润折射） | 动态水滴透镜法线 + 尾迹清雾遮罩 + 夹丝压花底板 | 观察重力水珠沿压花玻璃滑落时冲开磨砂雾面并折射背后绿植 |
| `pipeline-lab` | **原理分屏实验**（GPU 拆解） | 直接驱动 `uViewMode = 1 / 2` 与 `uFlatNormalMix` | 交互验证深度感知 vs 均匀模糊（含深度热力图）、Voronoi→平滑圆包→烘焙法线→折射色散 5 阶段演变与平镜 vs 压花 GGX |

- **入口参数**：支持 `index.html?demo=wired-glass`、`rain-glass`、`pipeline-lab`；外围 Arc UI 壳体通过 `embed-theme.js` 自动同步浅深色主题，画布舞台保持光学暗室。
- **完整源码查阅**：点击工具栏「查看完整 GLSL 源码」可在弹窗中切换阅读全部 10 份 `.glsl` 原文件，并支持单文件或一键复制全部 10 份源码。
- **节能与降级**：渲染循环最高按 60 FPS 节流；画布离屏（`IntersectionObserver`）、页面隐藏（`visibilitychange`）、主动暂停或系统开启 `prefers-reduced-motion` 时自动停止 `requestAnimationFrame`，调参或移动指针时即时单帧重绘；无浮点 FBO 扩展时自动回退 `RGBA8`，WebGL2 不可用时显示静态后备提示。
- **许可与署名边界**：原作者仓库 `neilsonnn/toy-rain-webgpu` 与 Hankz 解析页均未附带独立开源协议文件，本条目仅作个人非商业学习与技术参考归档，完整出处见 [LICENSES.md](../../demos/materials/wired-frosted-glass/LICENSES.md)。
