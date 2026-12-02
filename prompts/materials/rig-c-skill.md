# See-through + rig-c · 单图二次元拆层、2D 骨骼绑定与纯前端播放工作流 · 复用 Prompt

[结构化条目](../../entries/materials/rig-c-skill.json)

先阅读 demos/materials/rig-c-skill/SKILL.md 与内置的 skills/rig-parts/SKILL.md、skills/rigc-rigging/SKILL.md、skills/rigc-motion/SKILL.md、skills/rig-play/SKILL.md。处理单张二次元立绘的 2D 骨骼动画时，严禁直接在单张整图上套单一矩形网格做正弦波拉扯：1）先铺纯白底并运行 bun x rig-parts inputs 生成方形输入；2）经 See-through（tblr_split=True）拆层并由 tools/psd_to_wrapper.py 拍平蒙版为 layers.json + RGBA PNG，肉眼检查 z-order 与缺失配饰并用 bun x rig-parts layers 校验零警告；3）运行 rig-parts assemble 回投高清原画，对照 landmarks.png 100px 网格写出 body-18 keypoints.json 后执行 rig-parts propose 自动拆分四肢并生成骨骼与加权网格；4）按目标作品周期（如 6.0s）补全悬浮腿/鞋、尾/耳/发丝/衣摆动作轨，运行 rig-parts build --loop 与 rigc inspect 过门禁并肉眼审查动图与热力图；5）仅将 skeleton.model.json 与 skeleton.png 随作品发布，并用 demos/materials/rig-c-skill/vendor/rig-c-play@1.31.1/index.js 接入前端画布与统一时间轴。

## 制作约束

- 本条目固化 @rig-c/core@3.12.0、@rig-c/parts@2.71.0、@rig-c/play@1.31.1 的 7 份上游 SKILL.md、纯前端播放运行库 vendor/rig-c-play@1.31.1/（MIT）及拆层桥接脚本 tools/。
- See-through（shitagaki-lab/see-through，Apache-2.0）仅作外部拆层步骤调用（支持官方免费 Hugging Face Space 与 ModelScope Demo，或本地 GPU），本库不内置模型权重。
- 执行 rig-parts / rigc CLI 需本机安装 Bun 1.4+；执行 tools/ 下的 PSD 蒙版拍平与 Gradio 调用脚本需 Python 3.10+（uv）。
- 前端部署只需随作品保留编译出的 skeleton.model.json 与单张打包图集 skeleton.png，通过本条目内置的 @rig-c/play 即可离线播放。
