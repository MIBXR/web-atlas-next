# Paper Shaders 许可索引

[Paper Shaders 官方仓库](https://github.com/paper-design/shaders/tree/6a745ab08e96aadab785e52923bab84d41a5f9fe)（`@paper-design/shaders@0.0.84`、`@paper-design/shaders-react@0.0.84` 与官网交互文档 `docs/`）由 Lost Coast Labs, Inc.（Paper Design）以 **Apache License 2.0** 发布。

## Paper Shaders 发行包与官网交互源码

| 组件 / 目录 | 许可与署名原文 |
| --- | --- |
| `@paper-design/shaders@0.0.84` | [Apache-2.0](vendor/@paper-design/shaders@0.0.84/LICENSE) · [NOTICE](vendor/@paper-design/shaders@0.0.84/NOTICE) |
| `@paper-design/shaders-react@0.0.84` | [Apache-2.0](vendor/@paper-design/shaders-react@0.0.84/LICENSE) · [NOTICE](vendor/@paper-design/shaders-react@0.0.84/NOTICE) |
| `paper-shaders-docs@0.0.84`（官网交互复刻） | [Apache-2.0](vendor/paper-shaders-docs@0.0.84/LICENSE) · [NOTICE](vendor/paper-shaders-docs@0.0.84/NOTICE) |
| 汇总副本 | [Apache-2.0](licenses/paper-shaders/LICENSE) · [NOTICE](licenses/paper-shaders/NOTICE) |

依据官方 `README.md` 与 `NOTICE`：可在商业网站、应用、游戏、原型及内部工具中使用 Paper Shaders 而无需强制署名；若将 Paper Shaders 代码作为着色器库、插件或工具的一部分二次分发，须保留随附的 `LICENSE` 与 `NOTICE` 文件。

## 官网演示运行依赖

打包进 `vendor/paper-shaders-docs@0.0.84/app.js` 的第三方运行依赖许可如下：

| 依赖 | 许可原文 |
| --- | --- |
| `react@19.2.2` | [MIT](licenses/react/LICENSE) |
| `react-dom@19.2.2` | [MIT](licenses/react-dom/LICENSE) |
| `scheduler` | [MIT](licenses/scheduler/LICENSE) |
| `leva@0.9.34` | [MIT](licenses/leva/LICENSE) |
| `culori@4.0.2` | [MIT](licenses/culori/LICENSE) |
| `clsx@2.1.1` | [MIT](licenses/clsx/LICENSE) |

## 字体与官方演示素材

- **Matter 字体**（`fonts/matter.woff2`）：取自 Paper 官网 `https://paper.design/matter.woff2`（专有品牌字体，由上游 `docs/src/index.css` 的 `@font-face` 引用），本地化保存仅用于个人学习与 1:1 复刻演示，不得另行作为开放字体商用或再分发。
- **演示缩略图、照片与标志图形**（`assets/shaders/`、`assets/images/image-filters/`、`assets/images/logos/`）：随上游仓库 `docs/public/` 在同一提交归档；其中标志 SVG 对应各品牌注册商标，仅作为着色器遮罩演示样例保留原貌。
