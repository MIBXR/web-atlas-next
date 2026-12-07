# Dots Engine 源码与离线构建

采集日期为 2026-12-06。[官方注册表索引](https://dotsengine.dev/r/registry.json)包含 4 个核心与渲染器条目，以及 238 个示例条目。每项源码来自 `https://dotsengine.dev/r/<name>.json` 的 `files[].content`。

| 路径 | 内容 |
| --- | --- |
| `../vendor/dots-engine@2026-12-01/registry.json` | 官方 242 项索引快照 |
| `../vendor/dots-engine@2026-12-01/src/dot-matrix/` | React 组件、Canvas 渲染器、图案、布局、点形与烘焙 worker |
| `../vendor/dots-engine@2026-12-01/src/dot-matrix-{svg,dom,webgl}/` | 官方 SVG、DOM 与 WebGL 渲染器 |
| `../vendor/dots-engine@2026-12-01/src/<slug>/<slug>.tsx` | 各 layout 与 pattern 组合的官方示例组件 |
| `../demo/examples-data.js` | 注册表顺序与标题、示例源码的渲染参数、[Examples 页面](https://dotsengine.dev/examples)的分类和预览参数 |
| `../vendor/dots-engine@2026-12-01/dist/dot-matrix.js` | 浏览器 ESM，包含上游 Canvas 组件、UI SDK 与 React 运行时 |
| `../vendor/dots-engine@2026-12-01/dist/dot-matrix-bake-worker.js` | 浏览器 ESM worker，由引擎按需加载 |

Demo 通过 HTTP 加载这两个本地 ESM 文件。卡片沿用官网的预览尺寸，`bar` 与 `capsule` 为 44px，其余布局为 72px。网格密度由引擎按内置图案与尺寸计算。Geist 字体子集来自官网的 [Geist Latin](https://dotsengine.dev/assets/geist-latin-wght-normal-BgDaEnEv.woff2) 与 [Geist Mono Latin](https://dotsengine.dev/assets/geist-mono-latin-wght-normal-XN7g48iV.woff2)。许可见[许可索引](../LICENSES.md)。

## 重建浏览器 ESM

在已安装仓库依赖的根目录运行以下 PowerShell 命令。Vite 使用仓库锁定的版本，组件运行时依赖安装到系统临时目录。

```powershell
$env:DOTS_ENGINE_DEPENDENCIES = Join-Path ([IO.Path]::GetTempPath()) 'web-atlas-dots-engine-build'
npm.cmd install --prefix $env:DOTS_ENGINE_DEPENDENCIES --no-package-lock --no-save @ui-sdk/core@0.1.0-beta.23 @ui-sdk/react@0.1.0-beta.23 react@19.3.1 react-dom@19.3.1 scheduler@0.28.0

@'
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { build } from 'vite';

const vendor = resolve('demos/materials/dots-engine/vendor/dots-engine@2026-12-01');
const entry = resolve(process.env.DOTS_ENGINE_DEPENDENCIES, 'entry.mjs');
const requirePackage = createRequire(entry);
const dependencies = ['@ui-sdk/core', '@ui-sdk/react/primitive', 'react/jsx-runtime', 'react-dom/client', 'react-dom', 'react'];
const alias = dependencies.map(name => ({
  find: new RegExp(`^${name}$`),
  replacement: requirePackage.resolve(name),
}));
const component = resolve(vendor, 'src/dot-matrix/dot-matrix.tsx').replaceAll('\\', '/');
await writeFile(entry, `
  export { DotMatrix } from ${JSON.stringify(component)};
  export { createElement } from 'react';
  export { createRoot } from 'react-dom/client';
`);
await build({
  configFile: false,
  base: './',
  define: { 'process.env.NODE_ENV': '"production"' },
  oxc: { jsx: { runtime: 'automatic' } },
  resolve: { alias },
  worker: { format: 'es', rolldownOptions: { output: { entryFileNames: '[name].js' } } },
  build: {
    lib: { entry, formats: ['es'], fileName: () => 'dot-matrix.js' },
    outDir: resolve(vendor, 'dist'),
    minify: true,
  },
});
'@ | node --input-type=module
```
