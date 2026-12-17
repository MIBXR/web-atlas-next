# Radix Colors · 从阅读周报看色阶分工

[界面试色](../../demos/materials/radix-colors/index.html) · [官方色阶指南](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale) · [上游与许可](../../demos/materials/radix-colors/LICENSES.md)

在阅读周报里点选一根柱条，切换周次，再调整每日阅读目标。观察同一种强调色怎样区分可点击的日期、当前选中项和辅助说明。两周时长是演示数据。

## 配一组界面色

先选一种强调色，再为外层衬底与目标说明选择中性灰。在「中性灰阶」中还能将整张周报暂时切换到灰色，检查去掉彩色后的层次。回到「强调色阶」继续搭配。

| 色阶 | 周报中的位置 | 可以试的操作 |
| --- | --- | --- |
| 1、2 | 卡片和图表背景 | 换深浅模式，看两个面是否仍分得开 |
| 3、4、5 | 周次按钮 | 依次点选色阶固定默认、悬停、按下状态 |
| 6、7、8 | 分隔线和按钮描边 | 比较静态分隔与交互边界 |
| 9、10 | 设置目标按钮 | 检查悬停时按钮文字与底色的对比 |
| 11、12 | 辅助文字和阅读时长 | 比较小字与主要数据的视觉权重 |

虚线标出当前观察位置。点击色阶后，可在右下复制对应色值。浅亮的 sky、mint、lime、yellow、amber 在主按钮上搭配深色文字。迁移时应结合真实字号、状态与背景核对可读性。

## 透明与色域

[半透明试色](../../demos/materials/radix-colors/index.html?demo=alpha)采用 Radix 的独立透明色阶。选择同一强调色，分别放在暖灰 sand 和冷灰 slate 上观察混色。下拉菜单还能查看黑色遮罩与白色高光，这两套色阶只在棋盘格上展示。色值中的透明度与最终屏幕像素有区别。

「导出 CSS」以 `:root` 和 `[data-theme="dark"]` 输出当前挑选的强调色与中性灰的深浅两套变量。半透明模式额外导出透明阶、黑色遮罩和白色高光。选中 Display P3 后，导出文件保留 sRGB 基础值并在 `@supports` 内覆盖 P3 色值。实际可见范围取决于显示设备。

## 接入与修改

使用导出的 indigo 变量，或从 `@radix-ui/colors@3.0.0` 直接引入对应的色表。下例适用于演示导出的 CSS。

```css
.primary { background: var(--indigo-9); color: white; }
.primary:hover { background: var(--indigo-10); }
```

[本地色表](../../demos/materials/radix-colors/vendor/radix-colors@3.0.0/index.mjs)提供 25 套彩色、6 套中性灰，以及黑白透明阶。[演示逻辑](../../demos/materials/radix-colors/demo/studio.js)的 `scale` 选择深浅、色域与透明变体，`roles` 对应观察位置，`rules` 生成变量。修改周报布局与交互态时查看[样式](../../demos/materials/radix-colors/demo/studio.css)。
