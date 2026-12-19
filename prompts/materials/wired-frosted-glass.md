# Wired Frosted Glass · 夹丝压花磨砂玻璃 WebGL2 着色器 · 复用 Prompt

[结构化条目](../../entries/materials/wired-frosted-glass.json)

使用零依赖原生 WebGL2 搭建夹丝压花磨砂玻璃多 Pass 光学渲染管线，参考 demos/materials/wired-frosted-glass/demo/engine.js 与 demo/shaders/ 下的 10 份 GLSL ES 3.00 源码。启动时一次性烘焙 1024×1024 无缝周期 Smooth Voronoi + Value Noise 四通道贴图（RG 切线法线、B 高度、A 曲率）；Pass 1 渲染背景与前景对象，并将归一化光学深度写入 Alpha 通道；Pass 2 执行 4 级 8-Pass Dual Kawase 模糊金字塔并同步过滤 RGB 与深度 Alpha；Pass 3 以双尺度旋转压花法线探测深度并驱动“近清远雾”混合，结合 8 点黄金角圆盘散射、RGB 色散、凸包焦散、受前表面法线微折射的嵌入金属丝网、双波瓣 GGX 微表面高光与可选的程序化雨滴轨迹，最后经 ACES Filmic 与 sRGB 曲线输出。保留 RGBA16F 到 RGBA8 回退、WebGL2 不可用时的可读后备，并在离屏、隐藏或 prefers-reduced-motion 时停止持续动画循环。注意上游 Neilson toy-rain-webgpu 与 Hankz 解析源码未声明商业开源协议，仅限个人非商业学习与参考，商用须自行独立实现或另行获权。

## 制作约束

- 实时渲染依赖浏览器 WebGL2；支持 EXT_color_buffer_float 或 EXT_color_buffer_half_float 时启用 RGBA16F 线性 HDR 帧缓冲，否则自动回退 RGBA8。
- 依据仓库收录边界，不收录 Hankz 课页中的 Remotion 30fps 配音解析视频与时间轴播放器，只收录可实时交互的 WebGL2 着色器管线、10 份 GLSL 源码与原理解析。
- 工作台聚焦压花夹丝磨砂玻璃本体与核心原理拆解；上游 glass.frag.glsl 保留原始字节（含其尾部延伸分支），但在本库演示界面中不另行展开无关玻璃或水波纹样例。
- 原作者仓库 neilsonnn/toy-rain-webgpu 使用 Three.js WebGL 温室 + WebGPU 降雨计算与 Freesound 雨声；本条目聚焦 Hankz 拆解移植的零依赖原生 WebGL2 光学着色器，并在画廊保留原作者缩略图与 GitHub 仓库溯源作对照。
- 上游仓库与解析页均未附带独立开源协议文件，本库仅作个人非商业学习归档，保留 Neilson Koerner-Safrata 与 Hankz 的完整署名。
