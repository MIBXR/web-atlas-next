# 离线构建说明

本目录保存 `kubai-icons@0.28.0` 的原始上游包与本地打包脚本，用于离线复现 `demos/materials/kubai-icons/vendor/kubai-icons@0.28.0/` 下的运行模块；在线运行不依赖本目录。

## 输入文件

- `kubai-icons-0.28.0.tgz`：取自 npm 仓库的 [kubai-icons@0.28.0 原始发布包](https://registry.npmjs.org/kubai-icons/-/kubai-icons-0.28.0.tgz)。
- `bundle.mjs`：基于仓库锁定依赖 `rolldown` 的本地切分打包脚本。

## 重建步骤

1. 在仓库根目录完成锁定依赖安装，并确认命令行可调用 `tar`。
2. 在仓库根目录执行：

```sh
node demos/materials/kubai-icons/source/bundle.mjs
```

## 构建产物与机制

脚本会在系统临时目录解包 `kubai-icons-0.28.0.tgz`，按 `layered`、`duotone`、`line` 三套风格的 `icons.json` 读取全部图标元数据（并将 24 个常用代表图标置前排序），随后通过 Rolldown 进行代码切分与压缩：

- 每 72 个图标合并为一个独立按需加载分片（`<style>-<n>.js`），公共动效与渲染代码抽离至 `shared-*.js`。
- 导出运行时入口 `api.js`、全量索引 `catalog.js`，并将包内原始 `LICENSE` 同步复制至 `vendor/kubai-icons@0.28.0/`。
- 构建完成后自动清理临时解包目录。
