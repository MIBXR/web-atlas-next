# 制作依据与修改入口

采集对象是 [Teki 英文单页](https://www.teki.gg/)。本目录用于溯源，浏览器从上一级的 HTML、ES 模块和资产目录启动。

## 输入

原站发布 Next.js 页面与压缩的 Turbopack 分块。公开页面没有提供可安装的项目源码、设计文件、贴纸烘焙工具的完整工程或后端实现。观察时可在浏览器开发者工具中打开网络面板，依次操作首入、路牌、名片、音乐与作品页，查看当前版本的资源与数据。以下地址对应采集版本，后续部署可能更换文件名。

| 公开输入 | 本地可改部分 |
| --- | --- |
| [尺寸、配色与贴纸布置](https://www.teki.gg/_next/static/immutable/chunks/0g8jsu-g_f_-q.js)、[路牌版面](https://www.teki.gg/_next/static/immutable/chunks/1hgx7fe7_wcp5.js) | [路柱装配](../demo/structure.js)、[画面绘制](../demo/artwork.js)、[贴纸参数](../demo/stickers.json) |
| [三维绘制和内联路径数据](https://www.teki.gg/_next/static/immutable/chunks/3_ifbp_bopq9q.js) | [表情路径](../demo/mascot.json)、[相机和手势](../demo/street.js)、[灯罩](../demo/lamps.js) |
| [公开页面样式](https://www.teki.gg/_next/static/immutable/chunks/04yurh0hotsa2.css)、[自述与作品列](https://www.teki.gg/_next/static/immutable/chunks/02nfp9i0i6dc9.js) | [排版](../demo/page.css)、[行内图形](../demo/craft.js)、[作品投影](../demo/ribbon.js) |
| [项目表和包体参数](https://www.teki.gg/_next/static/immutable/chunks/34c4uc0pf77st.js) | [作品清单](../demo/work.json)、[立体公文包](../demo/bag.js) |
| [浮卡与试听参数](https://www.teki.gg/_next/static/immutable/chunks/19dsl7yknr63m.js)、[音效参数](https://www.teki.gg/_next/static/immutable/chunks/10zaff52c0ds8.js)、[指针和选字](https://www.teki.gg/_next/static/immutable/chunks/3hjpcqh_lfirk.js) | [名片与播放](../demo/tooltips.js)、[微拟音](../demo/ruido.js)、[桌面工具](../demo/desktop.js) |

素材以[逐文件清单](../assets-manifest.json)中的 URL 为准。原站烘焙贴纸以 384 和 512 两档提供，保留图像周围的实际透明边距。替换贴纸时，实际物理宽度等于文件宽度乘以布置尺寸再除以档位。折痕位置以轮廓点沿揭起方向投影后的最大值减去揭起比例乘投影跨度得到。

天气、曲目和 Discord 的原始响应分别来自 [weather](https://www.teki.gg/api/weather)、[listening](https://www.teki.gg/api/listening)、[discord](https://www.teki.gg/api/discord)。曲目封面、短片、试听、状态表情另存本地。更新快照时要同时更新这些文件与清单，保留原响应中可追溯的链接。

## 运行与复用

在仓库根目录执行 `npm run dev`，用终端给出的本地地址访问 `/demos/cases/teki-gg/index.html`。入口用 import map 指向版本固定的 Three.js，天气播放器使用 lottie-web 的 Canvas 文件。页面直接读取可编辑模块，无需将原站分块加入构建或加载任何在线脚本。

案例独立取用时需带上仓库的 `site/runtime/case-loading.js` 和它引用的共享加载模块，保持原有相对路径。原始许可见[许可索引](../LICENSES.md)。
