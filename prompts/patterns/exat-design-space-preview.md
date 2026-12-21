# 二十一档宽重清单驱动双轴预演与左偏补偿 · 复用 Prompt

[结构化条目](../../entries/patterns/exat-design-space-preview.json)

为多轴可变字体目录实现「二十一档宽重清单驱动双轴预演与左偏补偿」：左列分 Condensed / Normal / Wide 三组列出 21 档样式（激活项高亮并滑出实心圆点 ●），右列放置 6.54rem 巨型可变字样（Exat Variable）。悬停、聚焦或点击任一项时，以 0.5s ease-out 同时过渡 wght（42/70/110/138/160/200/228）、wdth（10/50/100）与该档预设的水平光学补偿 --x（-0.28rem 至 0.05rem），使宽窄变化时左缘视觉齐平。

## 制作约束

- 快速跨行扫过清单时依赖 CSS 过渡或取消旧补间，避免多个动画互相冲突。
- 同时绑定 mouseenter、focus 与 click，保证触屏与键盘用户均可切换。
- 使用本地按需裁切的 Exat Variable 子集（fonts/*.subset.woff2，仅含 a、R、ẽ，保留原始 wght/wdth 双轴），本地 HTTP 预览可离线运行，不存完整字体；Exat 为 Hot Type 商业字体，仅作个人学习参考。
