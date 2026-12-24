# 046 · 光水与星海浸字页脚

[打开工作台](../../demos/materials/waterlight-footer/index.html) · [七章制作与反向复刻手册](../../demos/materials/waterlight-footer/fidelity.md) · [许可与署名](../../demos/materials/waterlight-footer/LICENSES.md)

| 入口 | 可以看到什么 | 建议先看 |
| --- | --- | --- |
| [光柱](../../demos/materials/waterlight-footer/index.html?demo=daylight-rays)、[柔光](../../demos/materials/waterlight-footer/index.html?demo=daylight-bloom)、[水彩](../../demos/materials/waterlight-footer/index.html?demo=daylight-mist) | Putri Karunia 的原片、反向复刻、正向制作同步播放 | 暂停在第 2 秒，切换光照、色阶、笔触、描线。观察左岸亮斑与水面边线 |
| [星海](../../demos/materials/waterlight-footer/index.html?demo=astralight) | Murasaki 紫的原片、反向复刻、本库推演的正向场景 | 跟踪一颗流星从留白穿过字脚的过程 |
| [荷花与鱼](../../demos/materials/waterlight-footer/index.html?demo=daylight-pond) | 作者探索录屏和本库鱼池 | 选择「完整录屏」，用时间按钮看鱼群、相机深度、俯仰和太阳方位 |
| [绿松石浅滩](../../demos/materials/waterlight-footer/index.html?demo=lagoon)、[暮色狭谷](../../demos/materials/waterlight-footer/index.html?demo=nocturne) | 本库原创迁移，没有对应成片 | 比较低岸与狭谷，切换竖幅和宽幅页脚检查字标与两翼 |

「双栏」让选定的制作路线与原片并排。「单看」适合换字、改构图和看分层。窄屏按原作、反向、正向的次序纵向排列。暂停后可拖动时间，展开「调节画面」可查看常用参数。日景的「双岸浅湾 · 独立布景」使用世界坐标和随机种子摆放岸石。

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

反向单景只需复制 `demo/scenes/` 下的 `daylight-rays/`、`daylight-bloom/`、`daylight-mist/` 或 `astralight/`。白昼从 `drawing.js` 和 `water.js` 入手，星海从 `sea.js` 和 `lights.js` 入手。

工作台使用站点 Arc UI，负责同步时钟和星海导航。独立场景可用 `setPlaying(true)` 恢复动画。正式网页应以可聚焦的真实链接替换示例导航。视频与参考资料只用于对照。
