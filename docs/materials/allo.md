# Allo · 三轴亲和无衬线可变字体

**Allo** 是由 Josh Puckett 创作的免费开源三轴可变无衬线字体家族（收录固定版本 `v1.2.5`，提交 `966975b4ea954dcdbb8eabd15e4fbfa313433775`，SIL OFL 1.1）。它在 Inter 4.2 的基础上重绘全部字形，并在字重与光学尺寸之外加入了圆角轴 `ROND`，让同一套字体可以从锐利中性（`ROND 0`）平滑过渡到亲和界面（`ROND 50`）与圆润标题（`ROND 100`）。

## 样张四个试排场景

本素材的交互样张（`demos/materials/allo/index.html`）按实际选型与使用任务拆分为 4 个独立视图，底部折叠代码区会随当前视图与参数实时同步：

1. **三轴与体积（`?preset=axes`）**：在问候墙上直接编辑文字，可切换彩色与单色。拖动旋钮或用方向键调整字号和三条轴，金额样张同步展示 `wght`、`ROND`（0 锐利 / 50 亲和 / 100 圆润）与 `opsz`（自动 / Small 9 / Text 14 / Display 32）的影响，并列对比 **完整三轴**（`AlloVariable.woff2`，931 KB）与 **轻量 Friendly 版**（`AlloVariableFriendly.woff2`，376 KB，体积直降 60%、圆角锁定 50）。
2. **字重与真斜体（`?preset=oblique`）**：100 Thin 至 900 Black 九行并排对照表，左侧为正体、右侧为独立绘制的 9° 真斜体（调用 9 个真实静态 `Allo-*Oblique.woff2`），支持自定义对照短语、字号调节与点击任意行提取对应 `@font-face`。
3. **细节特性对照（`?preset=features`）**：九行 OpenType 开关对照，覆盖 `ss01`（单层 `a`）、`ss02`（防混淆 `I / l / 1 / 0`）、`ss03`（开口 `4 / 6 / 9`）、`ss04`（断杠 `$ ¢`）、`ss05`（`ROND 0` 下恒定圆点）、`tnum`（等宽金额对齐）、`frac`（自动分数）、`clig`（输入自动变箭头）与 `calt`（大写/数字旁抬升标点）；点击任一行即可开关并实时更新顶部组合预览与 CSS。
4. **内置符号与多语（`?preset=symbols`）**：按键盘按键、界面图标、货币与数学分类的点击复制符号画廊，并列展示西欧/东欧拉丁、越南语、西里尔语以及中文系统字体回退混排效果。

## 收录文件

本素材在 `demos/materials/allo/fonts/` 保存官方 `v1.2.5` 原始字节 Web 字体与许可原文：

- `AlloVariable.woff2`（953,628 字节 / 931 KB）：完整三轴（`wght`、`ROND`、`opsz`）可变字体；
- `AlloVariableFriendly.woff2`（385,428 字节 / 376 KB）：将 `ROND` 固定在默认 `50` 的轻量双轴版本，适合不需要运行时切换圆角、重视首屏加载体积的产品界面；
- `Allo-ThinOblique.woff2` 至 `Allo-BlackOblique.woff2`（共 9 个字重，单个约 71–86 KB）：独立绘制的 9° 真斜体；
- [fonts/OFL.txt](../../demos/materials/allo/fonts/OFL.txt)：SIL Open Font License 1.1 原文。

## 三轴与斜体用法

| 轴 / 形态 | 标签 | 范围与默认值 | 设计作用 |
| --- | --- | --- | --- |
| 字重 | `wght` | `100`–`900`，默认 `400` | Thin 到 Black 连续调节 |
| 圆角 | `ROND` | `0`–`100`，默认 `50` | `0` 锐利、`50` 亲和、`100` 圆润；`ROND < 50` 时点号与逗号头为方形，达到 `50` 变为圆形 |
| 光学尺寸 | `opsz` | `9`–`32`，默认 `14` | 浏览器默认自动跟随字号；`32`（Display）收紧字距并增强光学修正，`9`（Small）放宽字距 |
| 真斜体 | 9 个静态 WOFF2 | `100`–`900`，固定 `9°` | 非机械倾斜，需通过 `font-style: italic` 搭配对应字重的 `@font-face` 引入，并设置 `font-synthesis: none` |

## OpenType 特性速查

- **默认开启**：`liga`（`tt`/`ff`/`tf`/`ft` 共享横笔）、`calt`（大写字母与数字旁自动抬升括号、方括号与冒号）、`clig`（带空格或边界时将 `->`、`=>`、`<->` 等自动合字为箭头，代码场景可用 `"clig" 0` 关闭）。
- **风格与字形集**：`ss01` 单层 `a`、`ss02` 防混淆 `I / l / 1 / 0`（带衬线 `I`、带尾 `l`、带底脚 `1`、斜线 `0`，也可由 `cv01`–`cv04` 单独开关）、`ss03` 开口 `4 / 6 / 9`、`ss04` 断杠 `$`/`¢`、`ss05` 在任意圆角值下保持圆点、`cv05` 带点 `0`。
- **数字与排版**：`tnum` 等宽表格数字、`frac` 自动分数、`sups`/`subs` 上下标、`case` 大写标点对齐、`locl` 保加利亚/塞尔维亚/马其顿西里尔本地字形。

## 适用边界与关联条目

- 覆盖 78 种拉丁与西里尔语系语言，共 1,023 个字形 / 702 个字符，内置键盘按键（`⌘ ⌥ ⇧ ⌃ ⎋ ⇥ ⌫ ⌦ ⏎ ␣ ⌕`）与界面符号；**不包含汉字**，中文界面须显式配置中文字体回退（如 `"Allo", "PingFang SC", "Microsoft YaHei", sans-serif`）并核对混排行高。
- 查看同一字体的官方交互样张与分步子集定制器案例：[Allo 官网样张](../../entries/cases/allo-site.json) 与 [Allo Configure 子集定制器](../../entries/cases/allo-configure.json)。
