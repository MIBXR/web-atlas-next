# 调研方法与案例地图

每个案例分别记录采集日期，数量与分类以自动生成的 [案例索引](cases/README.md) 为准。内容包含原站局部复现、官方视觉资料的网页转译和经典构成练习；各自的范围在案例说明与复现边界中标注。

## 按地区研究的方法

同在日本，21_21 的设计展示、森美术馆的机构信息、Fuji Rock 的年度活动宣传以及游戏页面承担不同任务，字体、密度、素材和交互也可以有很大差异。应先对照具体机构与版本，再寻找可复用机制。

跨地区比较时使用同一组问题：文字与图像谁先出现？标题尺度与行长怎样设定？网格是否稳定？主色用于背景、品牌还是行动？预约/下载入口与内容靠得多近？滚动是章节递进、连续舞台还是信息列表？声音从何处启用、能否关闭？

文化案例覆盖中国的宫殿建筑、石窟壁画与江南博物馆，以及日本、荷兰、美国、法国的展览、博物馆、音乐节与音乐会/音乐展。游戏案例涉及中国、日本、韩国和英国的创作来源，以及地区发行版本。

详细样本比较见 [国别案例比较](country-comparison.md)，包括日本六例的视觉与交互差异。

中国文化方向可对照 [故宫](cases/palace-museum.md) 的建筑章节与文化入口、[数字敦煌](cases/digital-dunhuang.md) 的图像档案和分面检索、[苏州博物馆](cases/suzhou-museum.md) 的建筑身份与目的地目录。“古风”在这些样本中分别来自建筑部件、文物与壁画、地方空间的具体表达，不仅是配色或毛笔字。

工业科幻方向可分别对照 [明日方舟](cases/arknights-world.md) 的暗灰战术档案、[终末地](cases/endfield-industrial.md) 的白底工业界面、亮黄信号与技术模块、[莱茵生命](cases/rhine-lab.md) 的官方影像档案构成（米白透明档案与橙色信号）。莱茵条目的网页选择／返回是教学改编。

## 设计选择与约束

- 硬件：真实产品摄影、尺度与细节负责证明，不用抽象球体代替产品。
- 平台：用真实软件界面、工作结果与任务流程解释能力。
- 游戏/IP：用世界、角色、玩法与章节节奏建立期待。
- 艺术/文化：作品/表演本身、策展主题和参观行动形成层级；日期与地点需要可查。
- 经典方向：网格、投影、线条、形色、像素和质感是构成原则；不同项目不必共享同一布局。

案例详情提供构成拆解、色板、Token 与完整 Demo，案例比较可逐字段观察设计选择；设计实验室把设计元素做成交互控件，用来观察变量怎样协调。设计基础来源见 [foundations.md](foundations.md)。

