# Paper Shaders 官网交互复刻对照

对照对象为 [shaders.paper.design](https://shaders.paper.design/) 官网首页及全部 30 个着色器交互页。上游源码固定在 [paper-design/shaders@6a745ab](https://github.com/paper-design/shaders/tree/6a745ab08e96aadab785e52923bab84d41a5f9fe)（`@paper-design/shaders@0.0.84`），本地直接由上游 `packages/shaders`、`packages/shaders-react` 与 `docs/src` 编译生成静态运行包，未重写着色器绘制逻辑或官方参数定义。

## 模块与状态对照

| 模块 / 状态 | 原站定位 | 起始条件与触发 | 原站可见响应与先后 | 本地对应 | 证据与判定 |
| --- | --- | --- | --- | --- | --- |
| 官网首页总览 | `https://shaders.paper.design/` | 冷启动进入；分为 Image Filters（7）、Logo Animations（3）、Effects（20）三组 | 顶部 Paper Logo、GitHub 入口、标题与 `npm i @paper-design/shaders-react` 复制栏；4:3 圆角卡片展示静态预览图，指针悬停（非触屏）后在原位挂载真实 WebGL2 着色器并在离开时 100ms 模糊淡出 | `index.html`（`overview`） | 源码复用 + 浏览器实测通过 |
| 单着色器舞台与尺寸拖拽 | `/<shader-id>` | 点击首页卡片或通过宿主下拉选择进入任意着色器页 | 顶部显示 `Paper Shaders` 返回标志与 GitHub 入口；舞台按 `4:3` / `3:2` / `16:9` 响应式铺满；按住 `Alt` 键移动指针可开启 CSS resize 自由拖拽舞台比例 | `index.html?demo=<shader-id>` | 源码复用 + 浏览器实测通过 |
| Presets 与 Leva 实时调参面板 | 舞台右侧悬浮卡片（`>=1024px`） | 点击官方预设按钮、拖动滑块、改色、切枚举或上传自定义图片 | 预设按钮高亮（`data-selected-preset`）与当前 Leva 状态同步；参数实时驱动 WebGL2 uniform；含 Copy link 参数序列化链接 | 原版 `leva@0.9.34` + `usePresetHighlight` + `useUrlParams` | 桌面 `>=1024px` 1:1 复刻；`<1024px` 本地适配为舞台下方流式展示（见下方差异说明） |
| 图像滤镜与 Logo 样例切换 | 7 个 Image Filters + `heatmap` / `gem-smoke` | 点击实时画布或下方 `Click to change the sample image` 提示 | 按序循环切换 18 张官方摄影图或 27 枚 SVG 标志；亦可在 Leva 的 `Image` 折叠区上传本地图片或删除当前图片 | 完整本地化 `assets/images/image-filters/` 与 `assets/images/logos/` | 源码复用 + 浏览器实测通过 |
| 安装命令、JSX 代码与 Props 文档 | 舞台下方 `ShaderDetails` | 调节任意预设或参数 | `Code` 区块实时同步当前参数的 JSX 代码并高亮着色（颜色自动转为 Hex）；`Shader Props` 与 `Common Props` 表格完整列出类型、范围与推荐区间，支持一键复制 | 原版 `ShaderDetails` 与 `highlightJsx` | 源码复用 + 浏览器实测通过 |
| 深浅色主题 | 系统 `prefers-color-scheme` | 切换浅色（米白渐变顶栏 `#f0efe4` + `#fff`）与深色（纯黑 `#000` + `#181818` 面板） | 全部颜色令牌通过 CSS `light-dark(...)` 与 `.dark` 类切换，含 Leva 面板与代码语法高亮 | 接入 `embed-theme.js`（`data-theme-class="dark" data-color-scheme`）同步宿主与独立打开主题 | 浏览器实测通过 |

## 范围与本地适配说明

- **保留范围**：完整保留官网首页及全部 30 个正式着色器页面（Image Filters 7、Logo Animations 3、Effects 20）、全部官方预设、Leva 调参控件、URL Hash 参数序列化（`copy link`）、JSX 实时代码生成与 Props 参数表。
- **剔除无关内容**：按收录规范移除 `@vercel/analytics` 统计脚本，以及上游 `docs/` 中仅供开发测试的 `color-demo-*`、`paper-texture-migration` 与 `test/` 内部路由；移除未被引用的 `test.png` 测试图。
- **窄屏与双栏嵌入适配（`< 1024px`）**：原官网在 `< 1024px` 断点通过 `hidden lg:block` 隐藏了 Leva 参数面板。为保证在 Web Atlas 详情左栏与手机视口（390px）中仍可直接体验官方预设与实时调参，本地在 `demo/app.css` 中将 `< 1024px` 下的同一份原版 Leva 容器改为舞台正下方流式展开；在 `>= 1024px`（如桌面 1440px）下 100% 保持原官网右侧悬浮定位。
- **离线化与宿主协议**：
  - 将上游 `https://paper.design/matter.woff2` 本地化至 `fonts/matter.woff2`，所有图片与标志资源本地化至 `assets/` 并以 `document.baseURI` 相对解析，保证离线与子路径发布完整可用。
  - 通过极薄的 `next/link`、`next/image`、`next/navigation` 垫片接入 `embed-demo.js`：内嵌态切页通过宿主协议同步且不污染外层浏览器历史，独立打开支持浏览器前进后退与 `?demo=<id>` 直达。
  - 新增 `ShaderErrorBoundary`：在浏览器不支持 WebGL2 时原位展示说明、对应静态预览图与重试按钮。
