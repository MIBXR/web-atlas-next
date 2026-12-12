# Libraries.dev 网页预览源码

上游提交、许可范围和原始入口见[素材条目](../../../../entries/materials/libraries-dev.json)。每个 `upstream/<包名>/src/` 对应同一提交下 `packages/<包名>/src/` 的 Web 源文件。预览以这些源文件为构建输入。

| 官网 Preview | 源码版本 | 本地预览入口 |
| --- | --- | --- |
| [流光边框](https://libraries.dev/beam) | `border-beam@1.6.0` | [beam.tsx](preview/beam.tsx) |
| [思考球](https://libraries.dev/orbs) | `thinking-orbs@0.3.2` | [orbs.tsx](preview/orbs.tsx) |
| [液态菜单与拖拽](https://libraries.dev/gooey) | `liquid-gooey@0.2.2` | [gooey.tsx](preview/gooey.tsx) |
| [语音光带](https://libraries.dev/voice) | `voice-glow@0.5.0` | [voice.tsx](preview/voice.tsx) |
| [语音光环](https://libraries.dev/voice-ring) | `voice-ring@0.2.0` | [voice-ring.tsx](preview/voice-ring.tsx) |
| [波纹转场](https://libraries.dev/waves) | `distortion-waves@0.1.0` | [distortion-waves.tsx](preview/distortion-waves.tsx) |
| [助手头像](https://libraries.dev/bots) | `bot-avatars@0.2.2` | [avatars.tsx](preview/avatars.tsx) |
| [液态金属](https://libraries.dev/metal) | `metal-fx@2.0.11` | [metal.tsx](preview/metal.tsx) |
| [图片逐步显现](https://libraries.dev/image) | `img-fx@0.5.2` | [image.tsx](preview/image.tsx) |

## 文件对应

- [main.tsx](preview/main.tsx) 挂载选中的 React 页面，处理本地目录、样例 URL 及宿主同步。
- `preview/` 对应 `sites/home/src/` 的九个公开示例入口。`preview/examples/` 保存示例控件及公共逻辑。Gooey 的四个原型取自 `studio/gooey.tsx` 在公开页面使用的分支。波纹示例取自 `distortion-waves/Components.tsx` 的转账与积分卡片，以及 `Desktop.tsx` 的按钮动画。
- [playground.css](../demo/playground.css) 和 [examples.css](../demo/examples.css) 取自官网 `public/assets/` 的站点、调参、示例样式及各页局部样式。[demo.css](../demo/demo.css) 处理本地入口和各样例舞台尺寸。
- `../assets/icons/` 和 `../assets/wave-components/` 对应官网 `public/assets/` 下的同名目录。`../assets/images/` 保存 `public/images/` 的两张融合照片与三张显现照片。字体与第三方声明见[许可索引](../LICENSES.md)。

## 重建

在仓库外的临时目录复制整个 `libraries-dev/`，进入副本的 `source/` 运行 `npm ci` 和 `npm run build`。将输出的 `vendor/` 与 `licenses/` 同步到素材目录。构建脚本以本地包源码和锁定的 React、Three.js、Paper Shaders 为输入。站点直接加载构建好的浏览器模块。
