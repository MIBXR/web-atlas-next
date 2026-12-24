# Liquid Glass (@moerat) · 23 控件与 iOS 组合场景液态玻璃库

[打开离线官网与场景范例](../../demos/materials/moerat-liquid-glass/index.html) · [Photos 相册场景](../../demos/materials/moerat-liquid-glass/index.html?demo=photos) · [Lock Screen 锁屏场景](../../demos/materials/moerat-liquid-glass/index.html?demo=lock-screen) · [Music 唱片场景](../../demos/materials/moerat-liquid-glass/index.html?demo=music) · [素材条目](../../entries/materials/moerat-liquid-glass.json) · [复刻对照](../../demos/materials/moerat-liquid-glass/fidelity.md) · [许可索引](../../demos/materials/moerat-liquid-glass/LICENSES.md)

`@moerat/liquid-glass`（上游仓库 `unzoid/liquid-glass`，v0.1.0，MIT 许可）是在 [Glass-HQ Liquid Glass](glass-hq-liquid-glass.md) 早期 `GlassScene` + Web Worker 渲染器基础上，进一步结合 ktiays 的 `UiUi`、`Respring` 与 `IPR` 动效/光学研究成果发展而成的 **23 控件 iOS 液态玻璃组件库**。它最突出的价值不仅是覆盖了更完整的高阶界面控件，还直接用组件本身搭建了 **Photos、Lock Screen、Music 三个高度完整的真实组合应用场景**，展示了多块液态玻璃在同一屏幕上折起、融合、变形与取色的系统级设计手法。

## 本库三套 Liquid Glass 方案横向对照

| 维度 | `@moerat/liquid-glass`（本条目） | `@glass-hq/liquid-glass`（[048](glass-hq-liquid-glass.md)） | `bilalgursen/liquid-glass`（[028](liquid-glass.md)） |
| --- | --- | --- | --- |
| **设计定位** | 覆盖 23 个高阶 iOS 控件与 3 个系统级组合场景（Photos / Lock Screen / Music） | 严格对标 Apple iOS 27 原生光学的轻量零依赖引擎与 13 组核心控件 | 社区风格化弹簧液滴 React 控件（非苹果官方风格复刻） |
| **渲染架构** | `<GlassScene>` 包裹场景 + 内联 Web Worker 离屏 OffscreenCanvas WebGL2 渲染 | 无需包裹，主线程同帧分块瓦片捕获 + 单着色器 WebGL2 合成 | 共享 WebGL2 上下文 + DOM 快照折射 |
| **高阶独有控件** | `GlassMorph`、`GlassDialog`、`GlassActionSheet`、`GlassSelect`、`GlassCallout`、`GlassSearchField`、`GlassComposer`、`GlassPageControl`、`GlassNotice`、`GlassColorPicker` | `GlassProgressiveBlur`、`GlassPad`、工具栏整块玻璃变形成菜单、短边 ≤88px 自适应明暗 | `GlassActionButton`、`GlassSlideToConfirm`、`GlassAccordion`、`sweepPage` 彩带翻页 |
| **组合场景参考** | 完整开源官网内置 3 个端到端 App 级交互范例（含 16 首可播放本地音乐） | 官网单组件舞台 + 19 专辑渐进模糊素材库 + Lab 多背景穿透测试 | 20 控件实时网格 + 滑动确认翻页落地页 |
| **无框架支持** | `createGlassScene()` 原生入口 | `glass(element, options)` 零依赖直接升级任意 DOM | 绑定 React 19 + Tailwind CSS v4 + `@ui-sdk/*` |

## 三大组合应用场景拆解

左侧复刻的官网中，切换至 **Examples** 可直接体验三套完整应用范例，每套都在右侧附有建议尝试的手势清单：

