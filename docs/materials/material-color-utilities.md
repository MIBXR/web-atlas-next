# Material Color Utilities · HCT 动态配色引擎

[来源、版本、许可与使用边界](../../entries/materials/material-color-utilities.json)

[打开花卉图鉴](../../demos/materials/material-color-utilities/index.html) · [Google 上游源码](https://github.com/material-foundation/material-color-utilities/tree/eeaf82b8e11bf20f6d8da7c76336575b69e79e01/typescript) · [许可索引](../../demos/materials/material-color-utilities/LICENSES.md)

如果说 [Radix Colors](radix-colors.md) 代表“由设计师人工精调好 12 阶固定槽位、开箱按号取色”的路线，Google 的 `@material/material-color-utilities@0.4.0` 则走的是另一条彻底工程化的路线：**以感知色彩空间 HCT 为数学基底，从任意一枚品牌源色或一张图像出发，在运行时实时推导成套带无障碍对比度保障的语义角色色**。它正是 Android Material You 与 Material Design 3 动态主题背后的核心引擎。

## 色彩架构与设计逻辑

### HCT 感知色彩空间与对比度数学保证

传统 HSL/HSV 最大的痛点在于“名义亮度相同、人眼感知亮度却天差地别”（例如纯黄远比纯蓝刺眼），导致换一个品牌色相就得重新手工核验所有文字可读性。Google 为此组合出了 **HCT** 模型：

- **Hue（色相，0°–360°）与 Chroma（彩度）**取自 **CAM16** 色貌模型，能更贴近人眼在真实观看环境下的色彩鲜艳度感受；当目标彩度超出当前色相与明度的 sRGB 色域上限时，`HctSolver` 会自动收束彩度而严格保住明度。
- **Tone（明度，0–100）**等价于 **CIE L\*a\*b\*** 中的感知亮度 `L*`，与决定 WCAG 对比度的相对亮度 `Y` 存在确定的单调映射。

这带来了一条极其优雅的工程特性：**无论色相与彩度如何变化，只要两个角色的 HCT `Tone` 差值足够大，就能从数学上保证无障碍对比度下限**——上游源码明确约定，`ΔTone ≥ 40` 可保证对比率 `≥ 3.0:1`，`ΔTone ≥ 50` 可保证对比率 `≥ 4.5:1`。

### 同一枚源色，四套动态配色方案

输入同一枚源色后，Material Color Utilities 并不会原封不动地把源色直接涂成主按钮，而是将其拆解为 HCT 种子，交由不同的 `DynamicScheme` 算法重排主色、辅助色、第三色与中性表面的色相及彩度。本演示以库默认的 `2021` 规范调用四套代表构造器：

| 方案 | 上游构造器 | 算法机制（2021 规范） | 花卉图鉴中的观察重点 |
| --- | --- | --- | --- |
| 表现 | `SchemeExpressive` | 刻意脱离源色：主色相固定旋转 `+240°`（彩度 40），辅助/第三色按分段表旋转，中性表面偏转 `+15°` | 选用默认草绿 `#6B9221`，看主花瓣与主按钮如何跳脱成玫红，与左右绿系辅花形成意外而和谐的撞色 |
| 柔和 | `SchemeTonalSpot` | Android 12/13 Material You 默认方案：主色保留源色相（彩度 36）、辅助色同源低彩（16）、第三色旋转 `+60°`（24） | 切回草绿同色系，观察适度克制的彩度如何让主按钮从温和表面中自然浮现 |
| 鲜明 | `SchemeVibrant` | 将主色目标彩度拉高至 `200`（按当前明度贴合 sRGB 色域上限），辅/第三色小幅分段旋转，中性表面着色略强 | 对比主操作按钮与中央花朵在高饱和下的张力，以及文字前景如何自动保底清晰度 |
| 单色 | `SchemeMonochrome` | 全系彩度归零，仅通过明度差（浅色主色 Tone 0 对容器 Tone 25；深色主色 Tone 100 对容器 Tone 85）组织层级 | 检验剥离全部色彩情绪后，花瓣、容器、收藏选中态与正文层级是否依然一眼可辨 |

### 对比度曲线（`-1.0` 至 `+1.0`）

每个动态角色在 `ColorSpec` 中都绑定了一条 `ContrastCurve(low, normal, medium, high)`，分别对应 `contrastLevel` 为 `-1.0`（低）、`0.0`（标准）、`0.5`（中）和 `+1.0`（高）四个节点，并在区间内线性插值。例如主色上文字 `onPrimary` 的目标对比度曲线横跨 `4.5 / 7 / 11 / 21`。

需要注意：`contrastLevel` 是驱动整套角色协同拉开或收拢明度差的**算法级别参数**，并非实测 WCAG 比率本身。调节它时，背景容器、表面阶梯与前景文字会联动重算，而非只粗暴拉高文字黑白度。

### 本地图片量化取色（Celebi + Score）

「图片取色」全程在浏览器本地完成，不会上传任何图像文件。具体管线如下：

1. **离屏缩放与过滤**：页面先用 `<canvas>` 将选中的 PNG/JPEG/WebP 图片等比缩至最长边不超过 `160px`，读取像素数组并校验是否包含完全不透明像素（`alpha === 255`）；官方 `sourceColorFromImageBytes` 同样会跳过所有非完全不透明像素。
2. **Celebi 量化**：调用 `QuantizerCelebi.quantize(pixels, 128)`，先由 Wu 方差最小化量化器生成稳定初始聚类中心，再交由 WSMeans（加权平方均值 K-Means）收敛至最多 128 种代表色，避免传统随机 K-Means 产生的浑浊结果。
3. **Score 适宜度排序**：`Score.score` 以 30° 邻域色相占比（权重 `0.7`）与接近目标彩度 `48` 的程度（高于目标权重 `0.3`、低于目标 `0.1`）综合打分，剔除彩度 `< 5.0` 或邻域占比 `≤ 1%` 的不适色，并按色相间距去重。若整张图均为低彩度灰白（无一候选过筛），上游会安全回退到 Google 蓝 `#4285F4`。

## 交互试色与核心观察

本演示遵循 Material 3 视觉与组件规范，直接用当前实时算出的 30 项动态角色色驱动整座花卉图鉴页面：

- **花卉图鉴舞台**：点击「下一朵」在波斯菊、雏菊与银莲花三幅矢量标本间轮换——中央主花取 `primary` 与 `primary-container`，左右辅花与叶片分别取 `secondary` 与 `tertiary`，茎干取 `on-primary-container`。点击书签按钮可在当前会话中切换收藏，观察控件从 `secondary-container` 圆形切至 `tertiary-container` 圆角矩形的形态与色彩反馈。
- **源色与 HCT 实时读数**：支持原生取色器、手输 6 位 HEX、7 枚预设种子色以及本地「图片取色」；下方三张读数卡同步显示当前源色的 `H / C / T` 数值，方便建立“输入色与算法输出色相/彩度差异”的直觉。
- **M3 Expressive 居中双向对比度滑块**：对比度控件采用 Material 3 Expressive 的居中双向滑块样式，从正中标准值 `0.0` 向左（低对比至 `-1.0`）或向右（高对比至 `+1.0`）展开有色填充，并附带端点/中点刻度与一键「恢复标准」按钮。切换浅/深主题后左右拖动，能清楚看到按钮底色、前景字与表面容器层级的联动变化。
- **成对角色色板与 30 项变量导出**：底部呈现 `primary`、`secondary`、`tertiary`、`error` 四组共 16 个核心角色色块（每组含底色、上文字、容器、容器上文字），点击即可复制 HEX（剪贴板受限时自动在底部提供只读选取框）。点击「导出深浅色 CSS」则一次性写出 `:root` 与 `[data-theme="dark"]` 各 **30 个**完整变量——除 16 个核心色外，还包含 5 级 `surface-container-*`、`surface` / `surface-dim` / `surface-bright`、`on-surface` / `on-surface-variant`、`outline` / `outline-variant` 与 `inverse-surface` / `inverse-on-surface`。

## 工程接入、模块还原与许可

将导出的 CSS 引入页面后，核心准则是**始终按成对角色组合使用**（背景配对应的 `on-*` 前景），才能完整继承 HCT 的对比度保证：

```css
.action-primary {
  background: var(--primary);
  color: var(--on-primary);
}

.highlight-card {
  background: var(--primary-container);
  color: var(--on-primary-container);
}

.sheet {
  background: var(--surface-container-high);
  color: var(--on-surface);
  border: 1px solid var(--outline-variant);
}
```

### 本地文件、模块映射与还原方式

- [入口页面](../../demos/materials/material-color-utilities/index.html)：内置 `<script type="importmap">`，用于补齐上游 ESM 中两处省略 `.js` 后缀的内部模块路径（`dynamic_scheme` 与 `dynamic_color`），让浏览器无需打包器即可直接运行官方模块。
- [交互脚本](../../demos/materials/material-color-utilities/demo/app.js)：`seeds` 定义 7 枚预设源色，`variants` 映射四个 `Scheme*` 构造器，`makeTheme` 同步计算深浅两组 30 项角色色，`syncContrast` 驱动 M3 Expressive 居中双向滑块，`draw` 将角色色实时绑定到花卉 SVG。
- [样式表](../../demos/materials/material-color-utilities/demo/style.css)：定义花卉图鉴排版、居中双向滑块轨道与 16 格角色色卡样式。
- **运行库还原**：如需重新整理 `vendor/material-color-utilities@0.4.0/`，可从[上游 npm 完整发布包](../../demos/materials/material-color-utilities/source/material-color-utilities-0.4.0.tgz)的 `package/` 目录中按原相对路径提取运行模块（不含 `utils/test_utils.js`）及 `LICENSE` 原文放入运行目录。
- [许可索引](../../demos/materials/material-color-utilities/LICENSES.md)：Material Color Utilities 由 Google LLC 按 Apache License 2.0 许可分发，运行目录保留完整许可原文。
