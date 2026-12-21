# 悬停触发的四拍离散蓝白套印色阶轮换 · 复用 Prompt

[结构化条目](../../entries/patterns/exat-stepped-color-relay.json)

为多路径矢量字标实现「悬停触发的四拍离散蓝白套印色阶轮换」：将每组 SVG 的 16 条路径均分为 4 段，pointerenter 时先检查防重入守卫，再用原生 Web Animations API（每拍 75 ms、离散 steps 硬切无色彩过渡）把四阶蓝白色票（#0000cb / #2546ff / #5c92ff / #c9edfd）沿四段路径轮转一整圈并归位。

## 制作约束

- 必须加入播放中防重入保护（如检查 getAnimations()），并在最后一拍还原初始色阶分布。
- SVG 路径顺序须与视觉分段一致，便于按索引切片着色。
