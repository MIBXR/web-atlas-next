# Moerat Liquid Glass 官网离线复刻重建说明

本目录保存 `@moerat/liquid-glass`（上游仓库 `unzoid/liquid-glass`，固定提交 `918891dfcb25c3188a89564fd5b4bd54a060b05f`，v0.1.0，MIT 许可）的原始源码归档及离线官网桥接配置，零运行依赖，线上发布时不会打入 `dist/`。

## 目录内容

- `upstream/packages/liquid-glass/`：上游固定提交的完整核心库源码（含 `UIUI.md` 与 `LICENSE`）。
- `upstream/apps/site/src/`：上游官方展示站 `https://moerat.dev/liquid-glass` 的完整开源 React/TypeScript 源码（包含 19 个组件文档页及 Photos、Lock Screen、Music 三大组合场景应用）。
- `AppBridge.tsx`、`theme-bridge.ts`、`main.tsx`、`vite.config.ts`：保持 `upstream/` 字节原样，仅在构建期桥接 `embed-theme.js` / `embed-demo.js`、去除无关的个人主页与 `Polarity` 路由，并将根绝对资源路径重写为相对 `demo/` 的本地离线路径。

## 重建步骤

```sh
cd demos/materials/moerat-liquid-glass/source
npm install
npm run build
```

构建产物输出至 `demos/materials/moerat-liquid-glass/demo/runtime.js`、`runtime.css`、`chunks/` 与 `assets/`（不生成 `.map` 文件；完成后可删除本地临时 `source/node_modules/`）。
