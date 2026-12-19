# Logo Grid 依赖与许可

本工具的网格算法、矢量编辑器与风轮示例由 Web Atlas 独立实现，产品功能参考 [One Design Logo Grid](https://one.design/logo-grid)。

| 组件 | 用途 | 许可 |
| --- | --- | --- |
| Web Atlas material-shell | 界面按钮、滑块、取色器与弹窗控件 | [界面依赖许可](../../../site/runtime/material-shell-LICENSE.txt) |
| Lucide 1.70.0 | 工具栏与操作图标 | [ISC 与 MIT](../lucide/vendor/lucide@1.70.0/LICENSE) |
| [fflate 0.8.2](https://www.npmjs.com/package/fflate/v/0.8.2) | 打包 ZIP 图标包 | [MIT](vendor/fflate@0.8.2/LICENSE) |
| [gifenc 1.0.3](https://www.npmjs.com/package/gifenc/v/1.0.3) | GIF 调色与编码 | [MIT](vendor/gifenc@1.0.3/LICENSE.md) |
| [mp4-muxer 5.2.2](https://www.npmjs.com/package/mp4-muxer/v/5.2.2) | 封装 WebCodecs 视频帧为 MP4 | [MIT](vendor/mp4-muxer@5.2.2/LICENSE) |

导出依赖均采用对应 npm 包的浏览器模块，仅在选择相应格式时加载。JSON 设计文件会保留使用者导入的底图数据，对外分享前请自行核对底图授权。
