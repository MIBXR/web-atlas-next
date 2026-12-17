# Kubai Icons · 选图与接入

## 从场景中选一组

在「场景集合」打开「文件管理」，先看 folder、folder-plus 和 folder-lock。把指针移到图标上，观察文件夹的开合与角标的位置。点开一个图标，左侧播放放大动效，右侧显示实际尺寸。切换到双色或线性，就能在相同配色下比较轮廓。只有同名图标可用时才显示对应风格。

「全部图标」按 26 个分类筛选，支持英文名称、上游标签、中文分类和部分中文关键词。搜索 `folder check` 可以缩小范围。每个场景由 Web Atlas 从三套图标的同名项中选出 15 个。

「加入集合」保存该风格和名称下的当前设置。要替换已存配色，可先移出再加入。「我的集合」可导出一张透明背景的静态 SVG 图版。需要单个文件时，打开图标并选择「下载 SVG」。

## 在按钮上触发动效

安装 `kubai-icons@0.28.0` 后，在有模块打包的网页中按名称引入。以文件管理器的「新建文件夹」按钮为例。

```js
import { createIcon } from 'kubai-icons';
import folderPlus from 'kubai-icons/icons/folder-plus';

const button = document.querySelector('#new-folder');
button.dataset.kubaiTrigger = '';
const icon = createIcon(folderPlus, {
  size: 24, color: '#4086f5', trigger: 'parent', badgeColor: 'semantic'
});
button.prepend(icon);
```

让按钮保留文字或可访问名称。移除组件时调用 `icon.kubai.destroy()` 解绑。线性图标从 `kubai-icons/line/icons/folder-plus` 引入，试用 `strokeWidth: 1.5` 与 `2` 对照相邻文字。双色入口为 `kubai-icons/duotone/icons/folder-plus`。

## 取材位置

场景与中文搜索词见 [sets.js](../../demos/materials/kubai-icons/demo/sets.js)，交互和导出见 [icons.js](../../demos/materials/kubai-icons/demo/icons.js)。缺少合适图标时可使用 [Kubai Icons Skill](kubai-icons-skill.md) 自行绘制。
