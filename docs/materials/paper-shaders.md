# Paper Shaders · 零依赖 WebGL2 着色器库

[结构化条目](../../entries/materials/paper-shaders.json) · [打开官网交互复刻](../../demos/materials/paper-shaders/index.html) · [复刻对照](../../demos/materials/paper-shaders/fidelity.md) · [许可索引](../../demos/materials/paper-shaders/LICENSES.md)

Paper Shaders（`@paper-design/shaders@0.0.84`）是一套面向网页与设计系统的零依赖 WebGL2 Canvas 着色器库，采用 Apache-2.0 许可。全部 30 个着色器共用同一个轻量级 `ShaderMount` 渲染底座，同时提供原生 Vanilla JS 与 React 组件封装。

## 30 个着色器速查

### Image Filters · 图像滤镜（7）

支持传入图片 URL 或 `HTMLImageElement`（部分也可无图独立作为纹理运行），在官网演示中点击画布可循环切换 18 张示例照片，亦可在 Leva 面板上传本地图片测试：

| 样例 | 组件名 | 适用视觉特征 |
| --- | --- | --- |
| [纸张质感](../../demos/materials/paper-shaders/index.html?demo=paper-texture) | `PaperTexture` | 纸纤维、粗糙度、折痕、褶皱与水渍；可叠加照片或作纯纸底 |
| [长虹玻璃](../../demos/materials/paper-shaders/index.html?demo=fluted-glass) | `FlutedGlass` | 竖条纹/波形压花玻璃折射、色偏与高光遮罩 |
| [水面焦散](../../demos/materials/paper-shaders/index.html?demo=water) | `Water` | 动态水波折射与自然焦散高光，支持底图或独立水面纹理 |
| [图像抖动](../../demos/materials/paper-shaders/index.html?demo=image-dithering) | `ImageDithering` | 4 种经典像素抖动算法与双色/三色/多色调色板 |
| [半调网点](../../demos/materials/paper-shaders/index.html?demo=halftone-dots) | `HalftoneDots` | 可自定义网格、点形、反相与颗粒的印刷网点滤镜 |
| [CMYK 四色网点](../../demos/materials/paper-shaders/index.html?demo=halftone-cmyk) | `HalftoneCmyk` | 模拟青品黄黑四色错网套印与油墨色板 |
| [镜头畸变](../../demos/materials/paper-shaders/index.html?demo=lens-distortion) | `LensDistortion` | 径向镜头形变与 RGB 通道色散分离 |

### Logo Animations · 标志与形状动效（3）

面向品牌标志、图标轮廓或几何图形，支持点击画布切换 27 枚示例 SVG 或在面板上传自定义透明底图形：

| 样例 | 组件名 | 适用视觉特征 |
| --- | --- | --- |
| [热力图流光](../../demos/materials/paper-shaders/index.html?demo=heatmap) | `Heatmap` | 多色热力渐变波沿图形边缘与内部流动 |
| [液态金属](../../demos/materials/paper-shaders/index.html?demo=liquid-metal) | `LiquidMetal` | 流动高光与色散反射的液态铬金属质感，内置多种抽象造型与自定义标志输入 |
| [宝石烟雾](../../demos/materials/paper-shaders/index.html?demo=gem-smoke) | `GemSmoke` | 围绕并受图形轮廓折射扭曲的流体烟雾光晕 |

### Effects · 背景与程序化纹理（20）

