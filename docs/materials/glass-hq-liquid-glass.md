# Liquid Glass (@glass-hq) · iOS 27 实时折射液态玻璃引擎与组件库

[打开离线交互展示页](../../demos/materials/glass-hq-liquid-glass/index.html) · [背景穿透实验台](../../demos/materials/glass-hq-liquid-glass/index.html?demo=backdrops-lab) · [素材条目](../../entries/materials/glass-hq-liquid-glass.json) · [复刻对照](../../demos/materials/glass-hq-liquid-glass/fidelity.md) · [许可索引](../../demos/materials/glass-hq-liquid-glass/LICENSES.md)

`@glass-hq/liquid-glass`（上游仓库 `Glass-HQ/liquid-glass`，v0.1.2，MIT 许可）是一套**零运行依赖、跨浏览器、框架无关**的 WebGL2 实时折射液态玻璃引擎与 iOS 27 交互组件库。它在不要求用户重写页面结构的前提下，读取玻璃背后的真实 DOM、图片、视频、Canvas 与其他玻璃层，在主线程同帧以单着色器完成折射、多级模糊、边缘色散与自适应明暗计算。

## 与库内 `liquid-glass`（社区弹簧版）的选型对照

本库同时收录了两套不同路线的 WebGL2 液态玻璃组件库，可按项目目标直接对照选用：

| 维度 | `@glass-hq/liquid-glass`（本条目） | `bilalgursen/liquid-glass`（[liquid-glass](liquid-glass.md)） |
| --- | --- | --- |
| **设计定位** | 严格对标 Apple iOS 27 原生 Liquid Glass 光学配方与 UIKit 动效（附带 iOS 模拟器像素对照与实测数据） | 社区独立设计的风格化弹簧玻璃控件（按单一动词划分、强调夸张液滴融合、弹性颈部与整页彩带转场） |
| **框架与依赖** | **零第三方运行依赖**（~36–53 KB gzip）；同时提供无框架 `glass(el)` 与 React 19 组件 | React 19 + Tailwind CSS v4 + `@ui-sdk/core` / `@ui-sdk/react`（源码拷贝模式） |
| **背景捕获机制** | 浏览器合成器式瓦片捕获（`capture/tiles.ts` + `walk.ts`），脏块增量重绘，直接穿透视频、Canvas、多层玻璃与原生 `<dialog>`/`popover` | 共享 WebGL2 上下文 + DOM 快照（`dom-snapshot.ts`），适合纯色块、线条与排版背景 |
| **自适应明暗与尺寸** | 短边 ≤ 88px 的未着色玻璃自动随背后画面切换明暗（`useGlassTone()`）；桌面鼠标端自动紧凑且按压形变减半 | 跟随站点主题切换，控件尺寸固定 |
| **代表独有能力** | `GlassProgressiveBlur` 渐进模糊、`GlassPad` 二维滑板、`GlassToolbar` 整块玻璃变形成菜单、原位覆盖式子菜单 | `GlassActionButton` 异步液滴融合、`GlassSlideToConfirm`、`GlassSelect` 弹性颈部、`sweepPage` 彩带翻页 |

## 核心架构与渲染管线

上游固定提交 `b8d0b60c` 的核心源码已原样归档于 `demos/materials/glass-hq-liquid-glass/source/upstream/packages/liquid-glass/src/`，分为 7 个职责清晰的模块：

1. **`capture/`（页面绘制序瓦片捕获）**：沿真实绘制顺序遍历 DOM，把文本、CSS 渐变、图片、播放中的 `<video>`（仅在新视频帧到达时拷贝，暂停态零开销）、Canvas 与其他玻璃层分别记录为分层瓦片，且仅在对应区域内容变更时重绘脏瓦片。
2. **`render/`（同帧单着色器合成）**：在主线程完成页面变更与布局后的**同一帧**直接执行 WebGL2 绘制（v0.1.2 主动移除 Worker 渲染，彻底根治 Safari 下 Worker 画面超前 1 帧导致的控件残影闪烁），先拼合背后瓦片与多级模糊链（`blur.frag` / `frost.frag`），再由 `glass.frag` 一次性计算折射偏移、边缘色散与高光；静止态完全停止重绘。
3. **`optics/`（iOS 27 尺寸分级光学配方）**：不同尺寸的玻璃并非同一套固定参数——小按钮与大菜单的模糊半径、弯折强度、阴影与明暗阈值随短边长度连续插值；短边 ≤ 88px 且无 `tint` 的玻璃会通过 GPU 亮度回读自动翻转自身与文字颜色。
4. **`motion/`（弹簧与触控/鼠标双档阻尼）**：按压膨胀、拖拽倾斜、透镜抬升与回弹统一由弹簧系统驱动；在精细指针（鼠标/触控板）下形变幅度减半并启用更紧凑控件尺寸，同时遵守 `prefers-reduced-motion`。
5. **`controls/` & `react/`**：无框架交互逻辑（开关、滑块、分段、标签栏、菜单、原位子菜单、右键菜单）与轻量 React 19 封装分离，原生 HTML 内容始终保留在玻璃之上，不破坏可访问性、焦点与文字选中。

