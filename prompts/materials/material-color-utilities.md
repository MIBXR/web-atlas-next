# Material Color Utilities · HCT 动态配色引擎 · 复用 Prompt

[结构化条目](../../entries/materials/material-color-utilities.json)

使用 @material/material-color-utilities@0.4.0 基于 HCT 感知色彩空间构建动态主题系统：先通过 Hct.fromInt(argbFromHex(seed)) 解析源色（或用浏览器 Canvas 缩放到最长边 ≤160px 后调用 sourceColorFromImageBytes 经 Celebi 量化与 Score 排序提取源色），再按需求选用 SchemeExpressive、SchemeTonalSpot、SchemeVibrant 或 SchemeMonochrome，传入 isDark 与 contrastLevel（-1.0 至 +1.0）生成浅/深两套动态角色色。界面中严格成对使用 primary/on-primary、*-container/on-*-container 与 surface/on-surface 变量以继承 HCT 对比度保障，并以 :root 与 [data-theme="dark"] 导出完整的 30 项语义 CSS 变量。

## 制作约束

- 固定 @material/material-color-utilities@0.4.0，Demo 默认使用库的 2021 规范版本构造动态方案。
- contrastLevel（-1.0 至 +1.0）用于插值驱动上游 ContrastCurve 计算各角色明度，实际页面仍须结合字号、描边与复合背景复核可读性。
- 浏览器本地图片取色会将图像等比缩放至最长边不超过 160px 并忽略非完全不透明像素；若全图彩度过低或占比不足，Score 算法会回退到默认蓝色 #4285F4。图片仅在本地内存处理，不会上传。
- 上游 npm 包的 ESM 输出中有两处内部引用省略了 .js 扩展名，在无打包器的浏览器环境中须通过 import map 补齐路径映射。
