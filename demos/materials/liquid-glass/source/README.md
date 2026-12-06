# Liquid Glass UI 交互官网复刻 · 制作与重建说明

本目录归档了 [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass) 固定提交 `240f035e2157ef829b8855ea11abe10dda4d57c6`（v3.1.4，2026-12-06）的完整组件库与官网源码，并在不改动 `upstream/` 字节的前提下，通过薄适配层构建为可离线运行的纯前端交互站点。

## 目录结构

| 路径 | 用途 |
| --- | --- |
| `upstream/` | 上游固定提交的原样源码（组件库 `src/components/liquid-glass/`、52 个示例 `src/docs/demos/`、官网外壳 `src/site/` 与公开路由 `src/routes/`、上游 `skills/` 与 `LICENSE`）。 |
| `main.tsx` | 客户端入口：以 TanStack Router 内存历史启动整站，支持 `?demo=<slug>` 与 `?lang=tr` 直达任意页面，并在独立打开时同步地址栏查询参数。 |
| `routeTree.ts` | 直接组装上游公开路由（首页、文档索引、安装/布局/AI、20 个组件页、更新日志、赞助页与 404），省略上游开发调试用的 `*-lab` 路由。 |
| `theme-bridge.ts` | 接管站点主题模块，使官网自带的 WebGL 彩带主题切换按钮与 `site/runtime/embed-theme.js` 双向同步。 |
| `markdown.ts` | 在内存中按当前页面与示例源码实时生成 Markdown，使离线环境下 `Copy page` 与 `Markdown` 按钮无需请求远端 `.md` 文件。 |
| `vite.config.ts` | Vite 8 + React 19 + Tailwind CSS v4 构建配置；编译期注入上述离线适配，并移除上游首页顶部的 `Save Children` 滚动条（`GazaBand`）与统计脚本。 |
| `package.json` / `package-lock.json` | 锁定与上游一致的运行依赖版本（含 `@ui-sdk/core@0.1.0-beta.13` 与 `@ui-sdk/react@0.1.0-beta.13`）。 |

## 本地重建

在 `demos/materials/liquid-glass/source/` 中执行：

```bash
npm ci
npm run build
```

构建产物输出至 `../vendor/liquid-glass@3.1.4/`（包含 `runtime.js`、`runtime.css`、按需拆分的 `chunks/` 以及第三方依赖许可汇总 `dependencies.md`）。

## 字体来源

上游官网通过 Google Fonts 加载 `Cal Sans`、`Geist` 与 `Geist Mono`。本库已将 latin 与 latin-ext 子集的 6 份 WOFF2 原件保存至 `../fonts/`，并通过 `../demo/fonts.css` 本地加载，详见 `../LICENSES.md`。
