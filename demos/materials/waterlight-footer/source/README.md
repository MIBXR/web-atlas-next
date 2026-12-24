# Waterlight Footer 制作来源

- [Daylight 原片](https://x.com/putrikarunian/status/2133619347646239157)与 [Astralight 原片](https://x.com/murasaki54188/status/2134055691195486470)的对照文件位于 `demo/media/`。四段均为无声 60 fps，白昼三段 720×1018，星海一段 720×900。
- [作者的 Daylight 制作串文](https://x.com/putrikarunian/status/2135428177573150853)给出[分区提示](https://x.com/putrikarunian/status/2135428604150550873)、[可调参数](https://x.com/putrikarunian/status/2135428806517395958)和[四阶段画面](https://x.com/putrikarunian/status/2135428826675184017)。本库依据公开说明独立编写场景。星海的正向流程是本库的迁移实验。
- 正向渲染依赖 npm 发布包 `three@0.180.0`。从 `build/` 取 `three.module.min.js`、`three.core.min.js`，从 `examples/jsm/utils/` 取 `BufferGeometryUtils.js`，与包根目录的 `LICENSE` 一同按原字节保存在 `vendor/three@0.180.0/`。入口用 import map 指向本地模块，无需打包。
- 复现画廊时在 720×900、DPR 1 下访问独立场景。正向四图用 `?look=rays&paused=1&t=2&phase=4` 并替换 look。流程附图以相同时间、同一局部并排展示四个阶段。

[取用说明](../../../../docs/materials/waterlight-footer.md) · [复刻手册](../fidelity.md) · [许可](../LICENSES.md)
