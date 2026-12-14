# 字形与音效数据提取

运行页直接读取已收录的字体与素材。重建派生数据需要 Node.js 22、[主页](https://allo.joshpuckett.me/) 对应版本的浏览器资源和完成挂载的文档。

1. 在浏览器网络面板中保存 [index-Cz8aqXc8.js](https://allo.joshpuckett.me/assets/index-Cz8aqXc8.js) 和 [heroCanvas-D62KuPaS.js](https://allo.joshpuckett.me/assets/heroCanvas-D62KuPaS.js)，保留文件名。按主页版本匹配，带指纹的地址会随部署变化。
2. 在桌面打开相同版本，等待字标停止、滚动至字形网格挂载，再回到首屏。在开发者工具复制 `document.documentElement.outerHTML`，以 UTF-8 保存为 `home.html`。三份输入置于同一外部目录。页面包只作为取证输入，不随本案例分发。
3. 在本目录运行 `node extract.mjs "<输入目录>"`，输出问候墙母版、剖面坐标、字标与字偶距、字形索引及内嵌的两个 WAV 文件。脚本读取常量和路径，不执行上游页面代码。

母版坐标系为每 em 2048 单位，问候墙使用差分点表，剖面台使用显式在曲线标记。私用区编码只与配套的 Allo Glyph Preview 对应。其余字体、音频、摄影和示例内容的来源见 [素材清单](../assets-manifest.json)。
