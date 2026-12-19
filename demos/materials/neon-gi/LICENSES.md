# Neon GI 许可与署名索引

[结构化条目](../../../entries/materials/neon-gi.json)

本条目包含两层公开来源：经典图形学算法原著（交错梯度噪声、2D SDF、无正弦哈希与 ACES 拟合），以及博主 Hankz 在原创教学系列《Shader 案例解析 · NO. 021》公开的完整 2D 霓虹全局光照 GLSL ES 3.00 着色器与原理实验。

| 来源与组件 | 作者 / 维护者 | 许可状态 | 许可说明与链接 |
| --- | --- | --- | --- |
| 《Shader 案例解析 · NO. 021 霓虹全局光照》完整 GLSL ES 3.00 源码与教学场景 | Hankz（`@hkz404`） | 公开教学页未附带独立开源协议文件（按默认版权保留权利）；经核查无公开 GitHub 仓库，本库仅作个人非商业学习与技术参考归档并保留完整署名 | [上游声明与署名](licenses/UPSTREAM-NOTICE.txt) · [Hankz 原课页](https://shader01.hkz404.com/lessons/neon-gi/) |
| Interleaved Gradient Noise（IGN）3 行公式 | Jorge Jimenez（Activision，SIGGRAPH 2014） | 公开图形学论文与演讲算法公式（*Next Generation Post Processing in Call of Duty: Advanced Warfare*） | [上游声明与署名](licenses/UPSTREAM-NOTICE.txt) |
| 2D SDF 距离函数（`sdCircle`、`sdRoundedBox`、`sdCapsule`） | Inigo Quilez | 公开参考实现（通常以 MIT 许可发布于 `iquilezles.org`） | [2D Distance Functions](https://iquilezles.org/articles/distfunctions2d/) |
| 无正弦哈希 `hash21` 与 ACES Filmic 拟合曲线 | Dave Hoskins（`4djSRW`）/ Krzysztof Narkowicz（2016） | MIT 许可 / 公开拟合公式 | [上游声明与署名](licenses/UPSTREAM-NOTICE.txt) |
| 本地交互工作台外围控件与样式 | Web Atlas / Arc UI | MIT / 各依赖开源许可 | [Arc UI 与运行依赖](../../../site/runtime/material-shell-LICENSE.txt) |

- 本仓库仅作个人非商业学习、图形学原理拆解与设计研究用途，完整保留博主 Hankz 与相关算法原作者的署名与出处。
- 若需将 2D 多光源 Ray Marching 全局光照或交错梯度抖动方案用于商业项目，请依据图形学原理自行独立编写场景与着色器，或直接联系作者确认授权。
