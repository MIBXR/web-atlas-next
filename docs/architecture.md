# Web Atlas 系统架构书

> **文档定位**：本文档面向希望理解 Web Atlas 整体设计与运行机制的**人类读者与维护者**，采用标准软件架构文档结构说明系统的边界、分层、数据流、核心运行时协议与关键架构权衡。条目收录流程、字段规范与 Agent 维护约束请查阅 [贡献指南](../CONTRIBUTING.md) 与 [Agent 取材说明](agent.md)。

| 元信息 | 说明 |
| --- | --- |
| 适用仓库 | `MIBXR/web-atlas-next` |
| 核心形态 | 纯静态网页设计参考工作台（React 19 + TypeScript + Vite 8 + 零后端） |
| 内容规模 | 详见 [README 内容统计](../README.md) |
| 关联指南 | [使用指南](guide.md) · [贡献指南](../CONTRIBUTING.md) |

---

## 1. 系统定位与核心目标

Web Atlas 是一个**面向网页与网页应用的设计参考库**。它解决的核心问题不是“收集截图灵感”，而是把真实网站的页面构成、交互机制、组件库与原始素材以**可运行、可检索、可对照、可带走复用**的方式长期保存下来。

围绕这一目标，系统在架构上确立了五项核心质量属性：

1. **单点内容真源（File-as-Database）**：所有条目元数据、可运行 Demo、研究笔记与许可原文直接作为普通文件存在 Git 仓库中，无数据库、无运行时后端服务。
2. **双态体验自洽**：同一个 Demo 既可在工作台舞台内通过 `<iframe>` 协同运行，也可在新标签页或导出目录中脱离工作台独立运行，两种形态都完整、无报错。
3. **离线完整与线上轻量兼得**：仓库本地保留全量原始媒体（约 3.3 GB），而面向公网部署的轻量静态包自动剥离 `>= 4 KiB` 媒体、`agent/` 单条资料包与非运行态 `source/`／纯快照归档至固定 Git Commit 的不可变镜像，并在发布副本中紧凑输出 ES 模块，兼顾部署体量与长期可复现性。
4. **低闪烁与低打扰交互**：视口切换、深浅色同步、多样例热切与加载过渡由统一运行时托管，避免首帧闪白、无谓的 `iframe` 重载与浏览器后退栈污染。
5. **人机双通道消费**：同一份内容真源在构建期同时派生出面向人类的工作台数据与面向 AI Agent 的结构化索引、Prompt 文档和离线资料包。

**明确的非目标**：不提供服务端动态计算或用户账号体系；不收录以固定时间线为主导的视频／操作台作品（该类作品归属独立的兄弟库 Motion Atlas）；不修改第三方原文快照的原始字节。

---

## 2. 总体分层架构

Web Atlas 采用自底向上的**四层纯静态架构**，每一层的职责与依赖方向清晰单向：

![Web Atlas 四层系统总体架构](architecture/system-architecture.svg)

| 层级 | 核心目录 | 职责概述 |
| --- | --- | --- |
| **Layer 1 · 内容真源层** | `entries/`（含 `labels.json`）、`demos/`、`docs/`、`previews/` | 唯一的手工维护边界。案例、巧思、素材以同一 `id` 对齐，遵循四层目录契约（运行入口与资产、固定版本 `vendor/<pkg>@<ver>/`、随运行体留存的 `fonts/` 与 `licenses/`/`LICENSES.md`、零运行依赖的 `source/`）及三类素材（可运行 / 混合快照 / 纯快照）边界。 |
| **Layer 2 · 构建与发布层** | `scripts/build*.mjs`、`scripts/check.mjs` | 将真源派生为站点数据 `data/`、复用文档 `prompts/` 与结构化资料包 `agent/`；执行 9 项零例外结构与发布防回归门禁（8 项静态校验 + `build:site` 的 `dist-publish-contract` 断言）；按本地全量或 GitHub 镜像模式打包 `dist/`。 |
| **Layer 3 · 工作台与运行时层** | `site/app/`、`site/core/`、`site/ui/`、`site/tools/`、`site/registry/`、`site/runtime/` | 基于 React 19 与 Arc UI 构建的浏览器 SPA，以及供内嵌/独立 Demo 共同复用的零依赖运行时脚本与 Service Worker 缓存。 |
| **Layer 4 · 消费入口层** | 网页工作台、独立 Demo、`scripts/atlas.mjs` | 分别服务于浏览器交互式查改比对、单页独立体验，以及 CLI / Agent Skill 自动化检索与源码导出。 |

---

