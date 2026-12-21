# Vigil 许可索引

官网文件与字体许可采集于 2026-12-04。原作页面没有随作品代码声明开放许可；展厅、生成算法、作品图像及原作媒体在本库用作个人学习与研究参考。[作者展厅](https://0010.art/vigil/)

| 内容 | 权利、来源及本地处理 |
| --- | --- |
| `source/upstream/vigil/index.htm`、`demo/assets/style.css` 与三枚站标 | 0010 官网原始文件，按响应正文保存（样式与站标归入运行目录 `demo/assets/`，字体路径指向 `../../fonts/`）。页面内含署名、英文说明、完整生成器及展厅脚本。[文件与官方 URL 对应表](source/README.md) |
| `demo/assets/families/*.webp` | 0010 的 27 张家族样图，从原始展厅中的 data URL 解码，保留图像字节。[作者展厅](https://0010.art/vigil/) |
| `source/upstream/space/index.htm`、`demo/space/data/piece.js` | 0010 的星图原页与点彩生成器，保留英文原件。未见公开再分发许可。[原站](https://0010.art/space/) |
| `demo/space/data/clusters.json`、`demo/space/data/clusters/*.json` | 官网公开星座目录与访客提交的连线、名称和署名。原始响应保留接口提供的缩略署名。[公开目录](https://vigil-constellations.vigil-constellations.workers.dev/clusters) |
| `demo/space/index.html`、`demo/space/space.js`、`demo/space/data/layer-buffer.js`、`demo/trait-labels.js` | 基于 0010 的 Space 星图制作中文离线界面，复用原作图形算法与生成器。 |
| `index.html`、`demo/exhibit.js`、`demo/save.js` | 0010 的展厅与导出实现。运行副本接入本地资源、种子地址及嵌入视口；具体适配见[来源与取材](source/README.md)。 |
| `fonts/playfair*.woff2` | Playfair Display Project Authors，保留字体名 Playfair Display。正体及斜体按官网文件原样分发，许可为 SIL Open Font License 1.1。[许可原文](fonts/playfairdisplay-OFL.txt) |
| `fonts/plex-mono.woff2` | IBM Corp.，保留字体名 Plex。字体按官网文件原样分发，许可为 SIL Open Font License 1.1。[许可原文](fonts/ibmplexmono-OFL.txt) |
| 主封面、`previews/materials/0010-vigil/seed-*.jpg` 与 `family-c7f3eh54kf.jpg` | 本库通过原作渲染器截图或导出。图像呈现 0010 的作品；生成器提供的下载功能未附开放使用许可。 |
| `demo/media/*.mp4`、`demo/media/*.jpg` 与对应画廊预览 | 0010 在 X 发布的原作媒体与其中的音轨。保留原文件字节，原条目核验日期为 2026-11-04。[帖子与作品对应表](source/README.md) |
| `demo/renderer.js`、`demo/pieces.js` | 本库依据早期视频与静帧实现的 WebGL2 对照渲染器和参数。[逐件对照](fidelity.md) |
