# Glass-HQ Liquid Glass 离线展示页重建说明

本目录保存 `@glass-hq/liquid-glass`（上游提交 `b8d0b60c23e2242df936cf95ad58a3bd627df31d`，v0.1.2）的原始源码归档及离线展示页源码，零运行依赖，线上发布时不会打入 `dist/`。

## 目录内容

- `upstream/packages/liquid-glass/`：上游固定提交的完整核心库源码（`capture/`、`render/`、`optics/`、`scene/`、`motion/`、`controls/`、`react/`）与原始 `LICENSE`、`README.md`。
- `upstream/apps/lab/`：上游官方交互测试台源码（`src/` 与 `page.html`），作为本库「背景穿透实验」子样例的参考依据。
- `upstream/tools/reference/measured.md`：作者在 iOS 27.2 UIKit 模拟器上实测的透镜尺寸、高光乘数、滑块阻尼与菜单参数记录。
- `src/`：对照 `https://glassapp.dev/liquid-glass` 编写的离线复刻展示页源码，外加「背景穿透实验」子样例与 `embed-theme.js` / `embed-demo.js` 桥接层。

## 重建步骤

在仓库根目录已执行 `npm install`（或在当前 `source/` 目录执行 `npm install`）后，运行：

```sh
npx vite build --config demos/materials/glass-hq-liquid-glass/source/vite.config.ts
```

构建产物输出至 `demos/materials/glass-hq-liquid-glass/demo/app.js` 与 `demo/app.css`（不生成 `.map` 文件）。上游仓库根目录默认使用 `bun` + `vite-plus`，本重建配置使用标准 `vite` + React 19 直接编译 `upstream/packages/liquid-glass/src`，无需额外安装非标准工具链。
