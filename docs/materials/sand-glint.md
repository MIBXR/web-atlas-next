# Sand Glint · 微表面闪光与散景 WebGL2 着色器

[结构化条目](../../entries/materials/sand-glint.json) · [打开交互工作台](../../demos/materials/sand-glint/index.html)

本条目收录围绕 **Tonny Espeset (`@Espeset`)** 开源 Shadertoy 作品 [Diamond Dust Mk II](https://www.shadertoy.com/view/7Xy3WW)（及前作 [Diamond Dust](https://www.shadertoy.com/view/ffKXRw)）展开的原生 **WebGL2 5-Pass 实时着色器管线**、**6 份完整 GLSL ES 3.00 源码**，以及博主 **Hankz (`@hkz404`)** 在[流麻闪粉解析页](https://shader02.hkz404.com/lessons/sand-glint/)中完成的原理拆解与三类经典材质迁移（日落金沙、阳春白雪、珠光车漆）。

依据仓库收录边界，本条目不收录原页的 Remotion 配音教学视频与时间线播放器，仅保留可实时交互、可拆解验证、可直接取材的网页 GPU 渲染管线、完整着色器源码与原理笔记。

## 核心问题：为什么普通 3D 高光像塑料，而流沙与闪粉会碎成星光？

普通光滑表面的法线连续缓慢变化，平行光照射后只会在半程向量附近聚成一块连续的「塑料高光」。在真实世界里，流麻亮片、石英沙粒、雪地冰晶与金属车漆铝粉由成千上万枚**离散微面元（Discrete Microfacets）**组成——每枚微片各自随机倾斜，只有法线恰好对准视线与光线角平分线（半程向量 $H$）的极少数微片，才会把刺眼强光反射进镜头，随视角微动明灭闪烁，即图形学中的**微表面闪光（Specular Glints）**。

## 5-Pass WebGL2 实时渲染管线

整套实现零外部依赖（不依赖 Three.js），仅通过全屏三角形（`gl_VertexID` 零 VBO 生成）串联 5 个着色器 Pass，并在支持 `EXT_color_buffer_float` / `EXT_color_buffer_half_float` 的设备上使用 `RGBA16F` 浮点帧缓冲保留高动态范围（HDR）星芒能量：

| Pass | 文件 | 分辨率 | 核心职责 |
| --- | --- | --- | --- |
| 顶点着色器 | `fullscreen.vert.glsl` | — | 仅凭 `gl_VertexID` 生成覆盖全屏的大三角形，无需顶点缓冲 |
| Pass 0（可选） | `pigment-fluid.frag.glsl` | 512×512 | 专供「流麻闪粉」场景的 Ping-Pong 无散度矿石颜料流场（4 套旋涡流型平滑过渡，支持切回无状态解析底色） |
| Pass 1 | `sand-scene.frag.glsl` | 全分辨率 HDR | 四大场景光线步进 / 2D 网格步进 + 5 点像素内超采样 + 双层 GGX 微片着色；RGB 输出线性 HDR，Alpha 通道写入有符号离焦半径（CoC） |
| Pass 2 | `bokeh-dof.frag.glsl` | 半分辨率 HDR | 将正方形采样格通过 Shirley 同心圆盘映射（`concentricDisk`）展开为 64 点圆盘散景，节省 75% 片段算力 |
| Pass 3 | `bokeh-refine.frag.glsl` | 半分辨率 HDR | 3×3 深度加权散景精修（`refineBokeh3x3`），抹平大光斑内部采样颗粒同时防止前景/焦面漏光 |
| Pass 4 | `composite.frag.glsl` | 全分辨率 LDR | 清晰焦带接回全分辨率原图 + 径向红蓝光学色散 + 多尺度软阈值 HDR Bloom + ACES 色调映射 + 35mm 静态梯度胶片颗粒 |

## 关键图形学机制拆解

### 1. 密铺 3D 旋转微片与 2D 网格步进（`marchFlakeBed`）

流麻底床被划分为约 $500 \times 500$ 的微观网格，每格生成 4 枚独立随机旋转的 3D 小方片，并让两代微片随水流周期交替淡入淡出，整张平面相当于密铺约 200 万枚小镜面。为了避免暴力遍历，片元着色器沿视线方向对薄层微片床执行 2D DDA 网格步进：每条射线只穿过有限十余格，命中前片即提前终止，跳过 99% 以上无关网格。

### 2. 像素内 5 点超采样（`touchFlake5`）

收细至粉末尺度后，单枚微片投影面积小于一个屏幕像素。如果每像素仅在中心做一次相交测试，微片边缘轻微掠过中心点就会在纯黑与过曝之间剧烈跳变（电视雪花噪点）。管线将 3D 方片投影到像素局部平面后，在**同一个像素格内并行检测中心与四个角共 5 个采样点**，按命中覆盖比例平滑过渡边缘，从根源消除闪烁。可在「原理分屏实验 → 单点采样 vs 5 点超采样」中直接拖动分割线对比。

### 3. 双层微片、GGX 高光与三次方能量分布（`shadeDiamondHit`）

- **双层分工**：底层微片粗糙、自转慢，负责承接青绿与暖金矿石颜料底色（配合多散射补偿避免暗部发闷）；顶层微片光滑、自转快，负责迸发锐利星火。
- **三次方衰减（`cubicPower`）**：若所有微片都赋予相同的极高反射强度，叠加窄半径 Bloom 后会被色调映射压成一片死白圆点。通过三次方能量分布，约 85% 的微片保持在饱和的琥珀、翠绿与宝蓝色域，仅少数法线与半程向量夹角极小的微片才冲破 HDR 阈值，在后处理中化为通透星芒。

### 4. 半分辨率 Shirley 圆盘散景与 3×3 深度精修

Pass 1 将带正负号的散焦量（前景为负、远景为正、焦面为零）写入 Alpha 通道。Pass 2 在半分辨率上用 64 点 Shirley 同心圆盘将焦外星点展宽为均匀圆斑；Pass 3 再以深度权重执行 3×3 邻域平滑，抹除圆盘内部采样纹路。最终在 Pass 4 按离焦量将清晰焦带无缝接回全分辨率原图，实现「近虚、中锐、远虚」的微距纵深感。

### 5. 径向色散、ACES 与 35mm 胶片颗粒（`applyFilmGrain`）

在 ACES 色调映射压缩高动态范围后，叠加约 1.8 像素尺度的梯度胶片颗粒：RGB 三通道采用互不相同的旋转角（避免灰噪条纹），权重集中在画面中间调，保证暗部纯净、高光星芒不被糊脏。

## 一套机制，四类材质迁移对照

| 样例 ID | 名称 | 核心几何与光学改造 | 默认关键参数（来自原交互预设） |
| --- | --- | --- | --- |
| `diamond-dust` | **流麻闪粉**（主线复刻） | 512×512 无散度矿石颜料流场 + 双层 3D 旋转微片 + 4-Pass 散景 + 35mm 胶片颗粒 | `sparkle: 0.56`、`glintIntensity: 1.00`、`focusDist: 2.85`、`aperture: 0.62`、`bloomStrength: 0.42`、`filmGrain: 0.046` |
| `sunset-sand` | **日落金沙**（迁移 1） | 致敬《风之旅人》：起伏沙丘光线步进 + Voronoi 石英沙粒微法线 + 自适应双层网格 | `sparkle: 0.70`、`glintIntensity: 2.25`、`focusDist: 13.10`、`aperture: 0.06`、`bloomStrength: 1.20` |
| `sunlit-snow` | **阳春白雪**（迁移 2） | 冰蓝雪坡地形 + 宽倾角全场随机冰晶 + 细微棱镜色散与清透冬日天光 | `sparkle: 0.76`、`glintIntensity: 2.10`、`focusDist: 5.70`、`aperture: 0.24`、`bloomStrength: 0.40` |
| `car-paint` | **珠光车漆**（迁移 3） | 曲面双层着色：致密金属铝粉底层 + 光滑透明清漆层倒映柔和棚灯条纹 | `sparkle: 0.62`、`glintIntensity: 1.45`、`displayMode: 0`（默认锐利无散景）、`bloomStrength: 0.52` |
| `pipeline-lab` | **原理分屏实验** | 暴露 `sand-scene.frag.glsl` 内置的 `uPreset == 4` 独立 GPU 教学台与 CoC / 分屏对照 | 含 6 组实时对照：5 点超采样像素矩阵、微片加密（1–240）、三次方能量对比、7 点散景精修、沙海塑料对比、CoC 深度带 |

## 运行、调参与取材指南

- **入口参数**：支持 `index.html?demo=diamond-dust`、`sunset-sand`、`sunlit-snow`、`car-paint`、`pipeline-lab`；外围 Arc UI 壳体通过 `embed-theme.js` 自动同步浅深色，画布舞台保持光学暗室。
- **实时操作**：在四类场景画布上直接按住拖拽可自由旋转相机（`camYaw` / `camPitch`）；点击工具栏「查看完整 GLSL 源码」可切换浏览 6 个 `.glsl` 原文件，并一键复制单文件或全部 6 文件。
- **性能与节能**：渲染器最高按 60 FPS 节流；视口离开屏幕（`IntersectionObserver`）、标签页隐藏（`visibilitychange`）、主动暂停或系统开启 `prefers-reduced-motion` 时自动停止 `requestAnimationFrame` 循环，调节参数时按需单帧重绘。
- **无浮点 FBO 降级**：若设备不支持 `EXT_color_buffer_float` / `EXT_color_buffer_half_float`，自动退回 `RGBA8` 帧缓冲；WebGL2 不可用时显示后备提示且仍可查阅全部源码。
- **许可与复用提醒**：原作 *Diamond Dust Mk II* 与本套改编遵循 Shadertoy 默认的 **CC BY-NC-SA 3.0**（署名-非商业-相同方式共享），详见 [LICENSES.md](../../demos/materials/sand-glint/LICENSES.md)。
