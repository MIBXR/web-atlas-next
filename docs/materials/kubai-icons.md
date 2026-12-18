# Kubai Icons · 三风格动态 SVG 图标库

[来源、版本、许可与使用边界](../../entries/materials/kubai-icons.json)

[在线试用图标库](../../demos/materials/kubai-icons/index.html) · [结构化条目](../../entries/materials/kubai-icons.json) · [官方仓库](https://github.com/kubai087/kubai-icons) · [官方图标目录](https://icons.kubai.design/icons/)

Kubai Icons 是一套兼顾精致质感与轻量化运行的动态 SVG 图标库，当前收录 `kubai-icons@0.28.0`，共含 5,430 个图标（按三种风格独立计项，含角标与关闭斜线变体）。它的核心特质体现在两方面：一是**单主色派生配色**，所有渐变、描边、标记与阴影均由一个主色通过 CSS 推导而来，换肤无需重写资源；二是**贴合物体语义的悬停形变**，文件夹翻开、信封拆封、日历翻页、锁芯弹开，每个动作都源自物体本身在现实中的状态变化。

## 三种视觉风格与选型对照

库内所有图标组织为三套独立风格，分别对应不同的界面密度与视觉层级，接入同一模块时建议固定其中一种风格，保持笔画与体积感一致。

| 风格 | 收录数量 | 构造特征与外观变体 | 推荐尺寸 | 典型适用场景 |
| --- | --- | --- | --- | --- |
| 分层（`layered`） | 3,166 | 源自书签文件夹的后片、白色内容与前片三层叠构，配外侧描边与柔光投影；支持 `color`（原色）与 `soft`（柔和）两种外观。 | 20–96 px | 功能入口卡片、产品特色展示、导航主视觉与需要细腻质感的网页区域。 |
| 双色（`duotone`） | 814 | 16 网格实心面性结构，浅色主体与品牌主色点缀直接相接，辅色自动随主色推导。 | 16–48 px | 侧边导航、列表行首、标签页、紧凑型按钮等需要高辨识度的小尺寸控件。 |
| 线性（`line`） | 1,450 | 24 网格圆润线条，按光学中心对齐；一份数据支持 `outline`（描边）、`line-duo`（双色）、`fill`（填充）与 `solid-tint`（浅填充）四种变体，线宽可连续调节（默认 2，推荐 0.5–3）。 | 16–32 px | 与文字并排的工具栏、下拉菜单、表单控件以及需要随字重匹配粗细的界面。 |

动效层面，每个图标只维护静止与悬停两组关键帧，运行时基于当前屏幕状态实时插值（分层动效时长 460 ms，曲线 `cubic-bezier(0.22, 1, 0.36, 1)`）。即使指针快速移入移出，动画也会从当前位置平滑折返，不会出现跳帧或硬切；当系统开启 `prefers-reduced-motion: reduce` 时，运行时自动跳过过渡直接呈现终态。

## 交互试用与选图工作流

本库提供的离线试用页保留了完整的三风格目录，围绕设计师与开发者日常选图的三种路径组织界面：

- **全量检索与分类筛选**：覆盖 26 个功能分类，支持英文图标名、上游语义标签、中文分类名以及常见中文词混合查询（例如同时输入 `folder check` 可快速定位带完成角标的文件夹）。
- **场景成组选图**：内置「文件管理」「音乐播放」「电商结账」「开发工具」等 10 组高频业务场景。每组均从三套风格的同名交集中挑选 15 个常用动作，方便在同一套语义下横向评估不同风格的整体气场。
- **单图检视与本机集合**：点击任意图标会打开检视面板，左侧 96 px 放大舞台支持点击重播动效，右侧同步展示真实像素尺寸，便于判断小字号下细节是否糊成一团。若该名称在多种风格中均存在，可直接在面板内跨风格切换；调整主色、外观、尺寸或线宽后，既能直接下载静态 SVG 或复制 `createIcon` 代码片段，也可以存入浏览器本地的「我的集合」，最终一键导出透明背景的静态 SVG 拼版。

## 工程接入与交互细节

安装 `kubai-icons@0.28.0` 后，推荐按单图标路径引入以获得最小的打包体积。由于单独悬停在 20 px 图标上热区较窄，接入按钮、导航链接或菜单项时，应将 `trigger` 设为 `'parent'`（在宿主元素声明 `data-kubai-trigger`）或 `'auto'`（自动向最近的可交互祖先元素绑定事件）：

```js
import { createIcon } from 'kubai-icons';
import folderPlus from 'kubai-icons/icons/folder-plus';

const button = document.querySelector('#new-folder');
button.dataset.kubaiTrigger = '';

const icon = createIcon(folderPlus, {
  size: 24,
  color: '#4086f5',
  trigger: 'parent',
  badgeColor: 'semantic',
});

button.prepend(icon);
```

接入不同风格时只需切换模块路径：分层为 `kubai-icons/icons/<name>`，双色为 `kubai-icons/duotone/icons/<name>`，线性为 `kubai-icons/line/icons/<name>`（线性图标可额外传入 `strokeWidth` 与 `variant`）。若项目没有前端构建步骤，也可通过 `kubai-icons/element` 注册 `<kubai-icon>` 自定义元素直接书写标签。

实际落地时有几项细节值得注意：

- **可访问性与清理**：图标默认属于装饰或辅助视觉，宿主按钮应始终保留可见文案或 `aria-label`；当动态创建的控件从页面移除时，调用 `icon.kubai.destroy()` 及时解绑事件与动画帧。
- **1× 标准屏清晰度**：高分屏下各尺寸都很锐利；在 1× 屏幕上，线性图标优先使用 24 px 配合默认线宽 2，使直线边缘准确落在整像素上；分层图标建议保持 20 px 及以上，避免细小部件粘连；同时尽量使用 Flex、Grid 或外边距居中，避免父级出现亚像素级的 `translate` 或 `scale` 变换。
- **静态与动态的边界**：导出为静态 SVG 或拼版后仅保留视觉外观，悬停、键盘 `:focus-visible` 与触控轻点反馈仍依赖 JavaScript 运行库。

## 本地结构、离线构建与配套扩展

本地演示层的目录与中文搜索词维护在 [sets.js](../../demos/materials/kubai-icons/demo/sets.js)，交互渲染与检视面板位于 [icons.js](../../demos/materials/kubai-icons/demo/icons.js) 与 [demo.js](../../demos/materials/kubai-icons/demo/demo.js)。离线分片产物由 [source/README.md](../../demos/materials/kubai-icons/source/README.md) 中的 `bundle.mjs` 从原始 npm 包构建生成，完整许可范围见 [LICENSES.md](../../demos/materials/kubai-icons/LICENSES.md)。

当产品需要现有 5,430 个图标之外的专属动作时，可衔接使用配套的 [Kubai Icons Skill](kubai-icons-skill.md)，让编码 Agent 沿用同一套几何规则、渲染引擎与自动化自检工具补画风格完全一致的新图标。
