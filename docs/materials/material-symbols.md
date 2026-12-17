# Material Symbols · 同一个符号的轻重与状态

[试用图标](../../demos/materials/material-symbols/index.html) · [来源与版本](../../entries/materials/material-symbols.json) · [字体及许可](../../demos/materials/material-symbols/LICENSES.md)

## 比较对话框的转角和线头

选择 `chat`，并排看三种风格的外框和内部横线。

- 轮廓（Outlined）的框角略圆，横线两端平直。
- 圆角（Rounded）把横线两端也磨圆了。
- 锐角（Sharp）的外框转折方正，横线两端平直。

点击大图，三种风格会一起切换填充。即使选中「轮廓」，对话框也可以是实心的。有的图标缺少这些转折，例如 `favorite` 的轮廓版和锐角版就很接近。

## 码位怎么用

码位是字符在 Unicode 中的编号。这里的 `U+E0C9` 位于私用区，Material Symbols 把它画成对话框。换用其他字体，可能看到别的图形或空框。复制出的 HTML 用 `&#xe0c9;` 表示这个编号。

在「全部」中输入 `chat`、`U+E0C9` 或「对话框」都能找到它。不同名称也能指向同一码位，例如 `favorite` 和 `favorite_border` 都对应 `U+E87E`。中文检索只覆盖场景选集。

## 按实际尺寸校准

| 调节项 | 范围 | 观察位置 |
| --- | --- | --- |
| 填充 `FILL` | 0–1 | 用两个端点表示未选中与选中，拖动查看过渡。部分图形的轮廓保持不变。 |
| 字重 `wght` | 100–700 | 以 400 为起点，观察它与相邻正文或粗体标题的轻重关系。 |
| 笔画微调 `GRAD` | −50–200 | 深色背景上可略微减细亮色笔画，观察细小空隙是否仍然清楚。 |
| 光学尺寸 `opsz` | 20–48 | 让字体按图标的使用尺寸调整笔画比例和留白。20 像素工具栏可从 20 开始，48 像素大图可从 48 开始。 |

数字 20、24、32、48 上方的四个图标共用当前轴值，只改变显示字号。光学尺寸滑杆下方的两枚对照图都以 48 像素显示，只有 `opsz` 不同。观察左边对话框较粗的笔画和右边横线间更宽的空隙。点按任一对照图，即可将它的光学尺寸用到上方四个图标和整个目录。[Google 字体指南](https://developers.google.com/fonts/docs/material_symbols) 给出了各轴的用途。

## 取用图标

点击「复制 HTML + CSS」，再下载当前风格的字体。代码以 24 像素显示所选码位，字体路径相对于 HTML 文件。将字体放在独立资源目录时，调整 `@font-face` 的 `url()`。随字体分发[许可原文](../../demos/materials/material-symbols/fonts/LICENSE)。

复制得到的图标是装饰元素。放进只有图标的按钮时，在按钮上提供「收藏」等可访问名称，用 `aria-pressed` 表达选择状态。点击时同步修改按钮状态和图标的 `FILL` 值。

[交互代码](../../demos/materials/material-symbols/demo/demo.js) 中的 `sets` 定义场景选集与中文检索词，[样式](../../demos/materials/material-symbols/demo/demo.css) 中的 `.symbol` 将轴值应用于目录和预览。
