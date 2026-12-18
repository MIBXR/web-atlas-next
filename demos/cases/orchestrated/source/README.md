# Orchestrated 制作输入、数据提取与复现说明

本案例的本地运行入口为 [index.html](../index.html)。在仓库根目录启动 `npm run dev` 后，访问 `/demos/cases/orchestrated/` 即可完整运行。运行态代码仅读取同级目录下的 `demo/`、`assets/`、`vendor/` 与 `fonts/`；本 `source/` 目录**不参与线上构建与运行态加载**，专用于记录溯源方法、数据提取脚本与复现步骤。

## 一、从原站提取结构化数据

同目录下的 [extract.mjs](extract.mjs) 仅使用 Node.js 内置模块，负责从首页内联 SVG 与原站公开的 Next.js 构建模块中提取纯 JSON 字面量，并写回案例的 `assets/` 目录。如你此前在本地手动修改过文案或参数，运行前请先做好备份。

```sh
# 联网直接拉取原站同批次公开资源并提取
node demos/cases/orchestrated/source/extract.mjs

# 从本地离线目录提取（文件按下表平铺，首页 HTML 另存为 start.html）
node demos/cases/orchestrated/source/extract.mjs /path/to/orchestrated-input
```

| 源端输入文件 | 提取的数据范围 | 写出的本地文件（位于 `assets/`） |
| --- | --- | --- |
| [英文首页](https://orchestrated.nl/)（离线存为 `start.html`） | 加载独立标志与左上角横排品牌字标的内联 SVG 矢量 | `mark.svg`、`wordmark.svg` |
| [首页模块](https://orchestrated.nl/_next/static/chunks/pages/index-e4157458be781870.js) | 作者自述、服务项、履历、精选顺序、各项目图文及桌面/移动片源 | `profile.json`、`work.json` |
| [全站模块](https://orchestrated.nl/_next/static/chunks/pages/_app-bb1228f0ad37fcd1.js) | 特别致谢标题与六位合作者姓名 | `credits.json` |
| [合作标识模块](https://orchestrated.nl/_next/static/chunks/845-05bac3fe33fe6d34.js) | 合作品牌与奖项标识的目标光学高度及横纵对齐微调 | `logos.json` |
| [声音工程模块](https://orchestrated.nl/_next/static/chunks/781.c22ba34e14583626.js) | Orchestrated Sound v6 全部合成参数、和声、乐段、调制路由与采样索引 | `sound.json` |

三维发光标志的几何网格、材质定义与 11 秒动画曲线保存在 [Scene.e7a7fc69.json](../assets/webgl/Scene.e7a7fc69.json)。[素材来源清单](../assets-manifest.json)中标注为原始字节保留的媒体与字体资源，只需按各自的 `sourceUrl` 下载到对应 `path` 即可复原，无需对字体、WebP、SVG、MP3、MP4 或三维模型做二次转码。若上游站点日后更新了发布构建，可在首页 HTML 的 `__NEXT_DATA__.buildId`、脚本标签或网络面板中定位新批次的模块哈希，并在更新提取脚本后同步核对媒体文件名与动画轨道表。

## 二、第三方运行库与元信息复核

案例使用的四个第三方运行库全部锁定确切版本并随运行体存放于 `vendor/`：

| 包名与锁定版本 | 提取至 `vendor/<包名>@<版本>/` 的文件 |
| --- | --- |
| `gsap@3.12.7` | `dist/gsap.min.js`、`dist/CustomEase.min.js`、`dist/ScrollTrigger.min.js` |
| `gsap@3.14.2` | `dist/SplitText.min.js` |
| `lenis@1.3.19` | `dist/lenis.min.js`、`LICENSE` |
| `gl-matrix@3.4.4` | `gl-matrix-min.js`、`LICENSE.md` |

如需重新获取运行库，可在仓库外执行 `npm pack <包名>@<版本>`，解包后按上表复制对应文件及随附许可原文至 `vendor/<包名>@<版本>/`，完整许可索引见 [LICENSES.md](../LICENSES.md)。素材清单中的栅格尺寸直接读取自图像文件头，SVG 同步记录 `viewBox`；音视频的编码规格、帧率、采样率与准确时长可通过以下命令复核：

```sh
ffprobe -v error -show_streams -show_format -of json <媒体文件路径>
```

## 三、二次改编的关键切入点

1. **调整三维首屏与构图**：若修改首屏场景，请保留 `Scene.e7a7fc69.json` 中 `transforms`、`models` 与 `meshes` 的标识引用；八个动画事件时间点与曲线采样逻辑位于 [motion.js](../demo/graphics/motion.js)，实体岩谷位移与 `256²` 鼠标射线查表共享 [surface.js](../demo/graphics/surface.js) 的高度输出。替换地形贴图时需准备配套的三通道烘焙光照图（原站未公开上游三维建模工程）。
2. **替换精选与项目详情**：在 [work.json](../assets/work.json) 的 `items` 中维护项目详情，在 `featured.items` 按展示次序编排首页卡片。关联完整详情的精选条目通过 `case` 指向项目 `id`，并以 `src` 精确匹配选中的封面片源；仅展示短片的条目直接填写 `src`、`poster`、`format`、`alt` 与 `label`。替换音视频与图片时应保持原有画幅比例；`BITKRAFT` 保留在数据集中，但在原站精选区无跳转入口。
3. **定制交互声景与乐句**：[sound.json](../assets/sound.json) 的 `values` 控制音色、滤波与混音平衡，`harmony`、`sections`、`melody` 与 `arrange` 共同定义和声与区域编排；音频采样在 `samples` 中指向 `sampleData` 并存放在 `assets/sound/`。运行时由浏览器按硬件能力离线合成乐段与短音，修改后刷新并在地址栏附带 `?soundviz` 即可实时观察和弦、调制、频谱与事件日志（合成引擎按当前工程实际启用的分支实现）。
4. **源码边界说明**：原站公开的 Next.js 构建产物仅用于机制研究与对照定位，本案例的 WebGL 2 渲染、Web Audio 引擎、DOM 交互与样式均独立编写。上游未公开的三维建模工程、镜头制作文件、剪辑工程、多轨分轨母带及商用字体授权文件均不构成运行依赖。