1. **Photos（iOS 相册）**：
   - 向上滑动相册列表时，底部 `GlassTabBar` 平滑折起退让，同时 `Years / Months / All` 分段控件从旁升起；
   - 点击 **Select** 时，顶栏两枚独立玻璃按钮通过 `GlassMorph` 融合又分裂，横向拖拽即可连续圈选照片；
   - 打开任意照片支持左右滑页、向下抛回原位、双击缩放；点击右下角搜索按钮则整块玻璃平滑变形为搜索输入框。
2. **Lock Screen（iOS 锁屏壁纸编辑器）**：
   - 横滑浏览 10 套带前景深度图层的壁纸卡片时，下方 `Customize` 与 `+` 玻璃按钮会实时汲取上方卡片的光色；
   - 点击卡片进入全屏锁屏、长按返回画廊；进入 **Customize** 后可直接拖拽锁屏时钟的四角自由拉长字高与字重，并在液态玻璃与实心材质间切换；向上推送卡片可露出底部删除按钮。
3. **Music（桌面唱片架与播放器）**：
   - 滚动唱片墙时，底部悬浮液态玻璃播放条和按钮实时折射下方流过的唱片色彩；
   - 点开任意唱片封面，封面从书架原位放大展开，按下播放后整个窗口渐变至该唱片主色调，并可直接播放内置的 **16 首开放许可本地音频**（CC BY / CC0 / Public Domain）；打开 **Sound** 气泡面板还可实时开关低音增强与慢速混响。

## 全部 23 个组件一览

| 分组 | 组件列表 |
| --- | --- |
| **Foundations** | `GlassScene`、`GlassSurface`、`GlassGroup`、`GlassMorph`、`GlassHighlight` |
| **Controls** | `GlassButton`、`GlassSwitch`、`GlassSlider`、`GlassSegmented`、`GlassPageControl`、`GlassColorPicker` |
| **Bars** | `GlassToolbar`、`GlassTabBar` |
| **Overlays** | `GlassMenu`、`GlassContextMenu`、`GlassSelect`、`GlassDialog`、`GlassActionSheet`、`GlassPopover`、`GlassCallout` |
| **Fields** | `GlassSearchField`、`GlassComposer`、`GlassNotice` |

## 安装与基础用法

### 安装

```sh
npm install @moerat/liquid-glass
```

### React 19 接入（注意 `GlassScene` 包裹边界）

本库基于 `<GlassScene>` 向 Web Worker 同步场景描述，因此**玻璃控件和它背后需要折射的页面内容必须处于同一个 `GlassScene` 内**（例如照片编辑器需要同时包裹照片和工具栏）：

```tsx
import { GlassButton, GlassScene, GlassSurface } from '@moerat/liquid-glass/react';

export function App() {
  return (
    <GlassScene appearance="auto">
      <main>{/* 需要被折射的页面内容 */}</main>
      <GlassSurface radius="capsule" floating>
        <GlassButton onClick={() => alert('Saved')}>Save</GlassButton>
      </GlassSurface>
    </GlassScene>
  );
}
```

### 无框架用法

非 React 项目可从主入口调用 `createGlassScene()` 驱动底层渲染引擎，详见归档文档 `demos/materials/moerat-liquid-glass/source/upstream/packages/liquid-glass/README.md` 与动效研究对照 `UIUI.md`。

## 使用边界与注意事项

- **`GlassScene` 作用域**：如果仅用 `GlassScene` 包裹工具栏本身而未包裹下方内容，玻璃将无法看到背景画面。
- **浏览器支持与退化**：依赖 Web Worker、`OffscreenCanvas` 与 WebGL2；不支持的环境自动退化为半透明 CSS 表面，开启 `prefers-reduced-motion` 时跳过弹簧拉伸动画。
- **离线重建**：本条目离线官网的构建桥与重建命令见 [source/README.md](../../demos/materials/moerat-liquid-glass/source/README.md)，逐模块对照记录见 [fidelity.md](../../demos/materials/moerat-liquid-glass/fidelity.md)。
