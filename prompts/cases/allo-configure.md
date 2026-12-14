# Allo Configure · 分步字集定制器 · 复用 Prompt

由 [结构化案例](../../entries/cases/allo-configure.json) 自动生成。参考观察与具体边界见 [调研](../../docs/cases/allo-configure.md)。

## 正向 Prompt

参考 https://allo.joshpuckett.me/configure（2026-12-13 采集版本），为【目标配置器或按需打包工具】构建锁定单屏 50/50 分栏的渐进式分步定制器。左栏采用 scroll-snap 纵向步骤流，顶部浮层胶囊进度点（支持回跳与条件步骤）、中部单题卡片区（含悬停成本浮签与阻尼弹簧形变滑块）与底部全宽胶囊主按钮（内置实时总体积读数与勾选弹射的倾斜橙/绿增量浮标）；右栏在欢迎步铺设可拖拽语义贴纸幕布，点击 Start 后各贴纸错峰向上掀起并由下方升入实时预览舞台，随步骤在可划擦图表 App / 变量排版海报 / 逐字重样张、字符级悬停高亮测试句与可点击换色的字符普查收据海报之间自动切换。在 860px 以下切为上舞台下表单，保留浅深双主题与轻短 CC0 交互音效。

## 负向约束

不要把 8 个配置步骤平铺成长滚动表单；不要隐藏实时成本/体积变化直到最后一步才告知用户；不要让控件预览与右侧真实结果脱节；不要在悬停选项时缺少受影响对象的视觉高亮反馈；不要在移动端挤压预览舞台导致无法辨认字体变化。

## 制作约束

- 范围固定为 2026-12-13 采集的 /configure 分步向导页，与官网主页（allo-site）独立成案以便区分体验型与配置型交互模式。
- 原站最终下载调用服务端 /api/pack 打包二进制裁剪字体；本库纯静态复刻保留基于字形数与母版倍率的 KB 估算校准模型、分组清单与 URL 状态编码，导出改为下载即用的 allo-custom-recipe.css 配方。
- 本地自托管 Allo v1.2.5 可变字体、常用斜体 WOFF2 与 Kenney CC0 音效，保留完整 OFL 1.1 与 CC0 许可。

## 检查方法

尝试在 budget.js 中调整子集校准系数或在 preview.js 中新增一套 RECEIPT_PALETTES 油墨配色，验证左侧悬停 KB 浮签、主按钮增量气泡、绿色 Smaller 胶囊与右侧收据海报能否保持单源同步。

[查看 Demo](../../demos/cases/allo-configure/index.html) · [返回案例库](https://web-atlas-library.mibxranime.chatgpt.site/#/cases/allo-configure)
