# 单调样条划擦折线图与滚轮币种卡 · 复用 Prompt

[结构化条目](../../entries/patterns/allo-scrubbing-wallet-chart.json)

为目标移动端资产或指标卡片实现「单调样条划擦折线图与滚轮币种卡」：用 Fritsch-Carlson 单调三次样条绘制无过冲 SVG 面积图，支持指针水平划擦，用 SVG clipPath 把曲线分为高亮左侧与淡化右侧并同步更新顶部等宽大号金额与时间戳；下方提供带滑动胶囊的 1D/1W/1M/1Y 周期切换（600ms 曲线变形并按涨跌切换绿/红语义色），右上角配带图标的纵向滚轮币种切换胶囊。

## 制作约束

- 复现范围与数据序列见 demos/cases/allo-configure/fidelity.md。
- 所有动态数字需启用 font-variant-numeric: tabular-nums 保持划擦稳定。
