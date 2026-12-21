# Exat 微站素材与署名

逐文件来源、用途、尺寸与处理方式见 [素材清单](assets-manifest.json)。

## 网页字体来源与权属

原微站使用的 **Exat** 字体家族为 **Hot Type**（Marko Hrastovec）的第三方商业字体，全部版权与相关权利归 Hot Type 所有（产品页：[https://hottype.co/fonts/exat](https://hottype.co/fonts/exat)）。本仓库仅作个人学习与视觉对照参考，不代表、亦不暗示已取得任何分发或商业授权。

演示通过 `demos/cases/exat/style.css` 引用 `fonts/*.subset.woff2` 共 22 份按需裁切的网页字体子集：21 份静态子集（`Exat`、`Exat Condensed`、`Exat Wide` 三族 × 7 字重）共用页面实际文本与 CSS 标记字符以便试字台切换，普通宽度 Medium 500 增补 `assets/jsons/glyphset.json`（979 格，811 个不同字符）与所需 `ss05`–`ss12`；`Exat Variable` 子集仅收页面实际使用的 `a`、`R`、`ẽ`，保留原始 `wght` 与 `wdth` 双轴。22 份子集的路径与原始来源记录在 `assets-manifest.json` 的 `assets` 字段中（原始 URL 仅作溯源）。

本案例本地 HTTP 预览可离线运行，输入子集外的字符由系统字体回退；不存完整字体，不独立收录为素材条目。重建子集的制作脚本与输入说明见 [source/README.md](source/README.md)（纯制作依赖）。迁移至其他项目或商业使用时，须替换为自有字体或自行向 Hot Type 取得相应授权。

## 原站图形、影像与文案

[Exat 官方微站](https://exat.hottype.co/)（采集日期 2026-12-21，未证实具体上线版本）由 **Hot Type** 发布，**Studio Size** 负责视觉设计，**RISE2 Studio** 负责前端开发。页面内保留的 SVG 矢量标题与海报图形、作者肖像与海报位图，以及 9 部由原站 Bunny CDN HLS 最高分辨率无重编码封装的本地 MP4 短片（无海报图），版权均归原版权方所有，仅用于本个人设计参考库的非商业学习与机制对照，未见独立的开源图片/视频许可声明；迁移至其他项目时须全部替换为自有或已获授权的素材。

页面原文与署名（含 EXAT 51 历史简介、Ivan Picelj 介绍、克罗地亚现代主义艺术家名单、七张六语叠卡文案〔首尾均为越南语〕、430 余种语言名录及页脚署名 `Hot Type © 2025`、`Studio Size`、`RISE2 Studio`）按原站采集内容保留。
