# 伪装桌面文件与毛线球微玩具 · 复用 Prompt

[结构化条目](../../entries/patterns/cat-cursor-desktop-toys.json)

为【桌面软件或桌宠产品的试玩页】设计伪装桌面文件与毛线球微玩具。在空旷舞台右下角用 Canvas 绘制带尾线、弹性速度与边界回弹的毛线球，支持拖拽抛掷并吸引角色扑抓；右上角用纯 DOM/SVG 还原 macOS 桌面文件，支持拖动排位、蓝底选中与右键弹出含磨砂玻璃（blur(30px) saturate(1.8)）、二级子菜单、7 色标签圆点的 Finder 菜单，点选 Open、Get Info、Rename、Duplicate、Compress 与 Move to Trash 均可真实响应。仅在文件元素自身拦截 contextmenu，并确保弹窗与菜单位置始终钳制在可视舞台内。

## 制作约束

- 仅在桌面文件元素自身拦截 contextmenu，保留页面其余区域的正常行为；自定义弹窗和右键菜单保持明确关闭路径与边界钳制。
