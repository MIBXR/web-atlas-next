# Liquid Glass UI · 社区开源弹簧玻璃 React 控件库 · 复用 Prompt

[结构化条目](../../entries/materials/liquid-glass.json)

在 React 19 + Tailwind CSS v4 项目中接入社区开源的 Liquid Glass UI（v3.1.4，bilalgursen/liquid-glass）弹簧玻璃控件。注意明确其定位：这是社区独立开源实现的带弹簧物理与 WebGL2 实时折射特性的玻璃控件库，并非苹果官方 Liquid Glass 或苹果原生组件库的完整复刻。通过 shadcn CLI（npx shadcn@latest add https://liquidglass.onemorethink.dev/r/<组件>.json）或从本库 demos/materials/liquid-glass/source/upstream/src/components/liquid-glass/ 原样拷贝文件至 components/liquid-glass/，切勿修改 engine.ts 与 controls/glass/ 内的着色器常量和弹簧参数；使用带交互行为的控件时锁定安装 @ui-sdk/core@0.1.0-beta.13 与 @ui-sdk/react@0.1.0-beta.13。按单一动词职责选型（GlassButton、GlassActionButton、GlassTabs、GlassSlideToConfirm、GlassCard、RangeSlider、Switch、Checkbox、GlassSelect、GlassDialog、GlassToaster、sweepPage 等），在控件背后布置纯色块、线条或清晰排版以发挥折射层次，并保留无 WebGL2 与 prefers-reduced-motion 的纯 CSS 回退。

## 制作约束

- 固定归档上游 240f035e（v3.1.4，2026-12-06）全部 20 个组件/函数、52 个示例与公开官网页面；明确标注其为社区独立开源实现，非苹果官方 Liquid Glass。
- 上游要求 React 19、Tailwind CSS v4 与 @/ 路径别名；带交互行为的组件依赖 @ui-sdk/core@0.1.0-beta.13 与 @ui-sdk/react@0.1.0-beta.13（两者需锁定同一版本）。
- source/upstream/ 保留上游原样字节，仅通过构建期适配层接入 embed-theme.js、本地离线 Markdown 与字体，并按任务约定移除首页顶部的 Save Children 滚动条及统计脚本。
- 实时折射依赖 WebGL2；不支持 WebGL2 或开启 prefers-reduced-motion 时退化为可读纯 CSS 外观且停止弹簧运动。
