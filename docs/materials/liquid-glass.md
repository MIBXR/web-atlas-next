# Liquid Glass UI · 社区开源弹簧玻璃 React 控件库

[打开可交互官网文档](../../demos/materials/liquid-glass/index.html) · [素材条目](../../entries/materials/liquid-glass.json) · [复刻对照](../../demos/materials/liquid-glass/fidelity.md) · [许可索引](../../demos/materials/liquid-glass/LICENSES.md)

> **定位说明**：Liquid Glass UI **并不是苹果官方的 Liquid Glass**，也**不是对苹果官方组件库的完整复刻**，而是由社区开发者 Bilal Abdullah Gürşen（OneMoreThink）自行开源实现的一套**带有弹簧物理特性的 WebGL2 实时折射玻璃 React 控件库**。它拥有自己独立的设计语言与交互巧思（如按单个动词区分组件、液滴融合、弹性颈部拉伸、页面聚拢与波浪转场），应按社区独立组件库的特点来选用，而非视作苹果官方组件或其规范的等价实现。

## 特点与实现机制

- **共享 WebGL2 折射引擎与弹簧物理**：绝大多数玻璃控件共用一个 WebGL2 上下文（`src/components/liquid-glass/engine.ts`）与页面 DOM 快照（`dom-snapshot.ts`），对控件背后的真实页面元素做折射与高光计算；`RangeSlider`、`Switch`、`Checkbox` 保留各自独立的原生 WebGL2 渲染器（`controls/glass/runtime.ts`），均不依赖 Three.js。
- **静止零开销与渐进降级**：弹簧处于静止态时渲染循环完全停止；在不支持 WebGL2、首帧未就绪或系统开启 `prefers-reduced-motion` 时，所有控件保持可读的纯 CSS 外观，不会出现空白占位。
- **行为与视觉分离**：键盘导航、焦点管理、表单与 ARIA 语义由 `@ui-sdk/core` 与 `@ui-sdk/react` 承担，玻璃渲染层作为背后的画布绘制，不破坏项目原有路由、样式与 DOM 结构。无独立行为的控件（如 `GlassBadge`、`GlassCard`、`GlassActionButton`、`GlassSlideToConfirm`、`sweepPage`）保持零第三方运行依赖。
- **源码拷贝所有权**：没有封装黑盒 npm 组件包，通过 shadcn CLI 或直接拷贝 `source/upstream/src/components/liquid-glass/` 将原始 TypeScript 文件纳入项目。上游强调保留着色器常量与弹簧参数原值，通过 `props` 与 Tailwind 类名做外观定制。

## 全套 20 个控件与功能

每个条目以单一动词界定职责，减少能力重叠；点击下方链接可在本地复刻的官网文档中直接操作实时预览、切换预览/源码并查阅 Props 表：

