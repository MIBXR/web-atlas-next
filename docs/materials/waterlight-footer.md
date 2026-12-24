# Waterlight Footer · 光水与星海浸字页脚

[打开工作台](../../demos/materials/waterlight-footer/index.html) · [七章制作与反向复刻手册](../../demos/materials/waterlight-footer/fidelity.md) · [许可与署名](../../demos/materials/waterlight-footer/LICENSES.md)

| 入口 | 可以看到什么 | 建议先看 |
| --- | --- | --- |
| [光柱](../../demos/materials/waterlight-footer/index.html?demo=daylight-rays)、[柔光](../../demos/materials/waterlight-footer/index.html?demo=daylight-bloom)、[水彩](../../demos/materials/waterlight-footer/index.html?demo=daylight-mist) | Putri Karunia 的原片、反向复刻、正向制作同步播放 | 暂停在第 2 秒，切换光照、色阶、笔触、描线。观察左岸亮斑与水面边线 |
| [星海](../../demos/materials/waterlight-footer/index.html?demo=astralight) | Murasaki 紫的原片、反向复刻、本库推演的正向场景 | 跟踪一颗流星从留白穿过字脚的过程 |
| [荷花与鱼](../../demos/materials/waterlight-footer/index.html?demo=daylight-pond) | 作者探索录屏和本库鱼池 | 选择「完整录屏」，用时间按钮看鱼群、相机深度、俯仰和太阳方位 |
| [绿松石浅滩](../../demos/materials/waterlight-footer/index.html?demo=lagoon)、[暮色狭谷](../../demos/materials/waterlight-footer/index.html?demo=nocturne) | 本库原创迁移，没有对应成片 | 比较低岸与狭谷，切换竖幅和宽幅页脚检查字标与两翼 |

「三路对照」按原作、反向、正向排列。「双栏」让选定的制作路线与原片并排。「单看」适合换字、改构图和看分层。窄屏按相同次序纵向排列。暂停后可拖动时间，展开「调节画面」可查看常用参数。在日景中，「双岸浅湾 · 独立布景」使用世界坐标和随机种子摆放岸石。

工作台支持预设与自定义字标、导航开关、指针微调、标准或高清显示及 30/60 FPS 档位。可调范围为浸水线 0.35–0.55、波浪 0.30–1.80、光束与星芒 0.20–1.80、墨线 0–1.60、动画流速 0.25–2.00。源码弹窗可切换文件并复制代码，重置按钮恢复当前场景参数。

## 从视频取用反向单景

