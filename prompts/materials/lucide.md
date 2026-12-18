# Lucide · 开源线性图标库 · 复用 Prompt

[结构化条目](../../entries/materials/lucide.json)

在界面中选用 Lucide 1.70.0 线性图标体系时，优先按语义检索正式图标名称并保持同一组操作的几何隐喻一致。将图标置入真实工具栏、按钮或列表行中按正文视觉重量设定 size（常见 16–20px）与 strokeWidth（1.5–2）；当相邻控件存在明显跨尺寸混排时启用 absoluteStrokeWidth 以统一屏幕物理线宽。内联 SVG 默认使用 currentColor 继承文字颜色，并保留 aria-hidden="true"，为纯图标按钮补充准确的 aria-label；分发时保留上游 ISC 与 Feather 衍生图标的 MIT 许可声明。

## 制作约束

- 目录按 2,029 个正式文件名去重计数，历史别名仅作为检索词并入（如搜索 home 可命中 house）；中文检索覆盖全部 43 个分类名与常用业务词。
- 导出静态 SVG 时，绝对线宽按当前选定尺寸一次性换算写入 stroke-width；若在页面中通过 CSS 再次缩放该 SVG，屏幕物理线宽仍会等比变化，需按目标尺寸重新导出或在组件层启用 absoluteStrokeWidth。
- 图标默认视为装饰元素并附带 aria-hidden="true"；用于纯图标按钮时，须在外层按钮提供明确的可访问名称（aria-label）。
