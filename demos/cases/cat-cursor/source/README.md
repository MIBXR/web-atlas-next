# 上游来源与本地拆解说明

本案例基于 `https://cat-cursor-xi.vercel.app/#play` 的 2026-12-25 公开部署快照制作（作者 `@bitan_builds` / Bitan Paul，原始入口为单个 HTML 与打包后的 `app.js`）。本目录用于说明上游结构与本地拆分方式；所有运行文件位于上一级 `index.html`、`demo/`、`assets/` 与 `fonts/`，运行时不引用 `source/`。

## 打包结构与本地模块对应

原站 `app.js` 将 10 个内部模块、43 段 base64 编码 MP3 音频及 2 份 base64 编码 Inter WOFF2 字体合并为单一脚本。本地将其拆解为清晰的原生 ES 模块并还原为独立二进制文件：

- `demo/pose.js`：姿态结构定义与插值/平滑辅助
- `demo/rig.js`：2.5D 斜俯视投影（22° 仰角）、双骨解析 IK、椭圆协方差投影 SDF、平滑最小元球混合、Marching Squares 轮廓与 Chaikin 平滑、白色贴纸描边、深度测试内高光、3D 表面投射条纹、漫画沸腾气泡与骨骼叠加层
- `demo/clips.js`：16 组完整动画循环（Idle / Walk / Run / Sit / Loading / Lie down / Sleep / Wake up / Left paw / Right paw / Both paws / Spin and fall / Purr and turn / Stretch / Meow / Roll）
- `demo/animals-dog.js`：犬科扩展（Brown dog、Pug、Dachshund）——重力垂耳仿真、关节下颌/舌头、八哥犬卷尾与黑脸面具、腊肠犬加长体躯与袜斑，以及摇尾、喘气、转圈入睡、吠叫等专属动作；修复了原包腊肠犬张嘴时下颌外描边数组未遍历的细微瑕疵
- `demo/animals-hamster.js`：仓鼠扩展（Golden hamster）——球形颊囊、圆耳、短尾、搓脸与吱吱叫
- `demo/animals-rabbit.js`：兔科扩展（Grey rabbit）——长耳垂摆、绒球尾、跺脚与开心腾跃（Binky）
- `demo/controller.js`：角色控制器、11 项桌面输入状态机、摇晃检测、毛线球/桌面互动、开场落座演出
- `demo/audio.js`：Web Audio API 多声道播放、音量淡入淡出、各物种发声与循环声部调度
- `demo/yarn.js`：Canvas 毛线球物理与拖拽击打交互
- `demo/desktop.js`：模拟 macOS 桌面文件 `meow.txt`、Finder 右键菜单与二级菜单、色标、TextEdit / Get Info 窗口、重命名、复制、压缩与移到废纸篓
- `demo/main.js`：路由与视图调度（`#play`、`#sheet` 以及解锁的 1:1 方形模式 `#x`、`#x-sheet`、`#x-mechanism`）、头部导航、动物切换器、底部实时缩略动作栏、精灵表与骨骼检视器；在 iframe 嵌入环境下改用 `history.replaceState` 避免污染宿主浏览历史

## 解锁的官方打包内容

按仓库收录决策，上游打包源码中完整实现但在公开站隐藏/置灰的全部能力均已作为运行资产解锁：

1. **5 只原站标为 `Coming soon` 的动物**：Brown dog、Pug、Dachshund、Golden hamster、Grey rabbit（连同 Black cat、Orange striped cat 共 7 只可选）。
2. **29 段原站隐藏物种音效**（总计 43 个原生 `.mp3` 文件）：全部自 `app.js` 音频字典逐字节提取至 `assets/sound/`。
3. **1:1 方形发帖模式**：顶部导航新增 `Square` / `1:1` 入口进入 `#x`（含第 12 格动态切换动物按钮 `#swap`）、`#x-sheet`（2×8 全览与点击展开 4×4 单动作表）和 `#x-mechanism`（紧凑骨骼检视器），同时保留作者的 X 外链（`https://x.com/bitan_builds`）。

许可索引见 [LICENSES.md](../LICENSES.md)，逐文件素材明细见 [assets-manifest.json](../assets-manifest.json)，同视口对照与验证结果见 [fidelity.md](../fidelity.md)。
