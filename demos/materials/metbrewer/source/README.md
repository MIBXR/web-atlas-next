# MetBrewer 数据溯源与本地重建说明

本目录保存用于重建运行态色板数据的全部上游快照与本地转换脚本（不随线上 `dist/` 分发）。

## 上游快照与输入文件

- `upstream/palettes.py`、`upstream/README.md`、`upstream/DESCRIPTION`：按原样取自 [MetBrewer v0.3.0 固定提交](https://github.com/BlakeRMills/MetBrewer/tree/58839e5ac7c7d604c8704581f7b201a29986b814)（其中色表位于上游 `Python/met_brewer/palettes.py`）。
- `upstream/<编号>.json`（共 38 份）：按上游 `README.md` 中的大都会馆藏编号，请求公开接口 `https://collectionapi.metmuseum.org/public/collection/v1/objects/<编号>` 保存的馆藏著录，且均已核验 `isPublicDomain` 为真。
- `../assets/<编号>.jpg`（共 38 幅）：上述 38 份记录中 `primaryImageSmall` 对应的原始 JPEG 图像。

## 重建运行数据

在本目录（`demos/materials/metbrewer/source/`）下使用 Python 3.10 或更高版本执行：

```sh
python catalog.py
```

`catalog.py` 仅依赖 Python 标准库，解析 `upstream/palettes.py` 中的 `MET_PALETTES` 字面量、匹配 `upstream/README.md` 与 `upstream/<编号>.json` 馆藏资料，并结合脚本内 `titles` 中文简译字典，重新输出运行态数据文件 `../demo/palettes.js`（保留各色板 `colors` 数组的原始色序）。
