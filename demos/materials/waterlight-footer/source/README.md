# Waterlight Footer · 制作资料

原作者公开的是成片、步骤与操作录屏。本库保存原文件，用独立代码搭建场景。各文件的署名和许可见[许可索引](../LICENSES.md)。

| 资料 | 本地位置 | 观察用途 |
| --- | --- | --- |
| [Daylight](https://x.com/putrikarunian/status/2133619347646239157) 与 [Astralight](https://x.com/murasaki54188/status/2134055691195486470) | `demo/media/daylight-{rays,bloom,mist}.mp4`、`demo/media/astralight.mp4` | 10 秒无声对照，日景 720×1018、星海 720×900 |
| [三态画布](https://x.com/putrikarunian/status/2135428177573150853) | `demo/media/daylight-canvas.mp4` | 查看白昼三套设计和页面尺度 |
| [第 1 章](https://x.com/putrikarunian/status/2135428366987825650) | `source/daylight-component.mp4` | 组件与三维空间演示 |
| [第 2 章](https://x.com/putrikarunian/status/2135428378853601392) | 文字说明见[复刻手册](../fidelity.md) | Lunagraph、Claude Code 与参考板的分工 |
| [第 3 章](https://x.com/putrikarunian/status/2135428567647522948) | `demo/media/water-studies.mp4` | 基础水体方向 |
| [第 4 章](https://x.com/putrikarunian/status/2135428586589024272)、[第 5 章](https://x.com/putrikarunian/status/2135428604150550873) | `notes/author-board.jpg`、`notes/author-regions.jpg` | 参考图、区域标注和视觉约束 |
| [第 6 章](https://x.com/putrikarunian/status/2135428806517395958) | `demo/media/daylight-pond.mp4` | 约 64 秒的 DaylightPond 操作录屏。工作台支持画布局部与完整界面两种视图 |
| [第 7 章](https://x.com/putrikarunian/status/2135428826675184017) | `notes/author-stages.jpg` | 光照、色阶、笔触、描线 |
| 本库补充参考 | `source/carp.jpg`、`source/lily.jpg` | 观察鱼鳍与尾柄、花瓣与叶形。渲染不读取照片 |

## 原片与反向场景的对应关系

四段 10 秒、60 fps 的无声视频共 2,400 帧，按原始字节保存。Daylight 从 720×1018 的第 118 行（从 0 开始）取到底部，得到 720×900。对照栏把原片顶部 176 行的静态导航叠回画面顶端。Astralight 使用完整 720×900。三路帧差复测使用裁切后的原片，不叠加导航。荷花鱼池的操作录屏单独展示，不参加四景复测。

反向四景各自保存 HTML、绘制和着色代码，合计约 166 KB（独立验收记录）。日景用 2160px 全景底稿承载三种光影，星海另用字标轮廓、星云、星尘和流星事件表。反向单景不读取对照视频或本目录资料。控制实验、单步帧差图、纵向曲线与源码审计见[反向复刻手册](../fidelity.md#反向复刻)。

## 正向运行依赖与交付预览

正向渲染使用 npm 发布包 `three@0.180.0`。从 `build/` 取 `three.module.min.js`、`three.core.min.js`，从 `examples/jsm/utils/` 取 `BufferGeometryUtils.js`，与包根目录的 `LICENSE` 一并保存到 `vendor/three@0.180.0/`。入口用 import map 指向本地模块。

封面 `previews/materials/waterlight-footer.jpg` 为 1600×1000 昼夜双拼。画廊目录 `previews/materials/waterlight-footer/` 包含 4 张反向场景和 7 张正向场景的 720×900 画布实拍。正向画廊在 DPR 1 下取独立场景第 2 秒。正向用 `?look=pond&paused=1&t=2&phase=4` 并替换 look。素面三图使用 `pool`、`stream`、`cove`。鱼池改稿在同一时间应用 `edit=quiet`。帧差图只用于分析，采样和色阶见复刻手册。

[取用与改稿](../../../../docs/materials/waterlight-footer.md)
