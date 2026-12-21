# Vigil 来源与取材

## 官网展厅

官网采集日期为 2026-12-04。原始 HTML 使用 `.htm` 扩展名保存在本目录的 `upstream/`；运行时直接加载的样式、字体、站标、家族缩略图与 Space 星团数据分别归位至条目根目录的 `fonts/`、`demo/assets/` 与 `demo/space/data/`。六组家族缩略图解码自页面内嵌的 WebP，作者没有为它们提供单独的网址。

| 本地文件 | 官方来源与用途 |
| --- | --- |
| `upstream/vigil/index.htm` | [Vigil 展厅](https://0010.art/vigil/)的原始 HTML。JSON 元素 `#payload` 中，`html` 为展厅正文、特征、色板与缩略图，`piece` 为完整的单文件 WebGL2 生成器，`chain` 是原站查询已铸造家族的配置。页尾两段脚本处理导出和交互。 |
| `../demo/assets/style.css` | [官网共享样式](https://0010.art/assets/style.css)，包括纸色、纹理、字号、导航与三条字体声明（`@font-face` 指向 `../../fonts/`）。 |
| `../fonts/playfair.woff2`、`playfair-italic.woff2` | Playfair Display 的[正体](https://0010.art/assets/fonts/playfair.woff2)与[斜体](https://0010.art/assets/fonts/playfair-italic.woff2)。 |
| `../fonts/plex-mono.woff2` | [IBM Plex Mono](https://0010.art/assets/fonts/plex-mono.woff2)，用于操作标签、数字与特征值。 |
| `../demo/assets/favicon.svg`、`favicon.png`、`apple-touch-icon.png` | 官网[矢量站标](https://0010.art/assets/favicon.svg)、[位图站标](https://0010.art/assets/favicon.png)与[触屏图标](https://0010.art/assets/apple-touch-icon.png)。 |
| `../demo/assets/families/<面板种子>.webp` | [展厅](https://0010.art/vigil/)中 `[data-family] button[data-seed] img` 的 27 个内嵌 WebP。各家的首件为 `2fys6a55dm`（2 件）、`w2pve3exxv`（3 件）、`c7f3eh54kf`（4 件）、`faasz83wak`（5 件）、`bu9qng2u5a`（6 件）、`xkw9yxf6y4`（7 件）。后续面板以 `-2` 至 `-7` 区分。 |
| `../fonts/playfairdisplay-OFL.txt`、`ibmplexmono-OFL.txt` | Google Fonts 收录的字体许可原文，分别对应 [Playfair Display](https://github.com/google/fonts/blob/main/ofl/playfairdisplay/OFL.txt) 与 [IBM Plex Mono](https://github.com/google/fonts/blob/main/ofl/ibmplexmono/OFL.txt)。 |

## Space 来源

2026-12-04 采集。原始页面自带星图样式、着色器与交互脚本，使用系统等宽字体。三个站标与展厅共用 `../demo/assets/` 中的文件。

| 本地文件 | 官方来源与用途 |
| --- | --- |
| `upstream/space/index.htm` | [Space 原页](https://0010.art/space/)。包含星团布局和飞行、WebGL2 绘制、侧栏、星系筛选及远端服务的原始逻辑。 |
| `../demo/space/data/piece.js` | [独立生成器脚本](https://0010.art/space/piece.js)。展厅快照 `#payload.piece` 保存原始生成器。运行副本的 `window.PIECE_HTML` 使用 WebGL2 统一缓冲区传递球体参数，绘制过程没有网络请求。 |
| `../demo/space/data/clusters.json` | [星团目录](https://vigil-constellations.vigil-constellations.workers.dev/clusters)。300 个星团中有 213 个留有星座。 |
| `../demo/space/data/clusters/<编号>.json` | 213 份非空星团的原始响应，保留 1,618 个星座的投稿名、成员种子与公开署名。见[石冢星团响应](https://vigil-constellations.vigil-constellations.workers.dev/clusters/0)。其余星团按同一套种子算法生成，星座列表为空。 |

## 运行副本

[展厅](../index.html)与 [Space](../demo/space/index.html) 在同一窗口往返。二者直接载入同一份 `../demo/space/data/piece.js`，通过 `srcdoc` 绘制作品。界面使用中文，种子、特征匹配键与色板名称保留原值。[特征键名对照](../demo/trait-labels.js)只用于显示。

[展厅脚本](../demo/exhibit.js)保留特征搜索、光照、落石、家族与缩略图，支持 `seed`、`hour`、`demo=family` 地址参数和站内全屏。[导出脚本](../demo/save.js)处理录像和独立网页。[星图脚本](../demo/space/space.js)沿用原作绘制、拾取、筛选与飞行代码，从 `./data/` 读取当前星团的星座，可点选公开星座及其成员。

原站另外会轮询版本，查询钱包地址、链上家族与个人星座，并在打开聊天时连接 WebSocket。运行副本将链上服务和聊天引向官网，浏览星图只访问本地静态资源。

画廊的五张单件 JPG 在本机 Edge 中固定 15:00，调用生成器的 `R.exportCanvas` 输出 1440 像素宽画面。家族全景按原次序横接同一条 `strip.still` 的四张 800×1000 面板。主封面为展厅 1440×900 的浏览器截图，种子 `gxvn7eqqm8`。种子与图片的对应关系在[结构化条目](../../../../entries/materials/0010-vigil.json)中。

## 早期 X 预览

原条目于 2026-11-04 核验以下媒体。日期栏为作者发帖日期；原始 MP4 与 JPG 以作品 id 保存在 `../demo/media/`。[参数](../demo/pieces.js)与[渲染器](../demo/renderer.js)供早期对照弹窗使用。


| 日期 | 帖子 | 作品 id |
| --- | --- | --- |
| 2026-11-04 | [X 帖](https://x.com/0010_888/status/2117822031890932068) | `eclipse-slate`、`dunes-crimson`、`black-sun-teal`、`dunes-ember` |
| 2026-11-03 | [X 帖](https://x.com/0010_888/status/2117473772710015352) | `rings-pale`、`arcs-rust`、`arcs-sand`、`arcs-night` |
| 2026-11-01 | [X 帖](https://x.com/0010_888/status/2116920914122100944) | `family-six` |
| 2026-11-01 | [X 帖](https://x.com/0010_888/status/2116748686206419050) | `family-four` |
| 2026-11-01 | [X 帖](https://x.com/0010_888/status/2116710716820328682) | `dunes-sand` |
| 2026-10-14 | [X 帖](https://x.com/0010_888/status/2110387973661540392) | `steps-blush` |
| 2026-10-13 | [X 帖](https://x.com/0010_888/status/2110011467798036667) | `rings-green-eclipse` |
| 2026-10-12 | [X 帖](https://x.com/0010_888/status/2109780990310990231) | `scallops-teal` |
| 2026-10-12 | [X 帖](https://x.com/0010_888/status/2109647202222055908) | `terrace-ice` |
| 2026-10-10 | [X 帖](https://x.com/0010_888/status/2108918762996937076) | `rings-olive-void` |
| 2026-10-09 | [X 帖](https://x.com/0010_888/status/2108568658687705210) | `steps-rose` |
| 2026-10-09 | [X 帖](https://x.com/0010_888/status/2108365500560679371) | `swirl-night` |
| 2026-10-08 | [X 帖](https://x.com/0010_888/status/2108291042994983004) | `steps-rust-teal` |
| 2026-10-08 | [X 帖](https://x.com/0010_888/status/2108261200387854759) | `dunes-navy-sun` |
| 2026-09-27 | [X 帖](https://x.com/0010_888/status/2104341457301844418) | `terrace-brown`、`arcs-grey-planets`、`dunes-violet-planets`、`terrace-indigo` |

## 媒体对应

| 作品 id | 作者发布文件 | 本地路径 |
| --- | --- | --- |
| `eclipse-slate` | `2026-11-04-932068-1.mp4` | `demo/media/eclipse-slate.mp4` |
| `dunes-crimson` | `2026-11-04-932068-2.mp4` | `demo/media/dunes-crimson.mp4` |
| `black-sun-teal` | `2026-11-04-932068-3.mp4` | `demo/media/black-sun-teal.mp4` |
| `dunes-ember` | `2026-11-04-932068-4.mp4` | `demo/media/dunes-ember.mp4` |
| `rings-pale` | `2026-11-03-015352-1.mp4` | `demo/media/rings-pale.mp4` |
| `arcs-rust` | `2026-11-03-015352-2.mp4` | `demo/media/arcs-rust.mp4` |
| `arcs-sand` | `2026-11-03-015352-3.mp4` | `demo/media/arcs-sand.mp4` |
| `arcs-night` | `2026-11-03-015352-4.mp4` | `demo/media/arcs-night.mp4` |
| `dunes-sand` | `2026-11-01-328682-1.mp4` | `demo/media/dunes-sand.mp4` |
| `steps-blush` | `2026-10-14-540392-1.mp4` | `demo/media/steps-blush.mp4` |
| `rings-green-eclipse` | `2026-10-13-036667-1.mp4` | `demo/media/rings-green-eclipse.mp4` |
| `scallops-teal` | `2026-10-12-990231-1.mp4` | `demo/media/scallops-teal.mp4` |
| `terrace-ice` | `2026-10-12-055908-1.mp4` | `demo/media/terrace-ice.mp4` |
| `rings-olive-void` | `2026-10-10-937076-1.mp4` | `demo/media/rings-olive-void.mp4` |
| `steps-rose` | `2026-10-09-705210-1.mp4` | `demo/media/steps-rose.mp4` |
| `swirl-night` | `2026-10-09-679371-1.mp4` | `demo/media/swirl-night.mp4` |
| `steps-rust-teal` | `2026-10-08-983004-1.mp4` | `demo/media/steps-rust-teal.mp4` |
| `dunes-navy-sun` | `2026-10-08-854759-1.mp4` | `demo/media/dunes-navy-sun.mp4` |
| `terrace-brown` | `2026-09-27-844418-4.jpg` | `demo/media/terrace-brown.jpg` |
| `arcs-grey-planets` | `2026-09-27-844418-3.jpg` | `demo/media/arcs-grey-planets.jpg` |
| `dunes-violet-planets` | `2026-09-27-844418-2.jpg` | `demo/media/dunes-violet-planets.jpg` |
| `terrace-indigo` | `2026-09-27-844418-1.jpg` | `demo/media/terrace-indigo.jpg` |
| `family-four` | `2026-11-01-419050-1.mp4` | `demo/media/family-four.mp4` |
| `family-six` | `2026-11-01-100944-1.mp4` | `demo/media/family-six.mp4` |
