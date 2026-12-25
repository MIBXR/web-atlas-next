# Cat cursor 复刻对照

## 范围与条件

来源为 `https://cat-cursor-xi.vercel.app/#play` 的 2026-12-25 英文公开部署快照（作者 `@bitan_builds` / Bitan Paul）。复刻覆盖完整的 Play 交互舞台、16 组动作 Sprite sheet 与骨骼检视器、毛线球与仿 macOS 桌面文件 `meow.txt`、43 段原声 Web Audio 音效，并按仓库收录决策解锁上游打包源码中完整实现但在原站隐藏/置灰的 5 只动物与 1:1 方形发帖模式（`#x`、`#x-sheet`、`#x-mechanism`）。

使用同一台 Windows 上的 Edge（headless CDP），在 1440×900（DPR 1）桌面视口和 390×844（DPR 2，启用触摸仿真）移动视口、页面缩放 100% 下对照原站与本地独立 Demo。所有画面均由原生 2D Canvas 骨骼渲染管线与 DOM 实时绘制，未用截图或录屏替代实现；全程运行零控制台错误、零未捕获异常、零资源请求失败。

## 同视口几何对照

| 视口与元素 | 原站实测 (x, y, w, h) | 本地实测 (x, y, w, h) | 判定说明 |
| --- | --- | --- | --- |
| 桌面 1440×900 背景与字体 | `rgb(234, 234, 234)` / `Figtree` | `rgb(234, 234, 234)` / `Figtree` | 背景色 `#eaeaea` 与字族一致。 |
| 桌面顶栏 `header` | `(0, 0, 1440, 72)` | `(0, 0, 1440, 72)` | 完全一致。 |
| 桌面导航按钮宽度 (`Play` / `Sprite sheet` / `X`) | `61.2×44` / `114.1×44` / `44×44` | `61.2×44` / `114.1×44` / `44×44` | 按钮尺寸完全一致；本地新增 `Square` (`79.5×44`) 解锁 `#x` 视图，故 `Play` 与 `Sprite sheet` 整体左移 `87.5px`。 |
| 桌面 7 只动物按钮 `#cats button` | 7 枚 `44×44`，`x = 1068..1368`（后 5 枚 `aria-disabled="true"`） | 7 枚 `44×44`，`x = 1068..1368`（全部可点击解锁） | 位置和半径像素级一致；后 5 只去掉 `aria-disabled` 与灰显。 |
| 桌面底部动作栏 `#moves` | `(100, 756, 1240, 124)`，11 列 | `(100, 756, 1240, 124)`，11 列 | 坐标、宽、高和 11 格等分完全一致。 |
| 桌面 `meow.txt` 图标 `.file` | `(1338, 80, 92, 97.4)` | `(1338, 80, 92, 97.4)` | 位置与尺寸完全一致。 |
| 移动 390×844 顶栏 `header` | `(0, 0, 390, 60)` | `(0, 0, 390, 60)` | 完全一致；零横向溢出（`scrollWidth === 390`）。 |
| 移动音量与动物按钮 `#sound` / `#pick` | `(302, 8, 38, 44)` / `(340, 8, 44, 44)` | `(302, 8, 38, 44)` / `(340, 8, 44, 44)` | 完全一致；新增紧凑 `1:1` (`33.4×44`) 入口后不换行、不遮挡。 |
| 移动底部动作栏 `#moves` | `(4, 640, 382, 196)`，6 列 2 行 | `(4, 640, 382, 196)`，6 列 2 行 | 完全一致；触控端文案自动切换为 `Walk / Tap / Long press / Three fingers / Two fingers / Meow` 等。 |
| 移动 `meow.txt` 图标 `.file` | `(308.6, 67, 79.1, 86.9)` | `(308.6, 67, 79.1, 86.9)` | 完全一致。 |

坐标单位为 CSS px。角色瞬时步态、毛线球漂移位置、漫画气泡抖动与闪烁状态未做锁相，桌面基准原站对照图归档于 `previews/cases/cat-cursor-reference.png`，本地正式预览图归档于 `previews/cases/cat-cursor.jpg` 与 `previews/cases/cat-cursor-mobile.jpg`。

## 交互与状态矩阵

