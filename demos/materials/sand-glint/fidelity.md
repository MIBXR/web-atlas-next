# Sand Glint 收录范围与对照记录

采集日期：2026-12-19

## 来源与分层关系

本条目同时关联两份上游资料：

1. **原始 Shadertoy 开源作品**：Tonny Espeset (`@Espeset`) 的 [Diamond Dust Mk II](https://www.shadertoy.com/view/7Xy3WW)（及前作 [Diamond Dust](https://www.shadertoy.com/view/ffKXRw)），首创微距流动矿石底色、高密度 3D 旋转亮片与光学散景组合。
2. **博主解析与 WebGL2 调配版**：Hankz (`@hkz404`) 的 [流麻闪粉 · 网络热门 Shader 解析 NO.005](https://shader02.hkz404.com/lessons/sand-glint/)，完整公开了 6 份零依赖 GLSL ES 3.00 着色器源码、5-Pass WebGL2 渲染管线、四大场景预设以及着色器内置的独立 GPU 教学对照模式。

## 依据仓库边界的取舍

| 内容模块 | 来源状态 | 本地处理 | 依据与原因 |
| --- | --- | --- | --- |
| 6 份 GLSL ES 3.00 完整着色器 | Hankz 公开页面 `02 核心 Shader 代码` | `demo/shaders/*.glsl` 的场景、颜料和合成片元程序显式使用 `highp int` | 保持算法、常量、宏与材质调配原样，可直接运行、阅读与取材 |
| 5-Pass WebGL2 渲染管线 | Hankz 交互演示核心渲染器 | 等价移植至 `demo/engine.js` | 保持 Pass 0（512×512 Ping-Pong 流体）至 Pass 4（合成/Bloom/ACES/胶片颗粒）完全一致 |
| 4 大实时场景预设（流麻闪粉 / 日落金沙 / 阳春白雪 / 珠光车漆） | Hankz 交互演示标签页 | 完整保留全部初始参数与相机交互 | 支持拖拽旋转视角、景深三模式、全部核心光学与材质滑块 |
| 着色器内置 GPU 教学实验（`uPreset == 4` 及分屏 `uDemoMode`） | 原页仅在 Remotion 视频中播放 | 整理为独立样例 `pipeline-lab` | 脱离时间轴视频后，仍可在实时 GPU 画布上交互验证网格加密、5 点超采样、能量分布、64 点散景精修与 CoC 深度带 |
| 外围工具栏与参数控件 | 原页自建深色浮动抽屉与原生 `<input type="range">` | 替换为站点默认 Arc UI (`material-shell`) | 遵循本库「外围壳体与核心舞台分离」规范，支持浅深色主题同步与样例菜单双向热切 |
| Remotion 30fps 双画幅解析视频与配音 | 原页 `01 完整解析演示` | 不收录 | 依据 `CONTRIBUTING.md` 收录边界：时间线视频作品不收录于 Web Atlas；其核心原理与拆解脉络已整理为中文技术文档 `docs/materials/sand-glint.md` |
| Shadertoy 原作文字溶解（"FORM"）与音频支线 | Tonny Espeset 原作 | 沿用 Hankz 复刻口径不实现，保留原作预览图对照 | 聚焦微表面闪光与散景核心材质管线；画廊保留原作静态预览图与 Shadertoy 外链 |

## 逐项验证结果

原画质保留五道处理、微片层数和采样。Edge 中对四种材质分别使用 640×360 画布、相同参数、从 2 秒开始的连续五帧，末帧与同参数上游精度声明版本的 RGB 像素一致。Pixel 5 在「流麻闪粉」预设可见彩色底纹、亮片与离焦高光。轻量预览使用原画布宽高的 65%，保留五道处理与交互。

| 检查项 | 桌面端（1440×900） | 移动端（390×844） | 结论 |
| --- | --- | --- | --- |
| 6 份 GLSL 源码加载与 WebGL2 编译 | 5 个 Program 编译链接无警告，支持 `RGBA16F` 浮点 FBO | 自动适配低像素比画布与单列参数区 | 通过 |
| 4 大预设与原理实验切换 | 顶部样例菜单与独立 `Select` 双向同步，不重载 iframe | 紧凑布局正常切换，不溢出 | 通过 |
| 实时调参、视角拖拽、暂停与重置 | 拖拽平滑改 yaw/pitch，暂停时停止 rAF 且调参即时重绘 | 触控拖拽与滑块独立响应 | 通过 |
| GLSL 源码弹窗与复制 | 6 个文件按需切换，单文件与全部 6 文件复制正常 | 弹窗自适应滚动 | 通过 |
| 浅/深色主题与 `prefers-reduced-motion` | 外围 Arc UI 壳体跟随宿主切换，暗室画布保持原貌；减少动态自动暂停首帧 | 同左 | 通过 |
