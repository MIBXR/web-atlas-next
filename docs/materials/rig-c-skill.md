# See-through + rig-c · 单图二次元拆层、2D 骨骼绑定与纯前端播放工作流

[结构化条目](../../entries/materials/rig-c-skill.json) 收录面向 AI Agent 的单图二次元 2D 骨骼动画完整工作流、7 份 `rig-c` 官方上游 Skill 原文、PSD 拆层桥接脚本与 MIT 协议的 `@rig-c/play` 纯前端运行库。

## 为什么采用「`rig-c` 预处理 → `See-through` 拆层 → `rig-c` 组装绑骨与播放」

让模型在单张完整 PNG 上套矩形网格手写正弦波位移，很容易出现关节黏连、肢体像软布一样随风扭曲、缺少独立四肢/头部/衣摆运动的问题。本工作流将两类能力边界正交的开源工具串联成确定性闭环：

1. **[See-through](https://github.com/shitagaki-lab/see-through)**（SIGGRAPH 2026，Apache-2.0）：只负责**视觉理解、语义拆层与遮挡补全（Inpainting）**——把一张平面立绘拆为最多 23–24 个带补全像素的透明图层（后发、前发、双耳、尾巴、独立左右臂、双腿、鞋、裙摆、躯干、脖颈与五官）。无本地 GPU 时可通过官方免费 [Hugging Face Space](https://huggingface.co/spaces/24yearsold/see-through-demo) 或 [ModelScope Demo](https://modelscope.cn/studios/ljsabc/See-Through) 运行。
2. **[rig-c 工具链](https://github.com/rig-c/getting-started)**（`@rig-c/parts` + `@rig-c/core` + `@rig-c/play`，MIT）：**零 AI 模型、零 GPU**，专攻确定性 2D 工程绑定——先用 `rig-parts inputs` 按精确偏移补成白底方形输入保证坐标零漂移；拆层后再用 `assemble` 将高清原画回投到可见表面；按 body-18 关节点自动切分 `upperarm/forearm` 与 `thigh/shin` 并生成加权三角网格与发丝/裙摆/飘带骨骼链；通过几何门禁、骨骼网格叠加图（`rigc inspect`）与运动热力图（`motion_heat.png`）自检后，打包为单张图集 `skeleton.png` + `skeleton.model.json`，最后用内置 MIT 运行库 `@rig-c/play` 在浏览器纯前端零商业依赖地播放。

## 六步标准流程

1. **安装与准备**：在临时工作区执行 `bun add @rig-c/parts @rig-c/core @rig-c/play`；将透明人物立绘合成到纯白底，执行 `bun x rig-parts inputs` 生成标准方形图 `work/st_input_full.png`。
2. **See-through 拆层**：运行 [tools/seethrough_gradio.py](../../demos/materials/rig-c-skill/tools/seethrough_gradio.py)（或在官方 Space / ModelScope 网页勾选 *Split arms, eyes and ears*）导出 `inputs/full.psd`；若需高精五官特写，可用 `rig-parts propose --head-box --no-back-hair` 生成 `st_input_head.png` 跑第二遍。
3. **蒙版拍平与图层体检**：运行 [tools/psd_to_wrapper.py](../../demos/materials/rig-c-skill/tools/psd_to_wrapper.py) 将 PSD 图层蒙版转为 `layers.json` + 裁剪透明 PNG 并输出总览图，肉眼核查前后遮挡次序（如将 `legwear`/`footwear` 置回 `bottomwear` 之下、补回非人类配饰或切分尾部），再用 `bun x rig-parts layers` 验证 0 WARN。
4. **原画回投与 18 关节点绑骨**：执行 `rig-parts assemble` 回投高清原画；对照首版 `landmarks.png` 的 100px 标尺网格写出 `keypoints.json`（`spine-parts-keypoints/1`），执行 `rig-parts propose --keypoints ...` 自动切分双臂与双腿并建出完整骨骼链。
5. **定制场景动效与门禁编译**：在 `config.json` 中调整动画周期（如 6.0s 无缝循环）、补充失重腿/鞋、尾、耳、飘带轨道，运行 `rig-parts build --loop` 与 `rigc inspect` 核验动图、网格叠加图与运动热力图。
6. **纯前端接入**：作品目录仅保留 `skeleton.model.json` 与 `skeleton.png`，直接 `import { loadModel, RigPlayer } from '.../demos/materials/rig-c-skill/vendor/rig-c-play@1.31.1/index.js'` 驱动单画布渲染并与页面时间轴同步。

## 实战避坑与清晰度调优清单

在 24 号素材 4 件跨角色精修实战中验证过以下 4 条高频工程准则，可直接复用：

1. **垂坠宽袖／荷叶袖禁用 `limbs.arm_*` 肘部硬切**：`rig-parts` 的 `limbs` 肢体自动切分适合紧身袖或裸臂；若角色穿横跨肘部的垂坠宽袖（如 Gemini 娘），硬切会在手臂摆动时把袖身撕出斜向黑缝。应移除 `arm_*` 硬切，保留完整 `handwear_r/l` 并用 `meshes` 连续加权网格绑定 `sleeve_*0 / sleeve_*1 / cuff_*`。
2. **根除裙底假大腿重影与 1px 边界黑虚线**：See-through 的 `bottomwear` 层下缘常会误沾腿部皮肤或腿环像素；同时全局开启 `yield_refused: true` 且缺少 `keep_under_occluders` 时，`assemble` 会把上层遮挡物的 1px 抗锯齿黑边拓印到下层（如后发、腰身）。应将裙摆拆分为前襟 `bottomwear` 与裙底背衬 `skirt_lining`（双腿夹在两层之间摆动），结合 `seam: "silhouette"`、`keep_under_occluders` 与 `edited_parts` 彻底清理误沾像素与边界黑点。
3. **未跑 `head_box` 高清拆脸时严禁强拆低清五官做眨眼**：仅跑全身拆层（尤其 768px 分辨率）时，`eyewhite / iris / lash / mouth` 仅有十几像素宽，强行拆出做眨眼既生硬又会在眼周与刘海下缘产生明显虚线重影。此时应移除全部低清五官层与眨眼轨道，将清晰原画面部保留为单一完整的 `face`（或完整头部）刚性绑定在 `head` 骨上随头部轻柔微倾。
4. **`@rig-c/play` Canvas 2D 模式务必开启 `2×` 超采样**：`CanvasRenderer` 逐三角形裁切绘制网格时，若 `renderer.pixelRatio < 1`（降采样）会导致边缘毛躁、线稿锯齿明显；应将 `player.renderer.pixelRatio` 设为 `2`（如 2048×2048 离屏绘制后再平滑缩放到海报画布），即可获得印刷级锐利边缘。

## 内置文件入口

- [SKILL.md](../../demos/materials/rig-c-skill/SKILL.md)：总工作流 Skill 入口。
- `demos/materials/rig-c-skill/skills/`：固化上游 7 份官方 Skill（`rig-parts`、`rigc`、`rigc-rigging`、`rigc-motion`、`rigc-face`、`rigc-ingest`、`rig-play`）。
- [tools/seethrough_gradio.py](../../demos/materials/rig-c-skill/tools/seethrough_gradio.py) 与 [tools/psd_to_wrapper.py](../../demos/materials/rig-c-skill/tools/psd_to_wrapper.py)：See-through 在线拆层调用与 PSD 蒙版转换脚本。
- `demos/materials/rig-c-skill/vendor/rig-c-play@1.31.1/`：MIT 协议纯前端 ES Module 运行时（共 3 个 JS 文件，零外部依赖）。
- [LICENSES.md](../../demos/materials/rig-c-skill/LICENSES.md)：上游版本、提交哈希与许可索引。

## 关联条目

- [24 号 · sleepy rabbit 六层科幻档案张扬动态海报](rabiarabbit-kinetic-poster.md)：L4 轻失重微 Live2D 悬浮人物层采用本工作流做真骨骼拆层绑定。
- [25 号 · Antimomi 七层双态波纹天文观测海报](antimomi-eclipse-telemetry.md)：L4 人物微 Live2D 分件形变同样适用本工作流。
