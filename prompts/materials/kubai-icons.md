# Kubai Icons · 三风格动态 SVG 图标库 · 复用 Prompt

[结构化条目](../../entries/materials/kubai-icons.json)

使用固定版本 kubai-icons@0.28.0 为当前界面挑选并接入功能图标。先根据使用位置（展示型卡片选分层、16–24 px 紧凑控件选双色、与文字并排的工具栏选线性）固定单一风格与尺寸，通过单图标 ES 模块（如 kubai-icons/icons/<name>、kubai-icons/duotone/icons/<name> 或 kubai-icons/line/icons/<name>）按需引入。使用 createIcon 或 <kubai-icon> 挂载时，将 trigger 设为 'parent'（配合宿主 data-kubai-trigger）或 'auto' 以扩展交互热区；确保按钮与链接保留可读文本或 aria-label，避免用纯装饰动效替代状态提示；组件卸载时调用 icon.kubai.destroy() 解绑监听，并核对鼠标悬停、键盘 focus-visible、触控轻点及减弱动态模式下的表现。

## 制作约束

- 5,430 项总数按分层（3,166）、双色（814）、线性（1,450）各自独立计项，包含带角标及关闭斜线的语义变体。
- 下载的独立 SVG 与集合拼版仅保留当前配色和静态外观，悬停形变与键盘聚焦反馈需要 JavaScript 运行时驱动；且动态交互会自动遵循 prefers-reduced-motion。
- 本地试用的「我的集合」仅保存在当前浏览器的 localStorage 中；在 1× 标准屏上，建议线性图标以 24 px 显示、分层图标不低于 20 px，并避免在父容器施加亚像素级 transform。
