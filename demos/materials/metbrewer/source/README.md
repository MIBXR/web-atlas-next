# 馆藏配色数据

[固定提交](https://github.com/BlakeRMills/MetBrewer/tree/58839e5ac7c7d604c8704581f7b201a29986b814) 的 `Python/met_brewer/palettes.py`、`README.md`、`DESCRIPTION` 原样存放在 `upstream/`。按 README 中的馆藏编号请求 `https://collectionapi.metmuseum.org/public/collection/v1/objects/<编号>`。收录的 38 份记录位于 `upstream/<编号>.json`，各自的 `primaryImageSmall` 原件位于 `../assets/<编号>.jpg`。

在本目录使用 Python 3.10 或以上版本执行 `python catalog.py`，通过标准库读取色表字面值和馆藏资料，写出 `../demo/palettes.js`。原色按 `colors` 数组呈现，中文题名由 `titles` 提供。
