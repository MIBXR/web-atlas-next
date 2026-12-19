# Wired Frosted Glass 收录范围与对照记录

采集日期：2026-12-19

## 来源与分层关系

本条目同时关联两份公开上游资料，分工清晰：

1. **原作者开源演示与仓库**：Neilson Koerner-Safrata（`@neilsonks` / GitHub `neilsonnn`）发布的 [X 平台夹丝压花玻璃演示](https://x.com/neilsonks/status/2118757539957633115) 与公开仓库 [neilsonnn/toy-rain-webgpu](https://github.com/neilsonnn/toy-rain-webgpu)（提交 `beef681dd175f99607b7ebb5762343880a78bbe3`，2026-11-29）。原作采用 React 19 + Three.js WebGL 温室场景 + WebGPU 降雨计算着色器与环境雨声录音，确立了近清远雾压花玻璃、嵌入式金属丝网与温室绿植互动的视觉原型。
2. **博主解析与零依赖 WebGL2 调配版**：Hankz（`@hkz404`）的 [夹丝磨砂玻璃 · 网络热门 Shader 解析 NO.001](https://shader02.hkz404.com/lessons/wired-frosted-glass/)，将整套光学效果拆解并移植为零外部依赖的原生 WebGL2 多 Pass 渲染管线，完整公开了 10 份 GLSL ES 3.00 着色器源码、交互调参面板，以及着色器内置的深度模糊、Voronoi 法线与微表面高光拆解分支。

## 依据仓库边界的取舍

| 内容模块 | 来源状态 | 本地处理 | 依据与原因 |
| --- | --- | --- | --- |
| 10 份 GLSL ES 3.00 完整着色器 | Hankz 公开页面 `02 核心 Shader 代码` | 原字节保留于 `demo/shaders/*.glsl` | 保持算法、常量、烘焙法线与雨滴实现原样，可直接编译运行、阅读与取材 |
| 多 Pass 原生 WebGL2 渲染管线 | Hankz 交互演示核心渲染器 | 等价移植至 `demo/engine.js` | 完整保留 1024×1024 法线烘焙、433 枚实例化 3D 绿植与深度通道、4 级 8-Pass Dual Kawase 模糊金字塔与主玻璃片元 |
| 夹丝压花玻璃主线复刻与雨滴滑落模式 | Hankz 交互演示与参数面板 | 拆分为 `wired-glass` 与 `rain-glass` 两个独立样例 | 覆盖全部 7 项光学参数、3D 指针倾斜高光流动、原景/玻璃分屏对比、雨滴强度与绿植微风开关 |
| 着色器内置 GPU 原理拆解模式（`uViewMode = 1 / 2` 与 `uFlatNormalMix`） | 原页仅在 Remotion 视频中播放 | 整理为独立样例 `pipeline-lab` | 支持实时拖动深度感知 vs 均匀模糊分屏、光学深度热力图、Voronoi→smin→法线→折射 5 阶段演进及平镜 vs 微表面 GGX 对比 |
| `glass.frag.glsl` 尾部的延伸分支（`uViewMode = 4`） | Hankz 课页视频结尾的跨场景延伸演示 | 仅随上游原字节保留在源码内，不在工作台样例中展开 | 聚焦压花夹丝磨砂玻璃本体与核心机制，避免无关玻璃 UI 或水波纹稀释条目主题 |
| 外围工具栏与参数控件 | 原页浮动深色胶囊按钮与原生 `<input type="range">` | 替换为站点默认 Arc UI (`material-shell`) | 遵循本库「外围壳体与核心舞台分离」规范，支持浅深色主题同步与样例菜单双向热切 |
| Remotion 30fps 双画幅解析视频与配音 | 原页 `01 完整解析演示` | 不收录 | 依据 `CONTRIBUTING.md` 收录边界：时间线视频作品不收录于 Web Atlas；其核心原理与拆解脉络已整理为中文技术文档 `docs/materials/wired-frosted-glass.md` |
| 原作 Three.js + WebGPU 暴雨计算管线与 Freesound 雨声录音 | `neilsonnn/toy-rain-webgpu` | 保留仓库溯源、技术架构对照与原作缩略图 `neilson-wire-glass.jpg` | 聚焦零依赖原生 WebGL2 通用光学着色器与 Hankz 拆解调配版；不复制未声明开源协议的原仓库源码及第三方音频 |

## 逐项验证结果

| 检查项 | 桌面端（1440×900） | 移动端（390×844） | 结论 |
| --- | --- | --- | --- |
| 10 份 GLSL 源码加载与 WebGL2 编译 | 6 个 Program 编译链接零报错，1024×1024 法线烘焙与 `RGBA16F` 帧缓冲就绪 | 自动适配画布尺寸与单列参数区 | 通过 |
| 3 大核心样例与 3 组原理实验切换 | 顶部样例菜单与独立 `Select` 双向热切，不重载 iframe、不污染后退栈 | 紧凑布局正常切换，不溢出 | 通过 |
| 指针 3D 倾斜、分屏对比、暂停与重置 | 悬停平滑倾斜、离开后自动柔摆，暂停态调节参数与指针均即时单帧重绘 | 触控滑动倾斜与滑块独立响应 | 通过 |
| GLSL 源码弹窗与复制 | 10 个文件按需切换，单文件与全部 10 文件复制正常 | 弹窗自适应滚动 | 通过 |
| 浅/深色主题与 `prefers-reduced-motion` | 外围 Arc UI 壳体跟随宿主切换，光学画布保持暗室原貌；减少动态自动暂停首帧 | 同左 | 通过 |
