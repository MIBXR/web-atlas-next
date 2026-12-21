# Exat 微站素材与署名

逐文件来源、用途、尺寸与处理方式见 [素材清单](assets-manifest.json)。

## 网页字体来源与权属

原微站使用的 **Exat** 字体家族为 **Hot Type**（Marko Hrastovec）商业收费字体，按 [Exat 官方产品页](https://hottype.co/fonts/exat) 标价单款 €70、全套 €2940，全部版权与许可权利归 Hot Type 所有。

本地演示 `demos/cases/exat/style.css` 通过原微站实际发布的 RocketCDN URL 直连加载 22 款网页字体——包括 Exat CYR 3 族（Condensed / Normal / Wide）× 7 档静态 WOFF2 与 `Exat Variable` 可变字体，逐项来源地址记录在 `assets-manifest.json` 的 `webFonts` 字段中。本案例不打包、不分发任何字体文件，也不单设字体素材条目，页面不加载其他字体。

该直连仅用于个人非商用学习与原效果对照，运行时依赖外网访问原站 RocketCDN；任何商业使用或二次分发须直接向 Hot Type 购买授权。

## 原站图形、影像与文案

[Exat 官方微站](https://exat.hottype.co/)（采集日期 2026-12-21，未证实具体上线版本）由 **Hot Type** 发布，**Studio Size** 负责视觉设计，**RISE2 Studio** 负责前端开发。页面内保留的 SVG 矢量标题与海报图形、作者肖像与海报位图，以及 9 部由原站 Bunny CDN HLS 最高分辨率无重编码封装的本地 MP4 短片（无海报图），版权均归原版权方所有，仅用于本个人设计参考库的非商业学习与机制对照，未见独立的开源图片/视频许可声明；迁移至其他项目时须全部替换为自有或已获授权的素材。

页面原文与署名（含 EXAT 51 历史简介、Ivan Picelj 介绍、克罗地亚现代主义艺术家名单、七张六语叠卡文案〔首尾均为越南语〕、430 余种语言名录及页脚署名 `Hot Type © 2025`、`Studio Size`、`RISE2 Studio`）按原站采集内容保留。
