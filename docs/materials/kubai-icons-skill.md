# Kubai Icons Skill · 统一风格动态图标绘制工作流

[来源、版本、许可与使用边界](../../entries/materials/kubai-icons-skill.json)

[结构化条目](../../entries/materials/kubai-icons-skill.json) · [配套动态图标库](kubai-icons.md) · [官方 v3.2.2 发布页](https://github.com/kubai087/kubai-icons/releases/tag/v3.2.2)

Kubai Icons Skill 是与 [Kubai Icons](kubai-icons.md) 同源的 Agent 图标设计技能包（本库归档官方 `v3.2.2` 发布快照）。当现有 5,430 个图标仍覆盖不到产品的专属动作时，它能让编码 Agent 在同一套视觉语法下稳定地补画新图标——无论是带悬停形变的动态组件，还是可直接拖入 Figma 与原生应用的静态 SVG。

## 定位与核心方法

让大模型直接手写 SVG 图标，常见痛点是比例忽大忽小、圆角与描边不统一、小尺寸下细节糊成一团。Kubai Icons Skill 用工程化闭环化解了这一问题：它把配色推导、外描边遮罩、投影与插值动画全部沉淀进现成引擎，要求 Agent **复用引擎、对照范例、跑图自检**，而不是从零捏造图形。

每画完一个图标，Agent 都要在无头 Chrome 中把新图标与既有范例并排渲染，先清空脚本自动量化的几何告警，再亲眼审视多尺寸、多色板与悬停中间帧截图，直到视觉重心、清晰度和动作收尾全部过关。上游建议搭配具备较强读图与几何推理能力的多模态模型执行这套流程。

## 三套风格体系与目录分工

发布包内将三种风格各自整理为独立闭环，均自带硬性规范、几何与动效引擎、源码范例、无头自检脚本及静态导出脚本。双色面性与线性两套子目录也可以单独作为 `kubai-duotone` 与 `kubai-line` 技能安装。

| 风格 | 入口与规范文档 | 引擎与范例规模 | 核心视觉与动效约束 | 适用场景 |
| --- | --- | --- | --- | --- |
| 分层动态（默认，v3.2.2） | 根目录 [SKILL.md](../../demos/materials/kubai-icons-skill/SKILL.md) 与 [PROMPT.md](../../demos/materials/kubai-icons-skill/PROMPT.md) | `src/engine.js` + `src/icons.js`（66 个中文命名范例，本地 `index.html` 可切 7 套色板预览） | `0 -2 31 29` 画布与 4 套 keyline；后片/白色内容/前片分层与 1 单位外描边；单主色通道推导；460 ms 双关键帧插值。 | 网页功能入口、卡片主视觉等需要层次与质感的 24–96 px 场景。 |
| 双色面性（`kubai-duotone` v2.3.1） | [styles/duotone/SKILL.md](../../demos/materials/kubai-icons-skill/styles/duotone/SKILL.md) 与 `GUIDE.md` | `kit.mjs`、`motion.mjs` + `icons.mjs`（814 个英文范例，含 48 个角标与关闭斜线变体） | 16 网格实心结构，浅色主体与品牌主色点缀直接相接；部件间隙严格控制在 1 单位；新建/完成/关闭统一走角标规则。 | 导航、按钮、列表项与标签页等 16–48 px 界面小控件。 |
| 线性（`kubai-line` v2.2.1） | [styles/line/SKILL.md](../../demos/materials/kubai-icons-skill/styles/line/SKILL.md) 与 `GUIDE.md` | `kit.mjs`、`smooth.mjs`、`parts.mjs`、`tidy.mjs` 等 + `icons.mjs` / `set/`（1,450 个英文范例，附 `CATALOG.md`） | 24 网格圆润线条，线宽 0.5–3 随字重调节；常规线宽下直线落整像素并按光学中心摆放；一份绘制产出描边、双色、填充、浅填充四变体。 | 与文字并排的工具栏、下拉菜单、表单控件等 16–32 px 场景。 |

## 典型工作流与需求写法

启动绘制前，建议先在 [Kubai Icons 图标库](kubai-icons.md) 中检索同义词与角标组合，确无现成方案再交给 Agent。向 Agent 提需求时，把**业务语境、相邻图标规格、物体隐喻、悬停动作与交付形态**交代清楚，能显著减少返工。例如：

> 请为阅读器工具栏补画一个「稍后处理」图标，与旁边 24 px、线宽 1.5 的线性图标并排显示。以折角书页搭配角落小钟表达待办语义，悬停时让表针轻拨一格；请同时交付静态 SVG 与带悬停动效的版本，并在 24 px 下对照现有图标复核。

Agent 接手后会依次推进五个阶段：

1. **定风格与交付形态**：依据界面密度锁定单一风格，并确认需要动态运行时代码、独立静态 SVG 还是两者兼备。
2. **建独立工作副本**：将所选风格的引擎、画廊与自检脚本复制到项目目录内操作，保留每个文件顶部的版权声明；规范文档（`PROMPT.md`、`SKILL.md`、`GUIDE.md`）留在技能目录，不随产品代码复制。
3. **效仿同类范例编写**：先阅读结构最接近的 1–2 个源码范例（例如翻开类参考信封与日历、旋转类参考齿轮与星标），按固定数据结构补写几何定义与悬停关键帧。
4. **多轮自检与目视修整**：运行对应风格的自检脚本，根据 `findings.md` 逐项修掉越界、细缝、尖角毛刺、穿刺端点或跳帧问题，再对照截图把新图标与既有范例放在同一尺寸下做视觉微调。
5. **导出与实景校验**：需要静态资源时调用各风格 `export.mjs` 指定色板、主色、线宽或变体输出独立 `.svg`；需要动效时接入对应运行时，放回真实控件核对悬停与焦点反馈。

## 自动化自检与质量验收

所有检查脚本均在无头 Chrome 中静默运行，不会弹出可见窗口或干扰用户浏览器。运行环境需要 Node.js 18 及以上版本与本机 Chrome（可用环境变量 `CHROME` 指定浏览器路径）；使用线性风格的自检与预览脚本前，还需在工作副本目录安装 `esbuild`。

以分层动态风格的 [scripts/check.mjs](../../demos/materials/kubai-icons-skill/scripts/check.mjs) 为例，脚本会结合 `scripts/measure.js` 自动检测动作跳帧、收尾急停、尺寸居中、描边露头、细缝、尖角毛刺与背景无描边边缘，并将结果汇总到 `findings.md`，同时输出静止、悬停、分帧、24/28 px 小图以及七套色板对照表。本条目画廊展示的两张官方样张即由以下命令在工作副本根目录生成：

```sh
node scripts/check.mjs --only 文件夹,邮件,日历,相机,锁,通知 --scale 2 --out review
```

双色与线性风格同样具备独立的 `check.mjs` 与 `export.mjs`（线性风格额外支持 `--changed` 增量检查及 `preview.mjs` 四变体并排预览），具体参数可直接查阅各自目录下的 `SKILL.md`。

## 安装方式与许可边界

从 [v3.2.2 发布页](https://github.com/kubai087/kubai-icons/releases/tag/v3.2.2) 下载 `kubai-icons-v3.2.2.zip`（或直接复制本库归档的完整 `demos/materials/kubai-icons-skill/` 目录），将解压后的文件夹命名为 `kubai-icons` 放入 Agent 的技能目录（如 Claude Code 的 `~/.claude/skills/` 或 Codex 的 `~/.agents/skills/`）并重启会话即可生效。条目中给出的 `tar` 解压命令适用于已提前下载压缩包且 `tar` 支持 ZIP 的环境，也可直接使用系统解压工具完成。

本技能采用源码可见的 [Kubai Icons License](../../demos/materials/kubai-icons-skill/LICENSE)（非开源协议），使用与分发时须留意四条边界：

- **自绘产出归创作者所有**：借助本技能绘制的新图标定义、SVG、图像与动效完全归属创作者，可用于个人或商业项目，无需署名。
- **内置范例的用途限制**：包内随附的范例图标可用于自有产品，但不得单独抽取打包作为图标库再分发。
- **随产品分发引擎的合规要求（第 3 条）**：可将引擎、画廊、范例与脚本复制到自己的图标项目并随产品分发，前提是保留各文件顶部的版权声明，且**不得**包含 `PROMPT.md`、`SKILL.md`、`GUIDE.md` 或其改写、翻译文本，也不得再包装为图标生成技能或提示词模板。
- **原版分享与品牌边界**：允许免费分享未作任何修改的完整原版技能包；不得出售技能本身、删改声明或借用 Kubai / Lumno 名称与标志暗示官方背书。
