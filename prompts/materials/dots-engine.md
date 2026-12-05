# Dots Engine · React 点阵加载器与动效引擎 · 复用 Prompt

[结构化条目](../../entries/materials/dots-engine.json)

使用 Dots Engine（dot-matrix 核心组件与声明式 props）在 React 项目中实现克制的点阵加载器、进度指示或状态反馈。先通过 shadcn CLI 安装 https://dotsengine.dev/r/dot-matrix.json（或按需安装单个示例），按场景在 34 种内置图案（Loaders / Progress / Results / Effects / Simulations）、7 种布局（square / circle / rounded / ring / capsule / bar / hex）与 9 种点形中挑选组合；进度类图案传入 0–1 的 value，结果类使用 check / cross 实现加载态到结果态的平滑过渡。常规界面使用默认 Canvas 渲染器，主线程繁忙切 DOM、需要渐变光晕用 SVG、大量并发点阵用 WebGL；自定义场景对象定义在组件外部避免重复烘焙。遵守 MIT License with Commons Clause（允许用于任意免费或商业应用，不将组件本身打包转售）。

## 制作约束

- 以 2026-12-06 采集的官方 shadcn 注册表与 Examples 页面为快照基准，离线运行核心引擎与全部 238 个示例。
- 左侧交互卡片仅复刻官网 Examples 主体界面，刻意省去整站导航栏与页脚，对照细节与差异见 fidelity.md。
- 自定义 JSON 场景对象需定义在 React 组件外部，避免每次渲染重建对象导致引擎重复烘焙动画轨道。
- Simulations 类图案（life、sand、flock、reaction）以及 plasma、ripple 默认使用最高 13 行点阵以保证辨识度，其余图案默认最高 9 行。