## 来自上游 `measured.md` 的关键 iOS 27.2 实测观察

上游 `source/upstream/tools/reference/measured.md` 记录了作者通过 Xcode iOS 27.2 模拟器对照 UIKit 图层树测得的若干关键数值，极具设计研究参考价值：

- **透镜抬升尺寸**：`Switch` 旋钮从 `37 × 24` 抬升至 `58 × 38.33`；`Slider` 滑块从 `37 × 24` 抬升至 `57.35 × 37.2`；`Segmented` 胶囊扩大 `+24 × +16`；`Tab` 透镜扩大 `+16 × +16`。
- **落回时的模糊过渡**：滑块或开关松手落回时并非保持透明缩回，而是伴随最高 `6pt` 的快速模糊并恢复实体白色，在约 `0.13s` 时中心已达 3/4 不透明、`0.3s` 完全回白。
- **步进滑块磁吸曲线**：带 `step` 拖动时，拇指在相邻刻度间按逻辑斯蒂曲线 `1 / (1 + e^(-16(t - 0.5)))` 产生吸附手感。
- **菜单无“通透”态**：即使从 `clear` 玻璃触发按钮打开菜单，菜单本身仍为深色磨砂（regular）以保障列表可读性；原位打开子菜单时，底层主菜单缩小至 `0.97` 并淡化至 50% 不透明度。

## 安装与接入方式

### 安装

```sh
npm install @glass-hq/liquid-glass
```

### React 19 用法

```tsx
import { GlassButton, GlassProvider, GlassSurface } from '@glass-hq/liquid-glass/react';

export function PlayerDock() {
  return (
    <GlassProvider material="regular" appearance="auto">
      <GlassSurface className="dock" radius={32}>
        <GlassButton onClick={() => console.log('play')}>Play</GlassButton>
      </GlassSurface>
    </GlassProvider>
  );
}
```

### 无框架 / 任意前端框架用法

```ts
import { glass, refreshGlass } from '@glass-hq/liquid-glass';

const handle = glass(document.querySelector('.card')!, {
  radius: 28,
  interactive: true,
});

// 监听背后画面明暗变化，动态调整内部文字或图标样式
const stop = handle.onTone(() => {
  console.log('current glass tone:', handle.tone);
});

// 手动绘制 2D Canvas 后通知引擎刷新
refreshGlass();
```

### 与 Tailwind CSS 配合

库内样式声明在 CSS `@layer liquid-glass` 中，接入 Tailwind v4 时建议显式声明层序，确保工具类自然覆盖默认样式：

```css
@layer theme, base, liquid-glass, components, utilities;
@import "tailwindcss";
@import "@glass-hq/liquid-glass/styles.css";
```

## 使用边界与注意事项

- **浏览器要求**：需要 WebGL2、`OffscreenCanvas`、HTML Popover 与 CSS `light-dark()`（Safari 17.5+、Chrome 123+、Firefox 128+）。
- **`overflow` 裁切约束**：切勿在玻璃元素自身设置 `overflow: hidden` 等非 `visible` 值，否则会裁掉边缘高光与投影；需要裁切内容时应放在子元素上。
- **跨域图片与 `iframe`**：跨站图片需提供 CORS 响应头才能穿透玻璃显示；`<iframe>` 内部受浏览器同源安全策略限制无法被捕获（可在[背景穿透实验台](../../demos/materials/glass-hq-liquid-glass/index.html?demo=backdrops-lab)中切换到「iframe 边界」直观观察）。
- **离线重建**：本地展示页的打包配置与重建方法见 [source/README.md](../../demos/materials/glass-hq-liquid-glass/source/README.md)，与官网 `https://glassapp.dev/liquid-glass` 的逐模块对照见 [fidelity.md](../../demos/materials/glass-hq-liquid-glass/fidelity.md)。
