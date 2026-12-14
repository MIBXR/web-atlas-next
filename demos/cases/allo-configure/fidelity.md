# Allo Configure 分步字集定制器（`allo-configure`）复现对照记录

- **原站地址**：`https://allo.joshpuckett.me/configure`
- **采集日期**：`2026-12-13`
- **对照视口**：桌面 `1440×900`（DPR 1，浅色 / 深色）、手机 `390×844`（DPR 2，浅色）
- **字体版本**：上游固定提交 `966975b4ea954dcdbb8eabd15e4fbfa313433775`（`v1.2.5`）

## 模块与状态对照矩阵

| 模块／状态 | 原站定位 | 起始条件与触发 | 原站可见响应与先后 | 本地对应 | 证据与判定 |
| --- | --- | --- | --- | --- | --- |
| 分屏壳体、纵向滚动吸附与进度条 | `.cfg.sp` / `.sp-scenes` / `.sp-dots` | 桌面 `50% / 50%` `100dvh` 固定视口，左栏 `scroll-snap-type: y mandatory`；手机 `<=860px` 上预览（`54svh`/`38svh`）下表单 | 相邻步骤在左栏柔淡预示（`opacity: 0.15; translate: 0 16px`），切步或滚轮自动吸附居中；顶部圆点当前项展开为 `34px` 胶囊并支持回跳与 `<` 返回 | `#cfg-root`、`#sp-scenes`、`#sp-dots` | 桌面与手机截图及滚轮/点击切步核对；通过 |
| Step 0 欢迎可拖拽贴纸幕布与错峰掀起转场 | `.sp-scene.first` / `.sp-pile` / `.st-at` | 首入铺满 32 枚桌面 / 12 枚移动语义贴纸（含 `$0.00 FREE` 齿边星爆、`OFL` 环形印章、`Make a POSTER` 撕条传单、立体挤出 `Allo.` 徽章、滚动 `70+ languages` 等）；拖拽贴纸或点击 `Start ↓` | 贴纸自带待机轻摆且支持自由拖拽置顶（伴随 `pop`/`drop` 音效）；点击 `Start ↓` 后各贴纸按 `--wait`/`--drift`/`--turn` 错峰向视口上方掀起，同时右侧预览舞台从下方同步升入（`1400ms` 弹性缓动） | `[data-step="hello"]`、`#sp-pile`、`stickers.js` | 桌面（浅/深）与手机截图对照；通过 |
| Step 1 弹簧形变圆角滑块 | `.rs` / `#rond-slider` | 悬停、横向拖拽或方向键调节 `ROND 0–100` | 手柄与填充条 `border-radius` 随数值从锐角方块平滑形变为圆形胶囊，在 `0 / 50 / 100` 处具磁吸刻度；拖拽或悬停时彩色胶囊标签（`Crisp`/`Neat`/`Warm`/`Friendly`/`Soft`/`Bubbly`）以阻尼弹簧从手柄后方探出并随速度轻倾，手柄随拖动速度轻微拉伸压扁 | `#rond-slider`、`demo.js` 弹簧 RAF 循环 | Step 1 截图与交互核对；通过 |
| Step 2 字重选择、悬停 KB 浮签、呼吸字重波与增量气泡 | `[data-step="weights"]` | 勾选 100–900 九格或 `Every weight`；选中静态字重卡支持横向拖拽微调（如 `400–499`） | 悬停任意卡片上方弹出黑色圆角 KB 提示气泡（`.sp-tip`）；`Every weight` 标题展示连续呼吸字重波（`.breathe`），勾选 4 个及以上静态字重时弹出绿色 `Smaller` 胶囊（`.sp-smaller`）；底部主按钮按精确子集校准表更新总 KB 并在上方弹射倾斜橙色 `+N KB` / 绿色 `−N KB` 浮标 | `#weights-grid`、`#weights-all-wrap`、`budget.js`、`#sp-points` | Step 2 截图（含 `+12 KB` 与 `Smaller`）与交互核对；通过 |
| 右侧实景舞台（App 钱包 / Marketing 派对海报 / Text 样张） | `.ph` / `.pp` / `.tx-rows` / `#pv-seg` | 在圆角、字重、光学尺寸、打包步通过底部滑动胶囊切换 `App` / `Marketing` / `Text` | `App` 含可切换 `USD`/`GBP`/`EUR` 国旗滚轮、可水平划擦实时更新余额与时间戳的 SVG 单调样条面积图、滑动胶囊 `1D/1W/1M/1Y` 周期与交易清单；`Marketing` 为自适应满宽排版 `BLOCK PARTY` 海报叠加可拖拽派对贴纸；`Text` 展示逐字重全字母句或正文样张 | `preview.js` (`createWalletApp`、`createTextPreview`)、`stickers.js` (`createMarketingPoster`) | Step 1（含划擦态与 Marketing 态）、Step 2 截图核对；通过 |
| Step 3 光学尺寸选择 | `[data-step="size"]` | 单选 `Display` / `Text` / `Both` | 实时更新右侧预览的 `opsz`（`32` / `14` / `auto`）与悬停 KB 提示及主按钮总估算体积 | `#size-list` | 交互与构建模型核对；通过 |
| Step 4–6 字母替换、语言包与附加特性聚焦预览 | `[data-step="letters"\|"languages"\|"extras"]` / `.ct` | 悬停或点击 `ss01–ss05`、5 组扩展语言与 9 项 Extras（含真斜体、标点、连字、括号、货币、箭头、图标、分数、等宽数字） | 悬停卡片立即为右侧受影响字符/片段点亮对应色相高亮底块（`.hot`）；勾选或取消时以 `48ms` 错峰触发弹性缩放色闪（`ct-1`/`ct-2`）；未选语言字形回落至系统字体，未选图标项平滑折叠隐藏（`.away`），`Obliques` 切换真实 Allo 斜体 | `createCharacterPreview()`、`.ct em` | Step 4、5、6 截图（含 `.hot`、变体字形、展开图标与真斜体）核对；通过 |
| Step 7 条件打包方式 | `[data-step="packaging"]` | 当选中 2 个及以上静态字重或启用可变字重时自动插入步骤 | 单选 `One variable font`（含呼吸渐变字重与绿色 `% smaller!` 徽章）或 `Individual files`，动态更新文件清单与体积 | `#packaging-list` | 条件分支与进度点同步核对；通过 |
| Step 8 结果总览与换色收据海报 | `[data-step="done"]` / `button.ep` / `.cp.rp` | 到达最终步；切换 `Web` / `Desktop & phone` / `Both`；点击右侧整张海报 | 左侧显示超大 KB 总数、14 瓣齿边旋转脉冲星爆省空间徽章（`.sp-save`）、底部渐隐可滚动文件清单与上滑展开的 `Copy configuration link`；右侧渲染满幅字符普查网格（`.rp-census`）叠加随圆角形变的半透明油墨混合收据卡（`multiply`/`screen`）与 Code 128C SVG 条码，点击右侧海报循环切换 15 套高饱和配色与互补舞台底色 | `[data-step="done"]`、`createReceiptPoster()`、`RECEIPT_PALETTES` | Step 8 初始态与点击换色态截图对照；通过 |

## 已接受差异与说明

1. 原站最终步下载调用服务端 `/api/pack` 编译真实二进制裁剪字体 `.zip`；本库为纯静态前端案例，完整保留原站基于实测字形数与母版倍率的 KB 估算校准模型（`budget.js`）、分组文件清单与 URL 状态编码，最终主按钮如实标注为 `Export CSS & Recipe ↓` 并导出可直接套用的 `allo-custom-recipe.css`（含对应 `@font-face`、`unicode-range` 与轴/特性声明）。
2. 原站 URL 路径编码配置 ID（如 `/configure/15aiOaWEqvnTld1loIiYoF4y`）；本地单页演示使用 `#cfg=<base64url>` 实现同等的链接分享与刷新恢复能力，不依赖服务端路由重写。
3. 右侧舞台右上角保留轻量静音切换按钮（`#cfg-sound`），遵循交互后再发声的静音可控规范。
