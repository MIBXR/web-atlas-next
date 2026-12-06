# Liquid Glass UI 官网交互复刻 · 对照结果

## 范围与基准

- 上游源码固定提交：`bilalgursen/liquid-glass@240f035e2157ef829b8855ea11abe10dda4d57c6`（v3.1.4，2026-12-06）。
- 对照原站：[https://liquidglass.onemorethink.dev/docs](https://liquidglass.onemorethink.dev/docs) 与 [https://liquidglass.onemorethink.dev/](https://liquidglass.onemorethink.dev/)。
- 测试环境：桌面 `1440×900` 与手机 `390×844` CSS 视口、DPR 1、无头 Edge 独立临时配置（禁用扩展、`--hide-scrollbars`、默认浅色）及独立预览标签页。
- 本条目基于上游 MIT 源码原样构建（`source/upstream/` 保留上游原始 LF 字节），通过构建期薄适配层打包为可离线运行的单页交互站点。

## 按任务约定的删减与离线适配

1. **移除首页顶部 `Save Children` 滚动条**：按收录任务要求，构建期移除 `src/routes/{-$locale}/route.tsx` 中的 `<GazaBand />` 并将 `--band` 设为 `0px`，使落地页 Hero 完整占据首屏高度且无顶部空隙。
2. **移除外部统计与外网请求**：移除 `https://v.akalan.dev/_v/s.js` 统计脚本；顶栏 GitHub Star 数使用采集日核验值（`1195` / `1.2K`），离线浏览时不向 `api.github.com` 发起请求。
3. **字体与 Markdown 离线化**：将官网使用的 `Cal Sans`、`Geist`、`Geist Mono`（latin + latin-ext）共 6 份 WOFF2 原件保存至 `fonts/` 并通过 `demo/fonts.css` 本地加载；`Copy page` 与 `Markdown` 按钮在内存中按当前页与示例源码实时生成 Markdown，不依赖远端 `.md` 文件。
4. **省略内部调试页**：与上游公开静态导出清单一致，省略仅供作者调参的 `*-lab` 开发路由。
5. **接入站点主题协议**：`theme-bridge.ts` 将官网自带的 WebGL 彩带主题切换（`turnTheme`）与 `site/runtime/embed-theme.js` 双向同步，内嵌时跟随 Web Atlas 宿主深浅切换，独立打开时支持页内切换与按标签页记住主题。

## 模块与状态对照

| 模块／状态 | 原站依据 | 本地实现与实测结果 | 判定 |
| --- | --- | --- | --- |
| 文档首页 `/docs` 与实时组件网格 | `https://liquidglass.onemorethink.dev/docs`（Introduction + 20 个实时 WebGL2 控件卡片） | 默认入口 `?demo=docs` 加载相同布局与全部 20 个组件卡片；桌面 `1440×900` 实测渲染 33 个 WebGL2 Canvas、`Cal Sans` / `Geist` / `Geist Mono` 全部本地就绪、`scrollWidth === clientWidth` 无横向溢出、外部网络请求数为 `0`。 | 已对照通过 |
| 官网落地页 `/` 与滑动翻页 | `https://liquidglass.onemorethink.dev/`（Hero + `GlassSlideToConfirm` + 特性 + 安装与示例） | `?demo=home` 完整复现首屏与后续区块，已按任务约定移除顶部 `Save Children` 滚动条（`hasSaveChildren: false`、`--band: 0px`）；`GlassSlideToConfirm` WebGL2 玻璃滑块正常绘制，拉动可触发 `sweepPage` 转场进入 `/docs`。 | 已对照通过（按约定移除顶条） |
| 组件详情页与 Preview / Code 切换 | `/docs/<slug>`（20 个组件页 + 52 个示例 + Props 表 + When to use） | 实测 `?demo=select` 正常显示标题、实时玻璃下拉控件与 Props 表；切至 `Code` 标签展示完整 `GlassSelect` TSX 源码，切回 `Preview` 保持挂载状态。 | 已对照通过 |
| 页内 WebGL 彩带主题切换与宿主同步 | 顶栏日/月图标按钮（`turnTheme` 彩带转场） | 独立页点击 `Toggle theme` 触发 WebGL 彩带转场并完成 `light → dark → light` 切换；站内 `#/materials/liquid-glass` 切换宿主主题时，嵌入 iframe（桌面实测宽 `650px`）同步在 `light ↔ dark` 间切换。 | 已对照通过 |
| 双语切换与页内导航 | 页脚 `English / Türkçe`、顶栏 Dock、侧栏、更新日志筛选 | 页脚切至 `Türkçe` 后 `<html lang="tr">` 且独立页地址同步 `?demo=select&lang=tr`，切回 `English` 恢复 `en`；侧栏、上一页/下一页与更新日志筛选正常。 | 已对照通过 |
| 手机端 390×844 布局与导航抽屉 | 顶栏右侧 `Menu` 按钮展开全屏 `Sheet` 菜单 | 独立页 `390×844` 点击 `Menu` 成功展开全屏抽屉（`sheetOpen: true`），点击 `Button` 跳转至 Button 页并更新 `?demo=button`；独立页与站内嵌入（实测 iframe 宽 `346px`）均无横向溢出。 | 已对照通过 |
| 站内集成与静态校验 | `#/materials` 与 `#/materials/liquid-glass` | 列表卡片正确引用 `previews/materials/liquid-glass.png`（1440×900 浅色无滚动条）；核验全程无控制台错误、无页面异常、无 404 或失败请求。 | 已对照通过 |