| 模块／状态 | 触发方式与可见响应 | 验证结果 |
| --- | --- | --- |
| 开场落座与精细指针接管 | 进入 `#play` 后角色从右侧进场落座，在精细指针设备上通过 `html.live` 隐藏原生指针并由全屏 2D Canvas 接管 | 通过；实测桌面端画布实时输出，移动鼠标角色转向追随。 |
| 11 项输入与底部实时动作栏 | 底部 11 格实时 Canvas 缩略动作（Move、Left/Right/Middle click、Drag yarn、Load、Scroll、Volume、Shake gently、Shake hard、Rest）；点击直接触发对应状态并点亮琥珀椭圆光斑 | 通过；桌面 11 列、移动端 6×2 均正常联动且按钮文案随输入模式和物种更新。 |
| 声音开关与竖向音量滑块 | 点击顶栏 `#sound` 切换静音/有声，点击底部 `Volume` 或按音调触发角色发声并弹出左侧竖向 `#vol` 音量条，播放对应物种多变体 MP3 | 通过；43 个原生 `.mp3` 文件零失败加载。 |
| 毛线球微玩具 | 右下角 Canvas 绘制金色毛线球与尾线，可拖动、抛掷并在角色靠近/拍击时带弹性滚动与碰撞弹跳 | 通过；位置随视口自适应，不阻挡顶栏与菜单操作。 |
| 仿 macOS `meow.txt` 与 Finder 菜单 | 右键 `meow.txt` 弹出 14 项磨砂玻璃菜单、二级子菜单与 7 色标签点；测试 `Open` 弹出 TextEdit 窗口（显示 `meow / To do 1. Nap 2. Catch the yarn 3. Nap again`）、`Get Info` 弹出信息面板、`Duplicate` 生成 `meow copy.txt`、支持 `Rename` / `Compress` / `Move to Trash` | 通过；全部窗口关闭与文件复制行为实测通过。 |
| Sprite sheet 与骨骼检视器 (`#sheet`) | 16 组完整动画循环（Idle 至 Roll）、8 方向朝向盘、逐帧拖动条、0.25x / 0.5x / 1x 变速、`Show bones` 分色 3D 骨骼叠加、下方 16 条惰性渲染帧带 | 通过；切物种时动作名（如 `Purr and turn` / `Wag and turn` / `Wash face` / `Jump for joy`，`Meow` / `Bark` / `Arf` / `Squeak` / `Thump`）同步切换。 |
| 移动端动物切换面板 | 宽度 ≤940px 收折为单枚当前动物按钮，点击展开包含全部 7 只动物的悬浮圆角面板 | 通过；390×844 下实测弹出 `210×110` 面板并显示全部 7 只动物。 |

## 解锁的官方打包内容

公开原站（`https://cat-cursor-xi.vercel.app/#play`）在运行代码中已经完整打包了下列功能，但在 UI 上将其禁用或隐藏；本地版本按收录决策全部解锁为正式运行资产：

1. **5 只原站标为 `Coming soon` 的完整动物与骨骼/动作覆盖**：
   - **Brown dog**（棕色小狗）：重力垂耳仿真、关节下颌/舌头、白色尾尖、`Wag and turn` 与 `WOOF!` 气泡 + 吠叫/喘气/狗睡眠音效。
   - **Pug**（八哥犬）：宽脸黑面具、短垂耳、双圈螺旋卷尾、`ARF!` 气泡 + 短吠音效。
   - **Dachshund**（腊肠犬）：压低加长躯干、褐色眉斑与四爪袜斑、长垂耳、`WOOF!` 气泡（并顺带修复原包张嘴时下颌描边数组未遍历的细微渲染瑕疵）。
   - **Golden hamster**（金色仓鼠）：鼓起球形颊囊、圆耳短尾、双手搓脸 (`Wash face`) 与 `SQUEAK!` 气泡 + 吱吱/啃咬/仓鼠睡眠音效。
   - **Grey rabbit**（灰兔）：双长垂耳随惯性摆动、白色绒球尾、凌空扭身腾跃 (`Jump for joy` / Binky) 与 `THUMP!` 气泡 + 跺脚/咀嚼/兔睡眠音效。
2. **29 段原站隐藏物种 MP3 音效**：连同猫咪与通用音效共 43 个原生 `.mp3` 文件全部提取至 `assets/sound/`。
3. **1:1 方形发帖模式（`#x`、`#x-sheet`、`#x-mechanism`）**：通过顶栏新增的 `Square`（窄屏 `1:1`）入口进入：
   - `#x`（Playground）：居中 1:1 方形画布，底部动作栏变为 6×2 共 12 格，解锁第 12 格 `#swap` 动物循环按钮（实时预览下一只动物并点击切换）。
   - `#x-sheet`（Sprite sheet）：2×8 全览 16 组动画各 4 帧；点击任意动作组可钻取至 4×4 共 16 帧的单动作分解视图，右上角 `All animations` 返回。
   - `#x-mechanism`（Mechanism）：将主骨骼播放器迁入方形舞台，支持与 `#sheet` 一致的 16 组动作、8 方向、变速与 `Show bones` 骨骼透视。

## 接入差异与限制

- **源码组织**：将原站单文件压缩打包脚本 `app.js` 拆分为 11 个原生 ES 模块（`demo/*.js`）及独立样式 `demo/styles.css`，并将内嵌 base64 音频与字体还原为 43 个 `.mp3` 和 2 个 `.woff2` 文件，Google Fonts 的 Figtree 亦完整本地化。
- **嵌入安全**：在 iframe 内嵌场景（`window.self !== window.top`）下路由切换使用 `history.replaceState` 替代 `pushState`，防止污染外层参考库的浏览器后退栈；独立标签页打开仍保留 `pushState`。
- **已知边界**：原站 `#play` 的精细指针隐藏与光标替换面向桌面鼠键设备，触摸设备自动切换为点按走动与手势文案；`prefers-reduced-motion: reduce` 仅关闭 CSS 过渡，Canvas 骨骼动画仍按用户点击播放。

制作拆解与许可分别见 [source/README.md](source/README.md)、[LICENSES.md](LICENSES.md) 与 [assets-manifest.json](assets-manifest.json)。
