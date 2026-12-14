# 分屏向导与实时成本增量浮标 · 复用 Prompt

[结构化条目](../../entries/patterns/allo-split-budget-wizard.json)

为目标配置工具实现「分屏向导与实时成本增量浮标」：桌面采用 50/50 锁定 100dvh 分屏与左栏 scroll-snap 纵滚切步，860px 以下切为上预览下表单；左栏顶部固定胶囊进度点（含条件步骤），中部卡片悬停弹出成本浮签并在超阈值时亮出绿色省体积建议，底部全宽主按钮内嵌总估算值且在每次增减瞬间向上弹射倾斜橙色 +N / 绿色 −N 浮标。

## 制作约束

- 复现范围与校准公式见 demos/cases/allo-configure/fidelity.md。
- 桌面锁定 100dvh + scroll-snap，860px 以下切为上舞台（54svh/38svh）下表单。
