# Octicons · 代码协作中的状态图标

[拉取请求](../../demos/materials/octicons/index.html?demo=pull) · [议题](../../demos/materials/octicons/index.html?demo=issue) · [分支](../../demos/materials/octicons/index.html?demo=branch)

## 先辨认状态

在「拉取请求」点选「已合并」和「已关闭」。这两种结果都结束审查，前者的线汇入主干，后者保留分开的节点并加上叉号。将图标和状态文字配对，颜色只用于强调。点选流程中的任一行，标题旁的徽标、放大图和取用区同步更新。

「议题」把新开与重新打开并列。两个徽标都是绿色，重新打开用箭头表达动作。「分支」用同一条开发任务展示创建分支、提交、比较和合并的不同节点。页面中的仓库和任务均为演示内容。

## 按目标尺寸选图

在目录搜索 `git-merge`，切换 16 和 24 px。网点纸将两版放到同一大小便于比较轮廓，名称旁显示选定的实际尺寸。尺寸筛选按原生高度匹配，宽度沿用各图标的设计比例。目录支持名称、上游英文关键词以及「分支」「评论」「草稿」等常用中文词。

[官方发布数据](../../demos/materials/octicons/vendor/octicons@19.43.0/data.json)包含 409 个名称和 786 个尺寸变体。12、16、24、48、96 px 各有 9、408、367、1、1 项。同一名称可对应多个尺寸，部分名称共享图形。[场景代码](../../demos/materials/octicons/demo/app.js)中的 `scenarios` 定义状态、图标名称与示例文案。

## 取用 SVG

复制或下载可得到带有原生宽高和 `viewBox` 的 SVG，路径取自所选尺寸的 `heights` 数据。将图形内联到 HTML 时，`currentColor` 继承文字颜色。图标默认带 `aria-hidden="true"`，搭配可读文字使用。纯图标按钮应在按钮上添加可访问名称。分发时附上[版权和许可](../../demos/materials/octicons/LICENSES.md)。
