# 制作输入与提取

运行入口是 [index.html](../index.html)。从仓库根目录执行 `npm run dev`，在服务地址下打开 `/demos/cases/orchestrated/`。运行体只读取同目录下的 `demo/`、`assets/`、`vendor/` 和 `fonts/`。本目录只用于重新取材。

## 原站数据

[extract.mjs](extract.mjs) 仅用 Node.js 的内置模块解析首页内联 SVG 和公开程序中的 JSON 字面量。脚本读取网址或指定的本地目录，把结果写回案例的 `assets/`。运行前请留意本地编辑的文案和参数。

```sh
node demos/cases/orchestrated/source/extract.mjs
node demos/cases/orchestrated/source/extract.mjs /path/to/orchestrated-input
```

两条命令分别适用于网络和离线输入。离线目录按下表平铺，文件名取自同一次公开构建。首页另存为 `start.html`。

| 输入 | 提取范围 | 输出 |
| --- | --- | --- |
| [首页](https://orchestrated.nl/) | 载入标志、完整横标的内联矢量 | `mark.svg`、`wordmark.svg` |
| [首页模块](https://orchestrated.nl/_next/static/chunks/pages/index-e4157458be781870.js) | 自述、服务、经历、精选顺序、各项目图文、桌面与移动片源 | `profile.json`、`work.json` |
| [全站模块](https://orchestrated.nl/_next/static/chunks/pages/_app-bb1228f0ad37fcd1.js) | 致谢标题和姓名 | `credits.json` |
| [合作标识模块](https://orchestrated.nl/_next/static/chunks/845-05bac3fe33fe6d34.js) | 各标志的目标高度、水平与垂直微调 | `logos.json` |
| [声音工程](https://orchestrated.nl/_next/static/chunks/781.c22ba34e14583626.js) | 版本 6 的全部参数、音序、和声、场景、调制矩阵、采样引用 | `sound.json` |

白色标志的浮雕模型、材质与曲线直接保存在 [Scene.e7a7fc69.json](../assets/webgl/Scene.e7a7fc69.json)。将 [逐文件清单](../assets-manifest.json) 中标注原始字节保留的文件按 `sourceUrl` 下载到案例内相应 `path` 即可。字体、WebP、SVG、MP3、MP4 与模型没有重新编码。原站如更换发布版本，可在首页的 `__NEXT_DATA__.buildId`、脚本地址和网络请求中查找当期模块名。更新提取输入时应同步核对媒体文件名和轨道表。

## 运行依赖

| 版本 | 包内文件 |
| --- | --- |
| gsap@3.12.7 | `dist/gsap.min.js`、`dist/CustomEase.min.js`、`dist/ScrollTrigger.min.js` |
| gsap@3.14.2 | `dist/SplitText.min.js` |
| lenis@1.3.19 | `dist/lenis.min.js`、`LICENSE` |
| gl-matrix@3.4.4 | `gl-matrix-min.js`、`LICENSE.md` |

需要重新取包时，可在仓库外执行 `npm pack <包名>@<版本>`，按上表提取到对应的 `vendor/<包名>@<版本>/`，保留文件名与许可。许可索引见 [LICENSES.md](../LICENSES.md)。逐文件清单的图像尺寸取自图像头，矢量同时记录视框。音视频的时长与流规格可用 `ffprobe -v error -show_streams -show_format -of json 文件名` 读取。

## 改编位置

1. 改构图时保留场景里 `transforms`、`models` 和 `meshes` 的标识关联。事件时间和曲线采样在 [motion.js](../demo/graphics/motion.js)。地面生成和鼠标射线共享 [surface.js](../demo/graphics/surface.js) 的高度结果。换地形时需要配套的光照图，原站没有发布对应的建模工程。
2. 在 [work.json](../assets/work.json) 的 `items` 配置作品，在 `featured.items` 依次给出展示条目。指向完整案例的一项用 `case` 对应项目的 `id`，用 `src` 精确对应所选封面。独立影片可直接指定 `src`、`poster`、`format`、`alt` 和 `label`。替换媒体时保留原长宽比。BITKRAFT 保留在数据里，原站精选区未给它入口。
3. [sound.json](../assets/sound.json) 的 `values` 调音色、滤波与混音，`harmony`、`sections`、`melody`、`arrange` 共同决定乐句与场景。采样由 `samples` 引用 `sampleData`，文件放在 `assets/sound/`。浏览器按实机音频能力生成乐段和短音。修改后重载页面，用 `?soundviz` 查看调制、频谱和事件。音色参数的实现以这个工程实际启用的分支为界。
4. 公开的 Next.js 构建、压缩程序和渲染着色器供研究与定位。网页使用独立编写的 WebGL 2、Web Audio、DOM 和 CSS 实现。上游未公开的建模工程、镜头制作文件、原始剪辑工程、录音分轨和字体授权文件均不作为运行依赖。
