# 纹理与玻璃渐变 · 20 款表面与 WebGL 工作台 · 复用 Prompt

[结构化条目](../../entries/materials/gradient-studio.json)

请参考 Web Atlas 收录的纹理与玻璃渐变体系为我的页面生成一款 WebGL2 背景渐变。先只问我两件事，一是使用场景（网站首屏、应用界面、卡片或海报），二是是否已有品牌色。拿到回答后，从颜色、形状（线性、径向、网格、丝带）与表面（十种表面纹理如 Clean、Grain、Dither、Halftone、Smoke、Ribbed Glass、Silk、Pixel、Liquid Metal、Thread，或十款玻璃折光如 Reeded、Frosted、Hammered、Block、Prism、Fishscale、Bullseye、Wave、Rain、Crackle）中搭配出四个风格反差明显的方案并标明名称供我挑选，选定后再完整实现。配色请在 OKLab 空间插值，互补色之间保留浅过渡色并把暗区留给文字。优先用单个 WebGL2 片元着色器完成单次绘制，让底层色带连续流动，纹理点阵与玻璃几何单元保持稳定不闪烁，雨痕向下滑落，波纹随相位弯曲。做好高分屏适配、窗口缩放、离屏暂停与减弱动态静帧，交付前截屏自查灰暗断层与文字可读性。

## 制作约束

- 实时工作台需要 WebGL2。浏览器不支持时，仍可查看原图与提示词。
- 两组原作都是静态图。总览动画、玻璃着色器和二十款预设由本库按原图拟合，效果可能随画幅变化。
