# Material Symbols · 同一个符号的轻重与状态

[试用图标](../../demos/materials/material-symbols/index.html) · [来源与版本](../../entries/materials/material-symbols.json) · [字体及许可](../../demos/materials/material-symbols/LICENSES.md)

## 从收藏按钮开始

选择 `favorite`，点按放大的爱心，观察四种实际尺寸中的内外轮廓。切换到 `bookmark`，依次选择「轮廓」「圆角」「锐角」，对照书签顶端的两个转角。图标与轴值在切换时保持一致。

在「全部」中输入 `favorite_border` 或 `U+E87E`，都能找到爱心。这个版本中两个名称指向同一码位，空心和实心由填充轴控制。场景选集支持部分中文词，例如「书签」「飞机」「调色板」。

## 按实际尺寸校准

| 调节项 | 范围 | 观察位置 |
| --- | --- | --- |
| 填充 `FILL` | 0–1 | 用两个端点表示未选中与选中，拖动查看过渡。部分图形的轮廓保持不变。 |
| 字重 `wght` | 100–700 | 以 400 为起点，观察它与相邻正文或粗体标题的轻重关系。 |
| 笔画微调 `GRAD` | −50–200 | 深色背景上可略微减细亮色笔画，观察细小空隙是否仍然清楚。 |
| 光学尺寸 `opsz` | 20–48 | 固定一个显示字号，观察轴值改变时的细节。常规使用可以从与显示尺寸相同的数值开始。 |

大图用于观察局部。下方四个字号共用相同轴值，可以看出同一形状缩小时哪里最先挤在一起。[Google 字体指南](https://developers.google.com/fonts/docs/material_symbols) 给出了各轴的用途。

## 取用图标

点击「复制 HTML + CSS」，再下载当前风格的字体。代码以 24 像素显示所选码位，字体路径相对于 HTML 文件。将字体放在独立资源目录时，调整 `@font-face` 的 `url()`。随字体分发[许可原文](../../demos/materials/material-symbols/fonts/LICENSE)。

复制得到的图标是装饰元素。放进只有图标的按钮时，在按钮上提供「收藏」等可访问名称，用 `aria-pressed` 表达选择状态。点击时同步修改按钮状态和图标的 `FILL` 值。

[交互代码](../../demos/materials/material-symbols/demo/demo.js) 中的 `sets` 定义场景选集与中文检索词，[样式](../../demos/materials/material-symbols/demo/demo.css) 中的 `.symbol` 将轴值应用于目录和预览。
