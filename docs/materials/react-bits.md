# React Bits · 网页动效与交互组件

[运行样例](../../demos/materials/react-bits/index.html) · [素材条目](../../entries/materials/react-bits.json) · [对照结果](../../demos/materials/react-bits/fidelity.md)

## 预览与操作

选择聚光门票、扫光标题、磁吸唱片或交互点阵，移动指针、点击或拖动参数滑块。点击重播可恢复当前场景。限时撤销使用 Fuse Button 归档「校对活动页面」。按钮沿轮廓显示 4 秒引线，期间可以点击撤销或按 Escape。引线结束后保留已归档状态。

[官方样例索引](../../demos/materials/react-bits/index.html?demo=official-index) 可搜索五类 216 个免费组件，各项打开官方演示。页面跟随 Web Atlas 主题，样例选择在内外层双向同步。[安装说明](https://reactbits.dev/get-started/installation)

## 源码与重建

`demo/demo.js` 用 Arc UI 操作场景和索引，`source/archive.tsx` 把上游组件用于具体内容和操作。应用运行包包含官方组件和样式，组件取用通过官方 Registry。

在 `demos/materials/react-bits/source` 执行 `npm ci` 和 `npm run build`，由 `build.mjs` 获取固定提交的组件并打包应用。共用控件使用站点的 `node scripts/build-material-shell.mjs` 构建。许可见[许可索引](../../demos/materials/react-bits/LICENSES.md)。
