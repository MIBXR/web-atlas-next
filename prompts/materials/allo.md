# Allo · 三轴亲和无衬线可变字体 · 复用 Prompt

[结构化条目](../../entries/materials/allo.json)

为现有产品界面或品牌展示页接入开源可变字体 Allo v1.2.5（SIL OFL 1.1）。先读取本素材 4 个试排场景与 fonts/OFL.txt：若需运行时动态调整圆角，自托管 AlloVariable.woff2（931 KB）并通过 font-variation-settings 控制 ROND（0 锐利、50 亲和、100 圆润）与 opsz（默认 auto，大标题可用 32）；若只需固定亲和气质并压缩首屏体积，改用 AlloVariableFriendly.woff2（376 KB，ROND 锁定 50）。需要斜体时按实际用到的字重加载对应 Allo-*Oblique.woff2 并设置 font-style: italic 与 font-synthesis: none。数据报表开启 tnum 与 ss02 防混淆 Il10，代码区用 "clig" 0 关闭输入自动箭头；键盘与界面符号可直接复用内置字形。显式配置中文系统字体回退并核对混排行高，再分发随字体保留 OFL.txt。

## 制作约束

- 固定收录上游 v1.2.5（commit 966975b4ea954dcdbb8eabd15e4fbfa313433775）原始字节 WOFF2：AlloVariable.woff2（953,628 字节）、AlloVariableFriendly.woff2（385,428 字节）及 9 个 9° 真斜体文件。
- ROND 圆角轴（0–100，默认 50）无标准 CSS 属性，需通过 font-variation-settings 控制；AlloVariableFriendly.woff2 已锁定 ROND 50，不响应 ROND 调节。
- 斜体为 100–900 九个独立绘制的静态 WOFF2（9°），非机械倾斜轴；需通过 font-style: italic 对应字重声明加载并设置 font-synthesis: none。
- clig（输入箭头）与 calt（大写/数字旁抬升标点）默认开启；设置 letter-spacing 时部分浏览器会自动关闭连字。
- 覆盖 78 种拉丁与西里尔语系语言、1,023 个字形与 702 个字符；中文使用系统后备字体，不响应 Allo 可变轴。
- 再分发须保留版权声明与 SIL OFL 1.1 完整文本（fonts/OFL.txt），不可单独出售字体文件。