| 动词 | 组件 / 函数 | 样例入口 | 核心特点 | 额外依赖 |
| --- | --- | --- | --- | --- |
| Press | `GlassButton` | [Button](../../demos/materials/liquid-glass/index.html?demo=button) | 透明（clear）或着色（tinted）玻璃按钮，指针按下时隆起并折射背后内容，支持 `asChild`。 | `@ui-sdk/core`, `@ui-sdk/react` |
| Merge | `GlassActionButton` | [Action Button](../../demos/materials/liquid-glass/index.html?demo=action-button) | 异步操作按钮，右侧箭头液滴在按下后融入主体，贯穿加载到完成态；可选配合 `sweep` 翻页。 | 无 |
| Travel | `GlassTabs` | [Tabs](../../demos/materials/liquid-glass/index.html?demo=tabs) | 分段选项卡，选中透镜在选项间滑动并放大经过的内容；附带底层 `GlassLens`。 | `@ui-sdk/core`, `@ui-sdk/react` |
| Flow | `GlassBadge` | [Badge](../../demos/materials/liquid-glass/index.html?demo=badge) | 单字/短词玻璃徽章，文字随流动穿过玻璃边缘产生折射形变。 | 无 |
| Drag | `GlassSlideToConfirm` | [Slide to Confirm](../../demos/materials/liquid-glass/index.html?demo=slide-to-confirm) | 滑动确认轨道，拖动玻璃滑块至终点触发异步动作，中途松手弹簧回弹。 | 无 |
| Hold | `GlassCard` | [Card](../../demos/materials/liquid-glass/index.html?demo=card) | 磨砂玻璃卡片，边缘折射滑过背后的元素，支持 `live` 动态背景模式。 | 无 |
| Slide | `RangeSlider` | [Slider](../../demos/materials/liquid-glass/index.html?demo=slider) | 范围滑块，按住时玻璃滑块展开为宽透镜折射轨道并随拖动拉伸。 | `@ui-sdk/core`, `@ui-sdk/react` |
| Flip | `Switch` | [Switch](../../demos/materials/liquid-glass/index.html?demo=switch) | 开关控件，拨钮跨越轨道时膨胀成透明玻璃透镜，落定后恢复实体白钮。 | `@ui-sdk/core`, `@ui-sdk/react` |
| Tick | `Checkbox` | [Checkbox](../../demos/materials/liquid-glass/index.html?demo=checkbox) | 复选框，静止与按下态均覆有透明玻璃罩，勾选轨迹在其下方绘制。 | `@ui-sdk/core`, `@ui-sdk/react` |
| Stretch | `GlassSelect` | [Select](../../demos/materials/liquid-glass/index.html?demo=select) | 下拉选择框，列表从按钮中膨胀而出，二者间以弹性玻璃颈拉伸并断开；附带 `GlassPopup`。 | `@ui-sdk/core`, `@ui-sdk/react` |
| Share | `GlassButtonGroup` | [Button Group](../../demos/materials/liquid-glass/index.html?demo=button-group) | 共享同一块玻璃主体的工具栏按钮组，支持横向/纵向排布与键盘方向键切换。 | `@ui-sdk/core`, `@ui-sdk/react` |
| Open | `GlassDropdownMenu` | [Dropdown Menu](../../demos/materials/liquid-glass/index.html?demo=dropdown-menu) | 从按钮或整个按钮组中倾泻展开的操作菜单。 | `@ui-sdk/core`, `@ui-sdk/react` |
| Unfold | `GlassPopover` | [Popover](../../demos/materials/liquid-glass/index.html?demo=popover) | 在触发按钮原位展开的小型玻璃浮层。 | `@ui-sdk/core`, `@ui-sdk/react` |
| Grow | `GlassMenu` | [Menu](../../demos/materials/liquid-glass/index.html?demo=menu) | 可向任意方向生长的完整菜单，支持子菜单、复选/单选项、分组与快捷键。 | `@ui-sdk/core`, `@ui-sdk/react` |
| Find | `GlassSearch` | [Search](../../demos/materials/liquid-glass/index.html?demo=search) | 多层搜索框，置空时搜索层在末端萌芽为液滴，输入后向下展开结果面板。 | `@ui-sdk/core`, `@ui-sdk/react` |
| Type | `GlassInput` | [Input](../../demos/materials/liquid-glass/index.html?demo=input) | 玻璃文本输入框，有输入时末端析出清空液滴；校验失败时抖动并弹出 `GlassInputError` 胶囊。 | `@ui-sdk/core`, `@ui-sdk/react` |
| Rise | `GlassDialog` | [Dialog](../../demos/materials/liquid-glass/index.html?demo=dialog) | 磨砂玻璃对话框与 `alert` 确认框，支持全屏、内联 `inline` 与外部控制器触发。 | `@ui-sdk/core`, `@ui-sdk/react` |
| Expand | `GlassAccordion` | [Accordion](../../demos/materials/liquid-glass/index.html?demo=accordion) | 玻璃胶囊展开为卡片或 `variant="tiles"` 瓦片分离展开，共享同一弹簧驱动高度与圆角。 | `@ui-sdk/core`, `@ui-sdk/react` |
| Arrive | `GlassToaster` | [Toast](../../demos/materials/liquid-glass/index.html?demo=toast) | 磨砂玻璃通知堆叠，到达时页面朝落点聚拢并荡开涟漪，可点击展开列表或滑动清除。 | `@ui-sdk/core`, `@ui-sdk/react` |
| Turn | `sweepPage` | [Sweep](../../demos/materials/liquid-glass/index.html?demo=sweep) | 整页过渡函数（非组件）：页面向触发处聚拢后由彩色扭曲波浪扫过完成视图切换。 | 无 |

