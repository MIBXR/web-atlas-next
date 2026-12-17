# Lucide · 让描边适应控件尺寸

在「全部」里搜索 `compass`，选中指南针。左侧方格展示放大的路径，右侧工具栏、按钮和列表行展示实际大小。将图标和旁边的放大镜对照，观察同一条线在不同尺寸下的视觉重量。

## 比较相对线宽和绝对线宽

Lucide 的 SVG 画布为 24 × 24。线宽设为 2，图标尺寸分别调到 12、24、36 像素，实际描边会随之变成 1、2、3 像素。勾选「绝对线宽」后，这三种尺寸都保持 2 像素。导出时将画布上的线宽设为 `目标像素线宽 × 24 / 图标尺寸`。直接缩放已导出的 SVG 仍会改变描边，换尺寸时可以重新导出。

在 React 中可用与站点相同版本的组件直接表达这组参数。

```tsx
import { Compass } from 'lucide-react';

<button aria-label="探索">
  <Compass size={18} strokeWidth={1.5} absoluteStrokeWidth aria-hidden="true" />
</button>
```

默认「站点绿」会随预览主题变化，复制或下载时写入当前的绿色值。选择「跟随文字」可导出采用 `currentColor` 的 SVG，内联到按钮后会继承文字颜色。需要固定颜色时还可选择蓝色、青色或紫色。分发时请一并保留[上游许可](../../demos/materials/lucide/LICENSES.md)。

## 从语义选图

目录按正式文件名收录 2,029 个图形，旧名称作为检索词。例如搜 `home` 能找到 `house`。43 个分类使用上游分组，搜索可叠加英文标签、分类名和「闹钟」「文件夹」「设置」等常用中文词。编辑、旅行和音乐各有一组优先展示的图形，其余从相关分类中取出。若要跨场景检索，先切换「全部」和「全部分类」。

Lucide 由开源社区维护。pqoqubbw 独立维护的 [Lucide Animated](lucide-animated.md) 提供动画组件。比较两者时可搜索 `bell`，在相同尺寸下观察静态轮廓与摆动时所需的留白。

## 制作与取材

[演示脚本](../../demos/materials/lucide/demo/studio.js)中的 `scenes` 指定场景候选与控件文案，`chinese` 补充中文检索，`Inspector` 计算预览和导出的描边。搜索框、分类选择、分段控件、滑杆、复选框和操作按钮复用站点的 Arc UI。图形由固定版本的 Lucide 运行库提供。在仓库根目录用 Python 3.9 或更高版本运行 `python demos/materials/lucide/source/catalog.py`，从同目录的图标元数据压缩包生成检索目录。
