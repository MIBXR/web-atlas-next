# Orchestrated 素材与许可

[逐文件清单](assets-manifest.json)列出原始地址、作者、职责、规格和处理方式。案例用于研究页面的组成和交互。取用代码时，请把对页面机制的研究与品牌、字体、影音的使用权分开处理。

## 品牌与作品

- [Orchestrated](https://orchestrated.nl/) 的品牌字标、作者照片、原文、场景、光照图、交互声音工程、入场采样、片头预览和作品集由 Joris van Raaij / Orchestrated 展示。保留网站署名、[特别致谢](assets/credits.json)及页面上的项目合作方。原站未附覆盖整套内容的开放许可。
- [作品数据](assets/work.json)保留 Vast × Antinomy Studio、Extra.Email、Getty × Monks、Coach × Monks、Mugler × Monks、BITKRAFT × Monks 与 Superhero Cheesecake 的项目归属。作品画面中的品牌、摄影、艺术品、配乐和声音分别归相应权利方。客户及奖项标志的用途限于呈现来源所述关系。
- Metro Sans Regular 和 Medium 的字体名称表标注“Copyright © 2017 by Samuel Oakes. All rights reserved.”。保留网站下发的 WOFF 与 WOFF2 及其内嵌声明。未取得可随案例转授的字体许可。独立使用前需向权利方核对相应授权。

## 有单独声明的素材

- [cloth-foley-3](https://freesound.org/people/Pepossum/sounds/798839/) © Pepossum，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 发布。[许可原文](licenses/CC-BY-4.0.txt)。Freesound 发布的是夹克摩擦 WAV，Orchestrated 声音工程以原编号和作者标记了该采样。案例保留[原站 MP3](assets/sound/s1xkb33s11c4.mp3)。Web Audio 解码后按工程归一化、滤波、变调及循环，未改写文件。
- [Rocks Ground 02](https://polyhaven.com/a/rocks_ground_02) 由 Rob Tuytel 在 Poly Haven 以 [CC0 1.0](licenses/CC0-1.0.txt) 提供。文件名及图案对应原站的反照率、粗糙度与高度通道。运行时保留网站发布的 WebP。此出处不涵盖 Orchestrated 的灯光烘焙、Logo 模型或其余影像。

## 第三方运行库与数学参考

| 依赖 | 用途 | 许可与署名 |
| --- | --- | --- |
| [GSAP 3.12.7](https://www.npmjs.com/package/gsap/v/3.12.7) 与 [SplitText 3.14.2](https://www.npmjs.com/package/gsap/v/3.14.2) | 时间线、CustomEase、ScrollTrigger、按实排拆分文字 | GreenSock / Jack Doyle、Webflow。[官方条款](https://gsap.com/community/standard-license/)与[随附正文](licenses/GSAP.txt)。各文件保留原始许可头 |
| [Lenis 1.3.19](https://www.npmjs.com/package/lenis/v/1.3.19) | 页面和详情的平滑滚动 | darkroom.engineering，[MIT](vendor/lenis@1.3.19/LICENSE) |
| [gl-matrix 3.4.4](https://www.npmjs.com/package/gl-matrix/v/3.4.4) | 投影、坐标变换与四元数 | Brandon Jones、Colin MacKenzie IV，[MIT](vendor/gl-matrix@3.4.4/LICENSE.md) |
| [Baking Lab](https://github.com/TheRealMJP/BakingLab) | ACES 拟合的颜色矩阵和有理函数 | MJP、David Neubelt，拟合由 Stephen Hill 提供，[MIT](licenses/BakingLab.txt) |
| [webgl-noise](https://github.com/ashima/webgl-noise) | Simplex 梯度与置换算法 | Ashima Arts、Stefan Gustavson，[MIT](licenses/webgl-noise.txt) |

粒子初值采用 David Hoskins 的 [Hash without Sine](https://www.shadertoy.com/view/4djSRW) 所示的坐标扰动方法。色调映射使用 [Stephen Hill 介绍的 ACES 拟合](https://github.com/TheRealMJP/BakingLab/blob/master/BakingLab/ACES.hlsl)，线性与显示色的换算参考 [Ian Taylor 的 sRGB 近似](https://chilliant.blogspot.com/2012/08/srgb-approximations-for-hlsl.html)。这里的着色器与运行控制按数学关系独立编写。

[制作说明](source/README.md)列出数据提取方式和依赖版本。案例没有附带可用于重新发布完整原站的授权。
