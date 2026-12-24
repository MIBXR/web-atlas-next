# 复刻对照记录 · Glass-HQ Liquid Glass

- **对照原站**：`https://glassapp.dev/liquid-glass`（中文界面版本，采集日期 `2026-12-24`）
- **上游仓库**：`https://github.com/Glass-HQ/liquid-glass`（固定提交 `b8d0b60c23e2242df936cf95ad58a3bd627df31d`，`@glass-hq/liquid-glass@0.1.2`）
- **复刻范围**：完整离线复刻官网展示页的 13 个核心内容模块（左侧吸顶目录、安装、快速开始、10 组交互舞台与代码卡片、完整 API 参考），并补充上游 `apps/lab` 的「背景穿透实验」子样例。按方案约定移除 `glassapp.dev` 主站顶栏营销导航、登录入口、底部主站页脚及外部统计，并将原站两张背景摄影图与 19 张专辑封面全部本地化保存。

## 逐模块对照表

| 模块 / 状态 | 原站定位 | 起始条件与触发 | 原站可见响应与先后 | 本地对应 | 证据与判定 |
| --- | --- | --- | --- | --- | --- |
| 整体布局与双栏目录 | `glassapp.dev/liquid-glass` 桌面 1440px | 首屏载入、浅/深主题切换、页面滚动 | 左侧 180px 吸顶目录随滚动高亮当前章节，右侧 640px 单列正文与 640×390 圆角 24px 舞台；移除顶栏营销导航与底部页脚 | `source/src/App.tsx` + `styles.css`，接入 `embed-theme.js` 与 `embed-demo.js` 双向同步 | 浏览器观察与源码核对；**已对照通过**（按约定省略主站营销导航与页脚） |
| 安装 & 快速开始 | `#installation`、`#quick-start` | 切换 `npm/pnpm/bun/yarn` 与 `React/JavaScript/CSS` 标签、点击复制 | 标签切换对应代码片段与文件名注释，点击复制切换对勾反馈 | `source/src/CodeBlock.tsx` + `data.ts` | 原文代码 1:1 保留；**已对照通过** |
| 演示设置菜单（全舞台右上角） | 各舞台右上角圆形 `...` 按钮 | 点击展开 `GlassMenu` 并进入材质/着色/外观子菜单 | 原位覆盖式子菜单切换 `regular/clear`、8 色 `tint` 与 `light/dark`（自动切 `photo-day.webp` / `photo-night.webp`） | `source/src/DemoFrame.tsx` | 同引擎真机渲染；**已对照通过** |
| 表面（Now Playing） | `#surface` | 指针拖动卡片、方向键移动、点红心收藏、点播放/暂停 | 卡片滑过山脊与天空时背景实时弯曲折射；播放时进度条与时间每秒递增 | `source/src/Demos.tsx` (`SurfaceDemo`)，本地 `01-random-access-memories.jpg` | 浏览器观察；**已对照通过** |
| 按钮 & 工具栏 | `#button`、`#toolbar` | 按压膨胀/拖拽倾斜；切换标准/分隔线/间隔/带菜单 4 种布局 | 工具栏按布局插入分隔线或分裂为两块玻璃；点击带菜单项整块玻璃变形展开菜单 | `source/src/Demos.tsx` (`ButtonDemo`, `ToolbarDemo`) | 浏览器观察；**已对照通过** |
| 标签栏 & 分段控件 | `#tab-bar`、`#segmented-control` | 点击切换标签或分段、按住拖动 | `GlassGroup(spacing=6)` 令标签栏与搜索按钮按压融合；分段胶囊按住抬升为透明折射透镜 | `source/src/Demos.tsx` (`TabBarDemo`, `SegmentedDemo`) | 浏览器观察；**已对照通过** |
| 菜单 & 上下文菜单 | `#menu` | 切换左/中/右对齐并点击展开，进入「添加至播放列表」子菜单，或右键空白区 | 下拉菜单按所选对齐展开，子菜单原位覆盖并缩小底层菜单；右键舞台弹出同款玻璃菜单 | `source/src/Demos.tsx` (`MenuDemo`) | 浏览器观察；**已对照通过** |
| 开关 & 滑块 | `#switch`、`#slider` | 按住拨动开关；切换连续/分步（step=25, ticks）拖动滑块 | 旋钮与滑块在按住瞬间抬升为透明透镜，松手回弹；分步模式显示刻度并带阻尼吸附 | `source/src/Demos.tsx` (`SwitchDemo`, `SliderDemo`) | 浏览器观察；**已对照通过** |
| 颜色选择器（GlassPad） | `#color-picker` | 在圆形双渐变色轮上二维拖拽玻璃手柄 | 手柄被 `insideCircle` 约束在圆内，实时更新手柄内色与下方 `#HEX` 读数 | `source/src/Demos.tsx` (`ColorPickerDemo`) | 浏览器观察；**已对照通过** |
| 渐进模糊（素材库） | `#progressive-blur` | 滚动 19 张专辑封面、切换网格/列表、点击任意专辑切歌与播控 | 封面在上下 88px 边缘渐进模糊并在底部悬浮玻璃播放条后实时折射 | `source/src/Demos.tsx` (`ProgressiveBlurDemo`)，19 张本地专辑封面 | 浏览器观察；**已对照通过** |
| 背景穿透实验（Lab 补充） | 本地新增 `#backdrops-lab`（源自 `apps/lab`） | 顶部液态玻璃菜单切换 9 种底层背景、4 种测试样本、材质与 Mouse/Touch 尺寸 | 完整验证 `<video>`、60fps 2D Canvas、长文、多层玻璃、`backdrop-filter`、原生 `<dialog>`/`popover`、无框架 `glass()` 及 `iframe` 边界 | `source/src/BackdropsLab.tsx`，本地 `lab-clip.mp4`、`lab-day.webp`、`lab-night.webp` | **本地补充**（按用户确认方案 C + Lab 补充纳入） |
| API 参考 | `#reference` | 滚动阅读组件、函数、CSS 变量与限制说明 | 完整呈现 18 个 React 组件属性表、核心函数、全部 `--lg-*` CSS 变量与浏览器能力要求 | `source/src/App.tsx` + `data.ts` | 对照原站中文 DOM 原文；**已对照通过** |
| 手机端适配（390px） | 桌面/手机响应式 | 390×844 视口浏览、横向滚动快速跳转条、操作控件 | 隐藏左侧目录并呈现顶部快速跳转胶囊条，舞台自适应宽度且无横向溢出 | `source/src/styles.css` `@media (max-width: 960px)` | 浏览器观察；**已对照通过** |

## 与原站的已知差异说明

1. **去除了主站营销壳体**：省略 `glassapp.dev` 顶栏（产品/资源/价格/下载/开始使用）和底部主站页脚，使页面聚焦于 `@glass-hq/liquid-glass` 组件本身，适合在 Web Atlas 详情舞台与独立新标签页内阅读体验。
2. **所有远程图片本地化**：原站专辑封面直连 `is1-ssl.mzstatic.com`，本地复刻将全部 19 张 400×400 缩略图与昼夜摄影图离线保存在 `demo/assets/`，既保证完全离线体验，也避免了跨域图片无法穿透 WebGL2 折射的问题。
3. **补充 Lab 复杂背景穿透模块**：原站仅以昼夜静态摄影图和专辑列表作为舞台背景；本地按方案额外增加「背景穿透实验」章节，使用 `@glass-hq/liquid-glass` 自身控件构建顶部玻璃菜单，补齐上游 `apps/lab` 中的视频、Canvas、多层玻璃、原生弹窗与无框架 `glass()` 演示。
