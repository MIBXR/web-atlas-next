# MetBrewer · 大都会馆藏配色

Blake Robert Mills 从大都会艺术博物馆的绘画、版画和工艺品中提炼配色。这里按 [Python 版色表](https://github.com/BlakeRMills/MetBrewer/blob/58839e5ac7c7d604c8704581f7b201a29986b814/Python/met_brewer/palettes.py) 中的原色顺序展示 58 套、共 432 个色值。每套含 4 至 14 色。版本号 0.3.0 取自 [项目包说明](https://github.com/BlakeRMills/MetBrewer/blob/58839e5ac7c7d604c8704581f7b201a29986b814/DESCRIPTION)。

## 从《矢桥归帆》开始

[打开试色页](../../demos/materials/metbrewer/index.html)，观察歌川广重画中浅黄色的天空与深蓝色的远山。试色页将两色分别放在标题背后和文字上，让朱红色落在按钮和页眉圆点上。点「切换明暗」，比较同一幅画在蓝底和暖黄底上的视觉重心。点画面或「展品详情」可以查看未经裁切的作品和原馆记录。

在目录搜索 `Hokusai2`，观察同属蓝色的六个明暗层次。再选 `VanGogh3`，调整底色，让浅绿过渡到深绿。这两套与 `Hiroshige` 都在上游标注的 24 套色觉友好配色中。该标记面向整套色彩的辨识，使用时仍需核对具体的文字和底色。

## 取用颜色

- 目录支持中文题名、上游色板名、原作资料和 HEX 检索。手机点「目录」打开，方向按钮沿筛选结果切换。
- 点色块复制单个 HEX。「复制 CSS」同时提供原色序列 `--color-1` 起的各色、底色 `--paper`、正文 `--ink`、强调色 `--accent` 和按钮文字 `--on-accent`。
- 演示按相对亮度计算对比度，优先选同组对比最高的文字色。若比值低于 4.5，改用黑或白。底色和强调色独立选择，可让两者接近，观察行动入口的辨识度。

## 作品与数据

[上游目录](https://github.com/BlakeRMills/MetBrewer/blob/58839e5ac7c7d604c8704581f7b201a29986b814/README.md)提供作品对应关系。38 套附有博物馆开放获取的公版图，另 20 套显示本站绘制的同心色块。Robert、Stevens 未附作品记录，Nattier 仅有文字记录。馆藏资料和年代优先采用原馆数据，中文题名为便于检索的简译。

[目录生成脚本](../../demos/materials/metbrewer/source/catalog.py)读取本地色表和馆藏记录，输出[演示数据](../../demos/materials/metbrewer/demo/palettes.js)。[展览页脚本](../../demos/materials/metbrewer/demo/demo.js)中的 `defaults` 设定初始角色，`ink` 选择文字色。
