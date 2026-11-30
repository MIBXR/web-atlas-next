# Antimomi · 七层双态波纹天文观测海报

Antimomi 于 2026-11-28 发布《TIMELESS ∞ NASCENCE · 昼 ⇄ 夜》。本条目收录原作视频和相应的代码复刻。

## 原作画面与动效

原作是 16:9 动态海报，规格为 2560 × 1440、30 fps、10.0 秒无声循环。人物斜向悬浮。前景手最靠近镜头，脸、肩和上胸紧随其后，脸与背后的高光环形成主焦点。腰和骨盆向画面深处回转，腿和鞋在远处，投影落在画面右上。人物横跨左侧与画面中部，抬起的鞋与右侧上段构筑局部交叠。右侧的蓝色色面、留洞和中央徽章沿同一条竖向中心线展开，遥测栏列在最外侧。闭合轨道穿过人物身前与身后，星点沿轨道分布。

昼夜交替由两处波源触发。先从头肩左后方的日蚀环向外扩散蓝色暗波。波前扫过哪里，哪里就转入夜态，人物轮廓、底场、文字和右侧构筑同步换光。接近循环末尾，掌心先聚光并产生横向炫光，再发出一道柔和的亮色波纹，将画面扫回白昼。冷白底与深空暗底共用同一组构图和蓝色系。

## 代码复刻

代码复刻由 Codex `gpt-6.2-astra`（`ultra`）以实时前端绘制实现。原作视频以原始字节保留，两者在舞台上共用一条 10 秒时间轴。[同步对照](../index.html?demo=timeless-nascence-cycle) · [独立代码复刻](../demo/replicas/timeless-nascence-cycle/index.html) · [许可索引](../LICENSES.md)

## 帖子索引

| 发布日期（UTC） | 帖子 | 说明 |
| --- | --- | --- |
| 2026-11-28 | [X 帖 `2126632207024316540`](https://x.com/Antimomi642/status/2126632207024316540) | `TIMELESS ∞ NASCENCE / 昼 ⇄ 夜`（`#TimelessNascence #エンドフィールド #ArknightsEndfield`），`2560 × 1440` 10 秒 30 fps 无声无缝循环双态波纹动态海报 |
| 2026-08-31 | [作者 X 主页 `@Antimomi642`](https://x.com/Antimomi642) | 创作者 Antimomi 主页 |

## 媒体与复刻对应

| 作品 id | 规格 | 原作媒体路径 | 代码入口 |
| --- | --- | --- | --- |
| `timeless-nascence-cycle` | MP4 / H.264，2560 × 1440，10s，30 fps，无音轨 | `demo/media/timeless-nascence-cycle.mp4` | `demo/replicas/timeless-nascence-cycle/index.html` |

## 风格迁移

四张样例均保留已确认的独立作品、同步循环影片和可控制的七层实现。社区人设图用于形象参考，运行时使用各作的新绘素材。画面为英文，无音轨。

| 作品与素材来源 | 视频规格 | 独立作品 | 定稿影片 |
| --- | --- | --- | --- |
| [鲸声唱片](../demo/whale-on-wax/SOURCES.md) | 1440 × 1000 · 12 秒 · 30 fps | [唱片封套](../demo/whale-on-wax/index.html) | [MP4](../demo/media/whale-on-wax.mp4) |
| [借蓝](../demo/borrowed-blue/SOURCES.md) | 1500 × 1000 · 14 秒 · 30 fps | [蓝晒图版](../demo/borrowed-blue/index.html) | [MP4](../demo/media/borrowed-blue.mp4) |
| [双像测光](../demo/double-refraction/SOURCES.md) | 1600 × 900 · 10 秒 · 30 fps | [方解石测光](../demo/double-refraction/index.html) | [MP4](../demo/media/double-refraction.mp4) |
| [深海回信](../demo/pelagic-echo/SOURCES.md) | 1920 × 1080 · 10 秒 · 30 fps | [水下声学观测](../demo/pelagic-echo/index.html) | [MP4](../demo/media/pelagic-echo.mp4) |

《借蓝》的两张英文图版可用[排字脚本与随附字体](borrowed-blue/typeset.py)重新生成。《双像测光》的[持晶手处理脚本](double-refraction/scale-finger.cjs)读取五指底图、指形和投影遮罩，以指根为支点将小指等比放大到 1.20 倍。两套制作工具均写回对应样张的 `assets/` 目录。
