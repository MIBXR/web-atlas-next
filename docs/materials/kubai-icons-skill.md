# Kubai Icons Skill · 给产品补画图标

## 准备需求

先在[动态图标库](kubai-icons.md)中查找同义词和角标组合。若产品需要专属动作，可以把界面截图、相邻控件和交付规格一起交给 Agent。下面是一份需求示例。

> 给阅读器的「稍后处理」画一个图标，和工具栏里 24 px 的线性图标并排。用折角书页和小钟表达待办，悬停时让指针走一格。请给我静态 SVG 和可交互版本，再放回工具栏检查。

## 读取官方发布包

使用 [v3.2.2 发布页](https://github.com/kubai087/kubai-icons/releases/tag/v3.2.2) 的 `kubai-icons-v3.2.2.zip`，或从资料包取出完整的 `demos/materials/kubai-icons-skill/` 目录。将目录命名为 `kubai-icons` 后放进 Agent 的技能目录，重新加载会话。

条目中的解压命令适用于已下载官方压缩包、已有 `~/.agents/skills` 目录且 tar 支持 ZIP 的环境。也可以直接用文件管理器解压。

从根目录的 `SKILL.md` 进入。分层示例可在本地打开 `index.html`，切换色板并开启演示，观察 66 个范例。双色和线性的独立入口分别是 `styles/duotone/SKILL.md` 和 `styles/line/SKILL.md`。

## 查看结果

在自己的项目副本里使用所选风格附带的工具。分层示例可运行 `node scripts/check.mjs --only 文件夹 --out review`，查看输出目录中的静止、悬停和中间帧。工具需要可用的浏览器，可用环境变量 `CHROME` 指定可执行文件。双色和线性的工具参数见各自目录的说明。

画廊中的分帧与色板样张来自官方脚本。在副本根目录运行以下命令即可生成。

```sh
node scripts/check.mjs --only 文件夹,邮件,日历,相机,锁,通知 --scale 2 --out review
```

分享技能时保留完整原版和许可。产品中随图标分发引擎时，按[官方许可](https://github.com/kubai087/kubai-icons/blob/bab1be5b14027188c426037bdcbf050d07dd44b9/LICENSE)区分项目文件和技能规则。
