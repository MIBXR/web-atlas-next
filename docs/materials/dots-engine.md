# Dots Engine · React 点阵加载器与动效引擎

Dots Engine 由 Dobroslav Radosavljevič 制作，是一套面向 React 与 AI 界面的点阵加载器与微动效引擎。所有效果共享同一个 `<DotMatrix />` 核心组件，通过 `pattern`、`lattice`、`look`、`color` 与 `value` 等声明式属性组合出 **34 种内置图案 × 7 种点阵布局 = 238 个开箱即用示例**，并支持 9 种点形与 4 种渲染器（Canvas / SVG / DOM / WebGL）。

本库归档了 2026-12-06 采集的官方注册表源码，并在本地复刻官网的 Examples 交互页供离线浏览与筛选。[打开 Examples 交互页](../../demos/materials/dots-engine/index.html)。

## 安装与基础用法

Dots Engine 采用 shadcn CLI 分发，安装后会直接把可读、可改的组件源码写入项目目录，不锁定黑盒依赖：

```bash
# 安装核心引擎（含默认 Canvas 渲染器与全部 34 种内置图案）
npx shadcn@latest add https://dotsengine.dev/r/dot-matrix.json

# 或直接安装任意单个预设示例（共 238 个）
npx shadcn@latest add https://dotsengine.dev/r/orbit-circle.json
```

在 React 组件中直接声明所需图案、布局与尺寸：

```tsx
import { DotMatrix } from "@/components/ui/dot-matrix/dot-matrix";

export function ThinkingIndicator() {
  return (
    <DotMatrix
      pattern="orbit"
      lattice="circle"
      size={24}
      aria-label="Loading"
    />
  );
}
```

对于需要反馈明确进度的场景，传入 `0–1` 的 `value` 即可驱动点阵实时变化：

```tsx
<DotMatrix pattern="progress" lattice="bar" value={uploaded / total} />
<DotMatrix pattern="voice" lattice="capsule" value={micLevel} />
```

## 五大图案分类与 6 项视图

官网 Examples 页顶部提供 6 个分类视图（`All` 以及 5 个图案类别），与本库详情页顶部的样例下拉菜单一一对应：

| 分类 | 样例入口 | 图案数 | 示例数 | 适用场景与内置图案 |
| --- | --- | --- | --- | --- |
| All | [全部示例](../../demos/materials/dots-engine/index.html?demo=all) | 34 | 238 | 一次性浏览全部 34 种图案在 7 种布局上的组合。 |
| Loaders | [加载器](../../demos/materials/dots-engine/index.html?demo=loaders) | 13 | 91 | 未知时长的等待态循环：`orbit`、`spinner`、`pulse`、`breathe`、`scan`、`radar`、`spiral`、`bounce`、`equalizer`、`typing`、`snake`、`helix`、`heartbeat`。 |
| Progress | [进度指示](../../demos/materials/dots-engine/index.html?demo=progress) | 4 | 28 | 数值与液面进度：`progress`、`progressRing`、`voice`（读取 `0–1` 的 `value`）与循环充排的 `fill`。 |
| Results | [结果状态](../../demos/materials/dots-engine/index.html?demo=results) | 2 | 14 | 单次播放并停留在末帧的结果提示：`check`（完成）与 `cross`（出错）。 |
| Effects | [环境效果](../../demos/materials/dots-engine/index.html?demo=effects) | 11 | 77 | 背景与状态条氛围动效：`wave`、`rain`、`sparkle`、`plasma`、`metaballs`、`forms`、`ripple`、`marquee`、`swell`、`confetti`、`spectrum`。 |
| Simulations | [规则模拟](../../demos/materials/dots-engine/index.html?demo=simulations) | 4 | 28 | 整盘规则演化模拟：`life`（生命游戏）、`sand`（落沙）、`flock`（群聚）、`reaction`（反应扩散）。 |

## 布局、点形与渲染器

- **7 种布局（`lattice`）**：`square`、`circle`、`rounded`、`ring`、`capsule`、`bar`、`hex`。
- **9 种点形（`look.dot`）**：`round`、`ring`、`star`、`triangle`、`square`、`dash`、`plus`、`diamond`、`pixel`。
- **4 种渲染器**：
  - **Canvas（默认，`dot-matrix`）**：轻量通用，适合大多数界面与卡片列表。
  - **DOM（`dot-matrix-dom`）**：基于 Web Animations API，主线程繁忙时仍可保持平滑。
  - **SVG（`dot-matrix-svg`）**：支持矢量缩放与渐变光晕效果。
  - **WebGL（`dot-matrix-webgl`）**：适合大尺寸高密度点阵或同屏同时运行大量加载器的页面。

## 复用内置场景与自定义

所有内置图案均以声明式场景对象保存在 `DOT_MATRIX_PATTERNS` 中，可在模块顶层拷贝并覆写周期或参数（切勿在组件渲染函数内新建对象，否则会触发重复烘焙）：

```tsx
import { DOT_MATRIX_PATTERNS } from "@/components/ui/dot-matrix/dot-matrix-patterns";
import type { ScenePattern } from "@/components/ui/dot-matrix/dot-matrix-scene";

const slowRadar: ScenePattern = { ...DOT_MATRIX_PATTERNS.radar, duration: 4000 };

export function RadarStatus() {
  return <DotMatrix pattern={slowRadar} lattice="circle" />;
}
```

## 归档与复刻说明

- 本库归档了官方注册表的核心引擎与四种渲染器源码，离线构建说明见 [source/README.md](../../demos/materials/dots-engine/source/README.md)。
- 左侧 Examples 界面与官网 `https://dotsengine.dev/examples` 的逐项对照与删减记录见 [fidelity.md](../../demos/materials/dots-engine/fidelity.md)。
- 许可条款（MIT License with Commons Clause）与本地字体许可见 [LICENSES.md](../../demos/materials/dots-engine/LICENSES.md)。
