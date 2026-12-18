# Lucide Animated · 为线性图标编排克制的微动效

[打开交互工作台](../../demos/materials/lucide-animated/index.html) · [条目元数据与边界](../../entries/materials/lucide-animated.json) · [许可与来源索引](../../demos/materials/lucide-animated/LICENSES.md)

[Lucide](lucide.md) 是由开源社区维护的静态线性图标库，而 [Lucide Animated](https://github.com/pqoqubbw/icons) 由 pqoqubbw 独立维护，基于 React 与 Motion（`motion/react`）在熟悉的 `24 × 24`、2px 圆润线性图形上，逐个手工编排路径描边、旋转与位移动画。由于两套项目独立发布且演进节奏各自独立，同名图标在少数笔画细节上可能略有差异，因此在混排使用前将动静版本放到同一尺寸下对照尤为关键。

本素材从上游固定提交（469 个组件）中剔除 12 个品牌标志，收录 457 个通用非品牌图标组件；同尺寸静态对照舞台、场景选集与中文检索由 Web Atlas 组织。

## 视觉规范与核心特性

### 三种典型微动效编排手法

Lucide Animated 并没有套用千篇一律的缩放或弹跳模板，而是依据每个符号的物理隐喻设计动作。拆读上游 TSX 源码，常见编排大致分为三类：

| 编排手法 | 代表图标 | 真实动画机制（源自上游 TSX） | 界面适配要点 |
| --- | --- | --- | --- |
| **整体摆动与回正** | `bell` | 整个 `<motion.svg>` 执行 `0° → -10° → 10° → -10° → 0°` 旋转关键帧，时长 `0.5s`、`easeInOut` 后回正。 | 旋转瞬间铃身外缘会向左右轻扫，按钮内边距应留出余量，避免紧贴邻近文字。 |
| **外框静止、角标描边** | `folder-check` | 文件夹主体轮廓保持静止，仅内部对勾路径以 `pathLength: [0, 1]` 与 `opacity: [0, 1]` 在 `0.4s` 内勾画完成。 | 轮廓边界完全稳定，在密集列表、文件树或侧栏中反馈清晰且不显躁动。 |
| **位移轨迹与时序展开** | `send`、`git-branch`、`git-merge` | `send` 让纸飞机向右上轻跃缩放，并借助 `overflow-visible` 在画布外缘拉出虚线尾迹；`git-branch` / `git-merge` 把圆环节点与连线拆为三拍（`0.1s`、`0.4s`、`0.7s`）依次绘制。 | 语义表达强，但小尺寸下更挑空间与清晰度；像 `send` 这样依赖 `overflow-visible` 的组件，父容器切忌过窄且设 `overflow: hidden`。 |

### 受控与非受控双模式句柄

所有组件统一通过 `forwardRef` 与 `useImperativeHandle` 暴露 `startAnimation()` 与 `stopAnimation()` 两个方法，并在内部维护 `isControlledRef` 状态切换：

- **非受控模式**：不传 `ref` 时，图标外层包裹容器自行监听 `onMouseEnter` 与 `onMouseLeave`，适合快速验证单个图标表现。
- **受控模式**：一旦调用方传入 `ref`，组件便自动放弃自身悬停播放，把播放与复位权限完全移交给外层按钮。这样一来，指针刚滑入按钮的内边距区域，或用户使用键盘 `Tab` 聚焦按钮时，图标都会与整颗按钮同步响应，交互热区远比仅绑定在图标自身上更自然。

## 关键维度试用与对照

工作台把「快速浏览」与「同尺寸严格检验」分为上下两层，帮助设计师和开发者在接入前看清动效在小号控件里的真实表现：

1. **悬停即试播与键盘聚焦预览**：目录网格中的每枚卡片均支持鼠标悬停与键盘 `:focus-visible` 即刻试播，无需逐个点开就能迅速筛选出契合产品气质的动作节奏。
2. **静态与动效同尺寸并排对照**：点选任一图标后，上方舞台以完全一致的像素尺寸并排展示左侧静态基线与右侧动效组件（支持 `16–108 px`、步长 `2 px` 连续调节，点按右侧舞台或「重播动效」即可随时复看）。收录的 457 个组件中，444 个直接对接 `lucide-react@1.70.0` 同名静态导出（匹配时兼容 `CW` / `CCW` 大小写差异）；其余 13 个上游独有命名图标（如 `airplane`、`attach-file`、`cursor-click`、`clap` 等）以动画组件自身的静止初始帧作参照，并在图下明确标明来源。
3. **四个高频业务场景切入**：顶部提供「全部」「消息」「文件」「开发」四个场景分组，后三组各精选 18 个高频交互图标，便于在同类动作中横向对比方向感与节奏（例如在「消息」里比对 `send` 与 `bell`，在「文件」里比对 `folder-check` 与 `cloud-download`，在「开发」里比对 `git-branch` 与 `git-merge`）。搜索框覆盖当前场景下的英文名称、上游关键词以及「通知」「收藏」「下载」「分支」等常用中文词。

> [!TIP]
> 预览默认采用 `84 px` 便于观察细节，但做最终决策前，请务必把尺寸滑块拉回真实业务字号（如 `16–20 px`）再点一次「重播动效」：重点确认旋转外缘是否逼近边界、细角标与虚线尾迹在小号下是否依然清晰可辨。

## 工程接入、动效节制与许可

### 单文件 TSX 取用与按钮级接入

Lucide Animated 采用类似 shadcn/ui 的「源码归你所有」分发方式。在工作台点击「下载 TSX」即可获取所选组件的原始 TypeScript 代码（预览尺寸仅作用于舞台，接入时通过组件属性 `size` 指定，默认 `28`）。

在 React 项目中安装 `motion`，将下载的 `.tsx` 文件放入组件目录，并确保 `@/lib/utils` 提供 `cn` 类名合并函数（若项目仅拼接字符串类名，可直接参考[本地精简实现](../../demos/materials/lucide-animated/source/classes.js)）。推荐始终采用「外层按钮 + `ref` + `useReducedMotion`」模式接入：

```tsx
import { useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { BellIcon, type BellIconHandle } from './bell';

export function NotificationButton({ onOpen }: { onOpen: () => void }) {
  const bellRef = useRef<BellIconHandle>(null);
  const prefersReduced = useReducedMotion();

  const play = () => {
    if (!prefersReduced) bellRef.current?.startAnimation();
  };
  const stop = () => bellRef.current?.stopAnimation();

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="查看通知"
      onMouseEnter={play}
      onMouseLeave={stop}
      onFocus={play}
      onBlur={stop}
    >
      <BellIcon ref={bellRef} size={20} aria-hidden="true" />
    </button>
  );
}
```

### 动效节制与无障碍准则

- **静态打底、动效点缀**：整套界面应以 [Lucide](lucide.md) 静态图标建立安静的秩序，仅在通知提醒、消息发送、收藏点赞或关键状态确认等少数焦点操作上引入微动效。满屏图标同时晃动只会削弱重点、制造视觉噪音。
- **动作永不阻塞操作**：鼠标点击、触屏轻点与键盘回车应立即触发业务逻辑，绝不要求用户等待 0.5–1 秒的图标动画播完才切换状态。
- **尊重减少动态与读屏语义**：始终结合 `useReducedMotion()` 为偏好减少动态的用户回退到静态图标；纯图标按钮的语义名称由外层 `<button aria-label="...">` 承担，内部图标标记 `aria-hidden="true"`。

### 许可边界与本地构建

上游 `pqoqubbw/icons` 组件代码与目录索引适用 **MIT 许可**，作者另行在 README 中限制原站教程与演示内容的再分发；左侧静态对照所用的 `lucide-react@1.70.0` 遵循 Lucide 的 ISC 与 Feather 衍生图标的 MIT 许可。二次分发或复用组件时，请一并保留[许可与来源索引](../../demos/materials/lucide-animated/LICENSES.md)中的声明文件。

本地工作台以[上游目录索引](../../demos/materials/lucide-animated/source/upstream/index.ts)作为名称与关键词来源，构建时按 `vendor/lucide-animated@c7324af/icons/` 中实际留存的非品牌 `.tsx` 文件组装目录；首屏编排、四个场景选集与中文检索词定义在[交互源码](../../demos/materials/lucide-animated/source/app.jsx)的 `sets` 与 `dictionary` 中。在仓库根目录安装锁定依赖后，运行以下命令即可重新打包运行脚本、控件样式与依赖许可：

```sh
node demos/materials/lucide-animated/source/build.mjs
```
