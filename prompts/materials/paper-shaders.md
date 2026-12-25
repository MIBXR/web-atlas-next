# Paper Shaders · 零依赖 WebGL2 着色器库 · 复用 Prompt

[结构化条目](../../entries/materials/paper-shaders.json)

在网页项目中使用固定版本的 Paper Shaders（@paper-design/shaders@0.0.84 或 @paper-design/shaders-react@0.0.84，Apache-2.0），按场景从全部 30 个 WebGL2 着色器中选择合适效果（如 MeshGradient、GrainGradient、Dithering、PulsingBorder、LiquidMetal、PaperTexture、HalftoneCmyk 或 FlutedGlass）。先读取 demos/materials/paper-shaders/ 中对应着色器的官方预设与参数范围；核心正文与交互控件保留在真实 DOM 中，仅将着色器作为背景、材质层或图形遮罩。静态纹理直接将 speed 设为 0 以关闭持续 rAF；动态画布按容器大小设置合理的 maxPixelCount 与 minPixelRatio，并保留 WebGL2 不可用时的静态后备。若作为着色器库或工具二次分发，保留随附的 LICENSE 与 NOTICE 文件。

## 制作约束

- 底层依赖 WebGL2 上下文；浏览器不支持 WebGL2 时演示页原位展示静态预览图与重试入口。
- 上游当前处于 0.0.x 阶段，本条目锁定 0.0.84 与完整提交 6a745ab；生产项目应锁定精确版本号。
- 遵循 Apache-2.0 许可：在终端产品中使用无需强制署名；若作为着色器库、插件或工具二次分发源码，须保留随附 LICENSE 与 NOTICE。
- 本地化保存的 Matter 字体与示例品牌 SVG 仅作官网复刻学习参考，不随开源软件代码授予商标或商用字体许可。
