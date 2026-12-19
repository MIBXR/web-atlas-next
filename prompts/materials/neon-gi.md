# Neon GI · 2D 霓虹多光源全局光照 WebGL2 着色器 · 复用 Prompt

[结构化条目](../../entries/materials/neon-gi.json)

使用零依赖原生 WebGL2 搭建单 Pass 2D 多光源霓虹全局光照（Global Illumination）着色器，参考 demos/materials/neon-gi/demo/shaders/neon-gi.frag.glsl 与 fullscreen.vert.glsl。通过 gl_VertexID 生成零 VBO 全屏三角形；在片元中分别构建障碍距离场 mapWalls(p)（圆角矩形与圆形立柱）与光源距离场 mapLights(p, t)（返回 vec4(dist, rgb) 统一封装圆球与胶囊长条灯管）；编写 36 步球面追踪函数 traceNeon(ro, rd, t)，每步按安全步长 min(dw, dl.x) 前进，命中 dl.x < 0.004 按平方距离衰减返回彩光，命中 dw < 0.002 归零截断，超距 3.2 早停；外层 sampleGI(p, t) 向四周 360° 发射 6–64 条射线累加求平均并乘以曝光系数，并用 3 行 Jorge Jimenez 交错梯度噪声 ign(gl_FragCoord.xy) 错开相邻像素起步角以彻底消除低采样放射状条纹；合成阶段用 safeRayOrigin(p, dWall) 将墙皮采样点沿法线外推至 0.004 避开自遮挡，乘以工业地砖 floorAlbedo、叠加 0.18 体积辉晕与受真实辐射度染亮的墙棱倒角和白热灯芯，最后经 ACES Filmic 与 1/1.45 伽马校正输出。保留 WebGL2 不可用时的可读后备，并在离屏、隐藏或 prefers-reduced-motion 时停止持续动画循环。注意上游 Hankz shader01 教学页未声明开源商业许可，仅限个人非商业学习与参考，商用须自行独立实现或另行获权。

## 制作约束

- 实时渲染依赖浏览器 WebGL2；全程采用全屏三角形单 Pass 渲染，无需浮点 FBO 扩展，WebGL2 不可用时显示静态后备提示且仍可查阅完整源码。
- 依据仓库收录边界，不收录原课页中的 Remotion 30fps 双画幅配音教学视频与时间轴播放器，将完整原理解析与 GPU 实拍对照整理为中文图文文档 docs/materials/neon-gi.md。
- 聚焦 2D 霓虹全局光照本体：原课页打包脚本末尾因片尾预告附带的 527 行 NO.022《镭射闪卡与光盘衍射》着色器与本效果无关，已明确剔除并在 fidelity.md 记录取舍。
- 经核查 github.com/hkz404 公开仓库列表，shader01 系列未托管公开 GitHub 仓库且课页未附独立 LICENSE 文件，本库仅作个人非商业学习与技术参考归档并保留完整署名。
