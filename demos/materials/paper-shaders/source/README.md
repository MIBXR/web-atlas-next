# Paper Shaders 源码与重建说明

上游提交、版本与许可范围见[素材条目](../../../../entries/materials/paper-shaders.json)。本目录保存构建浏览器运行包所需的完整上游源码与极薄适配层，不随线上 `dist/` 分发。

## 目录结构

| 路径 | 内容 |
| --- | --- |
| `upstream/packages/shaders/` | `@paper-design/shaders@0.0.84` 零依赖 WebGL2 引擎与全部 30 个 GLSL 片元着色器源码 |
| `upstream/packages/shaders-react/` | `@paper-design/shaders-react@0.0.84` React 组件、预设与 `ShaderMount` 封装源码 |
| `upstream/docs/src/` | `shaders.paper.design` 官网首页、全部 30 个着色器交互页、`shader-defs/` 参数定义、`components/` 与 `helpers/`（不含开发调试用的 `color-demo-*`、`paper-texture-migration` 与 `test/`） |
| `shim/` | 静态单页路由与宿主协议适配层（`next/link`、`next/image`、`next/navigation` 垫片及 `main.tsx` 入口） |
| `app-input.css` | Tailwind v4 样式入口：引用上游 `docs/src/index.css`，切换为本地 `../fonts/matter.woff2`，补充 `.dark` 主题联动与窄屏 Leva 面板流式布局 |
| `build.mjs` | 离线重建脚本：输出 `vendor/@paper-design/shaders@0.0.84/index.js`、`vendor/@paper-design/shaders-react@0.0.84/index.js`、`vendor/paper-shaders-docs@0.0.84/app.js`、`demo/app.css` 与 `licenses/` |
| `package.json` / `package-lock.json` | 锁定的构建与运行依赖清单（`react`、`react-dom`、`leva`、`culori`、`clsx`、`esbuild`、`tailwindcss`、`@tailwindcss/cli`） |

## 离线重建

将整个 `demos/materials/paper-shaders/` 复制到仓库外临时目录，进入副本的 `source/` 目录执行：

```sh
npm install --legacy-peer-deps
npm run build
```

构建完成后，将生成的 `vendor/`、`demo/app.css` 与 `licenses/` 同步回素材目录即可（仓库内不保留 `node_modules/`）。