除 20 个组件页外，本地交互复刻同时包含官网 [文档首页（全套实时网格）](../../demos/materials/liquid-glass/index.html?demo=docs)、[落地首页（含滑动转场）](../../demos/materials/liquid-glass/index.html?demo=home)、[安装指南](../../demos/materials/liquid-glass/index.html?demo=installation)、[页面排布指南](../../demos/materials/liquid-glass/index.html?demo=layout)、[AI Agent 说明](../../demos/materials/liquid-glass/index.html?demo=ai)、[更新日志](../../demos/materials/liquid-glass/index.html?demo=changelog) 与 [赞助页](../../demos/materials/liquid-glass/index.html?demo=sponsors)，并保留英语 / 土耳其语双语切换与浅深主题转场。

## 安装与取材方式

上游要求 **React 19**、**Tailwind CSS v4** 与 `@/` 路径别名。

### 方式一：通过官方 shadcn 注册表安装

```bash
# 安装全套组件（写入 components/liquid-glass/）
npx shadcn@latest add https://liquidglass.onemorethink.dev/r/liquid-glass.json

# 或按需安装单个组件，例如 Button 或 Select
npx shadcn@latest add https://liquidglass.onemorethink.dev/r/button.json
npx shadcn@latest add https://liquidglass.onemorethink.dev/r/select.json
```

### 方式二：直接从本库归档源码拷贝

上游固定提交 `240f035e` 的原始组件与配套 AI 技能已原样保存在 `demos/materials/liquid-glass/source/upstream/`：

- 组件库源码：`demos/materials/liquid-glass/source/upstream/src/components/liquid-glass/`
- 52 个示例源码：`demos/materials/liquid-glass/source/upstream/src/docs/demos/`
- 上游 AI Skill：`demos/materials/liquid-glass/source/upstream/skills/liquid-glass/SKILL.md`

若接入带交互行为的控件，请安装与上游锁定的同一 beta 版本 UI SDK：

```bash
npm install @ui-sdk/core@0.1.0-beta.13 @ui-sdk/react@0.1.0-beta.13
```

### 基础示例

```tsx
import { GlassButton, GlassTabs } from '@/components/liquid-glass'

export function Toolbar({ view, setView }: { view: string; setView: (v: string) => void }) {
  return (
    <div className="flex items-center gap-3">
      <GlassTabs
        aria-label="View"
        value={view}
        onValueChange={setView}
        options={[
          { value: 'week', label: 'Week' },
          { value: 'month', label: 'Month' },
        ]}
      />
      <GlassButton material="tinted" className="bg-sky-500 text-white">
        Save
      </GlassButton>
    </div>
  )
}
```

## 使用边界与注意事项

- **不要误标为苹果官方实现**：在对外文档、产品说明或提示词中，应将其明确描述为社区开源的弹簧 WebGL2 玻璃控件，而非 Apple Liquid Glass 官方 SDK 或完整复刻。
- **保持核心参数原样**：玻璃质感高度依赖 `engine.ts` 与 `controls/glass/` 内的着色器常量和弹簧参数，建议只通过 `props` 与 Tailwind 类名调整颜色、尺寸和布局。
- **背景折射约束**：DOM 快照无法捕获 CSS 滤镜、渐变遮罩或跨域图片；若要获得清晰的折射层次，控件背后适合放置纯色块、线条、排版文字或同源媒体。
- **本地离线重建**：交互 Demo 的离线构建入口与步骤见 [source/README.md](../../demos/materials/liquid-glass/source/README.md)，与官网的逐项对照及删减记录见 [fidelity.md](../../demos/materials/liquid-glass/fidelity.md)。
