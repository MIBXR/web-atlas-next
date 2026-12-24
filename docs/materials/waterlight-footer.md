# 046 · 光水与星海浸字页脚

[打开工作台](../../demos/materials/waterlight-footer/index.html) · [双路线复刻手册与实测](../../demos/materials/waterlight-footer/fidelity.md) · [许可与署名](../../demos/materials/waterlight-footer/LICENSES.md)

光柱、柔光、水彩来自 Putri Karunia 的 Daylight，星海来自 Murasaki 紫的 Astralight。选任一景，左侧是原片，中间是按成片反推的代码，右侧是从空间和光色开始制作的画面。窄屏按相同次序上下排列。

## 怎样看出两条路线的差别

1. 选「柔光」，暂停并将同步时间拖到 2 秒。看正向栏左岸的石头，依次选择「光照」「色阶」「笔触」「描线」。第二步看亮面轮廓，第三步看细碎亮斑如何连成片，第四步看水波之间的冷色边线。
2. 切到「星海」，从「空间」看到「流星」。这套步骤由本库推演。播放后跟住一颗空心四芒星，观察它经过字标和水线时的亮度和尾迹。
3. 想与原片放大比较时选「双栏」，在反向和正向之间切换。想独立改稿时选「单看 → 正向制作 → 宽幅页脚」。正向的场景迁移、环绕、俯仰、光源、笔触只作用于右栏。下方的字标、导航和水面参数可同时作用于两种实现。重置保留当前观看方式。

## 如何迁移到新页面

| 目标 | 可直接试的设置 | 看哪里 |
| --- | --- | --- |
| 狭窄而有纵深的溪谷 | 光柱 → 狭谷水道，向侧面转动相机 | 两岸前后遮挡改变，中央仍看得见远处水道 |
| 横向留白更多的品牌页脚 | 柔光 → 开阔浅滩，改字并移动太阳 | 岸线降低，字脚被波纹切过，长字标两端留有余量 |
| 安静的浅色页尾 | 水彩，减小波浪和墨线，降低流速 | 米白亮面与淡青水面仍分得开 |
| 夜间的星河场景 | 星海 → 斜向星带或远眺星云，调整星光方位 | 云带的方向或尺度改变，流星经过水面后仍沿原方向下落 |

自定义字标使用本机衬线字体，字宽和笔画随环境改变。默认字标使用矢量轮廓。导航是构图示例，接入实际页面时用可聚焦的链接替换。

## 取用文件

以 `demos/materials/waterlight-footer/` 为基准，保留相对目录，用 HTTP 服务访问。无需连接 CDN。

| 需要的能力 | 复制范围与修改入口 |
| --- | --- |
| 正向制作 | `demo/scenes/forward/` 和 `vendor/three@0.180.0/`。入口 `forward/index.html?look=rays`，也可选 `bloom`、`mist` 或 `astralight` |
| 改空间和光影 | `forward/world.js` 管镜头与渲染顺序，`rocks.js` 管岸石位置和尺寸，`shaders.js` 管光水、滤镜和轮廓，`galaxy.js` 管分层投影、星云和流星，`type.js` 管字形 |
| 反向复刻 | 单独复制 `demo/scenes/` 下的 `daylight-rays/`、`daylight-bloom/`、`daylight-mist/` 或 `astralight/`。白昼从 `drawing.js` 的岩岸和 `water.js` 的波纹入手，星海从 `sea.js` 的星云和 `lights.js` 的光迹入手 |
| 三路工作台 | 使用条目入口和站点的 Arc UI 运行文件。`demo/media/` 只为原作栏提供视频。两种制作路线都可以脱离视频单独运行 |

独立场景可用 `?paused=1&t=2` 固定到第 2 秒。正向入口另支持 `phase=1…4` 和 `composition=original|channel|open`。例如在载入正向场景的同源 iframe 上切换机位和笔触：

```js
const scene = document.querySelector('#forward-frame').contentWindow.__remake;
scene.setPlaying(false);
scene.setTime(2);
scene.setConfig({ word: 'Estuary', composition: 'open', angle: -4, sun: 0.22, brush: 1.6, phase: '3' });
```

在工作台中，播放时间和参数由外层管理。独立嵌入时可用 `setPlaying(true)` 恢复内部时钟。共有参数包括 `word`、`line`、`waves`、`light`、`ink` 和 `quality`。星海导航由工作台叠加。