## 3. 内容模型与构建发布管线

### 3.1 三类核心领域模型

仓库以 `entries/{cases,patterns,materials}/<id>.json` 作为结构化元数据入口，形成清晰的三层内容关系：

- **案例（Case）**：真实网站在标注采集日期的完整或局部交互复现，包含构成拆解、主题/声音行为、适用边界、复用 Prompt 与关联的 `patternIds`。
- **巧思（Pattern）**：从案例中抽离出的单一视觉、动效、声音或信息组织机制，通过 `sources[].caseId` 反向关联来源案例，并附带定位焦点（`focus`）用于在详情舞台中自动高亮或滚动到观察位置。
- **素材（Material）**：可直接取用的可复用资源，按取材用途分为界面组件、动效与图形、图标、配色、字体与排版、图像与海报及 Agent Skill 七类；站点以 `category` 组织浏览与筛选，以 `type` 标识资料包内的资源形式，可运行素材则通过 `demos[]` 提供可切换样例，由外层舞台与内嵌页协同浏览。

### 3.2 构建、双模式静态导出与媒体缓存链路

内容从 Git 真源到浏览器呈现经过**构建期派生**与**运行期解析缓存**两段流水线：

![Web Atlas 构建、双模式发布与媒体缓存管线](architecture/build-and-asset-pipeline.svg)

1. **内容构建（`npm run build`）**：
   - `scripts/build.mjs` 读取 `entries/`（含 `entries/labels.json`）与 `docs/`，统一产出 `data/{cases,patterns,materials,docs,labels}.json`、`prompts/`、`agent/catalog.json` 及单条目资料包 `agent/*/*.json`，并刷新 `docs/cases/README.md` 与 `README.md` 计数块。
   - 构建 `agent/materials/*.json` 时，`scripts/build-materials.mjs` 会自动扫描素材入口 HTML，把实际引用的 `site/runtime/embed-theme.js`、`site/runtime/embed-demo.js` 等运行时一并打入资料包，确保导出即可运行。
2. **完整性门禁（`npm run check`）**：
   - 在 LF 换行、忽略文件与 50 MiB 单文件上限之外，执行 8 项零例外静态门禁：`no-runtime-source-ref`、`no-license-only-in-source`、`demo-tree-hygiene`、`entry-and-orphan-parity`、`html-css-and-markdown-links`、`no-stale-generated-artifacts`、`no-monkey-patch-or-whitelist`、`repro-script-inputs`。
3. **双模式静态打包（`scripts/build-static.mjs`）**：两种模式共用 Vite 编译后的工作台。Demo 是独立文档，保留脚本顺序、URL 和模块边界。
   - **本地全量模式（`--assets=local`）**：将工作台打包产物与全部 `demos/`、`previews/` 等内容目录复制到 `dist/`，保留原始媒体、归档和资料包，Demo 不做额外压缩，适合自托管。
   - **线上轻量模式（`--assets=github --commit <40位SHA>`）**：剔除所有 `demos/*/*/source/`、纯快照素材目录、`taste-skill` 非运行上游文件、非运行态清单与非浏览器构建产物（`assets-manifest.json`、`vendor/**/dependencies.md`、`*.d.ts`/`*.cjs` 等）、`agent/` 除 `catalog.json` 外的资料包以及已内联的 `data/*.json` 与 `entries/`（`dist/data/` 仅保留 `asset-sources.js`）；扫描保留目录中 `>= 4 KiB` 的媒体文件（排除工作区未提交改动），从 `dist/` 中剥离并改写 HTML/CSS 指向该不可变 Git Commit 的 `raw.githubusercontent.com` 地址，注入 `site/runtime/asset-runtime.js`，仅对有明确模块语法且未标明压缩的 JS 执行紧凑排版。普通脚本可能共享全局变量，插件注册也可能依赖函数名与类名，因此 Demo 的脚本压缩关闭标识符改名和逻辑优化。CSS 只处理引用。构建结束时执行 `dist-publish-contract`，核对发布目录、依赖路径和素材来源。
