# Libraries.dev 公开预览对照

对照对象为[组件目录](https://libraries.dev/#components)中九个 Library 页面在 React 平台下的 Preview。基准提交与日期见[素材条目](../../../entries/materials/libraries-dev.json)。桌面 1440 × 950、手机 390 × 844，均以 Edge 观察。原作与本地的示例区使用相同的深色背景和响应式布局。桌面预览内容宽 936 像素，调参面板宽 244 像素。窄屏上目录横向滑动，控件排到舞台下方。

| 原站与本地样例 | 触发与可见响应 | 对照结果 |
| --- | --- | --- |
| [Border beam](https://libraries.dev/beam) · `beam` | Play 后切换 Rotate、Pulse、Glow、Dither 与两种配色，观察光带沿边移动或原位呼吸。 | 提示框、图标、搜索栏与可调卡片使用原组件。 |
| [Thinking orbs](https://libraries.dev/orbs) · `orbs` | 上方九种示例自行播放。下方 Play 后切换任务与两种尺寸，轨迹跟着改变。 | 保留七个公开状态选项。指针引力沿用 macOS 限制，Windows 下可见提示，未在 Mac 实测。 |
| [Gooey](https://libraries.dev/gooey) · `gooey` | 点加号展开菜单，拖动滑块、文件卡、照片，调节背景模糊和对比度。 | 四种手动交互与原型一致，Melt 使用原图。 |
| [Voice](https://libraries.dev/voice) · `voice` | 在 Chat input 与 Mobile 之间切换，模拟音量驱动光带和颗粒。 | 保留手机裁切、输入框和演示文案。 |
| [Voice ring](https://libraries.dev/voice-ring) · `voice-ring` | Play 后切换 Ring、Mono 和四种状态。语音起伏与处理动画分别由输入和状态驱动。 | 四个示例及可调光环使用原绘制逻辑。 |
| [Distortion waves](https://libraries.dev/waves) · `waves` | Confirm 后波纹向上扫过卡片，头像变为勾号。Center 下点 Buy，经过处理态后从图标向外扩散，完成后复位。 | 使用原转场、徽标绘制与计时，支持手动触发和 Play 循环。 |
| [Bot avatars](https://libraries.dev/bots) · `bots` | 指针进入头像时切到工作状态。下方切换外形、两种状态、三种尺寸和两种材质。 | 保留队列、对话、四个大头像和八个可选外形。 |
| [Metal](https://libraries.dev/metal) · `metal` | 切换圆形按钮和文字，开关光晕与相邻反射。 | 保留光照、形变和原光标选项。macOS 光标效果未在 Mac 实测。 |
| [Image](https://libraries.dev/image) · `image` | Play 后在三种效果间切换，调节强度，显现、隐藏和重新生成图片。 | 使用原版着色器及三张照片，随机选图与播放相位随运行变化。 |

## 本地范围

- 保留示例、Playground、可用控件和随选择更新的代码片段。仅展示 React 网页部分，不接入平台切换、使用与安装指南、定价、账号、工作台、付费选项、开发面板、分析脚本及三款模型。移除推广区后，调参面板由剩余控件和舞台最小高度决定。
- 目录仅列出九个样例，与外层样例菜单同步。「调节参数」直达 Playground。预览使用 Inter 与 Roboto Mono 的本地拉丁字形，中文使用系统字体。
- 语音默认使用官网模拟输入。真实麦克风由用户选择并授权，暂停和退出时停止采集。图片显现在 WebGL 不可用时展示原图。