| 样例 | 组件名 | 视觉特征 |
| --- | --- | --- |
| [网格渐变](../../demos/materials/paper-shaders/index.html?demo=mesh-gradient) | `MeshGradient` | 多色光斑沿轨迹流动并伴随有机扭曲与噪点混合 |
| [静态网格渐变](../../demos/materials/paper-shaders/index.html?demo=static-mesh-gradient) | `StaticMeshGradient` | 最多 10 色点的静态双向扭曲网格渐变（零持续 rAF 开销） |
| [静态径向渐变](../../demos/materials/paper-shaders/index.html?demo=static-radial-gradient) | `StaticRadialGradient` | 最多 10 色的焦点偏移径向渐变与混合模式 |
| [程序化抖动](../../demos/materials/paper-shaders/index.html?demo=dithering) | `Dithering` | 噪点、扭曲、波纹、旋涡、球体等 7 种动态底图上的复古双色抖动 |
| [颗粒渐变](../../demos/materials/paper-shaders/index.html?demo=grain-gradient) | `GrainGradient` | 带明显胶片颗粒噪点的 7 种抽象形态渐变 |
| [轨道点阵](../../demos/materials/paper-shaders/index.html?demo=dot-orbit) | `DotOrbit` | 彩色圆点在网格单元内做轨道偏心运动 |
| [静态点阵](../../demos/materials/paper-shaders/index.html?demo=dot-grid) | `DotGrid` | 圆形、菱形、方形与三角形组成的静态几何点阵 |
| [流体扭曲](../../demos/materials/paper-shaders/index.html?demo=warp) | `Warp` | 棋盘格、条纹或分界底图经噪点与旋涡扭曲形成液态色域 |
| [螺旋线](../../demos/materials/paper-shaders/index.html?demo=spiral) | `Spiral` | 单色动态螺旋，从锐利几何线条过渡到柔和流体形态 |
| [旋涡色带](../../demos/materials/paper-shaders/index.html?demo=swirl) | `Swirl` | 扭转弯曲的多色旋涡带与弧形循环纹理 |
| [波浪线条](../../demos/materials/paper-shaders/index.html?demo=waves) | `Waves` | 从尖锐锯齿到柔和流动的静态线条纹理 |
| [神经网纹](../../demos/materials/paper-shaders/index.html?demo=neuro-noise) | `NeuroNoise` | 发光流体丝线交织的有机神经质感 |
| [柏林噪点](../../demos/materials/paper-shaders/index.html?demo=perlin-noise) | `PerlinNoise` | 经典 3D 柏林噪点动画 |
| [单纯形噪点](../../demos/materials/paper-shaders/index.html?demo=simplex-noise) | `SimplexNoise` | 双层 Simplex 噪点驱动的多色平滑曲线场 |
| [沃罗诺伊晶胞](../../demos/materials/paper-shaders/index.html?demo=voronoi) | `Voronoi` | 抗锯齿动态泰森多边形晶格与发光边缘 |
| [脉冲边框](../../demos/materials/paper-shaders/index.html?demo=pulsing-border) | `PulsingBorder` | 沿矩形/圆角外框流动汇聚的发光渐变轮廓 |
| [元球融合](../../demos/materials/paper-shaders/index.html?demo=metaballs) | `Metaballs` | 最多 20 颗彩色液滴相互靠近并平滑粘连融合 |
| [立体色板](../../demos/materials/paper-shaders/index.html?demo=color-panels) | `ColorPanels` | 绕中轴旋转的半透明发光 3D 玻璃色片 |
| [烟雾光环](../../demos/materials/paper-shaders/index.html?demo=smoke-ring) | `SmokeRing` | 叠加多层噪点的环形渐变烟圈 |
| [体积光线](../../demos/materials/paper-shaders/index.html?demo=god-rays) | `GodRays` | 从中心辐射的多色丁达尔光束 |

## 在项目中取材与接入

### 1. React 项目

在任意单个着色器演示页调好预设或参数后，直接复制页面中 `Code` 区块的 JSX 片段即可：

```bash
npm i @paper-design/shaders-react@0.0.84
```

```tsx
import { MeshGradient } from '@paper-design/shaders-react';

<MeshGradient
  width={1280}
  height={720}
  colors={['#e0eaff', '#241d9a', '#f75092', '#9f50d3']}
  distortion={0.8}
  swirl={0.1}
  speed={1}
/>
```

### 2. 无框架（Vanilla JS）项目

可直接安装 `@paper-design/shaders@0.0.84` 或引用本条目 `vendor/@paper-design/shaders@0.0.84/index.js`，使用 `ShaderMount` 挂载对应片元着色器与 uniform：

```js
import { ShaderMount, meshGradientFragmentShader, getShaderColorFromString } from '@paper-design/shaders';

const mount = new ShaderMount(
  document.getElementById('hero-bg'),
  meshGradientFragmentShader,
  {
    u_colors: ['#e0eaff', '#241d9a', '#f75092', '#9f50d3'].map(getShaderColorFromString),
    u_colorsCount: 4,
    u_distortion: 0.8,
    u_swirl: 0.1,
    u_grainMixer: 0,
    u_grainOverlay: 0,
  },
  undefined,
  1 // speed；设为 0 则仅绘制静态首帧并停止 rAF 循环
);
```

## 工程与性能要点

- **零额外循环开销**：`ShaderMount` 内建 `IntersectionObserver` 与 `visibilitychange` 监听，画布滚出视口或标签页隐藏时自动暂停动画；将 `speed` 设为 `0` 时完全停止 `requestAnimationFrame`，适合用作静态纹理背景。
- **像素预算控制**：默认 `minPixelRatio = 2`、`maxPixelCount = 1920 * 1080 * 4`（约 4K 像素上限）。在移动端或大面积背景上，可显式调低 `maxPixelCount`（如 `1280 * 720 * 2`）与 `minPixelRatio`（如 `1`）换取更稳的帧率与更低功耗。
- **图片跨域与 URL 校验**：React 版 `ShaderMount` 在加载字符串 `image` 属性时会用 `new URL(url)` 验证，且仅在 `url.startsWith('/')` 或完整 URL 时放行。部署在子路径下时，建议将相对路径通过 `new URL('path/to/img.webp', document.baseURI).href` 解析后再传入，跨域图片须服务端允许 CORS。
- **固定版本**：上游在 `0.0.x` 阶段仍可能引入参数名或默认行为调整，生产项目建议按官方 README 提示锁定精确版本号。
