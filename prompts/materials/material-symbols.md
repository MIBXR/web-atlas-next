# Google Material Symbols · 四轴可变图标体系 · 复用 Prompt

[结构化条目](../../entries/materials/material-symbols.json)

在界面中接入 Google Material Symbols 可变图标时，先根据产品视觉气质锁定单一风格（Outlined、Rounded 或 Sharp），不要在同一套界面中混用。为每个渲染尺寸匹配对应的 opsz 光学尺寸（如 20 px 紧凑控件配 opsz 20，24 px 标准控件配 opsz 24，大尺寸展示配 opsz 48），再以 wght 校准与相邻文字的笔画轻重，并在深色背景或强调态下使用 GRAD（如 -25 抵消暗底光晕）做无布局抖动的精细补偿。使用 FILL 在 0 与 1 之间表达导航、收藏等选中状态，并核验目标图标确实存在填充差异；图标元素保留 aria-hidden="true"，纯图标交互按钮必须提供可读的 aria-label 并在切换态同步更新 aria-pressed。生产部署时对本地 WOFF2 执行子集化裁剪并随包保留 Apache 2.0 许可声明。

## 制作约束

- 本快照收录 4,304 条英文名称，映射到 4,004 个 Unicode 私用区（PUA）码位；目录列表按码位去重合并别名，中文检索覆盖内置场景选集。
- 完整可变字体单文件体积约 3.38–5.15 MB（Sharp 3.38 MB / Outlined 3.82 MB / Rounded 5.15 MB），线上生产环境应按实际使用图标做字体子集化或改用静态 SVG。
- 部分纯线条或开放路径图标在 FILL 0 与 1 之间没有明显实心变化，设计选中态反馈时需逐个核验。
- 导出的 HTML 片段依赖该版本的私用区码位，部署时须配套对应的本地 WOFF2 字体文件，并在 CSS 中禁用浏览器自动光学缩放干扰或保持 font-variation-settings 与实际字号一致。
