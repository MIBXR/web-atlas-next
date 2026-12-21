# Sand Glint 制作溯源

- **采集日期**：2026-12-19
- **原作出处**：Tonny Espeset (`@Espeset`) · Shadertoy · [Diamond Dust Mk II (`7Xy3WW`)](https://www.shadertoy.com/view/7Xy3WW) / [Diamond Dust (`ffKXRw`)](https://www.shadertoy.com/view/ffKXRw)
- **解析与 WebGL2 实现出处**：Hankz (`@hkz404`) · [网络热门 Shader 解析 NO.005 · 流麻闪粉](https://shader02.hkz404.com/lessons/sand-glint/)

## 上游文件提取记录

1. `demo/shaders/` 的运行副本在颜料、场景和合成片元程序中声明高精度整数。下列行数指提取的源文件，来源为 `https://shader02.hkz404.com/lessons/sand-glint/` 公开展示的只读着色器源码区：
   - `fullscreen.vert.glsl`（13 行）
   - `pigment-fluid.frag.glsl`（221 行）
   - `sand-scene.frag.glsl`（1450 行）
   - `bokeh-dof.frag.glsl`（90 行）
   - `bokeh-refine.frag.glsl`（59 行）
   - `composite.frag.glsl`（268 行）
2. 原作静态预览图 `previews/materials/sand-glint/espeset-diamond-dust.jpg`（728×402，105,470 字节）取自同一公开页面内嵌的原作预览素材，保留原始字节。
3. 四大实时场景的单幅画廊预览图与列表 2×2 拼图封面均由本库运行 `demos/materials/sand-glint/index.html` 的 WebGL2 画布实拍生成（仅截取纯画布主体，不含外围壳体控件）。
4. 本目录不参与运行态加载，在线发布时由构建流程自动剥离。
