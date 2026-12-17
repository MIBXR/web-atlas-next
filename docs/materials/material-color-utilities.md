# Material Color Utilities · 从源色到界面角色

[打开花卉图鉴](../../demos/materials/material-color-utilities/index.html) · [Google 上游源码](https://github.com/material-foundation/material-color-utilities/tree/eeaf82b8e11bf20f6d8da7c76336575b69e79e01/typescript) · [许可](../../demos/materials/material-color-utilities/LICENSES.md)

## 同一颗种子，四种方案

选择草绿色 `#6B9221`，对比度保持在 0。先看「表现」里的玫红花朵和主按钮，再切换「柔和」观察绿色在主色和容器中的分布。源色提供色相、彩度与明度三个 HCT 分量。方案会分配新的色相和彩度，界面主色不一定等于输入值。

| 方案 | 上游构造器 | 观察位置 |
| --- | --- | --- |
| 表现 | `SchemeExpressive` | 主色与源色的色相差异，左右两朵花使用的第三色和辅助色 |
| 柔和 | `SchemeTonalSpot` | 中等彩度的主色与较浅或较深的主色容器 |
| 鲜明 | `SchemeVibrant` | 高彩度主色在主按钮、花瓣与文字上的分工 |
| 单色 | `SchemeMonochrome` | 去掉彩度后，收藏按钮的填充与选中状态是否仍可辨认 |

「下一朵」在波斯菊、雏菊和银莲花之间切换，书签保存本次页面里的收藏状态。选择深浅主题后试着调整对比度，观察主按钮的文字和底色如何一起变化。数值 −1、0、1 分别对应低、标准、高对比度，是算法输入值，不代表实测对比率。

## 取色和导出

「图片取色」在浏览器内将图片等比缩小至最长边不超过 160 像素。官方 `sourceColorFromImageBytes` 忽略非完全不透明的像素，经过 Celebi 量化后由 Score 排序选出源色。低彩度图片可能触发上游的默认蓝色。图片不会上传。

点击角色色块复制单个 HEX 值。导出文件在 `:root` 和 `[data-theme="dark"]` 下各写入 30 个变量，包括展示的 16 个色块和 14 个表面、边框与反色角色。把导出的 CSS 引入页面，再按成对角色使用。

```css
.action {
  color: var(--on-primary);
  background: var(--primary);
}
.panel {
  color: var(--on-primary-container);
  background: var(--primary-container);
}
```

## 调整演示

[交互脚本](../../demos/materials/material-color-utilities/demo/app.js) 中的 `seeds` 控制预设源色，`variants` 绑定四个构造器，`makeTheme` 生成每套方案的深浅两组颜色，采用库默认的 2021 规范。`draw` 将颜色角色应用到花卉图形。[入口](../../demos/materials/material-color-utilities/index.html) 的 import map 将两个省略扩展名的上游模块路径指向对应的 JS 文件。还原运行库时，从 [npm 完整发布包](../../demos/materials/material-color-utilities/source/material-color-utilities-0.4.0.tgz) 的 package 目录按相对路径取出运行模块（不含 utils/test_utils.js）与 LICENSE 放入 `vendor/material-color-utilities@0.4.0/`。
