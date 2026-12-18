# Lucide Animated · 线性图标微动效 · 复用 Prompt

[结构化条目](../../entries/materials/lucide-animated.json)

在已采用 Lucide 静态图标语言的 React 项目中，仅针对通知、发送、收藏、状态确认等核心操作点从 Lucide Animated 挑选对应的 TSX 动效组件，其余常规符号仍保留静态 Lucide 图标以维持克制。接入前在 16–20px 目标尺寸下与静态轮廓对照，核查旋转与越界轨迹（如 overflow-visible）的容器留白；将 ref 的 startAnimation 与 stopAnimation 挂在外层 <button> 的鼠标与键盘聚焦事件上，点击立即执行业务操作不等待动画结束，并通过 useReducedMotion 在减少动态模式下回退为静态显示，同时为按钮提供 aria-label、图标标注 aria-hidden="true"。

## 制作约束

- 上游 469 个图标中剔除 12 个品牌标志，收录 457 个通用非品牌组件；其中 444 个与 lucide-react@1.70.0 同名静态导出对照，其余 13 个以动画组件自身静止初始帧作参照。
- 下载的单个 TSX 文件依赖 React、motion/react 以及项目中 @/lib/utils 导出的 cn 类名合并函数，不含独立运行环境。
- 两套库各自独立发布与维护，同名图标在个别路径细节上可能与 Lucide 静态版存在细微差异，接入前建议同尺寸并排确认。
