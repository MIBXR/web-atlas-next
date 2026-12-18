# GitHub Octicons · 代码协作与多光学尺寸图标体系 · 复用 Prompt

[结构化条目](../../entries/materials/octicons.json)

在代码协作、版本控制或开发者工具界面中接入 GitHub Octicons（@primer/octicons 19.43.0）时，按渲染目标尺寸严格选用对应的原生光学高度路径（紧凑行内与徽标用 16 px，标题、导航或空态画布用 24 px，微指示符优先检查 12 px），不要只拿单一路径粗暴缩放。在 PR、议题、流水线等状态展示中保留官方图形拓扑差异（例如区分 git-merge 与 git-pull-request-closed、issue-opened 与 issue-reopened），始终将图标与明确的状态文字配对，颜色仅作为辅助语义强调。内联 SVG 使用 fill="currentColor" 继承文本色并默认附加 aria-hidden="true"，纯图标按钮须在按钮上提供可访问名称。分发产物保留 © 2026 GitHub Inc. 与 MIT 许可声明，涉及 GitHub 品牌标志时另行遵守官方品牌规范。

## 制作约束

- 本快照基于 @primer/octicons 19.43.0，共含 409 个图标名称与 786 条原生高度路径（12 px 9 个、16 px 408 个、24 px 367 个、48 px 与 96 px 各 1 个，均为 copilot），不同图标支持的高度组合不同。
- 目录支持英文 slug、上游 keywords.json 关键词以及内置常用中文词检索；未收录的生僻中文词建议改用英文关键词查找。
- 导出的内联 SVG 默认携带原生宽高、viewBox、fill="currentColor" 与 aria-hidden="true"；放进纯图标交互按钮时，必须在按钮元素上补充清晰的可访问名称（aria-label）。
- 部分非正方形图标在指定高度下保有独立宽度比例，排版对齐时应按实际 viewBox 盒模型留白或外包固定尺寸容器。
