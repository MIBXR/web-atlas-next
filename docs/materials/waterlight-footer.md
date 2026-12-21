# Waterlight Footer · 光水与星海浸字页脚

本素材合并收录两条直接承接的 X 平台网页页脚视觉探索，并以**零外部依赖的 100% 纯前端实时代码**（Canvas 2D `Path2D` 手绘底稿 + 原生 WebGL2 着色器 + 实例化粒子）完成四个独立高保真场景与全景宽屏扩展：

- **源头母题**：Putri Karunia（`@putrikarunian`，Lunagraph 创始人）于 2026-12-17 发布的《[Footer explorations on light & water effects](https://x.com/putrikarunian/status/2133619347646239157)》，包含 3 段 10 秒 60fps 无声《Daylight》光水页脚探索（光柱、柔光、水彩）。
- **社区衍生**：Murasaki 紫（`@murasaki54188`）于 2026-12-18 直接 Quote 原帖发布的《[Astralight](https://x.com/murasaki54188/status/2134055691195486470)》，沿用纯白留白与浸水透景字标语法，将白昼水下迁移为星河坠星夜海。

## 为什么选择“手绘底稿 + 程序化光水着色器”的纯代码架构

四段原作在艺术本质上属于**手绘赛璐珞 / 水彩插画风格动效**（具有清晰的细墨线、手绘不规则云团礁石切面、高频拉裂水平水纹与离散星闪光束），而非 3D 泳池实时流体力学模拟。

我们在早期 7 轮尝试“四合一共享引擎 + 2D 浅水波 PDE”后发现：通用物理骨架不仅让水波显得低频黏稠、礁石像塑料球，在帧间时间导数 $|\partial I / \partial t|$ 分析下更暴露出动态能量重心倒挂（2D 导数相关仅 `r = 0.257`）。切换到**单场景解耦的纯代码插画着色架构**后，单景仅需 **36–45 KB** 即把 2D 帧间导数相关性跃升至 **`0.841–0.884`**（纵向能量分布 **`0.987–0.992`**），核显稳定 **59.85–59.95 FPS**：

![Daylight 光柱四路纵向时间导数能量分布曲线 E(y) 与 KPI 对比](../../demos/materials/waterlight-footer/notes/y-profile-curve.svg)

### 1. Daylight 三态共享架构（光柱 / 柔光 / 水彩）

- **手绘 Path2D 2160px 全景底稿（`drawing.js`）**：离屏绘制高精 `Daylight` 衬线字标、三列页脚、错落浮叶与 2160px 宽幅全景水底礁石与受光面，保证竖幅 `4:5` 与桌面宽屏下共享一致的笔触颗粒与零拉伸清晰度。
- **多频透视域扭曲水面（`water.js`）**：按纵深指数拉密透视水纹，叠加多层域扭曲噪声、赛璐珞细墨线轮廓、左岸珊瑚粉暖影与青白高光细闪；通过 `fwidth` 抗锯齿线宽保持细碎清透的液体质感。
- **三态精准光影分工（`daylight.js`）**：
  - **光柱**：实例化放射丁达尔光束（交汇于顶光灭点）与青白十字星闪、悬浮微尘，穿透水体并落在礁石与砂底动态焦散上；
  - **柔光**：彻底移除光柱与条状投影，强化岩面奶油白暖光曝光、大面积柔和焦散与水面星点绽放；
  - **水彩**：剥离光柱与高饱和色彩，转为淡青灰水彩调色板、细墨线勾边与舒缓低幅呼吸感微澜（水面/岩底帧差幅值分别为原作的 `99.3%` / `100.3%`）。

### 2. Astralight 星海架构（星云 / 细波 / 贯通流星）

- **虹彩浸水字标（`lettering.js`）**：手绘 `Astralight` 衬线矢量轮廓并保留 `i` 顶空心四芒星，字内填充细腻油画虹彩笔触，下半部随水线波动自然折射。
- **有机呼吸星云与独立星尘（`sea.js` + `lights.js`）**：星云轮廓与色阶共用有机缓流坐标且局部各自舒展，避免“一块整布被推着走”；深空星尘独立静谧闪烁，27 组连续流星自纯白顶区（细线+空心四芒星）穿越字标与水线进入星云，化作极细冷白针状光丝与克制水光。

### 3. 超越原作的两项实用化升级

- **消除远处礁石悬浮感**：在 Daylight 原作中，远处 `y ≈ 715–785` 的两块中景石孤立悬浮于浅青水隙中；本实现为其补齐了阶梯状沉水岩台、冷青接地阴影与碎卵石过渡，同时完整保留中央通透阳光水道。
- **1:1 零拉伸全景宽屏页脚**：彻底告别竖幅素材在宽屏下的横向拉伸或夹边涂抹——四场景均采用 1:1 等比世界坐标系，在工作台「仅看复刻 → 全景宽屏页脚」下可无缝展开 2160px 独立手绘左右礁石岸壁与全景星河画卷。

![Daylight 光柱 1440×640 零拉伸全景宽屏实拍](../../demos/materials/waterlight-footer/notes/wide-daylight-rays.jpg)

![Astralight 星海 1440×640 零拉伸全景宽屏实拍](../../demos/materials/waterlight-footer/notes/wide-astralight.jpg)

## 目录与源码清单

| 路径（相对 `demos/materials/waterlight-footer/`） | 作用 |
| --- | --- |
| `index.html`、`demo/demo.js`、`demo/demo.css` | Arc UI 工作台、顶栏四场景与三态视图切换、字标预设/自定义、页脚导航开关、5 项实时光水滑块、清晰度/帧率档位与源码弹窗 |
| `demo/scenes/daylight-rays/`（44.6 KB） | `Daylight · 光柱` 独立纯代码实现（`index.html`、`drawing.js`、`water.js`、`daylight.js`） |
| `demo/scenes/daylight-bloom/`（44.7 KB） | `Daylight · 柔光` 独立纯代码实现（`index.html`、`drawing.js`、`water.js`、`daylight.js`） |
| `demo/scenes/daylight-mist/`（40.2 KB） | `Daylight · 水彩` 独立纯代码实现（`index.html`、`drawing.js`、`water.js`、`daylight.js`） |
| `demo/scenes/astralight/`（36.2 KB） | `Astralight · 星海` 独立纯代码实现（`index.html`、`lettering.js`、`sea.js`、`lights.js`、`main.js`） |
| `demo/media/*.mp4` | 4 段原作 720p 对照视频，原字节保存，仅用于并排对照与验收核验 |
| `fidelity.md`、`notes/*.{jpg,svg}` | **视频到代码复刻方法论、踩坑复盘、消融实验与帧间导数验收实战手册（含纵向导数曲线与全套对照附图）** |
| `LICENSES.md`、`licenses/UPSTREAM-NOTICE.txt` | 上游署名与许可说明 |

完整的踩坑复盘、High vs Ultra 消融数据、帧间导数 $|\partial I / \partial t|$ 验收法与可复用 Agent 执行清单，详见图文实战手册 [fidelity.md](../../demos/materials/waterlight-footer/fidelity.md)；许可索引见 [LICENSES.md](../../demos/materials/waterlight-footer/LICENSES.md)。
