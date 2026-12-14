# 选项卡悬停与字符级高亮预演 · 复用 Prompt

[结构化条目](../../entries/patterns/allo-hover-token-preview.json)

为双栏配置界面实现「选项卡悬停与字符级高亮预演」：将右侧测试样本中受各选项影响的精确片段标记为可定位节点；鼠标悬停或键盘聚焦左侧任一选项卡片时，右侧对应片段立即浮现彩色透明底块高亮；点击切换时按 48ms 错峰播放弹性缩放色闪，并真实切换启用态、系统回落态或平滑折叠隐藏态。

## 制作约束

- 复现范围与高亮规则见 demos/cases/allo-configure/fidelity.md。
- 同时支持键盘 :focus-within 触发高亮，不只依赖鼠标 hover。
