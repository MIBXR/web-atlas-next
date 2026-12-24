# Liquid Glass (@moerat) · 23 控件与 iOS 组合场景液态玻璃库 · 复用 Prompt

[结构化条目](../../entries/materials/moerat-liquid-glass.json)

在 React 19 项目中使用 MIT 开源组件库 @moerat/liquid-glass（v0.1.0，unzoid/liquid-glass）构建带真实 WebGL2 折射与弹簧动效的 iOS Liquid Glass 界面与组合应用场景。将需要折射的底层页面内容与悬浮其上的液态玻璃控件放进同一个 <GlassScene appearance="auto"> 中，按需选用 23 个内置控件：基础层（GlassSurface、GlassGroup、GlassMorph、GlassHighlight）、操作控件（GlassButton、GlassSwitch、GlassSlider、GlassSegmented、GlassPageControl、GlassColorPicker）、导航栏（GlassToolbar、GlassTabBar）、浮层（GlassMenu、GlassContextMenu、GlassSelect、GlassDialog、GlassActionSheet、GlassPopover、GlassCallout）与输入反馈（GlassSearchField、GlassComposer、GlassNotice）；无 React 时使用 createGlassScene()。参考官网 Photos、Lock Screen 与 Music 组合场景，通过 GlassMorph 与折叠底栏组织多控件协作，保持文字与控件留在真实 DOM 中以确保键盘导航与无障碍支持，并保留无 WebGL2 Worker 环境下的半透明 CSS 回退与 prefers-reduced-motion 降级。

## 制作约束

- 固定归档上游 unzoid/liquid-glass 提交 918891df（v0.1.0，2026-12-23），组件层要求 React 19+，无框架可使用 createGlassScene()。
- 渲染器在独立内联 Web Worker 中通过 OffscreenCanvas + WebGL2 运行，不支持时自动降级为半透明 CSS 外观并遵循 prefers-reduced-motion。
- 桌面端 Music 组合场景内置 16 首 CC BY / CC0 / Public Domain 本地 .m4a 音频（可交互播放与调节音效）；手机端 PhoneMusic 视图的部分专辑缩略图指向 Apple Music 公开外链，离线环境下仅该局部外图不显示。
- source/upstream/ 保留上游字节原样，仅通过构建期 Vite 插件重写根绝对资源路径、桥接 embed-theme.js 与 embed-demo.js，并移除无关的 Polarity 项目页面。
