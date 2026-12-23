# UiUi · 画布上的 UIKit 风格控件展厅

[来源、版本、许可与使用边界](../../entries/materials/uiui.json) · [打开 KitGallery](../../demos/materials/uiui/index.html)

UiUi 是 ktiays 基于 C++20 与 UIKit 编程模型实现的跨平台框架，KitGallery 将 23 个演示编译为 WebAssembly，经由 WebGPU 或 WebGL 2 直接绘制在浏览器画布中。

## 值得先试的互动路径

打开页面后，先在 Scroll View 里快速滑动列表，趁画面仍在惯性滚动时直接按住，感受手势瞬间打断与重新接管的流畅度。随后进入 Navigation 体验 Preview Back，在返回途中停留或撤销，再切到 Liquid Lens、Tab Bar 与 Control & Flex，长按拖动观察液态透镜抬起、受压形变和弹簧回弹。在桌面端可顺手把窗口拖过 700 点宽度，观察宽屏侧边栏分栏与窄屏单列导航栈的原地切换。

## 适用场景与使用边界

这份样本适合用来研究自绘渲染器中的手势中断、弹性物理反馈、宽窄视口自适应结构，以及模糊与液态玻璃材质的层级组织。如果项目依赖网页原生无障碍语义、输入法文本编辑、触觉反馈、色彩配置管理或外部自定义滤镜，当前浏览器宿主暂不覆盖这些能力，具体图形表现也取决于所处浏览器与运行环境。

## 从哪里改

以下源码路径均相对 `demos/materials/uiui/source/UiUi/`，全由本地源码与资源驱动。

- Web 入口在 `KitGallery/Web/main.cpp`，`Platform/Web/UiUiCanvasHost.cpp` 以 `cssWidth >= 700` 切换宽窄布局。列表与分栏在 `KitGallery/Darwin/KitGalleryIOS/Gallery/GalleryListViewController.cpp`，各页 `layoutSubviews` 排版在同目录 `GalleryPages.cpp`，`cmake/Web.cmake` 会把这些 Darwin 目录共享文件直接编入 Web 版。
- 修改名称、简介与滑块示例看 `KitGallery/Darwin/KitGallery/Gallery/GalleryScene.cpp`，调整滚动示例内容看 `KitGallery/Darwin/KitGallery/Components/ScrollView/ScrollViewDemo.cpp`。
- 调整实际滚动手感看 `Source/Views/ScrollView/ScrollView.cpp`，形变与回弹参数位于 `Source/Interactions/FlexInteraction/FlexInteraction.cpp`。
- 亮暗成对壁纸 `_light.jpg` 与 `_dark.jpg` 放在 `KitGallery/Resources/KitGallery/Wallpapers/`，同名图标轮廓 JSON 放在 `Resources/System/Symbols/`。改动 C++ 或内嵌资源后需重建 Web 版，更新 `demos/materials/uiui/demo/` 下的 JS 与 Wasm。
