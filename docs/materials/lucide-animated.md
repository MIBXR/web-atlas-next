# Lucide Animated · 在按钮上试动效

Lucide 是由社区维护的开源图标库。[Lucide Animated](https://github.com/pqoqubbw/icons) 由 pqoqubbw 独立维护，用 React 和 Motion 为熟悉的线性图标编排路径、旋转与位移。两者独立发布，同名图标的轮廓也可能不同。

## 从铃铛开始

选中 `bell`，把尺寸从 84 px 调到 20 px。左侧保持静止，右侧按 0°、−10°、10°、−10°、0° 的关键帧摆动，半秒回正。按「重播」时看两个位置，铃身的外缘是否碰到邻近内容，铃舌在小尺寸下是否仍清晰。

「消息」里的 `send` 可以放在输入框右侧试用。「文件」里的 `folder-check` 适合对照文件夹轮廓和角标。「开发」里的 `git-branch` 与 `git-merge` 适合观察节点与连接线的出现顺序。每组 18 个，均来自「全部」中的同一份组件目录。

上游 469 个图标中收录 457 个非品牌组件。左侧有 444 个使用 `lucide-react@1.70.0` 的对应导出，匹配时统一 CW 与 CCW 的大小写。其余 13 个显示动画组件的初始帧，图下注明参照来源。搜索范围是当前场景，支持英文名称、英文标签和「收藏」「通知」「下载」等常用中文词。

## 接入组件

「下载 TSX」取得所选组件的原始代码。尺寸只作用于预览，接入时用 `size` 指定。以铃铛为例，在 React 项目中安装 `motion`，把下载文件放在调用方同一目录。文件里的 `@/lib/utils` 需要提供 `cn` 函数。仅使用字符串类名时，可参考[演示的类名合并实现](../../demos/materials/lucide-animated/source/classes.js)。

```tsx
import { useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { BellIcon, type BellIconHandle } from './bell';

export function Notifications({ open }: { open: () => void }) {
  const bell = useRef<BellIconHandle>(null);
  const reduced = useReducedMotion();
  const play = () => { if (!reduced) bell.current?.startAnimation(); };
  const stop = () => bell.current?.stopAnimation();
  return (
    <button type="button" onClick={open} aria-label="查看通知"
      onMouseEnter={play} onMouseLeave={stop} onFocus={play} onBlur={stop}>
      <BellIcon ref={bell} size={20} aria-hidden="true" />
    </button>
  );
}
```

将触发事件挂在按钮上，指针进入内边距时也能给出反馈。传入 ref 后由调用方控制动效。点击、触屏轻点与键盘激活都直接打开通知，操作无需等待动画结束。复用组件时一并保留[许可和署名](../../demos/materials/lucide-animated/LICENSES.md)。

## 目录与构建

[原始目录](../../demos/materials/lucide-animated/source/upstream/index.ts)提供名称、导出符号和关键词。构建时按本地 `vendor/lucide-animated@c7324af/icons/` 中的实际文件选取组件。[场景与交互](../../demos/materials/lucide-animated/source/app.jsx)中的 `sets` 决定首屏排列和场景内容，`dictionary` 补充中文检索词。

在仓库根目录安装锁定依赖后，运行 `node demos/materials/lucide-animated/source/build.mjs`，生成运行脚本、控件样式与依赖许可。
