# Hallmark · 设计 skill 官网与五十主题 · 复用 Prompt

由 [结构化案例](../../entries/cases/hallmark.json) 自动生成。参考观察与具体边界见 [调研](../../docs/cases/hallmark.md)。

## 正向 Prompt

读取本案例源码、研究、fidelity.md 和关联 hallmark-skill 素材，为目标产品制作以真实页面为证据的官网。保留纸色、墨色与校样橙的层级，首屏以真实桌面／手机页面组成九张浅弧手牌，标题用校对动作将 A 改为 The，发牌支持悬停、聚焦和预解码后的不重复重抽。比较区让同题两张不等长整页按归一进度同时读完，分隔线示范一次后交给拖动与键盘。主题网格有计数过滤与渐进展开，在原生对话框内按 1440px 排版缩放真实页面并恢复焦点。以同材料的异页并置说明结构变化，FAQ 原位开合，末段用页面转轮和安装命令收束。首页保持无声，主题内的声音由用户主动启用并可停止。按目标内容替换真实页面、数据和入口，沿用对应的响应式与减少动态分支。

## 负向约束

不要把示范品牌当真实机构；不要用尚未制作的效果图证明前后差异；不要删掉键盘分隔线、对话框焦点返回或减少动态结果；不要把手牌或转轮设为唯一入口；不要给首页自动配乐。

## 制作约束

- 来源固定为 Nutlope/hallmark@4f6a46c6dc325d40ab268c93e25c7b96676ebccd 的 site/，保持原作布局、目录、交互和示范内容。
- 字体、Wikimedia 地址与预连接的本地化范围及双宽对照结果见 demos/cases/hallmark/fidelity.md。
- 顶栏采用 2026-12-19 的 GitHub 公开星标快照（71,397），离线显示为 71k，点击可进入仓库。
- Edge 155 中侧页点击的 pointer capture 行为，以及当前版本没有入口的色条、网格悬停材料、指针光斑与 Ultraviolet 试听，均按原作记录于 fidelity.md。

## 检查方法

在两种宽度下各打开一张手牌、切换比较 pair 并读到底、用键盘移动分隔线、过滤主题并在对话框前后翻页；对照同材料的两种结构，再到 Bloom 与 Ribbon 主动启停声音。

[查看 Demo](../../demos/cases/hallmark/index.html) · [返回案例库](https://web-atlas-library.mibxranime.chatgpt.site/#/cases/hallmark)
