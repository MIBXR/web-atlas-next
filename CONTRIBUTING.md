# Web Atlas 收录与维护

品牌案例以采集页面的布局、素材和交互为依据，经典构成练习以原作者实例和理论为依据；同一布局只换配色归为同一设计。

## 仓库定位

本库是个人设计参考库，不是作品画廊。它保存三类内容：可参考的案例范本、从范本中拆出的巧思、可直接取用的素材。

案例范本保留可运行的作品和可读、可改的源码。读者可以从中了解设计思路、制作方法和工具的实际效果，也可以在新项目中修改、组合使用。复刻案例与原创案例采用同一收录标准。

## 收录边界

本库收录以网页为载体的设计：观看者自己滚动、点击和阅读，画面随屏幕宽度重排。页面里的动效、声音和内容组织都属于网页的一部分，一并收录。

**收录**
- 网站与网页应用的完整案例
- 能从案例中单独借用的视觉、微动效、页面动效、声音与内容组织巧思
- 组件库、字体、图像、Shader 等内容素材
- 经典设计语言的构成练习
- 示范作品：由公开发布的 skill 或生成工具产出、随来源仓库公开的示范页面，按固定提交归档，页面设定作为示范内容。

案例的 `category` 使用“产品”“游戏/IP”“经典风格”“示范作品”“艺术/文化”。示范作品的研究重点是“页面用了哪些设计机制”；有基线版本时，再写“与基线相比改进了什么”。虚构内容不当作真实机构的事实来描述。

**不收录**
- 视频，以及按时间线播放的操作台与展示台。这类作品收录在 Motion Atlas。

