# KitGallery 网页版

运行入口为上一级的 `index.html`，浏览器从同级 `demo/` 读取画廊。改入口布局、错误提示和样例同步时，编辑 `index.html` 和 `demo/gallery.js`。改控件和素材时，编辑本目录中的源文件并重新构建。

- [UiUi](UiUi/) 对应 [cc7b613](https://github.com/ktiays/UiUi/tree/cc7b613f82dde62bb85c1a22a30fcf6f7c1825db)，包括 KitGallery、Typeset、Web 宿主、组件和制作工具。
- [IPR](IPR/) 对应 [76ece46](https://github.com/ktiays/IPR/tree/76ece46c9291313af4d88670a339e20ab226c6bd)，包含核心渲染器及 WebGL 2、WebGPU 后端。
- [壁纸清单](UiUi/KitGallery/Resources/KitGallery.json) 对应同名目录里的八个 JPEG 文件。[图标清单](UiUi/Resources/System.json) 对应 [Symbols](UiUi/Resources/System/Symbols/) 内的 55 个图标文件。图片和矢量轮廓取自[作者网页构建](https://uikit.even.how/KitGalleryWebGPU.wasm?v=a9f1d76234b2) 内的 KitGallery.resources 和 UiUi.resources，图标按字重和尺寸保留九个变体。画廊构建只选用源码引用的图标。
- [Web 主入口](UiUi/KitGallery/Web/main.cpp) 与 [画廊目录](UiUi/KitGallery/Darwin/KitGalleryIOS/Gallery/GalleryListViewController.cpp) 负责样例同步。Siri 的背景与按钮在 `GalleryPages.cpp` 的 `SiriView`，流光在上一级 `index.html` 的 `#siri`。上游独立窗口模板在 `UiUi/KitGallery/Web/shell.html`。

## 重建

在本目录使用 Bash、Python 3、CMake 和 Ninja。首次构建需要准备 Emscripten 7.0.0 与 Dawn v20261106.204713。已配置同版本工具时可直接进入编译步骤，并将端口路径指向已安装的文件。

```sh
(cd IPR && python Scripts/fetch-emsdk.py && python Scripts/fetch-dawn.py)
source IPR/External/emsdk/emsdk_env.sh
```

编译两个后端，可重复执行。Windows 使用 Git Bash 及 SDK 的 Windows 工具链，CMake 路径使用正斜杠。

```sh
for backend in WEBGPU WEBGL; do
  emcmake cmake -S UiUi -B "build/$backend" -G Ninja \
    -DCMAKE_BUILD_TYPE=Release "-DCMAKE_CXX_FLAGS_RELEASE=-Os -DNDEBUG" \
    -DUIUI_BUILD_TESTS=OFF -DUIUI_BUILD_WEB=ON "-DIPR_$backend=ON" \
    "-DUIUI_IPR_SOURCE_DIR=$PWD/IPR" -DUIUI_BUILD_SYSTEM_RESOURCES=ON \
    "-DUIUI_SYSTEM_SYMBOLS_DIR=$PWD/UiUi/Resources/System/Symbols" || exit 1
  cmake --build "build/$backend" --target KitGalleryWeb || exit 1
  cp "build/$backend"/KitGalleryWeb*.{js,wasm} ../demo/
done
```

只修改一项时也要更新两个后端，以便浏览器自动选择时呈现相同的内容。