[Putri Karunia 的 Daylight](https://x.com/putrikarunian/status/2133619347646239157) 展示同一片水域的三种光影处理。[Murasaki 紫的 Astralight](https://x.com/murasaki54188/status/2134055691195486470) 沿用白色留白和浸水字标，把水下岩岸换成星河。要让固定镜头贴近这四段原片，可直接取用各自的反向目录。要换相机、地形或题材，使用下文的正向改稿流程。

### 如何判断水面是否动对了

先看字脚附近的细波，再看贴着岩石移动的亮斑。固定镜头下，字形与岩岸的轮廓可以画成矢量底稿，波纹、光束和星闪用不同的时钟驱动。这样既能留下插画的笔触，又能单独调节水面与岩底的节奏。

![光柱的纵向平均帧差曲线，白线为原片，红线为七轮组，绿线和蓝线为两个独立单景](../../demos/materials/waterlight-footer/notes/y-profile-curve.svg)

横轴从画面顶部走到砂底，纵轴表示该行的平均亮度变化。原片主峰贴着水线。七轮组采用浅水波求解与椭圆岩块，细纹偏少，运动集中在深处，二维相关仅为 `0.2565`。两个独立单景把变化集中到字脚和波面，纵向曲线更接近原片。若整条曲线平移，先查裁切。若峰值位置正确但深处过亮，单独调焦散。

### Daylight 三种光影如何分工

三个日景各自带齐以下文件，复制其中一个目录即可运行。

| 入口 | 改什么 | 对照时看哪里 |
| --- | --- | --- |
| `drawing.js` | 用 Canvas 2D 排三列导航，用 Path2D 绘制衬线字标、浮叶、岸石切面与受光区域 | 字脚与水线的交点、远石底部和中央水道 |
| `water.js` | 随纵深压密波纹，叠加多频扭曲、左岸珊瑚粉暖影和青白高光，用 `fwidth` 控制细线的抗锯齿宽度 | 水面近处纹理舒展，远处仍能分辨细纹 |
| `daylight.js` | 组织绘制顺序、时间与各景光效 | 各景都暂停到第 2 秒，看光束、星点和亮斑分别留下哪些形状 |

- **光柱**　放射光束指向共同的顶光灭点。十字星闪和悬浮微尘独立运动，岩石和砂底只在受光处出现焦散。
- **柔光**　移除斜向光束与条状投影，保留水面闪点。看岩石顶部的奶油色反光能否连成片。
- **水彩**　用浅青灰、米白和细墨线组织低幅微澜。分别调整水面和岩底的速度。独立单页实验中，两区平均帧差分别为原片的 99.3% 和 100.3%。

### Astralight 如何让流星穿过字标

`lettering.js` 描出字形与字母 i 上的空心四芒星。`sea.js` 让字内虹彩、水线折射和星云共享局部流动，同时保留云带各自的变化。`lights.js` 单独安排星尘和坠星，`main.js` 根据同一个入水时刻计算空中与水下的轨迹。

在 10 秒、60 fps 的时间轴中，`showers` 有 28 个入水时刻落在第 0–599 帧内，另有跨周期事件。暂停后跟踪其中一颗，检查白区细线和四芒星是否在水线处接成冷白针状光尾，再看尾迹是否逐渐消散。

### 从 4:5 竖幅展开到宽屏

选择「单看 → 反向复刻 → 宽幅页脚」。Daylight 中景石位于原片纵坐标约 715–785px 处，阶梯状沉水岩台、冷青接地阴影和碎卵石填补石底亮缝。`reef()`、`sunPatch()` 和 `pads()` 在 2160 个逻辑像素的宽度内延续两侧岩岸。检查岩石和浮叶是否自然伸向两翼，中央字标保持原比例。

![Daylight 光柱反向单景，1440×640 宽幅，岩石落在河床上](../../demos/materials/waterlight-footer/notes/wide-daylight-rays.jpg)

星海按画幅补齐两侧波纹、星云、星尘和流星。检查字标仍然居中，边缘没有镜像或拉长的光迹。

![Astralight 星海反向单景，1440×640 宽幅，星云向两翼延展](../../demos/materials/waterlight-footer/notes/wide-astralight.jpg)

### 反向单景目录与交付目标

| 目录（相对 `demo/scenes/`） | 文件 | 独立验收记录中的源码体量 |
| --- | --- | ---: |
| `daylight-rays/` | `index.html`、`drawing.js`、`water.js`、`daylight.js` | 44.6 KB |
| `daylight-bloom/` | 同上，柔光版 | 44.7 KB |
| `daylight-mist/` | 同上，水彩版 | 40.2 KB |
| `astralight/` | `index.html`、`lettering.js`、`sea.js`、`lights.js`、`main.js` | 36.2 KB |

[复用 Prompt](../../prompts/materials/waterlight-footer.md) 要求反向单景以 36–45 KB 独立运行，不依赖第三方运行库、外部字体或原片贴图。二维帧差相关目标为 `r ≥ 0.84`，纵向曲线相关目标为 `r ≥ 0.987`，核显目标为 60 FPS。独立单页记录的实测帧率为 59.85–59.95 FPS。核对设备、采样口径与各景结果时，分别看[独立单页实测](../../demos/materials/waterlight-footer/fidelity.md#四景独立单页实测)和[三路统一复测](../../demos/materials/waterlight-footer/fidelity.md#四景三路统一复测)。

## 按一句话改稿

> 鱼照常游，水慢一半，右边透一点暖光。

[对照同一时刻的原稿和改稿](../../demos/materials/waterlight-footer/index.html?demo=daylight-pond&mode=edit&edit=quiet&paused=1&t=2)。两边的花、鱼、岩石和机位相同。播放时鱼仍同步，右边的波纹和水线更慢，阳光偏暖。工作台展示预设指令，无需连接模型。

让 Agent 接手时，说明要保留的对象与希望改变的观感。Agent 在 `demo/scenes/forward/recipes.js` 中选择底稿，复制一份配置，只写需要变化的值。不要直接改共享默认值。用 `setTime` 固定时刻，先比较轮廓与遮挡，再同时播放看节奏。确认后保留对应配置。

| 想改什么 | 修改入口 | 需要一起核对 |
| --- | --- | --- |
| 镜头和河床 | `world.js` 中的相机与视口，`rocks.js` 的正面构图，`banks.js` 的世界坐标 | `fov`、`angle`、`pitch`、`depth`、`floor`、`seed`。锁定种子再调镜头 |
| 水面、光照与画风 | `shaders.js` | 分别调 `waterSpeed`、`edgeSpeed`、`causticSpeed`。检查 `sun`、`elevation`、`rays`、`shafts`、`glow`。用 `colorSteps`（3–5）、`brush` 与 `ink` 控制色阶、笔触和边线 |
| 字标 | `type.js` 与合成着色器 | `word`、`wordScale`、`baseline`、`offset`、`bend`。日景另有 `inside`、`tint` 和 `outline`。默认轮廓为矢量，自定义字标依赖本机衬线字体 |
| 荷花与鱼 | `life.js` | 最多 3 条鱼和 2 朵花，`fish`、`bloomCount` 控制数量，`swim` 调整游速，`pads`、`grass` 控制浮叶分布和岸草高度 |
| 星河 | `galaxy.js` | `cloudSpeed`、`stars`、`meteors` 分别影响星云漂移、星尘和流星。白区与水下应共用轨迹 |

## 独立取用

以 `demos/materials/waterlight-footer/` 为基准，用本地 HTTP 服务访问。正向复制 `demo/scenes/forward/` 和 `vendor/three@0.180.0/`，保持相对位置。入口为 `demo/scenes/forward/index.html?look=pond`，可选 `rays`、`bloom`、`mist`、`astralight`、`pond`、`lagoon`、`nocturne`。单景可指定 `phase=1…4`、`paused=1&t=2`、`edit=quiet`。

在同源页面载入两个相同的正向鱼池 iframe 后，可这样联动。示例中的选择器对应两个独立嵌入容器。

```js
const original = document.querySelector('#original').contentWindow.__remake;
const revision = document.querySelector('#revision').contentWindow.__remake;
for (const scene of [original, revision]) {
  scene.setPlaying(false);
  scene.setTime(2);
}
revision.setConfig({ waterSpeed: 0.43, edgeSpeed: 0.64, sun: 0.33, sunColor: '#ffe2a6' });
```

反向单景按上方目录表取用。独立打开 `index.html?paused=1&t=2` 即可停在第 2 秒。两条路线都提供 `window.__remake` 的 `setTime`、`setPlaying` 和 `setConfig`。

工作台的 `index.html`、`demo/demo.js` 与 `demo/demo.css` 使用站点 Arc UI，负责同步时钟和星海导航。`demo/media/` 存放对照视频，`notes/` 存放读图示例，`source/README.md` 说明制作资料与依赖来源。独立场景可用 `setPlaying(true)` 恢复动画。正式网页应以可聚焦的真实链接替换示例导航。视频与参考资料只用于对照。
