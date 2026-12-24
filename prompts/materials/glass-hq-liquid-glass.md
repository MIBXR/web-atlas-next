# Liquid Glass (@glass-hq) · iOS 27 实时折射液态玻璃引擎与组件库 · 复用 Prompt

[结构化条目](../../entries/materials/glass-hq-liquid-glass.json)

在 Web 项目中使用零依赖 MIT 开源库 @glass-hq/liquid-glass（v0.1.2，Glass-HQ/liquid-glass）实现贴近 Apple iOS 27 光学与动效的 Liquid Glass 界面。React 19 项目直接从 @glass-hq/liquid-glass/react 引入 GlassProvider、GlassSurface、GlassButton、GlassGroup、GlassToolbar、GlassTabBar、GlassSegmented、GlassMenu（含原位 GlassMenuSubmenu 与 GlassContextMenu）、GlassSwitch、GlassSlider、GlassPad 与 GlassProgressiveBlur；非 React 或无框架项目直接从 @glass-hq/liquid-glass 引入 glass(element, options)、refreshGlass()、glassDrawn() 与 animateGlass()。无需包裹底层页面，引擎按绘制顺序分块捕获真实文本、图片、视频、Canvas、多层玻璃与原生 dialog/popover 并在主线程同帧 WebGL2 合成；外层需避免对玻璃元素自身设置非 visible 的 overflow，外部图片需具备 CORS 头，使用 Tailwind 时声明 @layer theme, base, liquid-glass, components, utilities 确保工具类覆盖优先级，并按 Safari 17.5+ / Chrome 123+ / Firefox 128+ 能力边界提供降级样式与 prefers-reduced-motion 兼容。

## 制作约束

- 固定归档上游 Glass-HQ/liquid-glass 提交 b8d0b60c（v0.1.2，2026-12-22），零运行依赖，完整打包 gzip 约 36–53 KB。
- 运行环境需要 WebGL2、OffscreenCanvas、HTML Popover 与 CSS light-dark()（Safari 17.5+、Chrome 123+、Firefox 128+）；缺少能力时页面提示并回退可读基础外观。
- 桌面端默认按精细指针（mouse）自动采用更紧凑的尺寸与减半按压形变；在 html 上设置 data-lg-sizes="touch" 可强制使用 iOS 触控尺寸。
- 离线复刻去除了 glassapp.dev 主站顶部导航、登录入口与营销页脚，并将原站背景摄影图与 19 张专辑封面全部本地化以消除跨域折射限制。
