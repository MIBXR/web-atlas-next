# 复刻对照记录 · Moerat Liquid Glass

- **对照原站**：`https://moerat.dev/liquid-glass`（采集日期 `2026-12-24`）
- **上游仓库**：`https://github.com/unzoid/liquid-glass`（固定提交 `918891dfcb25c3188a89564fd5b4bd54a060b05f`，`@moerat/liquid-glass@0.1.0`）
- **复刻范围**：直接基于上游开源 MIT 的 `apps/site/src/` 与 `packages/liquid-glass/src/` 原样编译离线官网，完整保留 19 个组件交互文档页（覆盖 23 个控件）与 Photos、Lock Screen、Music 三大完整组合场景应用、左侧导航、底部移动 Dock、实时代码生成、6 套背景摄影图与主题淡切过渡；按本库收录边界移除与 Liquid Glass 无关的作者个人简历首页及另一个桌面项目 `Polarity`。

## 逐模块对照表

| 模块 / 状态 | 原站定位 | 起始条件与触发 | 原站可见响应与先后 | 本地对应 | 证据与判定 |
| --- | --- | --- | --- | --- | --- |
| 左侧导航与底部移动 Dock | `LibraryRail` / `ComponentDock` | 桌面点击 Components / Examples 切换、键盘上下键导航；手机底部 Dock 切换 | 组件分组（Foundations/Controls/Bars/Overlays/Fields）与示例分组（iOS/Web）平滑切换，页面过渡保持原版时序 | `source/AppBridge.tsx` 原样挂载上游 `LibraryRail` 与 `ComponentDock`，接入 `embed-demo.js` 双向同步 | 源码原样编译 + 浏览器实测；**已对照通过** |
| 主题切换与视图淡切 | `ThemeToggle` / `theme.ts` | 点击右上角明暗按钮或宿主切换深浅主题 | 通过 `document.startViewTransition` 整页同步淡切，背景纸色与组件外观联动 | `source/theme-bridge.ts` 桥接 `embed-theme.js` 与 `startViewTransition` | 浏览器实测；**已对照通过** |
| 19 个组件交互与实时代码页 | `/liquid-glass/<id>` | 切换 6 张背景图 / 浅深底、调整材质/着色/尺寸参数、切换 Preview / Code | Web Worker 内 WebGL2 实时折射渲染，Code 页动态生成带当前参数的 JSX 并支持复制 | 原样编译上游 `LibraryMain` 与 `demos/catalog.tsx` + 相对路径重写 | 浏览器实测；**已对照通过** |
| Photos 组合场景 | `/liquid-glass/examples/photos` | 上滑滚动相册、点 Select 融合多选、双指/按钮切列数、点开大图下拉关闭、Search 按钮变形 | 底部标签栏折起让位 Years/Months/All、多选按钮液滴融合分离、搜索按钮平滑变形为搜索栏 | 原样编译上游 `PhotosApp` + 本地全部 Unsplash `.webp` 缩略图与大图 | 浏览器实测；**已对照通过** |
| Lock Screen 组合场景 | `/liquid-glass/examples/lock-screen` | 横滑切换多壁纸卡片、点击进入全屏锁屏、Customize 拖拽时钟四角缩放并切换玻璃/实心、上推删除 | 按钮随上方壁纸卡片动态采光、时钟高度与字重可实时拖动调整 | 原样编译上游 `LockScreen` + 本地全部深度图层壁纸 `.webp` | 浏览器实测；**已对照通过** |
| Music 组合场景 | `/liquid-glass/examples/music` | 滚动唱片墙、点击唱片封面放大展开、点击播放本地 `.m4a` 音乐、调整 Sound 低音与混响、搜索曲目 | 底部悬浮玻璃播放器与按钮实时折射滚动唱片色彩，播放时窗口底色随唱片主色调变化 | 原样编译上游 `MusicApp` + 本地 16 首 CC/公有领域 `.m4a` 音频 | 浏览器实测；**已对照通过** |

## 与原站的已知差异说明

1. **去除无关的个人站点页面**：原站根目录 `/` 为作者个人简介页、`/polarity` 为另一款 Stremio 替代桌面应用；本条目聚焦 Liquid Glass 素材本身，默认直接进入 `/liquid-glass` 总览，点击左上角 `moerat` 回到 `overview`，并剔除了无关的 `public/polarity/` 素材。
2. **相对路径与无侵入路由**：为支持离线子路径与 Web Atlas 内嵌舞台，构建桥将 `/photo-*` 与 `/examples/*` 重写为相对 `demo/` 路径，并用 `?demo=<id>` + `embed-demo.js` 替代原生 `history.pushState`，避免污染宿主浏览历史。
3. **手机端 Music 视图的外链封面**：上游 `PhoneMusic`（仅在窄屏切换至手机音乐形态时展示）部分 2025/2026 专辑封面直接引用 Apple Music 公开地址，离线环境可能无法加载该部分外链图片，但桌面版 Music 全部 16 张唱片封面与 `.m4a` 音频均完整本地化。
4. **深色模式去除咖啡棕底色**：原站深色模式自带偏暖的浓缩咖啡棕底色（`--paper: #231914` 等）；按用户要求通过 `source/atlas-overrides.css` 改为纯中性深色底（`--paper: #0c0c0e`、`--raised: #1a1a1e`、`--code-bg: #141417`、`--ink: #f5f5f7`），与站点深色界面更协调。
