# Cat cursor · 用 2.5D 程序化动物接管桌面指针的产品试玩页 · 复用 Prompt

由 [结构化案例](../../entries/cases/cat-cursor.json) 自动生成。参考观察与具体边界见 [调研](../../docs/cases/cat-cursor.md)。

## 正向 Prompt

以 Cat cursor（2026-12-25 公开快照）为依据制作桌面动态光标产品的试玩网页。在中性浅灰舞台（#eaeaea）上用全屏 2D Canvas 实时绘制带 #f6f6f3 白色贴纸描边的 2.5D 程序化动物（22° 斜俯视投影、双骨 IK、椭球 SDF 融合与 Marching Squares 平滑轮廓），精细指针环境下隐藏原生鼠标并直接跟随走跑、点击拍爪、滚轮翻滚、音量发声冒泡、轻晃呼噜与剧烈晃动摔倒。底部放置 11 列由同引擎实时绘制的微缩动作栏（点按立即演练，激活时亮起琥珀椭圆光斑），舞台配右下角可拖拽毛线球与右上角高仿 macOS 文件 meow.txt（含磨砂玻璃右键菜单、色标、TextEdit 弹窗与复制/重命名/压缩/废纸篓）。顶栏提供 Play、Sprite sheet、Square（1:1 方形发帖模式含第 12 格物种切换按钮与 2×8/4×4 精灵表）、声音开关及全部 7 只动物切换；Sprite sheet 视图用同一引擎提供 16 组动作循环、8 方向朝向盘、逐帧拖条、变速与 Show bones 分色 3D 骨骼透视。全站资源与 43 段原声本地化，iframe 嵌入时不污染宿主历史栈。

## 负向约束

不要用预渲染雪碧图、视频或 GIF 替代实时 2D Canvas 骨骼与 SDF 渲染；不要把 5 只已完整实现的隐藏动物重新置灰锁死；不要用死板的静态按钮图标替代底部实时缩略画布；不要在 iframe 中调用 pushState 破坏外层返回键。

## 制作约束

- 保持全站 2D Canvas 实时骨骼与 SDF 渲染管线，不得用预渲染 GIF、视频或静态贴图替代。
- 保留原站 43 段原生 MP3 音效与 Figtree / Inter 本地字体文件，所有资源位于案例目录内，零外链依赖。
- 在 iframe 内嵌环境中改用 history.replaceState 同步哈希视图，避免污染宿主页面的后退栈。
- 上游原站作者保留角色美术、品牌标识与音频录音所有权利；迁移至其他商业产品时须替换自有角色造型与已获授权的音效。

## 检查方法

在 1440×900 下先体验黑猫的移动、点击、滚轮、音量条、右键 meow.txt 打开 TextEdit 和拖毛线球；随后逐一切换解锁的 Brown dog、Pug、Dachshund、Golden hamster 和 Grey rabbit，比较叫声气泡与摇尾/搓脸/腾跃动作；最后进入 Sprite sheet 打开 Show bones，并切至 Square（1:1）查看 12 格舞台与 4×4 单动作拆解。

[查看 Demo](../../demos/cases/cat-cursor/index.html) · [返回案例库](https://web-atlas-library.mibxranime.chatgpt.site/#/cases/cat-cursor)
