# Sand Glint · 微表面闪光与散景 WebGL2 着色器 · 复用 Prompt

[结构化条目](../../entries/materials/sand-glint.json)

使用零依赖原生 WebGL2 搭建 5-Pass 离散微表面闪光（Specular Glints）与光学散景管线，参考 demos/materials/sand-glint/demo/engine.js 与 demo/shaders/ 下的 6 份 GLSL ES 3.00 源码。Pass 0 用 512×512 Ping-Pong 缓冲模拟无散度矿石颜料流场（可选）；Pass 1 通过 2D 网格步进密铺双层 3D 旋转微片（或迁移为 Voronoi 石英沙粒、宽倾角棱镜冰晶、清漆金属铝粉），在像素内执行 5 点并行超采样消除边缘跳闪，用 GGX 与三次方能量分布保留约 85% 饱和色域并让少数对准半程向量的微片迸发 HDR 星芒，同时把有符号离焦半径写入 Alpha 通道；Pass 2/3 在半分辨率浮点缓冲上执行 64 点 Shirley 同心圆盘散景与 3×3 深度加权精修；Pass 4 将清晰焦带接回全分辨率原图并叠加径向色散、多尺度软阈值 Bloom、ACES 色调映射与中间调 35mm 胶片颗粒。保留浮点 FBO 回退 RGBA8 与 WebGL2 不可用时的可读后备，在页面隐藏、离屏或 prefers-reduced-motion 时停止持续动画循环。注意原作 Tonny Espeset《Diamond Dust Mk II》与本套改编遵循 CC BY-NC-SA 3.0，仅限非商业署名学习与实验，商用须独立实现或另行获权。

## 制作约束

- 实时渲染依赖浏览器 WebGL2；支持 EXT_color_buffer_float 或 EXT_color_buffer_half_float 时启用 RGBA16F HDR 帧缓冲，否则自动回退 RGBA8。
- 依据仓库收录边界，不收录 Hankz 课页中的 Remotion 30fps 配音教学视频与时间轴播放器，只收录可实时交互的 WebGL2 着色器管线、6 份 GLSL 源码与原理解析。
- 沿用 Hankz 复刻口径舍弃 Shadertoy 原作的文字溶解与音频支线，并在画廊中保留 Tonny Espeset 原作静态预览图与 Shadertoy 外链作对照。
- 遵循 CC BY-NC-SA 3.0（署名-非商业-相同方式共享），保留 Tonny Espeset 与 Hankz 的完整出处说明。
