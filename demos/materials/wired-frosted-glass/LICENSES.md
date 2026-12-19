# Wired Frosted Glass 许可与署名索引

[结构化条目](../../../entries/materials/wired-frosted-glass.json)

本条目包含两层公开来源：原作者 Neilson Koerner-Safrata 的开源温室夹丝玻璃演示与仓库，以及博主 Hankz 独立拆解迁移的零依赖原生 WebGL2 实现与 10 份完整 GLSL ES 3.00 着色器源码。

| 来源与组件 | 作者 / 维护者 | 许可状态 | 许可说明与链接 |
| --- | --- | --- | --- |
| `toy-rain-webgpu`（`wire-glass`）原作构想与公开仓库 | Neilson Koerner-Safrata（`@neilsonks` / `neilsonnn`） | 仓库未附 `LICENSE` 文件（按默认版权保留权利；本库不引入其 Three.js/WebGPU 源码与音频文件） | [上游声明与署名](licenses/UPSTREAM-NOTICE.txt) · [GitHub 仓库](https://github.com/neilsonnn/toy-rain-webgpu) · [原作 X 演示](https://x.com/neilsonks/status/2118757539957633115) |
| 原作静态缩略图（`previews/materials/wired-frosted-glass/neilson-wire-glass.jpg`） | Neilson Koerner-Safrata（`@neilsonks`） | 取自 `toy-rain-webgpu` 固定提交 `media/thumbnail.jpg` 原始字节，仅作个人非商业视觉对照 | [上游声明与署名](licenses/UPSTREAM-NOTICE.txt) · [GitHub 仓库](https://github.com/neilsonnn/toy-rain-webgpu/blob/beef681dd175f99607b7ebb5762343880a78bbe3/media/thumbnail.jpg) |
| 10 份原生 WebGL2 GLSL ES 3.00 着色器源码与交互参数调配 | Hankz（`@hkz404`） | 公开教学解析页未另行声明开源协议，本库按个人非商业学习与技术参考归档并完整署名 | [上游声明与署名](licenses/UPSTREAM-NOTICE.txt) · [Hankz 解析页](https://shader02.hkz404.com/lessons/wired-frosted-glass/) |
| 本地交互工作台外围控件与样式 | Web Atlas / Arc UI | MIT / 各依赖开源许可 | [Arc UI 与运行依赖](../../../site/runtime/material-shell-LICENSE.txt) |

- 本仓库仅作个人非商业学习、图形学原理拆解与设计研究用途，保留原作者与解析博主的完整署名与出处。
- 若需将夹丝磨砂玻璃、深度感知模糊或相关迁移植入商业项目，请依据文档与图形学原理自行独立编写着色器，或直接联系相应作者确认授权。
