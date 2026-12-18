# Radix Colors · 12 阶语义界面色板 · 复用 Prompt

[结构化条目](../../entries/materials/radix-colors.json)

使用 @radix-ui/colors@3.0.0 为界面构建一套由 1 套强调色与 1 套冷暖相配的中性灰组成的 12 阶语义色彩体系。严格按槽位分配：1–2 阶用于页面与次级表面背景，3–5 阶承载控件的默认、悬停与按下态，6–8 阶依次用于非交互分隔线、控件边框与悬停/焦点边界，9–10 阶用于实心主操作与悬停态（若强调色为 sky、mint、lime、yellow 或 amber，主按钮前景改配深色文字），11–12 阶分别承载次要说明与高对比正文。同步输出 :root 与 [data-theme="dark"] 两套变量；需要叠加在有色背景上时启用对应 Alpha 阶，并在支持广色域时通过 @supports (color: color(display-p3 1 1 1)) 渐进覆盖 Display P3 色值。

## 制作约束

- 固定 @radix-ui/colors@3.0.0，运行模块直接从本地 vendor 目录加载，无外部 CDN 依赖。
- sky、mint、lime、yellow、amber 五套高亮强调色在第 9–10 阶明度偏高，主按钮前景须改用深色文字（如 #111）而非纯白。
- 半透明色阶的最终显色与可读性取决于下层背景，迁移到有色或图像背景时须在真实页面复核对比度。
- Display P3 广色域色值仅在支持 P3 的浏览器与显示器上呈现更饱满色彩，其余设备自动回退至 sRGB。