**判定**
1. 最终形态是网站或网页应用：符合载体要求，按[收录决策](#收录决策)评估。
2. 最终形态是视频，或是带时间轴、按时间线播放的操作台／展示台：不收录，即使它运行在浏览器里。
3. 仍难判断时，设想把它逐帧导出为视频。核心价值仍在，它是时间线作品；价值依赖重排、滚动阅读和观看者自己的节奏，它属于本库。
4. 同一来源在两种载体上都有价值时，只收录网页部分，条目本身保持完整。
5. 主题相同、表现形式不同的作品可以分别出现在两个库里，各自是独立条目，互不引用。
6. 画幅不是判据：原作即使是固定画幅，复刻时也可以调整或拓展。各判据冲突时，以“谁掌握时间”为准。例如 HTML-Light-Demo 原作固定为 1440×810 画幅，但时间由观看者掌握，归入本库。

## 收录决策

1. **了解原作。** 优先依据用户提供的介绍、源码或演示判断，查找库内相近内容。只有现有资料不足且疑点会影响收录决定时，才做必要的核实。通常无需搭建环境、试做或移植。
2. **判断价值。** 结合库内已有内容，说明这项收录能带来什么。案例看设计与制作方法，巧思看可独立借鉴的机制，素材看日后如何取用、需要哪些依赖、能否保留核心能力。
3. **提出方案。** 简述原作、收录建议及理由。说明拟收录的类别与范围、制作与展示方式、预期效果和验收重点。遇到影响判断的限制或源码与成品的差异，说明实际影响和建议。也可建议合并到已有条目、暂缓或不收录。
4. **确认后制作。** 默认先与用户讨论方案，确认后再开始复刻、批量归档和写入仓库。用户明确要求直接执行时可跳过讨论。已确定的事项不重复询问。

制作中遇到新问题，优先自行解决。影响轻微且不改变约定的取舍，自行决定，交付时在对话中简述实际影响。若需改变收录范围、核心效果、取用方式或主要技术路线，或继续制作可能造成大量返工，先说明影响和建议，请用户决定。只暂停受影响的部分。

## 收录原则

- **案例驱动**：案例以实际作品或 Demo 为依据。skill、提示词与教程的原文按素材收录。另做案例须在方案中单独约定。
- **忠实复刻**：默认完整复刻原作，保留全部模块、状态、交互及过渡顺序。日后复用时可按需取材，不据此缩减本次复刻范围。局部收录须由用户明确指定或确认。
  - **验收以 1:1 为准**：在相同视口对照原作与复刻结果。源码或制作资料不完整时，依据原作的实际表现复现。
  - **影像转译**：官方影像的网页转译以官方影像为素材，整帧画面可作为素材。
  - **素材可直接取用，成片不能替代实现**：沿用原作的品牌、文案、图形、人物形象、图片、字体、音乐、音效和视频等素材，保持原有比例。画面的构成、动效、交互与时间线由本库代码实现，不把原作渲染好的成片画面当作复刻结果。
  - **生成类素材**：原作由脚本生成的素材（抠图、贴纸、纸纹、渲染帧等）直接使用原作已生成的版本，生成脚本及其输入保留在条目本体的 `source/`；本库自己重新生成并验证过的版本也可以保留。
  - **有可用源码的作品保持原作代码原样**：不为“易改”重组原作代码结构，改动只限于接入本库和去掉与成品无关的内容（其他剪辑分支、调试代码、无人读取的中间文件）。原作缺数据或源码与公开成品不符时，以公开成品为准补全。网页仅提供压缩打包代码时，由本库自行实现。
  - **对照画面**：只由原作代码产生；接入层不为提高对照分数改动原作的画面实现（不叠加压缩、不替换原作的绘制代码），编码或缩放等处理只在测量时施加。
- **第三方资源**：素材与上游原文快照保留原始字节、尺寸、语言、许可与署名。如实记录版权与授权信息，不得以版权、授权或假设的分发场景为由擅自替换素材、删减内容或降低复刻标准。确有具体限制时，按[收录决策](#收录决策)处理。`.gitattributes` 对原始素材与快照使用 `-text`，对自有文本使用 UTF-8／LF。
- **本地完整**：运行所需的素材与依赖随仓库保存，本地首次打开即可体验核心内容。需要依赖外站的部分须在方案中说明并确认。线上分发方式不改变仓库的保存范围。
- **可修改**：修改范本时直接阅读和修改源码，不要求把内容抽成配置。案例、巧思与素材的迁移指南（`migration`）均为可选；有可提炼的常改内容时，写明路线、图片、文案、节拍、配色或素材在哪个文件、哪一段。
- **保留制作依赖**：收录是为了日后参考、学习和复现制作。除成品运行所需外，还要保留制作该作品必需的工具与依赖：素材生成与处理脚本、构建所需的上游源码、配乐合成库与采样，以及这些脚本读取的数据；无法入库的原始输入在 `source/README.md` 写明来源与获取方式。条目专属的工具与依赖放在条目本体的 `source/`；多个条目共用的作为素材收录在 `demos/materials/<id>/`，由条目引用。与本库已有工具完全等价的可以不收，但要在条目说明中写明对应关系。工具与依赖要能在库里取得，并写明用法；不要求每个案例都验证一键重跑。
- **制作方法**：有研究价值时，在 `docs/cases/<id>.md` 介绍作品的设计思路、制作方法和修改入口。
- **语言**：网页上的说明文字一律用中文，装饰性的英文眉题除外。保留原语言的只有被复刻作品本身的原文，以及作为素材收录的 skill、prompt 原文。
- **声音**：新做的作品不用 AI 合成声音。用一条连续的公开音乐打底（如 Incompetech / Kevin MacLeod，CC BY 4.0），在 3–4 个关键节点放短音效（如 Kenney.nl，CC0），音量压在音乐之下。复刻作品沿用原作声音。

## 三类组织规范

内容分为案例 `cases`、巧思 `patterns`、素材 `materials`，同一条目在各目录使用相同英文 kebab-case id。目录按实际内容建立。

案例、巧思、素材各自按收录顺序维护 `order`，从 1 连续编号到该库条目总数。新增条目使用该库当前条目数加一。删除条目时，保持其余条目的相对顺序，将后续编号依次前移补齐空位。修改内容或补充来源时保留编号。卡片和详情页以三位数显示编号（如 001），支持按编号排序和搜索。链接、收藏与条目关联使用稳定的 `id`。

| 一级目录 | 角色 | 组织 |
| --- | --- | --- |
| `entries/` | 内容源：结构化条目与字典 | `{cases,patterns,materials}/<id>.json`；`labels.json` 保存内容代码、中文名称与文档分组映射 |
| `demos/` | 内容源：条目本体 | `{cases,patterns,materials}/<id>/` |
| `docs/` | 内容源：人读文档 | 根目录为通用文档；`{cases,patterns,materials}/<id>.md` 为单条文档；`readme/` 为 README 配图 |
| `prompts/` | 生成的 Prompt | `{cases,patterns,materials}/<id>.md`，条目有 `prompt` 时生成 |
| `agent/` | 生成的读取接口 | 根目录为 `catalog.json`；`{cases,patterns,materials}/index.json` 为单类索引，`<id>.json` 为资料包 |
| `previews/` | 截图与生成预览 | `{cases,patterns,materials}/<id>.<ext>`；变体用 `-dark`、`-portrait`、`-mobile`、`-reference`；作者效果图放 `materials/<id>/` |
| `data/` | 生成的站点数据 | `cases.json`、`patterns.json`、`materials.json`、`docs.json`、`labels.json`；`asset-sources.js` 保存素材映射 |
| `site/` | 站点代码 | React 页面、通用组件、Arc UI、内容插件、兼容入口和共享运行时；目录见[站点](#站点) |
| `scripts/` | 构建、检查、取材和静态导出工具 | 按工具命名；新条目模板位于 `templates/` |
| 根目录 | 项目入口与配置 | `README.md`、`CONTRIBUTING.md`、`AGENTS.md`、`package.json`、`package-lock.json`、`vite.config.ts`、`tsconfig.json`、`asset-cache-worker.js` 和 Git 配置 |

`asset-cache-worker.js` 位于根目录，使 Service Worker 作用域覆盖 `demos/`。

### 条目本体

案例与可运行素材采用**四层目录隔离契约**：运行入口与资产层（`index.html`、`assets/`、`demo/`）、固定版本运行库层（`vendor/<库>@<版本>/`）、随运行体留存的字体与许可层（`fonts/`、`licenses/`、`LICENSES.md`），以及**零运行依赖的制作溯源层（`source/`）**。任何运行态 HTML、CSS、JS、数据 JSON 及条目入口均不得引用 `source/` 或纯快照归档目录；第三方许可原文必须存放在运行体内的 `fonts/`、`vendor/<库>@<版本>/` 或 `licenses/`，禁止仅存放在 `source/` 内；非快照运行目录内不放 `.map`、子目录 `.gitignore`／`.gitattributes`、`node_modules/` 或 `out/`。

案例目录保存作品运行文件、素材、`source/`、复刻作品的 `fidelity.md` 及许可索引 `LICENSES.md`。`source/` 收集制作脚本、输入数据、上游源码与使用说明，在线发布时不打入 `dist/`。

| 路径（相对 `demos/cases/<id>/`） | 内容 |
| --- | --- |
| `index.html` | 作品入口，加载本案例的代码与样式 |
| `assets/` | 图像、音视频等运行素材 |
| `fonts/` | 字体及随附许可原文 |
| `vendor/<库>@<版本>/` | 固定版本第三方运行库及各自许可原文 |
| `licenses/` | 除字体／库之外的第三方许可与署名原文（如有） |
| `source/` | 制作脚本、输入数据、上游源码与使用说明（零运行依赖，不随线上 `dist/` 分发） |
| `fidelity.md` | 复刻作品的对照结果 |
| `assets-manifest.json` | 逐文件素材来源与用途 |
| `LICENSES.md` | 许可索引（指向运行体内的许可原文） |

巧思采用来源引用结构，通过 `sources` 与 `sourceFiles` 取得来源案例的机制、素材和运行依赖。

| 路径／字段 | 内容 |
| --- | --- |
| `entries/patterns/<id>.json` | 巧思的机制、参数、来源定位与主要取材文件 |
| `sources[].caseId`、`sources[].locator` | 来源案例及精确观察位置 |
| `sourceFiles` | 来源案例包内的机制代码、研究与运行依赖 |
| `demos/cases/<来源 id>/` | 被引用的作品代码、素材、上游源码与许可 |
| `docs/patterns/<id>.md` | 有单条研究时保存机制说明 |

素材按形态分为三类：**可运行素材**（有 `demo`、无 `snapshotPath`）、**混合快照素材**（同时有 `demo` 与 `snapshotPath`，如 `taste-skill`，线上仅发布 `assets/`、`library/type.json` 与 `LICENSES.md` 等运行文件）与**纯快照素材**（仅有 `snapshotPath`、无 `demo`，用于 Agent Skill 与文字参考资料，作者画廊图片统一抽取至 `previews/materials/<id>/`，整个快照目录不进入线上 `dist/`，在线阅读路由至固定提交的 GitHub）。

可运行素材按下表组织，目录按实际内容建立。使用说明统一放在 `docs/materials/<id>.md`。

| 路径（相对 `demos/materials/<id>/`） | 内容 |
| --- | --- |
| `index.html` | 样例入口，可通过 `?demo=` 等参数切换 |
| `demo/` | 样例代码、样式、各样例子目录及其运行数据与素材 |
| `vendor/<库>@<版本>/` | 固定版本运行库及许可原文 |
| `fonts/` | 字体及许可原文 |
| `licenses/` | 其余许可原文（如有） |
| `source/` | 重建入口、依赖锁、source map、上游源码与 provenance 等制作资料（零运行依赖，不随线上 `dist/` 分发） |
| `fidelity.md` | 复刻型素材的对照结果（如有） |
| `LICENSES.md` | 许可索引（指向运行体内的许可原文） |

文字与技能类纯快照素材按固定提交保存上游原文与许可，入口字段见“素材”。

### 文档分工与唯一位置

`docs/` 根目录保存使用指南、方法、Prompt 写法、取材说明 `agent.md`、总览、国别比较、基础理论和巧思体验类型等通用文档。单个案例的原作分析和机制观察放在 `docs/cases/<id>.md`，案例索引为 `docs/cases/README.md`。素材的中文使用说明放在 `docs/materials/<id>.md`，素材使用索引为 `docs/materials/README.md`。有单条巧思文档时使用 `docs/patterns/<id>.md`。

| 信息 | 唯一位置 |
| --- | --- |
| 来源、版本、许可、用途、适用／避用等结构化事实 | 条目 JSON；逐文件素材事实通过 `assetManifest` 引用素材清单 JSON |
| 研究分析、机制观察 | `docs/<类>/<id>.md` |
| 成品的复刻范围、对照结果及影响体验或复用的实际差异 | `demos/<类>/<id>/fidelity.md` |
| 第三方许可原文与索引 | `demos/<类>/<id>/` 内许可原文和 `LICENSES.md` |
| Prompt 文档、Agent 资料包、站点数据、案例索引、素材使用索引、`docs/overview.md` 中的案例画廊区块 | 构建生成 |

条目详情与资料包提供 Demo 中的 `fidelity.md`、`LICENSES.md`。文档之间用链接引用已有信息。

生成 Agent 资料包时，案例与素材的文件收集会跳过任意层级的 `node_modules/`，保留依赖清单、锁文件、随附源码与许可。巧思沿用来源案例的文件清单。

`README.md` 负责介绍与入口；本文负责收录规则、组织规范、字段、新增流程与验收；`AGENTS.md` 负责修改仓库时的操作约束。


## 姊妹站

Web Atlas 与 Motion Atlas 是姊妹站，内容互不交叉。基础导航、页脚、侧栏、筛选、收藏、素材缓存和控件保持共同的视觉层级与操作习惯。内容区域按载体组织：Web 保留网页浏览、来源定位与对照，Motion 保留时间线、画幅和播放控制。调整公共界面时对照另一站的同一位置，保留这些功能差异。

两站共用 `site/registry/foundation.css` 的圆角与浅深色表面样式，各自保留品牌标志与主题色（Motion 橙、Web 绿）。卡片按内容提供能量曲线、来源标签或比较入口。

## 站点

| 路径 | 用途 |
| --- | --- |
| `site/index.html` | 站点 HTML 入口与首帧主题设置 |
| `site/app/` | Web Atlas 配置、三类详情、网页 Demo 舞台与来源定位 |
| `site/core/` | hash 路由、搜索、主题与收藏存储、滚动管理、Markdown 渲染与 Agent 工作流检索（`site/core/workflow.ts`） |
| `site/lib/` | 剪贴板反馈和动效 Token |
| `site/ui/` | 外壳、总览、列表、详情布局、文档、收藏、比较及通用展示块 |
| `site/tools/` | 交互实验工具：设计实验室（`site/tools/lab/`，含核心模型 `core/` 与机制示意 `core/playground/`）与 Agent 工作流（`site/tools/workflow/`） |
| `site/registry/` | Arc UI 源码、foundation 样式与 `ARC-UI-LICENSE` |
| `site/vite/` | 内容挂载和 `virtual:atlas-data` 插件 |
| `site/public/` | 旧地址兼容入口页与站点图标 |
| `site/runtime/` | 素材加载、缓存、案例加载状态、内嵌主题同步、内嵌样例同步、素材演示的 Arc UI 运行文件与 Demo 滚动条 |
| `site/icons/` | 供内容引用的 SVG 图标 |
| 根目录 `package.json`、`vite.config.ts`、`tsconfig.json`、`asset-cache-worker.js` | 命令与固定依赖、Vite 配置、严格 TypeScript 配置和根作用域的素材缓存 Service Worker |

### 数据与内容

`entries/`（含 `entries/labels.json`）经 `npm run build` 生成 `data/*.json`。条目保留原字段，封面、研究、复刻说明、许可、Prompt、Agent 包和快照入口等派生路径放在 `$` 下。站点通过 `virtual:atlas-data` 读取这些 JSON。

文档中心的目录和搜索共用 `docs/` 中的使用指南、设计研究、索引和素材用法。`docs/review.md` 从本指南的[验收与交付](#验收与交付)进入。Prompt、复刻对照、许可和素材原文通过对应条目打开，相对路径随资料包保留。

内容目录挂在站点根目录，URL 与仓库路径一致。开发服务从仓库根目录读取内容；内容目录下找不到的文件返回 404。

### 路由

站点使用 hash 路由，可放在静态主机的任意子路径下。筛选、搜索、排序、显示方式、来源、样例和文档章节保存在 URL 中，支持刷新、前进／后退和分享。

| 路由示例 | 内容 |
| --- | --- |
| `#/`、`#/?q=关键词` | 总览与跨库搜索 |
| `#/cases?q=关键词&category=产品&country=美国&sort=title&dir=desc&fav=1&view=list` | 案例列表、筛选、排序、收藏筛选与布局 |
| `#/patterns?category=交互反馈&experience=micro-motion&source=animejs-site` | 巧思分类、体验类型与来源案例筛选 |
| `#/materials?category=图标,配色` | 素材分类筛选，多选时匹配其中任一项 |
| `#/cases/<id>?view=mobile&ref=1` | 案例详情、Demo 视口与原站截图对照 |
| `#/patterns/<id>?source=<案例>` | 巧思详情与来源选择 |
| `#/materials/<id>?demo=<样例>` | 素材详情与样例选择（仅记录已收录的 `demos[].id`；内嵌切换默认替换当前历史记录，跳至未收录子页时清空 `demo` 参数） |
| `#/docs?path=<文件>&h=<章节>` | 文档阅读与章节定位；`dq` 搜索目录与正文 |
| `#/favorites`、`#/compare?ids=a,b,c` | 收藏与案例比较 |
| `#/tools/lab`、`#/tools/workflow` | 设计实验室与 Agent 工作流 |

兼容入口页通过 `location.replace` 转入以下路由。

| 兼容地址 | 目标路由与参数 |
| --- | --- |
| `index.html#style/<id>`、`index.html#pattern/<id>`、`index.html#material/<id>` | 按条目 id 进入对应的案例、巧思或素材详情 |
| `cases.html#style/<id>`；无 hash | `#/cases/<id>`；`#/cases` |
| `cases.html#compare` | `#/compare` |
| `cases.html?category=<分类>&country=<地区>&q=<词>&sort=title&dir=desc` | 参数写入案例路由；`products/games/classics/showcases/culture` 分别映射为“产品／游戏/IP／经典风格／示范作品／艺术/文化”；`category=favorites` 映射为 `fav=1`，其 `type` 映射为分类 |
| `patterns.html#pattern/<id>?…`、`patterns.html#patterns?…`；无 hash | `#/patterns/<id>?…`、`#/patterns?…`；`#/patterns`；保留 `q/category/source/sort/dir`，`type` 映射为 `experience`，`favorites=1` 映射为 `fav=1` |
| `materials.html#material/<id>?…`、`materials.html#materials?…`；无 hash | `#/materials/<id>?…`、`#/materials?…`、`#/materials`。列表保留 `q/category/sort/dir`，将 `type` 对应的取材分类写入 `category`，将 `favorites=1` 映射为 `fav=1` |
| `docs.html?file=<文件>#<章节>`；无参数 | `#/docs?path=<文件>&h=<章节>`；`#/docs` |
| `lab.html?style=<id>&embed=home#<章节>` | `#/tools/lab?style=<id>&embed=home&h=<章节>` |
| `agent.html#<id>` | `#/tools/workflow?case=<id>`，预填案例搜索 |

### 设计语言与交互

站点采用 React、TypeScript strict、Vite、Arc UI 与 lucide-react，依赖版本固定。颜色、圆角、间距和阴影取 Arc foundation Token，Web Atlas 使用绿色强调色。站点按钮使用 Arc Button：主要操作为 `primary/sm`，次要操作与纯图标按钮为 `secondary/sm`，文字按钮为 `ghost/sm`；切换类按钮开启时使用 `primary`。链接按钮统一使用 `site/ui/LinkButton.tsx` 复用 Arc 按钮样式类。筛选使用 Arc Checkbox 与 FilterToolbar，静态标签使用 Badge，详情位置使用 Breadcrumb。实验室示例产品使用原生按钮与标签，外观由演示配置驱动。浅色、深色与跟随系统三种主题保存在本地；浅深切换使用 Arc theme-switch 的 split 变体，新外观从页面正中的细缝向两侧展开，减少动态时直接切换。界面使用 SVG 图标，正文、导航、标签和控件的渲染字号至少为 12px；Demo 画面内文字按作品设计确定。

主导航依次为总览、参考库（案例／巧思／素材／文档）、我的（收藏／比较）和工具。桌面侧栏可收起，收起后以图标和 Tooltip 提示名称及数量；手机通过顶部导航抽屉切换页面。主题、侧栏、收藏与比较篮保存在本地。

列表提供卡片与紧凑列表两种布局。桌面工具栏在同一行显示搜索、排序、只看收藏和布局切换，搜索框占用剩余宽度。筛选取值的计数按其余条件统计，取值顺序按标签字典、案例编号或中文名称固定。桌面筛选栏吸附在工具栏下方。手机列表顶栏单行显示库名、结果数和「筛选」按钮，搜索、筛选、排序、只看收藏和布局切换都在右侧抽屉内。条目搜索覆盖编号、标签显示名、文字字段、关联条目和样例，多个词需全部命中。下拉使用 Arc Select／Combobox，滚动区域使用 Arc ScrollArea。

顶栏全站搜索和局部筛选使用相同的条目字段索引。全站面板通过 Arc Dialog 和 Drawer 展示，按功能分组。`q` 保存条目或工作流关键词，`dq` 保存文档目录筛选，`find` 标记详情或正文里的匹配位置。目录正文按需加载，按标题、路径、分组、各级章节和正文检索。选择器只清除临时输入，保留选中对象。

详情采用 Demo 舞台与拆解双栏。宽屏左侧舞台吸顶，右侧章节条随阅读位置高亮，窄屏上下排列。仅有画廊的素材把画廊放在左栏并随页面滚动。可选字段没有内容时隐藏对应小节。视口宽度达到 1024px 时，吸顶栏左侧放面包屑，中间放搜索控件，右侧放收藏、案例比较、Agent 资料包和前后条目按钮。窄屏搜索靠右，面包屑和条目操作位于顶栏下方。比较最多选择三个案例。

网页 Demo 提供适应、桌面 1440px、手机 390px、重播、新标签页与原站截图对照。巧思在完整来源 Demo 中执行准备动作、滚动并框选观察位置四秒，可切换来源和重新定位。素材通过 `demos[].entrypoint` 切换样例。画廊网格点击图片后打开 Arc Dialog，内置 Carousel 从所点图片开始，支持左右按钮和方向键；原图、出处与复刻页链接随当前图片切换。原作视频与 WebGL 复刻对照也在 Arc Dialog 内打开。

收藏、导入导出、比较超出上限与复制失败通过根部 Arc ToastStack 显示反馈，由 `site/ui/notifications.tsx` 的 `notify` 统一调用；复制成功由按钮自身显示“已复制”。

总览、列表和收藏的卡片与详情共享一条可打断的过渡路径。`site/ui/PageStack.tsx` 保留本次来源页的路由和位置，`site/ui/card-transition.ts` 同步详情边界、封面和顶栏。舞台保持实际布局尺寸，按原加载状态交接画面。页内参数变化不触发页面过渡。

页面由文档本身滚动，侧栏、工具栏、舞台与章节条使用吸附定位。每条历史记录保存滚动位置，返回列表时恢复；巧思定位只滚动 iframe 内部。来源列表采用证据标签、标题、日期、行内操作与第二行说明的统一布局。

文档目录使用 Arc tree-view，按标签规则分组。标题取正文一级标题、frontmatter 的 `title/name` 或文件名。切换到目录中的文档时自动展开所在分组并定位。分组标题在目录顶部吸附，支持方向键、Home、End、Enter 和空格操作。宽屏提供目录、正文和章节三栏，较窄屏幕通过底部抽屉分别打开文档目录和章节目录。手机文档页随页面滚动，分组标题吸附在顶栏下方。阅读后返回目录时，目录保留当前文档的高亮和位置。Markdown 相对链接与图片以当前文档路径解析，三份根目录文档的链接指向 GitHub。收藏页统一导入、导出三类收藏，导入时合并本库有效 id。

## 观察与实现

1. 记录原站 URL、语言／年度版本、采集日期与本次采集范围。首次进入后，浏览至页尾，再反向返回，列出全部模块、导航入口及到达的页面／状态；检查加载／欢迎、指针进入／移动／离开、焦点、触摸和快速反向操作。每个案例是这次采集的单一快照；用户要求重新核验时重新记录。
2. 区分配色角色、字体尺度、网格留白、图像、形状、信息层级、动效和协调关系。用浏览器 DevTools 核对相关 DOM、computed style 及加载的 CSS／JS／字体／媒体；记录关键元素定位、尺寸、字体、颜色、裁切、层叠、过渡／动画与断点。分别写清观察值、源码值和本地拟合结果。
3. 保留有辨识度的机制：原站自然滚动就自然滚动，原站分屏切换则保留遮罩方向、出入顺序、数字／标题交接及指针反馈。新增的教学操作单列。
4. 使用实际官方素材与正确比例。素材本地化并记录 URL、归属、用途、尺寸和处理方式（转码、剪短）；不搬入追踪、统计、账户或支付逻辑。
5. 声音：独立 BGM、开场音、操作音、影片声音、外部播放列表分别描述，保留原站的启用／静音／暂停流程与原音轨。游戏页面逐一核对悬停、选择、切换、开合等操作音的时机、与视觉反馈的先后、音量与关闭/后台策略；桌面/手机入口、开关状态共享和键盘触发一并核对。原站没有的策略标为本地补充；无音乐的原站不加配乐。
6. 主题：固定、系统、手动、系统＋手动分别描述。切换时协调背景、表面、文字、强调、边界；图像保留原色。没有切换的强 IP／摄影风格保留固定主题，并说明其设计作用。
7. 研究中记录触发、原站响应与设计作用。交易、预约和账号通过原站入口使用。
8. **提取巧思**：按“一个触发与结果／一条构成规则”把可独立学习或组合的机制保存为 `entries/patterns/<id>.json`，在完整案例中保留这些机制的协作方式。先搜索已有巧思，同一机制合并为多来源。

## 原站与本地的动态对照

复刻作品按下表逐项对照全部模块、状态和分支。审查明细留在工作区，成品对照结论按[文档分工](#文档分工与唯一位置)保存。

| 模块／状态 | 原站定位 | 起始条件与触发 | 原站可见响应与先后 | 本地对应 | 证据与判定 |
| --- | --- | --- | --- | --- | --- |
| 使用实际模块与状态名 | 页面URL、锚点／DOM选择器；影像则用时间位置 | 缓存、滚动位置、已选项、输入及操作 | 内容、位置、样式与过渡怎样变化 | 页面／选择器及实际响应 | 浏览器观察／源码依据；已对照通过／近似／未实现／未验证／本地新增 |

对照方法：

1. **同条件**：原站与本地使用相同的 CSS 视口宽高、DPR、缩放、语言及主题，记录滚动位置与选择状态。常用桌面 1440px、手机 390px。先查独立 Demo，再查站内嵌入。
2. **首入到完整页面**：冷缓存首入、资源就绪、欢迎／加载层退出、慢网络与失败恢复、热缓存二次进入；记录遮罩、正文、字体、首帧及声音控制的交接。
3. **动作与回程**：每个定义性机制对照进入、变化中、完成、反向返回；按实际功能执行滚动／章节切换、点击、hover／离开、focus／键盘、触摸、媒体启停及主题切换。声音用实际播放事件或录音核验触发与停止。转换中快速反向或重复触发一次，检查取消／接续、焦点与当前项同步。
4. **几何与时序**：用同尺寸截图或短序列对照关键状态，结合 DOM、computed style 及对应 CSS／JS 解释差异：模块位置、宽高／留白、字体与换行、素材比例／裁切、形状／层叠、出入方向和交接顺序。时长、缓动、延迟注明来源。
5. **作结**：在 `fidelity.md` 中概括成品的复刻范围和对照结果。对影响体验或复用的实际差异，写明表现和原因。

主负责人独立重走定义性机制，并核对全部模块的到达性与主要布局。

Prompt 写明结构、尺度、素材、关键状态及交接、音乐和主题行为，以及响应式处理。声音由用户启用，停止／静音控制可用。

## 条目字段

### Demo 渲染负载

以默认入口实际运行的绘制代码为准。检查内部缓冲尺寸、每帧完整绘制次数、逐像素循环和后处理次数。1080p 输出前在 4K 缓冲连续处理、反复绘制完整场景做时间采样，或持续在每个像素追踪多条光线，都可能需要提示。单凭 WebGL、文件体积、设备型号或离线导出开销无法判断。编译、链接、精度错误须单独修复。

在案例、巧思或可运行素材的条目 JSON 顶层按需填写。普通条目省略该字段。

| 声明 | 启动选项 |
| --- | --- |
| `"renderLoad": { "heavy": true }` | 原画质运行、返回 |
| `"renderLoad": { "heavy": true, "preview": true }` | 原画质运行、轻量预览、返回 |

仅当 Demo 能处理 `atlasQuality=light` 时填写 `preview`。缺省和 `original` 保持原画质。优先复用现有采样参数，保留构图、核心效果和交互。巧思默认采用当前来源案例的声明。检查多样例切换、重播和新标签页是否保留所选画质。可参考 `sand-glint` 的画布采样。

验收时从列表和直达链接分别进入，检查过渡中断、前进后退和普通条目。选择前确认舞台没有 Demo iframe 和对应资源请求。逐档检查实际缓冲或采样次数，在桌面和真机上对照同一预设、视口或时刻，验证核心操作。模拟初始化失败和运行中断，确认重试沿用画质、有预览时可以换档、返回可用。

### 案例

`id` 对齐文件名；`order` 决定默认顺序。`title`、`subtitle`、`category`、`tags`、`summary` 描述案例；`useCases`、`avoid`、`principles`、`constraints` 与 `exercise` 提供取材和练习依据。`constraints` 使用字符串数组；`prompt`、`negativePrompt` 为文本，分别生成正向 Prompt 和负向约束。

`composition` 包含 `color`、`typography`、`layout`、`imagery`、`shape`、`hierarchy`、`motion`、`coherence`，可选的 `scroll` 记录滚动结构。`tokens` 保存颜色等设计参数，`interaction` 保存页面交互机制。`sources` 包含真实实例和理论／规范及各自支持的结论。

`themeBehavior` 包含 `mode`（`fixed`、`system`、`manual`、`system-and-manual`）、`default`（`light`、`dark`、`system`）、`control`、`designReason`；`soundBehavior` 包含 `kind`（`none`、`background`、`video`、`external`、`interactive`）、`control`，可选的 `interactionRole` 说明声音与交互的实际关系。参考库与独立 Demo 分别管理主题。

路径字段为 `demo`、`preview`，复刻作品另有 `fidelity` 和 `assetManifest`，可有 `referencePreview`。`research` 为可选字段（有独立研究稿时为 `docs/cases/<id>.md`，无研究稿时自动回落到条目详情页）。案例右侧“相关文档”集中提供已有的调研、复现对照、素材来源清单与许可索引。预览来自实际浏览器，桌面横向、手机纵向，扩展名与真实编码一致。

预览截图使用独立临时浏览器配置目录，禁用扩展并通过 `--hide-scrollbars` 隐藏滚动条。按实际主题在导航前设置 `prefers-color-scheme`。需要两版的实拍图保持同一视口、裁切、滚动位置、样例、参数和动画时刻。浅色使用默认路径，深色使用可选的 `previews/<kind>/<id>-dark.<ext>`。原构图无法复现时成对重拍。等待页面资源、字体、可见图片解码和视频首帧就绪，有 `CaseLoading.ready` 时等待其完成，再等加载层退出、入场动画完成后截图；循环动画选择能完整展示内容的时刻。截图前查看实际画面，不以固定延时作为加载完成的依据。

原站案例记录 `implementation: reference-study`、`country`、`referenceUrl`、`capturedAt`（`YYYY-MM-DD`），可加语言／年度标签。国别指具体机构或创作来源。官方影像等资料的网页转译使用 `studyScope: visual-adaptation`，标题、摘要和研究区分影像观察与本地交互；详情显示“官方影像网页转译”。经典构成练习用 `theoryVerifiedAt` 记录理论核验日期；缺失时显示“理论来源核验日期未记录”。

`country` 填写实际参考机构或创作者的公开所在地，出处与依据记入 `sources`。经典构成练习按主要范本的机构或作者来源标注，示范作品按实际作者来源标注；网页语言、市场版本、风格名称和虚构设定另记。证据不足统一填写“未确认”，案例列表、Agent 列表与索引使用同一值。

### 巧思

`title`、`summary`、`mechanism`、`effect` 分别说明名称、价值、机制和结果；`trigger` 在存在真实交互、时序或视口条件时填写，静态构成无需填写。`useCases`、`avoid`、`constraints`、`prompt` 支持任务适配。`parameters` 是 `{name,value,note}` 数组，数值用字符串并注明实测、公开代码或本地拟合依据。

`category` 使用视觉构成、交互反馈、滚动叙事、导航与状态、加载与媒体、内容组织。`experienceTypes` 至少一项且不重复：

| 值 | 体验类型 | 依据 |
| --- | --- | --- |
| `visual` | 视觉构成 | 静态即可辨认的颜色、字体、形状、图像和空间关系 |
| `micro-motion` | 微动效 | 局部反馈或辅助信息的运动 |
| `page-motion` | 主体与页面动效 | 整页、章节、展示舞台和主要媒体的交接 |
| `sound` | 声音与音效 | 音乐、操作音、语音、主动媒体及启停衔接 |
| `structure` | 信息与状态 | 内容组织、导航、筛选和状态协调 |

`composition.role` 的 `foundation`、`support`、`accent` 表示骨架、衔接和反馈职责；可选的 `notes` 只记录具体协作条件，`pairsWellWith`、`conflicts` 引用真实巧思 id。机制自身需要的操作与静态呈现方式写入 `mechanism`。详情按机制、参数、约束与适用场景、组合、关联条目、来源、Prompt 的顺序展示，空章节及子项不显示。

`sources[]` 包含 `caseId`、精确 `locator`、`observation`、`evidence`，可加 `referenceUrl` 和 `capturedAt`。`observed` 表示源端观察，`adapted` 表示本地迁移，`inferred` 表示公开资料推断。`locator` 可用 `entries/cases/<id>.json#interaction/0` 等 JSON 字段定位；`observation` 保存定位值完整原文，对象／数组用 JSON 序列化文本。来源改动后，若原文不符，构建会报错。归档日期沿用来源案例。

`preview` 必填，指向 `previews/patterns/<id>.jpg`，取自第一来源中对应机制的真实区域与交互状态。同一案例中的不同巧思各有自己的封面，封面纳入巧思资料包的文件清单。

每个来源的 `focus` 必填 `target`、`label`、`instruction`：分别为真实运行页面的 CSS 选择器、短暂框选标识和指向可见对象的操作指引。可选 `entrypoint` 使用该案例已有子页的仓库相对路径，可带查询或锚点；默认使用案例入口。同一案例的多份证据共享同一观察场景。桌面专属与手机专属机制可用 `viewport: wide|mobile` 设置推荐画幅。

需要进入章节或展开内容时，`prepare` 按顺序操作原控件：`click`、`input` 与 `value`、`key`、`scroll`、`waitFor`；`images` 等待指定区域的真实图像载入并解码，`video` 等待原视频产生可显示帧。动作可用 `minWidth`／`maxWidth` 对应原作断点。普通定位保留当前选择，目标关闭或离开对应章节时通过原控件恢复。声音由用户启用。`replay` 可指定重新启动的原 CSS 动画元素，保留其逐项延迟；加载机制用 `phase: loading` 在原加载层出现时观察。

`useCases`、`constraints`、`sourceFiles` 为非空字符串数组；`avoid`、`parameters`、`pairsWellWith`、`conflicts` 保留数组类型。

`sourceFiles` 覆盖定位文件、研究、复现范围与相关源码，每个文件属于至少一个来源案例的文件清单。完整运行依赖由来源案例包提供；案例包中的 `patternIds` 提供反向关联。

### 素材

`id`、`title`、`type`、`category`、`summary`、`tags` 描述素材；`upstream` 保存 `url`、`verifiedAt` 以及存在时的 `repository`、`version`、完整 `commit`；`version` 使用上游实际版本号，提交号只记在 `commit`。`license` 保存 `name`、`url`、`scope`、`notes`；`sources` 保存出处与依据。可用 `useCases`、`avoid`、`constraints`、`prompt` 说明使用边界。可选的 `research` 指向同 id 的中文说明，`preview` 指向素材预览，`sourceFiles` 列主要取材文件。

`license.name`、`license.scope` 必填，说明许可状态与适用对象；`url` 仅在有真实许可或许可声明作为依据时填写，`notes` 记录独立补充信息，无内容时省略。作者网站和发布页面作为原始出处记录在 `upstream.url` 或 `sources`。`sources[].note` 说明该资料支持的事实。版权、许可和实际能力说明保留事实，页面不重复写来源身份或阶段性核验结论。

素材库按可直接取用的内容分组。每条素材选一个主分类 `category`，其他用途、风格与技术栈写进 `tags`。总览、列表筛选、卡片、详情和素材使用索引共用这个分类。

| `category` | 取用内容 |
| --- | --- |
| 界面组件 | 控件、页面区块、界面组件库 |
| 动效与图形 | 动画引擎、交互反馈、着色器、图形渲染工具 |
| 图标 | 静态、可变或动态图标，包括图标字体 |
| 配色 | 色板、颜色组合、主题生成工具 |
| 字体与排版 | 文字字体、试排与文章排版组件 |
| 图像与海报 | 图像作品、海报、生成艺术作品及其编辑器 |
| Agent Skill | 可由 Agent 执行的技能与工作流原文 |

`type` 记录资源的技术形式，供构建、资料包和命令行取材使用。例如图标字体归「图标」并使用 `icon-library`，文章排版组件归「字体与排版」并使用 `component-library`。

| `type` | 资源形式 |
| --- | --- |
| `component-library` | 组件库 |
| `icon-library` | 图标库 |
| `color-palette` | 色板与配色 |
| `image` | 图像 |
| `sound` | 声音 |
| `font` | 字体 |
| `poster` | 海报 |
| `agent-skill` | Agent Skill |
| `prompt-kit` | 提示词套件 |

`title`、`type`、`category`、`summary` 必填，`sourceFiles` 为非空字符串数组。填写 `prompt` 或 `research` 时使用非空字符串，填写 `useCases` 或 `constraints` 时使用非空字符串数组，`avoid` 可为空数组。`sourceFiles` 与 `demos[].entrypoint` 属于本素材文件清单，样例 id 不重复。

可运行素材使用 `demo`、`demoNote` 和非空 `demos`；每个样例包含 `id`、`title`、`summary`、`entrypoint`，可有 `component` 与 `{name,value,note}` 参数数组。`id` 标识目录身份，`entrypoint` 为可独立打开的规范入口，`parameters` 仅作展示参考、不用于拼装 URL。字体、声音提供试排或播放样例；图像可使用站内画廊。

资料目录使用 `snapshotPath: demos/materials/<id>/` 与 `snapshotEntry`；`snapshotEntry` 指向主文档，Agent Skill 为 `SKILL.md`。Agent Skill 的 `workflow` 是非空中文步骤数组，`relatedEntries` 是 `{kind: case|material,id,note}` 数组且关联 id 存在；可运行素材也可记录关联条目，有值时在详情显示。可选 `gallery` 是 `{path,caption,kind,sourceUrl,license,replicaPage,width,height}` 数组，`kind` 为 `work`、`style` 或 `theme`；采用自然比例的画廊必须提供正整数 `width`、`height`，保存图片实际像素尺寸；显式设置 `galleryRatio` 时由展示框预留空间。图片比例不一致时用 `galleryRatio`（如 `16/9`）统一展示框，图片按比例裁切；有本库复刻页时用 `replicaPage` 指向该页，显示入口链接。`galleryFit` 取 `cover` 或 `contain`，需要完整显示作品时用 `contain`。`gallery[].compare` 保存 `{piece,original,sound}`，提供复刻与原作对比入口，`sound` 仅在原作有音轨时设为 `true`。文字详情提供工作流、关联条目、原文主文档与 README；资料目录按目录递归纳入资料包，文件按第三方资源规则保存；图像类型不显示原文快照入口。


## 素材展示与验收

先确定使用者要试什么。Skill、提示词与静态作品集直接用站内工作流、原文和画廊。只有试排、调参、分层浏览、播放等操作能帮助判断资源是否适用时，才制作交互 Demo。

**默认以站点默认界面（Arc UI / `material-shell`）为首选壳体基准**，并遵循**外围壳体与核心舞台分离**原则：图标库、色板与配色数据、无高质量官方交互页的字体、图像／型纸／海报及工具类素材，默认只把个性化呈现留在核心试排、试色或预览舞台内部；外围工具栏、搜索、筛选、下拉、分段切换、滑块、弹窗和分页一律复用站点 Arc UI 壳体，绝不手写粗糙仿制控件或混入裸原生表单控件。

仅当满足以下三项硬准入之一且完整达标时，才允许脱离默认壳体、自建独立页面风格：

1. **完整组件库自驱。** 素材本身是完整 UI 组件库，全部外围控件由该库真实组件构建（如 98.css、Material Web、Wired Elements），选中态、拖动、键盘焦点和反馈均符合该库规范。
2. **高质量官方演示忠实复刻。** 上游存在完成度高、辨识度强的官方演示站或作品页，按复刻标准还原并记录 `fidelity.md`（或对标完整官方案例，如 Allo 字体官网样张）。拟省略与试用无关的营销和站点导航时，在方案中明确并确认。简陋的示例页或文档页不构成脱离默认壳体的依据。
3. **成熟品牌设计体系彻底落地。** 素材隶属明确的品牌设计体系（如 GitHub Primer、Material Design 3）或本库已收录对应案例，且按该体系真实视觉与组件规范完整实现全部层级与控件；严禁只借配色或下划线却混入浏览器裸原生 `<select>`、`<input type="range">`、`<input type="checkbox">`、裸 `<dialog>` 或简陋手写框。

**质量底线**：自制演示的壳体在完成度、深浅色与响应式表现上均不得低于站点默认壳体，达不到标准时使用默认壳体。已约定复刻官方演示的，按原作验收，不擅自换用默认壳体。

首屏直接展示结果，主要操作紧邻作用对象。控件名称、状态和变化应足以说明用途。去掉重复导航、装饰标签、层层嵌套的卡片及口号，详细用法放在详情或素材文档。按能力选择有实质差异的样例，覆盖核心用法和关键状态。区分可在本地操作的样例与外部目录，链接数量不计入本地样例覆盖。

在桌面和手机上从列表进入详情，操作主要控件，再独立打开当前样例。核对实际画面、资源加载与重试、切换和返回。同步主题的作品在宿主与独立入口都要验证深浅色。可在同一文档切换的样例要验证内外双向热切、地址恢复和后退历史。没有自定义滚动条时使用站点滚动条。案例和巧思同样按适用范围核对这些行为，保留原作固定主题、自定义滚动条及特有交互。

字体样张直接编辑正文，调轴时保持文字与光标位置，核对真实字形与导出的 CSS。组件库优先覆盖不同输入方式和反馈状态。图像先展示作品，叠层或对照控件只在具备相应内容时出现。

验收时以可见、可操作为准。在开发服务和静态构建中分别检查首次打开及切换样例后的内容，确认组件已挂载、画布已有首帧、可见图片已解码。即使 iframe 加载完成，也要排查空白舞台、隐藏的错误提示及模块加载失败。技术参数、接入代码和后备状态的模拟入口放在次级区域，真实故障在原位提示并提供恢复操作。

### Arc UI 演示控件

自制演示的翻页、关闭、下载与外链操作使用 SVG。纯图标按钮提供可访问名称，装饰图标设为 `aria-hidden="true"`。重试用原生按钮或 Arc Button，保证键盘和触屏都能操作。复制失败时在原位提供可选取的内容。保留原作文字、搜索词和字形样张中的符号。

默认演示从 `site/app/material-controls.ts`、`site/app/material-layout.css` 和 `site/app/atlas-green.css` 引用站点组件、布局与强调色。控件从 `site/registry/` 复用。运行 `node scripts/build-material-shell.mjs` 生成 `site/runtime/material-shell.js`、`material-shell.css` 和 `material-shell-LICENSE.txt`，再运行 `npm run build`。演示入口设置 `data-accent="atlas-green"`，按需引入控件、样式、`embed-theme.js`、`embed-demo.js` 及 `demo-scrollbars.css`。

### 封面选择

按列表卡片的实际比例检查首屏、深浅色切换和进入详情时的画面。封面优先呈现作品本身。实际画面随主题变化才拍深浅两版，固定主题、实体展品特写与上游官方单图沿用单图。

- **案例与巧思封面**：案例本身的首屏构图即具辨识度，直接截取首屏关键画面；同源巧思分别呈现各自的触发点或结果。
- **素材封面**：素材往往需要编排才能一眼认出其特质。**采用站点默认壳体（`material-shell`）或工具面板型交互的素材，不得把外围工具栏、滑块、搜索框、分页和目录侧栏整页截进封面**，避免列表出现雷同的工具界面。按题材选用以下四类形态：
  1. **本体编排样张或效果拼图**（首选用于图标、家纹、字体、Shader 等）：抽离外围壳体，只对素材本体做灵动编排（如多枚图标／家纹交错阵、多效果拼图或字体多轴对照样张）。
  2. **纯舞台主体特写**（适用于带核心试色或展示舞台的配色类素材）：跳过顶栏与外围控件，紧贴截取试色卡片、色阶、对开色票或馆藏海报等核心主体。
  3. **官方品牌主视觉、宣传图或作品海报**（适用于具备鲜明官方视觉的组件库、引擎或海报类素材）：直接保留清晰的官方品牌图、宣传画报或代表作品原件与出处。
  4. **强风格独立 Demo 实拍**（仅限组件库自建完整风格舞台或忠实复刻官方演示站，且首屏本身抓眼）：避开大块空白、加载遮罩与重复对照画面；控件本身是观察对象时截取看清细节的局部。

画廊可用 `preview` 指定其中一件作品，动图还要核对首帧和播放过程。

### 详情说明与关联

巧思和素材舞台的高亮区最多包含标题与一段完整解释。工具栏已有相同标题时可省略，必要的英文名并入标题。宽屏可并排，窄屏自然换行，不截断解释或缩小字号。多来源选择器只切换当前来源，跳转到站内案例使用「关联条目」。

三类详情都把站内直接关联集中到「关联条目」，放在「来源」之前。卡片只展示缩略图、类别和标题，按类别与 id 去重，不标编号、计数或介绍。没有关联时隐藏该节。「来源」保留原始链接、观察记录与定位操作，同一出处的不同证据须可分别查阅。只有站内案例指针时不另列来源。

巧思通过 `sources[].caseId` 指向案例，案例通过 `patternIds` 指回巧思。案例与素材通过 `relatedEntries` 记录直接关系，详情双向展示并去重。巧思与素材之间不建关联，共用同一案例也不推导关系。保留巧思间的搭配与冲突、素材间有依据的直接关联。

## 新增流程

完成[收录决策](#收录决策)后，按对应类别制作、构建并[验收交付](#验收与交付)。原站的完整观察和动态对照在制作与验收阶段进行。

### 构建与检查

在仓库根目录执行：

```sh
npm install
npm run build
npm run check
```

`npm run build` 生成 `data/` 下的案例、巧思、素材、文档目录和标签 JSON，三类 `prompts/`、`agent/` 资料包及分类索引、`agent/catalog.json`、`docs/cases/README.md`、`docs/materials/README.md`、`docs/overview.md` 中的案例画廊区块和根目录 README 计数块；首次构建还会创建本地空素材映射 `data/asset-sources.js`。取材接口见 [Agent 工作流](docs/agent.md)。

`npm run check` 执行基础校验（LF 换行、已跟踪的忽略类型文件、单文件 50 MiB 上限）与 8 项零例外静态防回归门禁：

1. `no-runtime-source-ref`：非 `source/` 与非纯快照运行文件及条目入口字段不得引用 `demos/*/*/source/` 或纯快照归档目录；
2. `no-license-only-in-source`：所有 `LICENSES.md` 链接的许可原文不得仅落在 `source/` 目录内；
3. `demo-tree-hygiene`：非快照运行目录禁止 `.map`、子目录 `.gitignore`／`.gitattributes`、`node_modules/`、`out/`，且 `vendor/*` 严格遵循 `<pkg>@<ver>`（或 `@scope/<pkg>@<ver>`）命名；
4. `entry-and-orphan-parity`：三库 `order` 整数唯一性、案例／巧思双向引用、素材 `relatedEntries` 可达性以及 `entries/` 与 `demos/`、`previews/`、`docs/` 零孤立文件／目录对齐；
5. `html-css-and-markdown-links`：所有非快照 HTML／CSS 局部静态引用与 `docs/`、`prompts/`、`fidelity.md`、`LICENSES.md` 相对链接存在且符合线上发布路由契约；
6. `no-stale-generated-artifacts`：内存中比对 `data/`、`prompts/`、`agent/`、`docs/cases/README.md`、`docs/materials/README.md`、`docs/overview.md` 中的案例画廊区块与 `README.md` 计数块，确保与真源同步；
7. `no-monkey-patch-or-whitelist`：防止构建或运行脚本回潮硬编码白名单与源码热补丁；
8. `repro-script-inputs`：校验 `fidelity.md` 与 `source/` 复现脚本显式声明的本地输入文件真实存在。

另有一项发布态门禁 `dist-publish-contract` 内置于 `npm run build:site` 收尾阶段自动执行。单个文件超过 50 MiB 时报错；原文件确实超过且不能改动的，经仓库所有者同意后把路径和原因写进 `scripts/check.mjs` 的 `oversizeAllowed`，此后只列提示。

查看结果时运行 `npm run dev`，打开终端显示的本地地址，在 `#/cases/<id>`、`#/patterns/<id>`、`#/materials/<id>` 查看新条目。

### 案例

锁定来源页面和范围，完成原站观察与状态记录。从 `scripts/templates/case/` 创建 `demos/cases/<id>/`，写入 `entries/cases/<id>.json`、`docs/cases/<id>.md` 与 `previews/cases/<id>.<ext>`、`<id>-mobile.jpg`；复刻作品附 `fidelity.md`、素材清单和许可索引。按机制提取巧思，并更新相关跨案例分析。运行构建与检查（见“[构建与检查](#构建与检查)”）。

### 巧思

先搜索已有机制；同一机制合并多来源。写入 `entries/patterns/<id>.json`，保存真实观察、源码定位、独立封面和每个来源的 `focus`；研究按文档分工放置。逐来源核对首入、切换、定位和返回操作，方法见[详情中的来源定位](docs/pattern-experiences.md#详情中的来源定位)。复核检索、Prompt、组合链接与案例回跳，再运行构建与检查。

### 素材

锁定上游版本和许可。可运行素材从 `scripts/templates/material-demo/` 创建 `demos/materials/<id>/`；文字素材在该目录保存上游快照。按[素材展示与验收](#素材展示与验收)选择展示方式。支持深浅色的可运行素材，在 `<head>` 引入 `site/runtime/embed-theme.js`（内嵌时跟随宿主主题协议，独立打开时按 `?theme=`、同源站点偏好与系统主题回退；自带页内主题控件时通过 `window.AtlasEmbedTheme` 同步，Tailwind 类模式用 `data-theme-class="dark"`）；固定主题素材（如暗室 WebGL、固定风格展品）与上游原文快照保持原样。

含多 `demos` 且在单页内提供视图、标签、目录或弹窗切换的可运行素材，引入 `site/runtime/embed-demo.js` 并通过 `window.AtlasEmbedDemo.connect(...)` 接入双向同步（视图提交后上报当前样例与可独立恢复的相对 `href`，仅在支持同文档切换时实现 `select`；查询参数名不是 `demo` 时用 `data-param="..."` 指定）。遵循与主题桥一致的“内嵌跟随宿主、独立完全自洽”原则：内嵌态通过直接宿主协议同步，严禁直接读写 `window.parent` / `window.top` 或调用 `history.pushState`（嵌套子 iframe 亦不得压入浏览器联合历史）；独立打开时不依赖父页，自有切换页保留自身 URL 与历史行为（如 `data-standalone-history="push"`），无页内切换入口的样例可通过父页选定后再新标签页打开。固定主题素材可单独引入 `embed-demo.js` 而不引入 `embed-theme.js`；多 HTML 入口、跳转壳与上游原文快照保留原有结构与原始字节，由宿主按同源文档探测与回退重载兼容。

写入 `entries/materials/<id>.json`、`docs/materials/<id>.md` 和 `previews/materials/`；按第三方资源规则保存文件，文字素材遵循固定提交快照规则。在相同桌面和手机宽度对照素材库与详情。实际操作样例参数、输入、深浅切换（含新标签页独立打开）、内外样例双向同步与重播、浏览器前进／后退和后备；文字素材打开 `snapshotEntry` 与关联条目。运行构建与检查（见“[构建与检查](#构建与检查)”）。

## 验收与交付

新增或修改内容完成后，按[审查清单](docs/review.md)执行增量审查；全库复查使用同一清单的全库范围。

复刻作品按[原站与本地的动态对照](#原站与本地的动态对照)验收。

用包含全部交付文件的干净副本复验；运行所需文件均纳入 Git。

构建会报告受 LF 规则约束、但使用 CRLF 或混合换行的路径，按项目规则修正后重新构建。

提交仅包含长期源码、内容、文档与交付预览；临时脚本、原始日志、截图、QA 报告留在工作区。提交与 PR 记录变更背景和验证结果。

## 构建与发布

完整原始素材随源码收录，来源与权利由案例素材清单记录。

| 命令 | 用途 |
| --- | --- |
| `npm run dev` | 本地开发，资源从本地内容目录加载；打开终端显示的地址，`Ctrl+C` 结束服务 |
| `npm run build:local` | 生成数据、检查 TypeScript、构建站点，并把本地内容和素材映射复制到 `dist/` |
| `npm run build:site -- --commit <已推送提交的完整 SHA>` | 生成数据、检查 TypeScript、构建站点，并按指定提交生成 GitHub 素材映射与部署目录 |

两种模式都由 Vite 编译工作台，生成站点入口、打包后的 JS／CSS、`site/public/` 的兼容入口与图标。各 Demo 以独立文档运行，保留各自的模块边界、加载顺序和 import map。

本地模式（`build:local`）适合离线使用与自托管，Demo 脚本和样式不做额外压缩。构建按 `contentPaths` 复制 `demos/`、`previews/`、`docs/`、`prompts/`、`agent/`、`site/runtime/`、`site/icons/` 和 `asset-cache-worker.js`，另复制 `data/asset-sources.js`。

线上发布模式（`build:site -- --commit <SHA>`）遵循最小发布面契约：`dist/` 不再复制已被 Vite 内联的 `data/*.json`（`dist/data/` 仅保留 `asset-sources.js`）、`entries/`、`agent/` 除 `catalog.json` 外的资料包 JSON，以及非运行态清单与上游归档（所有 `demos/*/*/source/`、`demos/*/*/assets-manifest.json`、`vendor/**/dependencies.md`、纯快照素材归档、`taste-skill` 除可运行资产、`library/type.json` 与 `LICENSES.md` 之外的文件、`*.d.ts`/`*.cjs` 与未被引用的上游包产物）；在线文档阅读器（`site/core/markdown.ts`）、详情页与 Agent 工作流自动将这些归档路径、资料包及 `site/`／`scripts/` 仓库源码链接路由至固定提交的 GitHub 地址。

发布模式在 `dist/demos/` 和 `dist/site/vendor-shared/` 使用 Rolldown 解析 JS，仅对含明确 ES 模块语法的文件紧凑排版。保留许可注释，关闭标识符改名和逻辑优化，只采用体积更小的输出。普通脚本、只含动态导入的脚本、文件名以 `.min` 或 `-min` 结尾的 JS／MJS 和 Demo 样式跳过压缩。CSS 仍按素材映射改写地址。

GitHub 模式按工作区文件清单与大小生成 `dist/data/asset-sources.js`。映射范围为进入 `dist/` 内容中至少 4096 字节（4 KiB）的媒体文件，扩展名为：图像 `.png/.jpg/.jpeg/.webp/.avif/.gif/.svg`；音视频 `.mp4/.webm/.mp3/.wav/.ogg/.m4a/.aac/.flac`；字体 `.woff/.woff2/.otf/.ttf`；三维及制作文件 `.glb/.gltf/.bin/.blend/.hdr/.ply`。映射中的文件由固定 GitHub 提交加载，其余文件随站点部署。在有未提交改动的工作树中预览 `build:site` 时，新增或修改的媒体保留在 `dist/` 本地交付，避免指向尚未推送的远端 SHA。清单格式为 `{ commit, baseUrl, assets: { [path]: bytes } }`。顶层 `baseUrl` 指向该提交的 GitHub Raw 根地址，`assets` 以仓库路径为键、文件字节数为值。资源 URL 形如 `https://raw.githubusercontent.com/MIBXR/web-atlas-next/<commit>/<path>`，路径各段按 URL 编码。

发布副本的 HTML／CSS 引用指向映射地址，并统一接入 `site/runtime/asset-runtime.js`；该共享运行时同步拦截 `fetch`、`Image`、`new Audio(url)`、`HTMLMediaElement`、SVG `image`／`feImage` 的动态 `href`、`FontFace`、`Element.setAttribute`、`innerHTML`、`a[href]` 与行内 `style`／`CSSStyleDeclaration`（通过同源根窗口共享的双向 `WeakMap` 透明 `Proxy` 兼容 WebIDL 原型借用与跨 iframe 写入，并按接收元素所属文档 `baseURI` 解析相对路径），同时对映射到 GitHub Raw 的图片和音视频自动补齐 `crossOrigin="anonymous"`，使 2D Canvas／WebGL 像素读取与双源回退、浏览器缓存无需任何条目白名单或源码热补丁即可工作。构建收尾自动执行 `dist-publish-contract` 硬断言（校验 0 `source/`、0 纯快照、无 `entries/` 或冗余 `data/*.json` 与 `agent/*.json`、扫描 `dist/` 全部 HTML 含 `<a href>`、CSS `url()`/`@import` 与 JS 模块导入确保不存在指向已剥离仓库文件的断链，核验全部卸载资产均真实存在于目标 Git 提交树，且 `dist/agent/catalog.json` 与 `dist/data/asset-sources.js` 的 `commit`、`baseUrl` 一致，目录中的 `source.repository` 与发布仓库匹配），并报告部署目录实际体积（超过 200 MB 时发出警告）。发布使用已通过 PR 合并并推送的源提交。

仓库内的 `data/asset-sources.js` 用于本地素材回退，可执行 `node scripts/build-asset-sources.mjs --commit <sha>` 生成，`<sha>` 为 40 位十六进制完整提交。发布构建独立生成部署目录中的映射。

两种构建都会把指向本地实体文件的 `%40` 引用写成 `@`。浏览器按完整 URL 匹配 import map，托管服务可能把依赖目录中的 `@` 重定向为 `%40`。本地模块路径键只需写一次，构建会补齐两种拼写，并保留显式映射。包名与外部 URL 不参与这一步。验收时在静态服务上核对重定向后的子模块请求和首屏交互。

### 浏览器验收

日常验收按条目 id 检查本次改动涉及的入口。两种构建都可在仓库根目录对当前 `dist/` 运行以下命令。构建、静态检查、导出和发布均不自动启动浏览器巡检。

改动涉及打包、素材分流、共享加载机制或多类页面时，可以建议全库巡检。先说明要检查的入口、视口、预计耗时及流量影响，取得用户对本次范围的明确确认后再运行。未确认时只做定向验收。全库巡检不是发布前置条件。

| 命令 | 覆盖范围 |
| --- | --- |
| `npm run check:site -- orchestrated teki-gg` | 只查指定案例或素材的桌面详情，可列出多个 id |
| `npm run check:site -- --mobile orchestrated` | 只查指定条目的 390 × 844 触摸视口 |
| `npm run check:site -- --all moerat-liquid-glass` | 在指定范围内另查独立 Demo 和登记的样例，按入口地址去重 |
| `npm run check:site -- --confirm-full` | 用户明确确认后，检查所有可运行案例和素材的详情 |

未给 id 且未显式确认全检时，命令提示用法并退出，不启动浏览器。单独的 `--all` 或 `--mobile` 不代表确认全检。只有本次确认的范围覆盖独立样例或手机视口时，才将相应选项与 `--confirm-full` 组合。

全库范围从本次构建生成的 `data/cases.json` 和 `data/materials.json` 读取，按有 `demo` 入口的条目计数。巧思复用来源案例，纯快照没有可运行入口。每个目标使用独立浏览器上下文，页面会请求首屏资源和预加载内容。轻量包会实际访问 GitHub Raw，全检可能耗时数分钟并产生大量网络流量。

命令只用 Node、Playwright Core 和本机浏览器。Windows 默认使用 Edge，其他系统默认使用 Chrome，可通过环境变量 `ATLAS_BROWSER` 指定已安装的 Playwright 浏览器通道（如 `msedge`、`chrome`、`chromium`）。检查在回环地址临时提供 `dist/`，使用独立浏览器上下文，结束后关闭。发布模式需要访问固定提交的 GitHub 素材。

浏览器检查脚本错误、请求失败、加载状态、可见图片和首屏像素。发生错误或超时时输出入口和原因，以非零状态退出。首屏可见后，仍需按[审查清单](docs/review.md)操作涉及的功能并对照画面。

### 发布到 Sites

托管方提供发布 checkout 后，按本次变更范围验收构建产物，再导出同一份产物。需要命令行定向验收时，在构建与导出之间按[浏览器验收](#浏览器验收)指定条目。

```sh
npm run build:site -- --commit <已推送提交的完整 SHA>
node scripts/export-site.mjs --checkout <绝对路径>
```

源码仓库与发布 checkout 的 `.openai/hosting.json` 需指向同一 Site，发布 checkout 的静态目录设为 `dist`。导出脚本核对部署索引与部署素材映射记录的提交号后同步 `dist/`，平台 helper 负责提交和发布。发布 checkout 的 `dist/**` 按 `-text` 保存。发布成功后在正式地址复核本次修改的核心操作。