4. **按需浏览器验收**。独立命令 `npm run check:site -- <条目 id>` 从实际 `dist/` 启动临时静态服务，用 Playwright 核对指定入口的加载状态、运行错误、资源和画面。全库巡检须经用户明确确认，详见[浏览器验收](../CONTRIBUTING.md#浏览器验收)。
5. **运行期双源回退、远端文档路由与 Service Worker 缓存**：
   - `site/runtime/asset-runtime.js` 同步拦截 `fetch`、`Image`、`new Audio(url)`、`HTMLMediaElement`、SVG `image`／`feImage` 的动态 `href`、`FontFace`、`Element.setAttribute`、`innerHTML`、`a[href]` 以及行内 `style`／`CSSStyleDeclaration`（通过同源根窗口共享的双向 `WeakMap` 透明 `Proxy` 保证 WebIDL 原型透明性，跨文档写入一律按接收元素所属文档 `baseURI` 解析相对路径），并对映射到 GitHub Raw 的图片和音视频自动补齐 `crossOrigin="anonymous"` 以保障 Canvas/WebGL 像素读取（无需条目白名单或源码热补丁）；本地模式默认 `auto` 策略优先读本地并在失败时切至固定 Commit 镜像（保留视频播放进度），线上 `build:site` 模式注入 `github` 策略直连固定 Commit 镜像消除本地 404，均支持 `?assets=local|github|auto` 按需覆盖。
   - `site/core/markdown.ts` 在发布模式下将指向 `source/`、纯快照归档与 `site/`/`scripts/` 仓库源码的相对链接自动路由至固定 Commit 的 GitHub Raw/Blob/Tree 地址，文档页“原文”按钮直接链接对应远端地址。
   - 根目录 `asset-cache-worker.js` 由 `site/runtime/asset-cache.js` 注册，按 `asset-sources.js` 的顶层 `baseUrl` 和仓库路径定位固定提交的媒体，响应体字节数与 `assets[path]` 一致才写入 Cache Storage（上限 **256 MiB**，按存入顺序淘汰）。视频和带 Range 请求头的资源走网络透传（`networkOnly`），不写入持久缓存。同一站点下嵌入预览与独立打开的页面共享此缓存，而 HTML / JS / CSS 始终走网络获取最新代码。

---

## 4. 前端工作台与核心子系统

工作台位于 `site/`，采用无后端 SPA 架构，核心模块职责分明：

| 子系统 | 关键模块 | 设计要点 |
| --- | --- | --- |
| **路由与状态** | `site/core/router.ts`、`store.ts`、`search.ts`、`scroll-guard.ts` | 纯 Hash 路由（`#/<kind>/<id>?...`），筛选条件、搜索词、比较列表与当前样例均编码在 URL 中，刷新与分享可还原；`public/*.html` 提供旧路径兼容跳转；收藏通过 `localStorage` 保存并支持 JSON 导入导出。 |
| **界面与设计系统** | `site/registry/`、`site/ui/Shell.tsx`、`ListPage.tsx`、`DetailPage.tsx` | 复用 Arc UI 组件原件与统一 CSS Token；桌面端支持可收起侧栏与双栏详情，移动端自动切换为抽屉导航与上下排版。 |
| **三类交互舞台** | `site/app/stage.tsx`、`details.tsx`、`material-demo.ts` | `CaseStage`、`PatternStage` 与 `MaterialStage` 共用 `DemoFrame`，提供**适应面板 / 桌面 1440px / 手机 390px** 三档视口模拟（先按目标 CSS 宽度排版，再等比缩放进舞台）、重播与新标签页打开；其中 `MaterialStage` 将物理 `iframe` 加载与逻辑当前样例解耦，实现多样例零重载热切。 |
| **交互工具** | `site/tools/lab/`、`site/tools/workflow/`、`site/ui/ComparePage.tsx` | **设计实验室**支持实时调节配色角色、字体、留白、动效与巧思组合并导出 JSON/Prompt；**比较页**支持 2–3 个案例逐字段并排对照；**Agent 工作流**提供索引检索与资料包下载入口。 |
| **文档阅读器** | `site/ui/DocsPage.tsx`、`site/core/markdown.ts` | 实时拉取 `docs/` Markdown 并由 `marked` 渲染，自动生成双级章节目录（TOC）与滚动高亮，并将文档内的相对链接自动转换为站内文档、条目跳转或新标签打开。 |

---

### 4.1 重负载 Demo 的启动与恢复

条目通过 `renderLoad.heavy` 声明持续高开销，`renderLoad.preview` 表示 Demo 提供可选的轻量实现。判断与验收见[收录规范](../CONTRIBUTING.md#demo-渲染负载)。`DetailLayout` 仅为声明重负载的舞台挂载 `site/ui/RenderGate.tsx`。卡片过渡使用原有 `StageCover` 和 `DetailPhase`，进入活动态才显示选项。未选择时不挂载 Demo iframe。

画质只属于本次详情会话。壳体将 `atlasQuality=original` 或 `atlasQuality=light` 写入 Demo 地址，保留已有查询和锚点。独立入口缺省使用原画质。网页巧思按当前来源隔离选择，素材热切沿用同一实例。素材初始化失败由 `AtlasMaterialLoading.fail` 报告，宿主通过 `watchFrame` 接收失败状态。

加载失败、未捕获的运行错误或图形上下文丢失时，舞台卸载失败的实例，显示失败提示并提供同档重试、可用的另一档和返回。返回优先恢复来源列表，直达详情则回到所属库。普通条目沿用各自的加载和重试流程。

## 5. 宿主 ↔ 内嵌 Demo 三大运行时协议

Web Atlas 最具工程特色的部分是工作台宿主与内嵌 `<iframe>` 之间的通信层。三大协议统一由 [`site/runtime/embed-loading.js`](../site/runtime/embed-loading.js) 中的 `watchFrame()` 托管，共享同一套**门禁与信封机制**：宿主只在直接子 `<iframe>` 上写入递增会话号 `data-atlas-session` 与身份属性，所有消息强制校验 **同源 + `v: 1` + `session`**，从而天然隔离 Demo 内部嵌套的子 iframe（如 `arc-ui` 的 `?frame=1`、`animejs` 的官方例程框）并丢弃重播前的过时消息。

![Web Atlas 宿主工作台与内嵌 Demo 三大运行时协议](architecture/host-demo-protocols.svg)

### 5.1 加载进度与状态协议

- **定位**：统一管理加载遮罩、慢加载提醒（12s）、卡死超时（90s）与重试控制，避免空白或未就绪画面过早暴露。
- **双路径兼容**：普通页面零接入即可由宿主通过 `iframe.load`、响应状态与 150ms 防闪屏延迟自动接管；重资源页面（如 WebGL 场景、多视频案例）通过 `case-loading.js` / `material-loading.js` 或 `publishLoadState()` 主动上报 `snapshot` / `presented` / `error`（附带 `attempt` 与单调 `seq`），在首帧真正绘制完成后再撤去遮罩。
- **素材启动接入**：可运行素材在入口引入 `case-loading.css` 与 `material-loading.js`，通过脚本的 `data-ready` 声明首屏渲染完成后才插入的目标元素，或将首屏初始化交给 `AtlasMaterialLoading.run(promise)`，由框架统一捕获启动异常、上报进度并提供重试；单个色板、图标或切样后按需拉取的资源则各自局部恢复，不影响其余可用内容。
- **自带入场动画的案例**：通过 `case-loading.js` 的 `data-native` 指定作品自身的加载层、`data-entry` 指定相对页面的入口模块；该模块导出 `start({ advance, slow })`，在关键任务推进时调用 `advance()`，若因无进展触发慢加载则由 `slow` Promise 通知结束对次要资源的等待，首帧交接后返回 `ready` 或 `degraded`，入口加载或执行失败时同样由框架接管重试。

### 5.2 深浅色主题同步协议

- **首帧零闪白**：宿主在加载 iframe 前即写入 `data-atlas-theme="dark|light"`。接入 [`site/runtime/embed-theme.js`](../site/runtime/embed-theme.js) 的 Demo 在 `<head>` 中同步读取该属性并立刻设置 `data-theme` 或 `.dark` 类，不等异步消息。
- **内嵌与独立自洽**：内嵌态以工作台切换为最高优先级，通过 `theme` / `theme-request` 实时联动；独立打开时（`hosted === false`）零 `postMessage`，按 `页内手动(sessionStorage) → URL ?theme= → 同源工作台偏好(localStorage) → 系统 prefers-color-scheme` 依次兜底；保持原作固定视觉的案例与素材不引入此脚本。

### 5.3 样例下拉框双向热切协议

- **定位**：用于包含多个内部样例的素材详情页（多页海报类素材仍保留独立子页），让外层下拉框、上下翻页、父地址栏 `?demo=`、右侧参数表、重播与新标签页操作同 Demo 内部导航保持实时双向同步。
- **关键机制**（[`site/runtime/embed-demo.js`](../site/runtime/embed-demo.js) + [`site/app/material-demo.ts`](../site/app/material-demo.ts)）：
  - **文档身份锁**：每份 HTML 文档启动时生成唯一 `documentId`（UUID），跨页跳转（如 `0010-vigil` 切换到 `demo/space/index.html`）自动换新锁并重握手。
  - **同文档零重载热切与两段确认**：外层切样例时先发 `demo-select`（400ms 存活超时）；若 Demo 需异步加载模块，立即回 `demo-ack (accepted)` 将超时延至 8000ms，渲染完成后再回 `done`；快速连续点击由 `AbortController` 自动取消旧请求（Latest-Wins）；超时或 `rejected` 时无缝退回冷加载 `iframe.src`。
  - **极简 URL 与历史栈保护**：父地址栏只记录已收录的 `?demo=<id>`，内嵌态页内与外层切换统一使用 `history.replaceState`（跨 HTML 链接用 `location.replace`），保证用户点击一次浏览器后退即可返回列表页；Demo 导航到未收录子页时主动上报 `id: null`，外层清空 `?demo=` 并显示“页内视图”提示，重播与新标签页仍保留完整 `href`（含如 `?lang=tr` 等内部附加状态）。
  - **零侵入兜底**：未改动的第三方只读快照（如 `taste-skill`）由宿主通过同源事件被动探测 `contentDocument.URL` 实现同步。

---

## 6. 关键架构决策（ADR 摘要）

| 决策主题 | 采用方案 | 放弃的替代方案 | 核心理由与权衡 |
| --- | --- | --- | --- |
| **数据存储** | Git 仓库文件（JSON + 静态 Demo）+ 构建期生成派生 JSON | 后端 API + 数据库 / CMS | 零部署成本、天然版本化、便于 Agent 与人类离线直读和整体导出；代价是更新内容需执行一次 `npm run build`。 |
| **前端路由** | 纯 Hash 路由（`#/...`）+ 兼容 HTML 入口 | Browser History API 路由 | 在任意静态托管路径（包括子目录或纯本地静态服务器）下刷新深链接都不会 404，无需服务端 rewrite 配置。 |
| **大媒体与归档分发** | 仓库存全量原件，线上构建剥离 `source/`、纯快照与非运行态归档/资料包，按 `>= 4 KiB` 将媒体映射至固定 Git Commit 镜像 + 统一 `asset-runtime.js` CORS 拦截 + SW 缓存 + 发布态 ES 模块紧凑排版 | 全部打进站点包，或维护逐条目白名单 / 第三方对象存储 | 线上 `dist/` 随实际运行文件规模变化，锁死 40 位 SHA 保证内容不可变、零额外付费存储运维且零特例补丁；缺点是公网首次访问大媒体或远端文档需拉取 GitHub Raw。 |
| **多样例同步** | 物理加载与逻辑样例解耦 + 显式 `v: 1` 双向协议 + 极简 `?demo=` + `replaceState` | 每次切换重写 `iframe.src`，或让子页直接操作 `window.parent` | 消除 WebGL / 大画廊切换时的重载闪烁，彻底解耦父子窗口，避免污染浏览器后退栈；未收录子页路径不写入父 URL，换取清晰简洁的链接语义。 |
| **内嵌与独立双态** | 共享运行时按直接父 `iframe` 工牌自动区分 `hosted` 状态 | 维护两套入口 HTML，或假设页面总在 iframe 内运行 | 保证任意 Demo 点“新标签页”或被 `atlas.mjs export` 导出后依然自洽可用，不因缺少父窗口报错。 |

---

## 7. 代码目录地图与延伸阅读

```text
web-atlas-next/
├── entries/                 # [真源] cases / patterns / materials 结构化条目 JSON 与 labels.json 字典
├── demos/                   # [真源] 可运行案例与素材本体、vendor 固定依赖与许可
├── docs/                    # [真源] 人类阅读文档（指南、本架构书、研究文档）
├── previews/                # [真源] 封面与画廊预览图
├── site/
│   ├── app/                 # Web Atlas 专属入口与舞台（DemoFrame、material-demo 热切控制器）
│   ├── core/                # Hash 路由、Markdown 渲染、搜索、收藏存储
│   ├── ui/                  # 工作台壳层、列表/详情/比较/文档页
│   ├── tools/               # 交互实验工具：设计实验室（lab/）与 Agent 工作流（workflow/）
│   ├── registry/            # Arc UI 组件库原件与基础样式 Token
│   └── runtime/             # 共享运行时（embed-loading / embed-theme / embed-demo / asset-runtime）
├── scripts/                 # build / check / build-static / export-site / atlas CLI / 制作模板
├── asset-cache-worker.js    # 固定 Commit 媒体 Service Worker 缓存（256 MiB）
└── data/ · prompts/ · agent/ # [构建生成] 站点数据、复用 Prompt 与 Agent 资料包
```

- **上手操作与日常浏览**：见 [Web Atlas 使用指南](guide.md)
- **面向 Agent 的检索与导出**：见 [Agent 取材说明](agent.md)
- **条目新增流程、字段规范与审查标准**：见 [贡献指南](../CONTRIBUTING.md)
