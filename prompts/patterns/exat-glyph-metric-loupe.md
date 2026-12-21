# 带四线量度与边缘翻折的折叠字符放大卡 · 复用 Prompt

[结构化条目](../../entries/patterns/exat-glyph-metric-loupe.json)

为桌面字符集展示区实现「带四线量度与边缘翻折的折叠字符放大卡」：将拉丁、西里尔与数字符号分三组放入 40 列细线网格，首组默认展开；折叠面板以 750 ms 过渡高度，仅在完全展开后置为 overflow: visible。悬停单格时，在格旁浮现 2.5×3.13 rem 白底放大卡，内含 Cap height / X height / Baseline / Descender 四条虚线量度，继承该格变体，靠右或靠底时自动向左上翻折。

## 制作约束

- 折叠动画进行期间必须保持 overflow: hidden，待过渡结束后挂上 fully-open 才允许浮窗显露，避免收起过程中残留悬停卡。
- 若下游存在依赖文档高度的滚动位置计算，展开或收起后须同步更新。
