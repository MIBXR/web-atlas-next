# Orchestrated 素材归属与许可索引

本案例用于研究动态设计作品集的交互机制、实时图形管线与 Web Audio 声景架构。逐文件来源、作者、规格与处理方式详见[素材清单](assets-manifest.json)。若需基于本案例进行二次创作或代码复用，请务必将**本库独立编写的页面机制代码**与**原站品牌、作品影音、字体及第三方素材的使用权限**严格区分处理。

## 一、原站品牌、作品影像与字体

- **Orchestrated 网站与核心资产**：[Orchestrated](https://orchestrated.nl/) 的品牌字标、作者肖像、英文正文、三维标志场景、光照烘焙图、交互声音工程、开场采样及展示片均由 Joris van Raaij / Orchestrated 公开呈现。本案例完整保留网站署名、[特别致谢](assets/credits.json)及页面列明的项目合作方信息。原站未随页面发布覆盖整套内容的通用开放许可。
- **展示项目归属与客户标识**：[作品数据](assets/work.json)完整保留 Vast × Antinomy Studio、Extra.Email、Getty × Monks、Coach × Monks、Mugler × Monks、BITKRAFT × Monks 与 Superhero Cheesecake 等项目署名。各影片与静图中的品牌商标、摄影、艺术作品、配乐与音效分属各自权利人；合作品牌与奖项标识仅用于还原原站所声明的履历关系。
- **Metro Sans 网页字体**：字体文件内部名称表标注为 `Copyright © 2017 by Samuel Oakes. All rights reserved.`。本案例按原站分发的 WOFF 与 WOFF2 原始字节留存并保留内嵌版权声明，未获得可随案例对外转授的字体授权；在独立项目中复用前，请向字体权利方确认相应商业或个人许可。

## 二、具备明确上游开放许可的素材

- **布料摩擦拟音 [cloth-foley-3](https://freesound.org/people/Pepossum/sounds/798839/)**：© Pepossum，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 许可发布，随运行体附带[许可原文](licenses/CC-BY-4.0.txt)。Freesound 上游原件为夹克摩擦 WAV，Orchestrated 声音工程以原采样编号与作者名标注了该出处；本案例按字节保留[原站分发的 MP3](assets/sound/s1xkb33s11c4.mp3)，仅在 Web Audio 解码后按工程参数做归一化、滤波、变调与循环，未改写源文件。
- **岩石地面纹理 [Rocks Ground 02](https://polyhaven.com/a/rocks_ground_02)**：由 Rob Tuytel 在 Poly Haven 以 [CC0 1.0](licenses/CC0-1.0.txt) 公有领域贡献发布。其文件名与纹理图案对应原站使用的反照率、粗糙度与高度贴图；本案例运行态保留原站发布的 WebP 版本。需注意，该 CC0 出处仅对应基础岩石贴图，不涵盖 Orchestrated 专用的三通道光照烘焙图、标志三维网格或其余视觉素材。

## 三、第三方运行库与图形学数学参考

| 依赖 / 参考来源 | 在本案例中的用途 | 版权署名与随附许可原文 |
| --- | --- | --- |
| [GSAP 3.12.7](https://www.npmjs.com/package/gsap/v/3.12.7) 与 [SplitText 3.14.2](https://www.npmjs.com/package/gsap/v/3.14.2) | 时间线调度、CustomEase、ScrollTrigger 与基于真实排版的拆行拆字 | GreenSock / Jack Doyle、Webflow · [官方标准条款](https://gsap.com/community/standard-license/) · [随附许可原文](licenses/GSAP.txt)（各库文件均保留原始许可头） |
| [Lenis 1.3.19](https://www.npmjs.com/package/lenis/v/1.3.19) | 主页面与项目详情面板的双实例平滑滚动 | darkroom.engineering · [MIT 许可原文](vendor/lenis@1.3.19/LICENSE) |
| [gl-matrix 3.4.4](https://www.npmjs.com/package/gl-matrix/v/3.4.4) | 视图投影、矩阵变换、向量与四元数运算 | Brandon Jones、Colin MacKenzie IV · [MIT 许可原文](vendor/gl-matrix@3.4.4/LICENSE.md) |
| [Baking Lab](https://github.com/TheRealMJP/BakingLab) | ACES 色调映射拟合的颜色空间矩阵与有理函数 | MJP、David Neubelt（拟合由 Stephen Hill 提供）· [MIT 许可原文](licenses/BakingLab.txt) |
| [webgl-noise](https://github.com/ashima/webgl-noise) | 三维 Simplex 噪声梯度与 289 周期置换算法 | Ashima Arts、Stefan Gustavson · [MIT 许可原文](licenses/webgl-noise.txt) |

此外，粒子初始分布的坐标哈希参考了 David Hoskins 的 [Hash without Sine](https://www.shadertoy.com/view/4djSRW)，后处理色调映射采用 [Stephen Hill 的 ACES 拟合](https://github.com/TheRealMJP/BakingLab/blob/master/BakingLab/ACES.hlsl)，线性空间与 sRGB 显示色的转换参考 [Ian Taylor 的 HLSL 近似](https://chilliant.blogspot.com/2012/08/srgb-approximations-for-hlsl.html)。本案例中的所有着色器与运行时控制程序均按上述公开数学模型独立编写。

关于原站数据提取方式、固定依赖获取流程与二次改编入口，请参阅[制作与取材说明](source/README.md)。本案例不包含可用于重新发布完整原站品牌内容的授权。
