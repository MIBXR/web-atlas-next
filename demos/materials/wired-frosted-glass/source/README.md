# Wired Frosted Glass 制作溯源

- **采集日期**：2026-12-19
- **原作出处**：Neilson Koerner-Safrata（`@neilsonks` / `neilsonnn`）· [X 演示帖](https://x.com/neilsonks/status/2118757539957633115) · [GitHub `neilsonnn/toy-rain-webgpu`](https://github.com/neilsonnn/toy-rain-webgpu)（提交 `beef681dd175f99607b7ebb5762343880a78bbe3`）
- **解析与原生 WebGL2 实现出处**：Hankz（`@hkz404`）· [网络热门 Shader 解析 NO.001 · 夹丝磨砂玻璃](https://shader02.hkz404.com/lessons/wired-frosted-glass/)

## 上游文件提取记录

1. `demo/shaders/` 下的 10 份 GLSL ES 3.00 文件完整提取自 `https://shader02.hkz404.com/lessons/wired-frosted-glass/` 公开展示的核心着色器源码区：
   - `glass.frag.glsl`（753 行）
   - `glass.vert.glsl`（20 行）
   - `normal-bake.frag.glsl`（104 行）
   - `fullscreen.vert.glsl`（9 行）
   - `forest-backdrop.vert.glsl`（11 行）
   - `forest-backdrop.frag.glsl`（66 行）
   - `custom-background.frag.glsl`（32 行）
   - `foliage.vert.glsl`（55 行）
   - `foliage.frag.glsl`（66 行）
   - `kawase-blur.frag.glsl`（21 行）
2. 原作静态参考图 `previews/materials/wired-frosted-glass/neilson-wire-glass.jpg`（880×510，205,078 字节）取自 `neilsonnn/toy-rain-webgpu` 提交 `beef681dd175f99607b7ebb5762343880a78bbe3` 的 `media/thumbnail.jpg`，保留原始字节供画廊对照。
3. 夹丝玻璃主线、雨滴滑落、原景前后分屏与深度模糊对比等单幅画廊预览图，以及列表 1600×1000 单主图封面（雨滴滑落模式完整最终效果）均由本库运行 `demos/materials/wired-frosted-glass/index.html` 的真实 WebGL2 画布实拍生成（仅截取纯画布主体，不含外围壳体控件）。
4. 本目录不参与运行态加载，在线发布时由构建流程自动剥离。
