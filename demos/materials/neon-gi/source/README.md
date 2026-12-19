# Neon GI 制作溯源

- **采集日期**：2026-12-19
- **教学与源码出处**：Hankz（`@hkz404`）· [Shader 案例解析 NO. 021 · 霓虹全局光照](https://shader01.hkz404.com/lessons/neon-gi/)
- **核心算法源头**：
  - Interleaved Gradient Noise（IGN）：Jorge Jimenez（Activision，SIGGRAPH 2014）
  - 2D SDF 距离原语：Inigo Quilez（[2D Distance Functions](https://iquilezles.org/articles/distfunctions2d/)）
  - 无正弦哈希 `hash21`：Dave Hoskins（Shadertoy `4djSRW`，MIT）
  - ACES Filmic 拟合：Krzysztof Narkowicz（2016）

## 上游文件提取记录

1. `demo/shaders/fullscreen.vert.glsl`（6 行）与 `demo/shaders/neon-gi.frag.glsl`（157 行）直接提取自 `https://shader01.hkz404.com/lessons/neon-gi/` 的 `02 Shader 编辑器` 完整展开代码，保留原始字节。
2. `demo/shaders/lamp-3x3.frag.glsl` 基于原页内置单灯 3×3 像素邻域融合实验（`lampScene`）移植，并补充左右分屏对照与可变射线数支持。
3. `demo/shaders/neon-gi-lab.frag.glsl` 基于原页 8 步搭建阶段（`scene_sdf` 至 `finish`）与 `comparisonJitter` 分支整理，补充暖金光球指针拖拽、左右分屏线、墙皮外推开关与 ACES 开关，供实时 GPU 工作台调用。
4. 原页前端包末尾因下集预告附带的 527 行独立着色器（NO. 022 镭射闪卡 `holo-foil-diffraction`）与 2D 霓虹全局光照无关，已按收录边界剔除，未入库。
5. 列表 1600×1000 单主图封面（48 射线 IGN + ACES 完整霓虹走廊终态效果）、4 张 1280×720 画廊图与文档中的 4 张真实 GPU 分屏对比图均由本库运行 `demos/materials/neon-gi/demo/engine.js` 的真实 WebGL2 画布实拍生成（纯舞台画面，不含外围壳体控件）。
6. 本目录不参与运行态加载，在线发布时由构建流程自动剥离。
