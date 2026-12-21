# Waterlight Footer 制作溯源

- **采集日期**：2026-12-21
- **源头母题**：Putri Karunia（`@putrikarunian`）· [Footer explorations on light & water effects](https://x.com/putrikarunian/status/2133619347646239157)（2026-12-17）
- **衍生变体**：Murasaki 紫（`@murasaki54188`）· [Astralight 致敬帖](https://x.com/murasaki54188/status/2134055691195486470)（2026-12-18）

## 采集、复刻与演进记录

1. **原作对照媒体与 4:5 统一裁齐**：从上述两则公开 X 帖子提取 4 段 10 秒 60fps 无声 720p MP4（`720×1018` × 3 + `720×900` × 1，共 2,400 帧），按原始字节归档至 `demo/media/`；工作台与画廊统一采用 `4:5`（`720×900`）比例，Daylight 对照框裁齐主体并从原片动态提取静态顶部导航条补齐，不改动原视频字节。
2. **四景独立纯代码架构（`demo/scenes/`）**：
   - 早期曾尝试“四合一共享引擎 + 2D 浅水波 PDE”路线，经帧间导数 $|\partial I/\partial t|$ 分析证实其动态能量分布与原作倒挂且受路径依赖拖累；最终全面切换为**单场景解耦 + 零依赖纯代码手绘赛璐珞/水彩架构**（四景合计约 166 KB，0 base64、0 原片贴图、0 外部字体）。
   - `daylight-rays`、`daylight-bloom`、`daylight-mist` 共享统一 2160px 手绘全景落地礁石拓扑，并分别以实例化丁达尔光柱、去光柱奶油柔光焦散、淡青灰水彩细墨线与慢速微澜呈现三种光影气质。
   - `astralight` 以 1:1 等比世界坐标实现虹彩浸水字标（含 `i` 顶空心四芒星）、细碎赛璐珞水面、有机舒展星云、独立闪烁星尘与贯通针状流星，宽屏下自然延展不拉伸。
3. **方法论沉淀与交付预览**：完整的踩坑复盘、High/Ultra 消融实验、帧间导数验收方法、纯代码防作弊审计 SOP 及附图归档于 `fidelity.md` 与 `notes/`；`previews/materials/waterlight-footer.jpg`（`1600×1000` 昼夜双拼）与 `previews/materials/waterlight-footer/*.jpg`（4 张 `720×900` 4:5 纯舞台图）均取自定稿纯代码画布实拍。
4. 本目录不参与运行态加载，在线发布时由构建流程自动剥离。
