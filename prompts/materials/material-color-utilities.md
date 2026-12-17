# Material Color Utilities · 动态配色 · 复用 Prompt

[结构化条目](../../entries/materials/material-color-utilities.json)

使用 Material Color Utilities 的 HCT 与动态配色构造器，根据源色、深浅模式及对比度计算颜色角色。让按钮、容器与文字分别使用成对角色，导出两套 CSS 变量。

## 制作约束

- 对比度参数控制方案生成，实际文字仍需结合背景检查可读性。
- 图片仅在浏览器中处理，低彩度图像可能使用库的回退色。
