# Exat 网页字体子集重建指引

本目录为纯制作依赖，不参与运行态，也不随线上站点分发。运行页直接引用上一级 `fonts/*.subset.woff2` 的 22 份按需裁切子集，本地 HTTP 预览可离线运行。

## 原始输入

本仓库不存放完整商业字体。Exat 为 Hot Type 商业字体，获取与使用原始 WOFF2 文件须自行取得对应权利。

按 [assets-manifest.json](../assets-manifest.json) 的 `assets` 中 22 份 `fonts/*.subset.woff2` 对应的 `sourceUrl` 末尾原文件名，将原始 WOFF2 文件放到仓库外的独立目录中（原始 URL 仅作溯源）。

## 重建步骤

在案例目录 `demos/cases/exat/` 下执行：

```sh
python -m pip install -r source/requirements.txt
python source/subset.py "C:/path/to/originals"
```

将示例路径换成原始字体目录。脚本会读取其中的原始字体，重建 `fonts/*.subset.woff2` 并同步更新 `assets-manifest.json` 的 `assets` 记录：

- **21 份静态子集**（`Exat`、`Exat Condensed`、`Exat Wide` 三族 × 7 字重）：共用页面实际文本与 CSS 标记字符，以便试字台切换；其中普通宽度 Medium 500 另增补 `assets/jsons/glyphset.json`（979 格，811 个不同字符）与所需 `ss05`–`ss12`。
- **1 份 `Exat Variable` 子集**：仅收页面实际使用的 `a`、`R`、`ẽ`，保留原始 `wght` 与 `wdth` 双轴，交互不变。

试字台输入子集外的字符时由系统字体回退。
