# sleepy rabbit 学术版画数理横幅 · 来源与媒体对应

原作媒体保留原始字节与原生分辨率，供个人学习与设计参考。三件原作均配有前端代码复刻，并提供六件跨角色风格样张与三模型迁移对照。

## 帖子索引

| 发布日期（UTC） | 帖子 | 说明 |
| --- | --- | --- |
| 2026-11-23 | [X 帖 `2124830669813817656`](https://x.com/rabiarabbit/status/2124830669813817656) | 两段 `2816 × 1024` 6 秒 30 fps 无声循环超宽幅数学主题动态横幅（Claude 娘《THE CRITICAL LINE》与 GPT 娘《FINITE-TIME BLOWUP》） |
| 2026-12-20 | [X 帖 `2134655649699319923`](https://x.com/RabiaRabbitt/status/2134655649699319923) | `2816 × 1024` 6 秒 60 fps（360 帧）无音轨超宽幅数理动态横幅（GPT 娘《BIRCH & SWINNERTON-DYER》），引用同作者静图《谱平秩等》 |
| 2026-12-20 | [X 帖 `2134544468149932379`](https://x.com/RabiaRabbitt/status/2134544468149932379) | 《BIRCH & SWINNERTON-DYER》引用的同作者静图《谱平秩等》 |

## 媒体与复刻对应

| 作品 id | 原始规格 | 原作媒体路径 | 代码复刻入口 |
| --- | --- | --- | --- |
| `the-critical-line` | MP4 / H.264，2816 × 1024，6s，30 fps，无音轨 | `demo/media/the-critical-line.mp4` | `demo/replicas/the-critical-line/index.html` |
| `finite-time-blowup` | MP4 / H.264，2816 × 1024，6s，30 fps，无音轨 | `demo/media/finite-time-blowup.mp4` | `demo/replicas/finite-time-blowup/index.html` |
| `birch-and-swinnerton-dyer` | MP4 / H.264，2816 × 1024，6s，60 fps（360 帧），无音轨 | `demo/media/birch-and-swinnerton-dyer.mp4` | `demo/replicas/birch-and-swinnerton-dyer/index.html` |

`birch-and-swinnerton-dyer` 原始视频直链为 [g4ipqserTg-96KVL.mp4](https://video.twimg.com/amplify_video/2134655553196707840/vid/avc1/2816x1024/g4ipqserTg-96KVL.mp4?tag=29)。

## 第三作人物位图生成

`demo/replicas/birch-and-swinnerton-dyer/assets/character.png` 为第三作使用的单张独立透明全彩人物位图。制作时以原作 `2816 × 1024` 视频首帧中 `(864, 0)` 处 `1296 × 1024` 的 `target.png` 为参考，以手工逐段描画的 `source/contours.svg` 轮廓稿渲染成的 `guide.png` 为底稿，通过内置 ImageGen 补绘遮挡区域并修复翼后裙料，同时去除图窗、标题、光网与底部阴影，保留透明底全彩人物。轮廓稿中发束主要沿右上侧横向回卷，画面右侧翅膀由腰侧沿右下斜落，翼膜下保留衣料。

在本条目目录运行两步命令生成输入。

```bash
ffmpeg -i demo/media/birch-and-swinnerton-dyer.mp4 -vf crop=1296:1024:864:0 -frames:v 1 source/target.png
magick -background none source/contours.svg source/guide.png
```

`source/contours.svg` 在同目录引用 `target.png`，两张临时 PNG 不入库。

## 跨角色盲测迁移样本

仅基于抽离出的八层学术版画风格规范与角色人设图（零原作参考图盲测），由 **Gemini 4 Neon (High)**、**Codex `gpt-6.2-astra` (`ultra`)** 与 **Codex `gpt-6.2-sol` (`ultra`)** 各自独立实现共 6 件跨角色风格样张。

- `demo/neon/`、`demo/astra/` 与 `demo/sol-gemini/`（Gemini 娘 ×《THE AUXILIARY POINT》，欧氏奥赛几何辅助点、10M 上下文大海捞针与 IMO 35/42 金牌）
- `demo/ds-neon/`、`demo/ds-astra/` 与 `demo/sol-deepseek/`（DeepSeek 娘 ×《THE AHA MOMENT》，DeepSeek-R1 纯强化学习顿悟回溯、MLA 93.3% KV 压缩与开源周）