声音与动态的实现、观察和验收见 [维护规范](../CONTRIBUTING.md#观察与实现)。

## 案例画廊

点击图片可进入对应在线案例，文字链接可直接阅读 Prompt、研究与代码。品牌页面按各自注明的范围归档复现，官方影像条目明确标记网页转译，经典设计语言的案例是有真实参考与理论依据的构成练习；示范作品归档来源仓库的固定提交，其中的虚构人物与机构文案作为示范内容。

<!-- CASES-GALLERY:START -->

### 产品与平台 · 19

从产品卖点到可观察的工作结果，版式与交互各自承担说明任务。

<table>
<tr>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/apple-product"><img src="../previews/cases/apple-product.jpg" alt="Apple · 滚动产品舞台 实际代码预览" width="100%"></a><br><strong>Apple · 滚动产品舞台</strong><br><sub>iPhone 18 Pro / official page study</sub><br><br><a href="../prompts/cases/apple-product.md">Prompt</a> · <a href="cases/apple-product.md">研究</a> · <a href="../demos/cases/apple-product/index.html">代码</a> · <a href="../previews/cases/apple-product-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/stripe-platform"><img src="../previews/cases/stripe-platform.jpg" alt="Stripe — 彩带与金融产品矩阵 实际代码预览" width="100%"></a><br><strong>Stripe — 彩带与金融产品矩阵</strong><br><sub>Financial infrastructure, made visible</sub><br><br><a href="../prompts/cases/stripe-platform.md">Prompt</a> · <a href="cases/stripe-platform.md">研究</a> · <a href="../demos/cases/stripe-platform/index.html">代码</a> · <a href="../previews/cases/stripe-platform-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/linear-workflow"><img src="../previews/cases/linear-workflow.jpg" alt="Linear — 深色产品开发系统 实际代码预览" width="100%"></a><br><strong>Linear — 深色产品开发系统</strong><br><sub>The product development system for teams and agents</sub><br><br><a href="../prompts/cases/linear-workflow.md">Prompt</a> · <a href="cases/linear-workflow.md">研究</a> · <a href="../demos/cases/linear-workflow/index.html">代码</a> · <a href="../previews/cases/linear-workflow-mobile.jpg">手机预览</a></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/notion-editorial"><img src="../previews/cases/notion-editorial.jpg" alt="Notion — 插画与真实工作空间 实际代码预览" width="100%"></a><br><strong>Notion — 插画与真实工作空间</strong><br><sub>Where teams and agents think together</sub><br><br><a href="../prompts/cases/notion-editorial.md">Prompt</a> · <a href="cases/notion-editorial.md">研究</a> · <a href="../demos/cases/notion-editorial/index.html">代码</a> · <a href="../previews/cases/notion-editorial-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/chatgpt-platform"><img src="../previews/cases/chatgpt-platform.jpg" alt="ChatGPT — 巨字、飞入拼贴与滚动交接 实际代码预览" width="100%"></a><br><strong>ChatGPT — 巨字、飞入拼贴与滚动交接</strong><br><sub>Chat, work and code in one place</sub><br><br><a href="../prompts/cases/chatgpt-platform.md">Prompt</a> · <a href="cases/chatgpt-platform.md">研究</a> · <a href="../demos/cases/chatgpt-platform/index.html">代码</a> · <a href="../previews/cases/chatgpt-platform-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/claude-platform"><img src="../previews/cases/claude-platform.jpg" alt="Claude — 衬线语气与 Cowork 演示 实际代码预览" width="100%"></a><br><strong>Claude — 衬线语气与 Cowork 演示</strong><br><sub>Think fast, build faster</sub><br><br><a href="../prompts/cases/claude-platform.md">Prompt</a> · <a href="cases/claude-platform.md">研究</a> · <a href="../demos/cases/claude-platform/index.html">代码</a> · <a href="../previews/cases/claude-platform-mobile.jpg">手机预览</a></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/qoder-platform"><img src="../previews/cases/qoder-platform.jpg" alt="Qoder — 绿色工作台与多形态平台 实际代码预览" width="100%"></a><br><strong>Qoder — 绿色工作台与多形态平台</strong><br><sub>An agentic platform for everyone</sub><br><br><a href="../prompts/cases/qoder-platform.md">Prompt</a> · <a href="cases/qoder-platform.md">研究</a> · <a href="../demos/cases/qoder-platform/index.html">代码</a> · <a href="../previews/cases/qoder-platform-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/google-material"><img src="../previews/cases/google-material.jpg" alt="Google Material：表现力与组件秩序 实际代码预览" width="100%"></a><br><strong>Google Material：表现力与组件秩序</strong><br><sub>Material Design 3 真实首页 · 2026 I/O 与 M3 Expressive</sub><br><br><a href="../prompts/cases/google-material.md">Prompt</a> · <a href="cases/google-material.md">研究</a> · <a href="../demos/cases/google-material/index.html">代码</a> · <a href="../previews/cases/google-material-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/deepseek-harness"><img src="../previews/cases/deepseek-harness.jpg" alt="DeepSeek Harness · 可观察的产品演示 实际代码预览" width="100%"></a><br><strong>DeepSeek Harness · 可观察的产品演示</strong><br><sub>DEEPSEEK HARNESS / READY TO USE. RIGHT NOW.</sub><br><br><a href="../prompts/cases/deepseek-harness.md">Prompt</a> · <a href="cases/deepseek-harness.md">研究</a> · <a href="../demos/cases/deepseek-harness/index.html">代码</a> · <a href="../previews/cases/deepseek-harness-mobile.jpg">手机预览</a></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/clawd-on-desk"><img src="../previews/cases/clawd-on-desk.jpg" alt="Clawd on Desk · 可互动的桌宠产品页 实际代码预览" width="100%"></a><br><strong>Clawd on Desk · 可互动的桌宠产品页</strong><br><sub>CLAWD ON DESK / A LITTLE COMPANY</sub><br><br><a href="../prompts/cases/clawd-on-desk.md">Prompt</a> · <a href="cases/clawd-on-desk.md">研究</a> · <a href="../demos/cases/clawd-on-desk/index.html">代码</a> · <a href="../previews/cases/clawd-on-desk-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/uiarc-platform"><img src="../previews/cases/uiarc-platform.jpg" alt="Arc UI · 组件平台的产品官网 实际代码预览" width="100%"></a><br><strong>Arc UI · 组件平台的产品官网</strong><br><sub>ARC UI / SOURCE YOU KEEP</sub><br><br><a href="../prompts/cases/uiarc-platform.md">Prompt</a> · <a href="cases/uiarc-platform.md">研究</a> · <a href="../demos/cases/uiarc-platform/index.html">代码</a> · <a href="../previews/cases/uiarc-platform-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/hallmark"><img src="../previews/cases/hallmark.jpg" alt="Hallmark · 设计 skill 官网与五十主题 实际代码预览" width="100%"></a><br><strong>Hallmark · 设计 skill 官网与五十主题</strong><br><sub>用同一条提示词的对比、发牌手牌和真实主题页说明一个 skill</sub><br><br><a href="../prompts/cases/hallmark.md">Prompt</a> · <a href="cases/hallmark.md">研究</a> · <a href="../demos/cases/hallmark/index.html">代码</a> · <a href="../previews/cases/hallmark-mobile.jpg">手机预览</a></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/hyperframes-site"><img src="../previews/cases/hyperframes-site.jpg" alt="HyperFrames · 为 Agent 打造的视频编辑器官网 实际代码预览" width="100%"></a><br><strong>HyperFrames · 为 Agent 打造的视频编辑器官网</strong><br><sub>The video editor built for agents.</sub><br><br><a href="../prompts/cases/hyperframes-site.md">Prompt</a> · <a href="cases/hyperframes-site.md">研究</a> · <a href="../demos/cases/hyperframes-site/index.html">代码</a> · <a href="../previews/cases/hyperframes-site-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/animejs-site"><img src="../previews/cases/animejs-site.jpg" alt="Anime.js · JavaScript 动画引擎官网 实际代码预览" width="100%"></a><br><strong>Anime.js · JavaScript 动画引擎官网</strong><br><sub>All-in-one animation engine.</sub><br><br><a href="../prompts/cases/animejs-site.md">Prompt</a> · <a href="cases/animejs-site.md">研究</a> · <a href="../demos/cases/animejs-site/index.html">代码</a> · <a href="../previews/cases/animejs-site-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/taste-skill-site"><img src="../previews/cases/taste-skill-site.jpg" alt="Taste Skill · AI 编码 Agent 的网页设计 skill 官网 实际代码预览" width="100%"></a><br><strong>Taste Skill · AI 编码 Agent 的网页设计 skill 官网</strong><br><sub>The design skill for AI coding agents</sub><br><br><a href="../prompts/cases/taste-skill-site.md">Prompt</a> · <a href="cases/taste-skill-site.md">研究</a> · <a href="../demos/cases/taste-skill-site/index.html">代码</a> · <a href="../previews/cases/taste-skill-site-mobile.jpg">手机预览</a></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/allo-site"><img src="../previews/cases/allo-site.jpg" alt="Allo · 可变字体交互样张 实际代码预览" width="100%"></a><br><strong>Allo · 可变字体交互样张</strong><br><sub>从一堵会呼吸的问候墙，到可以拆开笔画的字体工作台</sub><br><br><a href="../prompts/cases/allo-site.md">Prompt</a> · <a href="cases/allo-site.md">研究</a> · <a href="../demos/cases/allo-site/index.html">代码</a> · <a href="../previews/cases/allo-site-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/allo-configure"><img src="../previews/cases/allo-configure.jpg" alt="Allo Configure · 分步字集定制器 实际代码预览" width="100%"></a><br><strong>Allo Configure · 分步字集定制器</strong><br><sub>Make your own Allo. Just the parts you’ll use, in a much smaller file.</sub><br><br><a href="../prompts/cases/allo-configure.md">Prompt</a> · <a href="cases/allo-configure.md">研究</a> · <a href="../demos/cases/allo-configure/index.html">代码</a> · <a href="../previews/cases/allo-configure-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/exat"><img src="../previews/cases/exat.jpg" alt="Exat · 致敬 EXAT 51 的现代主义可变字体微站 实际代码预览" width="100%"></a><br><strong>Exat · 致敬 EXAT 51 的现代主义可变字体微站</strong><br><sub>橙黑高对比色块、指针旋转阵列与 240 格距离热力字重墙，完整呈现 Exat 可变字体的结构与参数</sub><br><br><a href="../prompts/cases/exat.md">Prompt</a> · <a href="cases/exat.md">研究</a> · <a href="../demos/cases/exat/index.html">代码</a> · <a href="../previews/cases/exat-mobile.jpg">手机预览</a></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/cat-cursor"><img src="../previews/cases/cat-cursor.jpg" alt="Cat cursor · 用 2.5D 程序化动物接管桌面指针的产品试玩页 实际代码预览" width="100%"></a><br><strong>Cat cursor · 用 2.5D 程序化动物接管桌面指针的产品试玩页</strong><br><sub>CAT CURSOR / @BITAN_BUILDS</sub><br><br><a href="../prompts/cases/cat-cursor.md">Prompt</a> · <a href="cases/cat-cursor.md">研究</a> · <a href="../demos/cases/cat-cursor/index.html">代码</a> · <a href="../previews/cases/cat-cursor-mobile.jpg">手机预览</a></td>
<td></td>
<td></td>
</tr>
</table>

### 游戏与 IP · 10

角色、世界、音乐与切换节奏共同塑造品牌体验。

<table>
<tr>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/zelda-world"><img src="../previews/cases/zelda-world.jpg" alt="塞尔达 · 全景世界舞台 实际代码预览" width="100%"></a><br><strong>塞尔达 · 全景世界舞台</strong><br><sub>ZELDA / CINEMATIC WORLD</sub><br><br><a href="../prompts/cases/zelda-world.md">Prompt</a> · <a href="cases/zelda-world.md">研究</a> · <a href="../demos/cases/zelda-world/index.html">代码</a> · <a href="../previews/cases/zelda-world-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/persona-kinetic"><img src="../previews/cases/persona-kinetic.jpg" alt="Persona 5 Royal · 黑金角色拼贴 实际代码预览" width="100%"></a><br><strong>Persona 5 Royal · 黑金角色拼贴</strong><br><sub>P5R / GOLD CUTOUT &amp; RED HALFTONE</sub><br><br><a href="../prompts/cases/persona-kinetic.md">Prompt</a> · <a href="cases/persona-kinetic.md">研究</a> · <a href="../demos/cases/persona-kinetic/index.html">代码</a> · <a href="../previews/cases/persona-kinetic-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/genshin-world"><img src="../previews/cases/genshin-world.jpg" alt="原神 · 版本群像与角色舞台 实际代码预览" width="100%"></a><br><strong>原神 · 版本群像与角色舞台</strong><br><sub>GENSHIN / VERSION CAMPAIGN</sub><br><br><a href="../prompts/cases/genshin-world.md">Prompt</a> · <a href="cases/genshin-world.md">研究</a> · <a href="../demos/cases/genshin-world/index.html">代码</a> · <a href="../previews/cases/genshin-world-mobile.jpg">手机预览</a></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/arknights-world"><img src="../previews/cases/arknights-world.jpg" alt="明日方舟 · 全屏档案与交互点阵 实际代码预览" width="100%"></a><br><strong>明日方舟 · 全屏档案与交互点阵</strong><br><sub>ARKNIGHTS / RHODES ISLAND INTERACTIVE ARCHIVE</sub><br><br><a href="../prompts/cases/arknights-world.md">Prompt</a> · <a href="cases/arknights-world.md">研究</a> · <a href="../demos/cases/arknights-world/index.html">代码</a> · <a href="../previews/cases/arknights-world-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/uma-musume"><img src="../previews/cases/uma-musume.jpg" alt="赛马娘：群像赛道与斜切叙事 实际代码预览" width="100%"></a><br><strong>赛马娘：群像赛道与斜切叙事</strong><br><sub>Umamusume 国际英文官网 · 真实局部还原</sub><br><br><a href="../prompts/cases/uma-musume.md">Prompt</a> · <a href="cases/uma-musume.md">研究</a> · <a href="../demos/cases/uma-musume/index.html">代码</a> · <a href="../previews/cases/uma-musume-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/blue-archive"><img src="../previews/cases/blue-archive.jpg" alt="碧蓝档案：学园都市的天空与光 实际代码预览" width="100%"></a><br><strong>碧蓝档案：学园都市的天空与光</strong><br><sub>Blue Archive 日本官方首页 · 城市映像与竖排标语</sub><br><br><a href="../prompts/cases/blue-archive.md">Prompt</a> · <a href="cases/blue-archive.md">研究</a> · <a href="../demos/cases/blue-archive/index.html">代码</a> · <a href="../previews/cases/blue-archive-mobile.jpg">手机预览</a></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/monument-valley-game"><img src="../previews/cases/monument-valley-game.jpg" alt="纪念碑谷：电影首入、奖项进入与中心画廊 实际代码预览" width="100%"></a><br><strong>纪念碑谷：电影首入、奖项进入与中心画廊</strong><br><sub>Monument Valley 一代官方网站 · 真实预告、奖项与画廊</sub><br><br><a href="../prompts/cases/monument-valley-game.md">Prompt</a> · <a href="cases/monument-valley-game.md">研究</a> · <a href="../demos/cases/monument-valley-game/index.html">代码</a> · <a href="../previews/cases/monument-valley-game-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/endfield-industrial"><img src="../previews/cases/endfield-industrial.jpg" alt="终末地 · 完整工业科幻门户 实际代码预览" width="100%"></a><br><strong>终末地 · 完整工业科幻门户</strong><br><sub>ENDFIELD / EIGHT CHAPTERS, ROSTER, TRANSPARENT VIDEO AND POINT CLOUDS</sub><br><br><a href="../prompts/cases/endfield-industrial.md">Prompt</a> · <a href="cases/endfield-industrial.md">研究</a> · <a href="../demos/cases/endfield-industrial/index.html">代码</a> · <a href="../previews/cases/endfield-industrial-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/rhine-lab"><img src="../previews/cases/rhine-lab.jpg" alt="莱茵生命 · 影像终端的网页转译 实际代码预览" width="100%"></a><br><strong>莱茵生命 · 影像终端的网页转译</strong><br><sub>RHINE LAB / SOURCE FILM + INTERACTIVE WEB STUDY</sub><br><br><a href="../prompts/cases/rhine-lab.md">Prompt</a> · <a href="cases/rhine-lab.md">研究</a> · <a href="../demos/cases/rhine-lab/index.html">代码</a> · <a href="../previews/cases/rhine-lab-mobile.jpg">手机预览</a></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/zenless-zone-zero"><img src="../previews/cases/zenless-zone-zero.jpg" alt="绝区零 · 六章街头拼贴首页 实际代码预览" width="100%"></a><br><strong>绝区零 · 六章街头拼贴首页</strong><br><sub>ZENLESS ZONE ZERO / OFFICIAL HOME SNAPSHOT</sub><br><br><a href="../prompts/cases/zenless-zone-zero.md">Prompt</a> · <a href="cases/zenless-zone-zero.md">研究</a> · <a href="../demos/cases/zenless-zone-zero/index.html">代码</a> · <a href="../previews/cases/zenless-zone-zero-mobile.jpg">手机预览</a></td>
<td></td>
<td></td>
</tr>
</table>

### 经典设计语言 · 8

理解构成规则和约束，再将其迁移到新的内容。

<table>
<tr>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/hand-drawn"><img src="../previews/cases/hand-drawn.jpg" alt="手绘：把不完美变成亲近感 实际代码预览" width="100%"></a><br><strong>手绘：把不完美变成亲近感</strong><br><sub>Excalidraw / Field Notes</sub><br><br><a href="../prompts/cases/hand-drawn.md">Prompt</a> · <a href="cases/hand-drawn.md">研究</a> · <a href="../demos/cases/hand-drawn/index.html">代码</a> · <a href="../previews/cases/hand-drawn-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/isometric-3d"><img src="../previews/cases/isometric-3d.jpg" alt="等轴 3D：让空间讲述系统 实际代码预览" width="100%"></a><br><strong>等轴 3D：让空间讲述系统</strong><br><sub>Monument Valley / Little Terraces</sub><br><br><a href="../prompts/cases/isometric-3d.md">Prompt</a> · <a href="cases/isometric-3d.md">研究</a> · <a href="../demos/cases/isometric-3d/index.html">代码</a> · <a href="../previews/cases/isometric-3d-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/line-art"><img src="../previews/cases/line-art.jpg" alt="线条：沿绘制顺序解释结构 实际代码预览" width="100%"></a><br><strong>线条：沿绘制顺序解释结构</strong><br><sub>Vivus / Codrops / Monoline</sub><br><br><a href="../prompts/cases/line-art.md">Prompt</a> · <a href="cases/line-art.md">研究</a> · <a href="../demos/cases/line-art/index.html">代码</a> · <a href="../previews/cases/line-art-mobile.jpg">手机预览</a></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/shape-morph"><img src="../previews/cases/shape-morph.jpg" alt="动态形状：同一单元，多种表达 实际代码预览" width="100%"></a><br><strong>动态形状：同一单元，多种表达</strong><br><sub>In Pieces / Form Shift</sub><br><br><a href="../prompts/cases/shape-morph.md">Prompt</a> · <a href="cases/shape-morph.md">研究</a> · <a href="../demos/cases/shape-morph/index.html">代码</a> · <a href="../previews/cases/shape-morph-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/swiss-grid"><img src="../previews/cases/swiss-grid.jpg" alt="瑞士设计：编辑网格 实际代码预览" width="100%"></a><br><strong>瑞士设计：编辑网格</strong><br><sub>Swissted / Müller-Brockmann → 信息优先的展览日程</sub><br><br><a href="../prompts/cases/swiss-grid.md">Prompt</a> · <a href="cases/swiss-grid.md">研究</a> · <a href="../demos/cases/swiss-grid/index.html">代码</a> · <a href="../previews/cases/swiss-grid-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/bauhaus-geometry"><img src="../previews/cases/bauhaus-geometry.jpg" alt="包豪斯：几何与实验 实际代码预览" width="100%"></a><br><strong>包豪斯：几何与实验</strong><br><sub>Bauhaus Dessau / Kandinsky 课程 → 可操作的构成工坊</sub><br><br><a href="../prompts/cases/bauhaus-geometry.md">Prompt</a> · <a href="cases/bauhaus-geometry.md">研究</a> · <a href="../demos/cases/bauhaus-geometry/index.html">代码</a> · <a href="../previews/cases/bauhaus-geometry-mobile.jpg">手机预览</a></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/retro-80s"><img src="../previews/cases/retro-80s.jpg" alt="80年代：合成器面板 实际代码预览" width="100%"></a><br><strong>80年代：合成器面板</strong><br><sub>Arturia Jup-8 V / Jupiter-8 → 手感与信号流程</sub><br><br><a href="../prompts/cases/retro-80s.md">Prompt</a> · <a href="cases/retro-80s.md">研究</a> · <a href="../demos/cases/retro-80s/index.html">代码</a> · <a href="../previews/cases/retro-80s-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/pixel-world"><img src="../previews/cases/pixel-world.jpg" alt="像素：微型世界 实际代码预览" width="100%"></a><br><strong>像素：微型世界</strong><br><sub>Celeste / PICO-8 / Saint11 → 地图驱动的探索页面</sub><br><br><a href="../prompts/cases/pixel-world.md">Prompt</a> · <a href="cases/pixel-world.md">研究</a> · <a href="../demos/cases/pixel-world/index.html">代码</a> · <a href="../previews/cases/pixel-world-mobile.jpg">手机预览</a></td>
<td></td>
</tr>
</table>

### 示范作品 · 2

公开技能仓库中的完整示范页保留原文与设计，只将外链资源本地化；研究页面机制，有明确基线时进行比较，页面设定作为示范内容。

<table>
<tr>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/stellar-museum"><img src="../previews/cases/stellar-museum.jpg" alt="星槎 STELLAR · 太空探索博物馆 实际代码预览" width="100%"></a><br><strong>星槎 STELLAR · 太空探索博物馆</strong><br><sub>garden-skills 的太空博物馆示范页与无 skill 基线</sub><br><br><a href="../prompts/cases/stellar-museum.md">Prompt</a> · <a href="cases/stellar-museum.md">研究</a> · <a href="../demos/cases/stellar-museum/index.html">代码</a> · <a href="../previews/cases/stellar-museum-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/mira-host-photography"><img src="../previews/cases/mira-host-photography.jpg" alt="Mira Høst · 北欧摄影作品集 实际代码预览" width="100%"></a><br><strong>Mira Høst · 北欧摄影作品集</strong><br><sub>公开技能仓库中的虚构摄影师示范页</sub><br><br><a href="../prompts/cases/mira-host-photography.md">Prompt</a> · <a href="cases/mira-host-photography.md">研究</a> · <a href="../demos/cases/mira-host-photography/index.html">代码</a> · <a href="../previews/cases/mira-host-photography-mobile.jpg">手机预览</a></td>
<td></td>
</tr>
</table>

### 艺术与文化 · 11

作品、海报、摄影与活动信息决定画面的主次关系；宫殿建筑、石窟壁画与江南空间也以具体的文化内容形成辨识度。

<table>
<tr>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/design-sight"><img src="../previews/cases/design-sight.jpg" alt="21_21 DESIGN SIGHT：海报与四列档案 实际代码预览" width="100%"></a><br><strong>21_21 DESIGN SIGHT：海报与四列档案</strong><br><sub>日本设计文化机构 · 当前官方海报局部还原</sub><br><br><a href="../prompts/cases/design-sight.md">Prompt</a> · <a href="cases/design-sight.md">研究</a> · <a href="../demos/cases/design-sight/index.html">代码</a> · <a href="../previews/cases/design-sight-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/mori-art-museum"><img src="../previews/cases/mori-art-museum.jpg" alt="森美术馆：红色机构锚点与艺术海报 实际代码预览" width="100%"></a><br><strong>森美术馆：红色机构锚点与艺术海报</strong><br><sub>MORI ART MUSEUM 日本官网 · 2026年10月快照</sub><br><br><a href="../prompts/cases/mori-art-museum.md">Prompt</a> · <a href="cases/mori-art-museum.md">研究</a> · <a href="../demos/cases/mori-art-museum/index.html">代码</a> · <a href="../previews/cases/mori-art-museum-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/fuji-rock"><img src="../previews/cases/fuji-rock.jpg" alt="Fuji Rock：现场照片与节日导览 实际代码预览" width="100%"></a><br><strong>Fuji Rock：现场照片与节日导览</strong><br><sub>日本音乐节官网 · 2026版已结束活动快照</sub><br><br><a href="../prompts/cases/fuji-rock.md">Prompt</a> · <a href="cases/fuji-rock.md">研究</a> · <a href="../demos/cases/fuji-rock/index.html">代码</a> · <a href="../previews/cases/fuji-rock-mobile.jpg">手机预览</a></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/rijksmuseum-art"><img src="../previews/cases/rijksmuseum-art.jpg" alt="Rijksmuseum · 全幅摄影与巨大字标 实际代码预览" width="100%"></a><br><strong>Rijksmuseum · 全幅摄影与巨大字标</strong><br><sub>Dutch masterpieces, immersive museum visit</sub><br><br><a href="../prompts/cases/rijksmuseum-art.md">Prompt</a> · <a href="cases/rijksmuseum-art.md">研究</a> · <a href="../demos/cases/rijksmuseum-art/index.html">代码</a> · <a href="../previews/cases/rijksmuseum-art-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/met-museum"><img src="../previews/cases/met-museum.jpg" alt="The Met · 编辑式展览与馆藏陈列 实际代码预览" width="100%"></a><br><strong>The Met · 编辑式展览与馆藏陈列</strong><br><sub>A museum homepage as an editorial exhibition shelf</sub><br><br><a href="../prompts/cases/met-museum.md">Prompt</a> · <a href="cases/met-museum.md">研究</a> · <a href="../demos/cases/met-museum/index.html">代码</a> · <a href="../previews/cases/met-museum-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/philharmonie-music"><img src="../previews/cases/philharmonie-music.jpg" alt="巴黎爱乐厅 · 音乐展与音乐会详情 实际代码预览" width="100%"></a><br><strong>巴黎爱乐厅 · 音乐展与音乐会详情</strong><br><sub>Video Games &amp; Music + Carte blanche à George Benjamin</sub><br><br><a href="../prompts/cases/philharmonie-music.md">Prompt</a> · <a href="cases/philharmonie-music.md">研究</a> · <a href="../demos/cases/philharmonie-music/index.html">代码</a> · <a href="../previews/cases/philharmonie-music-mobile.jpg">手机预览</a></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/palace-museum"><img src="../previews/cases/palace-museum.jpg" alt="故宫 · 六章探索与宫廷视觉目录 实际代码预览" width="100%"></a><br><strong>故宫 · 六章探索与宫廷视觉目录</strong><br><sub>Six chapters of architecture, collections, books and cultural destinations</sub><br><br><a href="../prompts/cases/palace-museum.md">Prompt</a> · <a href="cases/palace-museum.md">研究</a> · <a href="../demos/cases/palace-museum/index.html">代码</a> · <a href="../previews/cases/palace-museum-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/digital-dunhuang"><img src="../previews/cases/digital-dunhuang.jpg" alt="数字敦煌 · 全幅影像与真实瓦片细察 实际代码预览" width="100%"></a><br><strong>数字敦煌 · 全幅影像与真实瓦片细察</strong><br><sub>Four-image entrance, evidence-backed facets and public DeepZoom tiles</sub><br><br><a href="../prompts/cases/digital-dunhuang.md">Prompt</a> · <a href="cases/digital-dunhuang.md">研究</a> · <a href="../demos/cases/digital-dunhuang/index.html">代码</a> · <a href="../previews/cases/digital-dunhuang-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/suzhou-museum"><img src="../previews/cases/suzhou-museum.jpg" alt="苏州博物馆 · 四屏门户与图像目的地 实际代码预览" width="100%"></a><br><strong>苏州博物馆 · 四屏门户与图像目的地</strong><br><sub>Four full-page chapters, live exhibition visuals and nine image destinations</sub><br><br><a href="../prompts/cases/suzhou-museum.md">Prompt</a> · <a href="cases/suzhou-museum.md">研究</a> · <a href="../demos/cases/suzhou-museum/index.html">代码</a> · <a href="../previews/cases/suzhou-museum-mobile.jpg">手机预览</a></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/orchestrated"><img src="../previews/cases/orchestrated.jpg" alt="Orchestrated · 会发光、可触碰、能演奏的动态设计作品集 实际代码预览" width="100%"></a><br><strong>Orchestrated · 会发光、可触碰、能演奏的动态设计作品集</strong><br><sub>荷兰动态设计师 Joris van Raaij 的实时声光与交互作品集</sub><br><br><a href="../prompts/cases/orchestrated.md">Prompt</a> · <a href="cases/orchestrated.md">研究</a> · <a href="../demos/cases/orchestrated/index.html">代码</a> · <a href="../previews/cases/orchestrated-mobile.jpg">手机预览</a></td>
<td width="33%" valign="top"><a href="https://web-atlas-library.mibxranime.chatgpt.site/#/cases/teki-gg"><img src="../previews/cases/teki-gg.jpg" alt="Teki · 街道路牌上的设计工程师作品集 实际代码预览" width="100%"></a><br><strong>Teki · 街道路牌上的设计工程师作品集</strong><br><sub>从行人手里的公文包进入十组项目，在交通灯里读时间、看天气和听歌</sub><br><br><a href="../prompts/cases/teki-gg.md">Prompt</a> · <a href="cases/teki-gg.md">研究</a> · <a href="../demos/cases/teki-gg/index.html">代码</a> · <a href="../previews/cases/teki-gg-mobile.jpg">手机预览</a></td>
<td></td>
</tr>
</table>

<!-- CASES-GALLERY:END -->
