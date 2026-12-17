# 构建图标模块

`kubai-icons-0.28.0.tgz` 是 [npm 原始发布包](https://registry.npmjs.org/kubai-icons/-/kubai-icons-0.28.0.tgz)。在仓库根目录安装锁定依赖，确保可调用 tar，执行 `node demos/materials/kubai-icons/source/bundle.mjs`。

脚本在临时目录解包，按三个风格的 icons.json 列出图标，使用仓库依赖中的 Rolldown 打包原始模块。每组最多 72 项，公共依赖独立输出。运行入口读取同一版本目录下的 catalog.js 和 api.js。
