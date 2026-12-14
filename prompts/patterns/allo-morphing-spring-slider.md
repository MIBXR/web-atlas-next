# 圆角形变滑块与阻尼弹簧气泡 · 复用 Prompt

[结构化条目](../../entries/patterns/allo-morphing-spring-slider.json)

为目标连续风格参数实现「圆角形变滑块与阻尼弹簧气泡」：轨道填充条与大号手柄的 border-radius 实时跟随当前进度 --p 从锐角平滑变为全圆胶囊，在关键档位（0/50/100）设置刻度点与轻磁吸；悬停或拖动时，一枚彩色语义词标胶囊从手柄后方弹性探出并通过 RAF 阻尼弹簧随拖动速度轻微倾斜，同时支持键盘方向键与无障碍 aria-valuetext。

## 制作约束

- 复现范围与弹簧参数见 demos/cases/allo-configure/fidelity.md。
- 轨道需具备 role=slider、aria-valuemin/max/now/valuetext 与方向键步进支持。
