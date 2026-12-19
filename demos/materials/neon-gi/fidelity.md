# Neon GI 收录范围与对照记录

采集日期：2026-12-19

## 来源与分层关系

本条目完整核验了两层上游出处，清晰区分**经典图形学算法原著**与**博主原创场景及教学实现**：

1. **经典图形学算法源头**：
   - **Interleaved Gradient Noise（IGN，交错梯度噪声）**：源自 Jorge Jimenez（Activision）在 SIGGRAPH 2014 演讲 *Next Generation Post Processing in Call of Duty: Advanced Warfare* 提出的 3 行无贴图屏幕空间抖动公式（系数 `0.06711056`、`0.00583715`、`52.9829189`）。
   - **2D 有向距离场与球面追踪**：`sdCircle`、`sdRoundedBox`、`sdCapsule` 解析原语遵循 Inigo Quilez 的 [2D Distance Functions](https://iquilezles.org/articles/distfunctions2d/) 与 John C. Hart（1996）的 *Sphere Tracing* 步进原理。
   - **无正弦哈希与 ACES 拟合**：`hash21` 沿用 Dave Hoskins（Shadertoy `4djSRW`，MIT 许可）的无三角函数哈希；`acesTone` 沿用 Krzysztof Narkowicz（2016）的 ACES Filmic 拟合曲线。
2. **博主原创赛博走廊实现与中文教学拆解**：
   - **Hankz（`@hkz404`）** 发布于 `shader01.hkz404.com` 的原创 Shader 教学系列 [NO. 021《霓虹全局光照》](https://shader01.hkz404.com/lessons/neon-gi/)。与 `shader02.hkz404.com`（拆解第三方热门作品）不同，`shader01` 为博主从零构建的渐进式教学系列；经核查 `github.com/hkz404` 全部 21 个公开仓库，该系列未提供独立 GitHub 仓库或开源协议文件，仅作个人非商业学习与技术参考归档并保留完整署名。

## 依据仓库边界的取舍

| 内容模块 | 来源状态 | 本地处理 | 依据与原因 |
| --- | --- | --- | --- |
| 完整主线 GLSL ES 3.00 片元与全屏三角形顶点 | 原页 `02 Shader 编辑器` 默认代码（157 行片元 + 6 行顶点） | 原字节保留于 `demo/shaders/neon-gi.frag.glsl` 与 `fullscreen.vert.glsl` | 默认预设下直通运行原字节源码，零算法偏差，可直接复制学习 |
| 赛博走廊交互与暖金光球拖拽 | 原页仅提供 `u_rays`（默认 48）、`u_range` 滑块与代码编辑 | 整理为主线样例 `neon-gallery`，保留原滑块并补充画布拖拽暖金光球、抖动/ACES 开关，以及核显友好的默认档位（`24` 射线、均衡内部分辨率约 23 万像素、`30 FPS` 上限） | 单 Pass 逐像素 48×36 步在高分屏全开易占满核显导致整机卡顿；工作台提供「流畅/均衡/高清/原生」画质、「24/30/60 FPS」帧率与 6–64 射线滑块，高性能设备可一键拉满，且默认 IGN+ACES 未拖拽时仍直通运行原字节源码 |
| 3 个 WebGL2 着色器 Program 编译时机 | 原页按路由按需编译 | 在 `demo/engine.js` 采用按需懒编译缓存 | 首屏仅编译当前视图所需的 1 份片元（`neon-gi.frag.glsl`），切换分屏或单灯邻域实验时再编译其余 Program，避免启动阶段在 Windows ANGLE/D3D11 上同步编译全部着色器造成卡顿 |
| 固定 0° vs `hash21` vs IGN 抖动对比与单灯 3×3 像素邻域实验 | 原页内置于 Remotion 教学片断（`comparisonJitter` 与 `lampScene`） | 整理为独立实时 GPU 样例 `jitter-compare` 与 `demo/shaders/lamp-3x3.frag.glsl` | 脱离视频时间轴，支持在 6–64 条射线间实时拖动左右分屏线观察条纹、雪花与柔化差异 |
| 8 步从零搭建演进（`scene_sdf` → `finish`） | 原页 Remotion 教学逐镜代码切换 | 整理为独立实时 GPU 样例 `pipeline-lab` 与 `demo/shaders/neon-gi-lab.frag.glsl` | 允许用户随时停在任意搭建里程碑（双 SDF、单射线追灯、撞墙截断、360° 条纹、IGN 软影、墙皮外推、地砖辉晕、倒角成品）交互调参 |
| 片尾下集预告着色器（NO. 022《镭射闪卡与光盘衍射》） | 原页打包脚本末尾附带的 527 行独立片尾预告片元 | **不收录且不在工作台展开** | 与本条目 2D 霓虹全局光照无关，避免无关跨场景内容稀释主题 |
| 原页 30fps Remotion 双画幅配音视频与文字代码编辑器 | 原页 `01 课程演示` 与 `02 Shader 编辑器` 文本框 | 不收录视频播放器；完整源码收纳于 Arc UI 源码弹窗，讲解整理为 `docs/materials/neon-gi.md` | 遵循 `CONTRIBUTING.md` 时间线视频不收录边界，并统一外围壳体为站点默认 Arc UI (`material-shell`) |

## 逐项验证结果

| 检查项 | 桌面端（1440×900） | 移动端（390×844） | 结论 |
| --- | --- | --- | --- |
| 4 份 GLSL ES 3.00 源码加载与 WebGL2 编译 | 3 个 Program（`main` / `lab` / `lamp`）编译链接零报错，首帧渲染正常 | 自动适配 DPR 与单列参数区 | 通过 |
| 3 大核心视图双向热切与 URL 恢复 | 宿主样例菜单与页内 `Select` 双向同步，不重载 iframe、不污染历史栈 | 紧凑布局正常切换，无横向溢出 | 通过 |
| 画布拖拽暖金光球、左右分屏与 8 步演进 | 拖拽即时跟随、重置恢复自动巡游；暂停态调参与拖拽即时单帧重绘 | 触控拖拽与滑块独立响应 | 通过 |
| GLSL 源码弹窗与一键复制 | 4 份文件自由切换，单文件与全部 4 文件复制正常 | 弹窗滚动自适应 | 通过 |
| 浅/深色主题、60 FPS 节流与减少动态暂停 | 外围 Arc UI 壳体同步宿主浅深色，画布保持光学暗室；离屏/隐藏/`prefers-reduced-motion` 自动停止 rAF | 同左 | 通过 |
