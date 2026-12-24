export interface AlbumItem {
  title: string;
  artist: string;
  art: string;
  duration: number;
}

export const PHOTO_ASSETS = {
  light: 'demo/assets/photo-day.webp',
  dark: 'demo/assets/photo-night.webp',
  labDay: 'demo/assets/lab-day.webp',
  labNight: 'demo/assets/lab-night.webp',
  labClip: 'demo/assets/lab-clip.mp4',
} as const;

export const NOW_PLAYING = {
  title: 'Instant Crush',
  artist: 'Daft Punk',
  art: 'demo/assets/albums/01-random-access-memories.jpg',
  initialTime: 111,
  duration: 331,
} as const;

export const ALBUMS: AlbumItem[] = [
  { title: 'Random Access Memories', artist: 'Daft Punk', art: 'demo/assets/albums/01-random-access-memories.jpg', duration: 331 },
  { title: 'SOS', artist: 'SZA', art: 'demo/assets/albums/02-sos.jpg', duration: 218 },
  { title: 'Currents', artist: 'Tame Impala', art: 'demo/assets/albums/03-currents.jpg', duration: 252 },
  { title: "Short n' Sweet", artist: 'Sabrina Carpenter', art: 'demo/assets/albums/04-short-n-sweet.jpg', duration: 175 },
  { title: 'In Rainbows', artist: 'Radiohead', art: 'demo/assets/albums/05-in-rainbows.jpg', duration: 267 },
  { title: 'Melodrama', artist: 'Lorde', art: 'demo/assets/albums/06-melodrama.jpg', duration: 234 },
  { title: 'To Pimp a Butterfly', artist: 'Kendrick Lamar', art: 'demo/assets/albums/07-to-pimp-a-butterfly.jpg', duration: 294 },
  { title: 'Hit Me Hard and Soft', artist: 'Billie Eilish', art: 'demo/assets/albums/08-hit-me-hard-and-soft.jpg', duration: 210 },
  { title: 'Rumours', artist: 'Fleetwood Mac', art: 'demo/assets/albums/09-rumours.jpg', duration: 257 },
  { title: 'Renaissance', artist: 'Beyoncé', art: 'demo/assets/albums/10-renaissance.jpg', duration: 223 },
  { title: 'folklore', artist: 'Taylor Swift', art: 'demo/assets/albums/11-folklore.jpg', duration: 240 },
  { title: 'After Hours', artist: 'The Weeknd', art: 'demo/assets/albums/12-after-hours.jpg', duration: 200 },
  { title: 'Discovery', artist: 'Daft Punk', art: 'demo/assets/albums/13-discovery.jpg', duration: 320 },
  { title: 'GNX', artist: 'Kendrick Lamar', art: 'demo/assets/albums/14-gnx.jpg', duration: 229 },
  { title: 'AM', artist: 'Arctic Monkeys', art: 'demo/assets/albums/15-am.jpg', duration: 272 },
  { title: 'SOUR', artist: 'Olivia Rodrigo', art: 'demo/assets/albums/16-sour.jpg', duration: 178 },
  { title: 'Kid A', artist: 'Radiohead', art: 'demo/assets/albums/17-kid-a.jpg', duration: 251 },
  { title: 'Thriller', artist: 'Michael Jackson', art: 'demo/assets/albums/18-thriller.jpg', duration: 357 },
  { title: 'Abbey Road', artist: 'The Beatles', art: 'demo/assets/albums/19-abbey-road.jpg', duration: 185 },
];

export type TintKey = 'none' | 'blue' | 'purple' | 'pink' | 'red' | 'orange' | 'green' | 'yellow';

export const TINT_OPTIONS: Array<{ key: TintKey; label: string; color?: string }> = [
  { key: 'none', label: '无着色' },
  { key: 'blue', label: '蓝色', color: '#0088ff' },
  { key: 'purple', label: '紫色', color: '#cb30e0' },
  { key: 'pink', label: '粉色', color: '#ff2d55' },
  { key: 'red', label: '红色', color: '#ff383c' },
  { key: 'orange', label: '橙色', color: '#ff8d28' },
  { key: 'green', label: '绿色', color: '#34c759' },
  { key: 'yellow', label: '黄色', color: '#ffcc00' },
];

export const TINT_MAP: Record<TintKey, string | undefined> = {
  none: undefined,
  blue: '#0088ff',
  purple: '#cb30e0',
  pink: '#ff2d55',
  red: '#ff383c',
  orange: '#ff8d28',
  green: '#34c759',
  yellow: '#ffcc00',
};

export interface NavItem {
  id: string;
  sectionId: string;
  label: string;
  badge?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'overview', sectionId: 'installation', label: '安装' },
  { id: 'quick-start', sectionId: 'quick-start', label: '快速开始' },
  { id: 'surface', sectionId: 'surface', label: '表面' },
  { id: 'button', sectionId: 'button', label: '按钮' },
  { id: 'toolbar', sectionId: 'toolbar', label: '工具栏' },
  { id: 'tab-bar', sectionId: 'tab-bar', label: '标签栏' },
  { id: 'controls', sectionId: 'segmented-control', label: '分段控件' },
  { id: 'menu', sectionId: 'menu', label: '菜单' },
  { id: 'switch', sectionId: 'switch', label: '开关' },
  { id: 'slider', sectionId: 'slider', label: '滑块' },
  { id: 'color-picker', sectionId: 'color-picker', label: '颜色选择器' },
  { id: 'progressive-blur', sectionId: 'progressive-blur', label: '渐进模糊' },
  { id: 'backdrops-lab', sectionId: 'backdrops-lab', label: '背景穿透实验', badge: 'Lab' },
  { id: 'reference', sectionId: 'reference', label: 'API 参考' },
];

export const INSTALL_TABS = [
  { label: 'npm', language: 'sh', code: 'npm install @glass-hq/liquid-glass' },
  { label: 'pnpm', language: 'sh', code: 'pnpm add @glass-hq/liquid-glass' },
  { label: 'bun', language: 'sh', code: 'bun add @glass-hq/liquid-glass' },
  { label: 'yarn', language: 'sh', code: 'yarn add @glass-hq/liquid-glass' },
] as const;

export const QUICK_START_TABS = [
  {
    label: 'React',
    language: 'tsx',
    file: 'App.tsx',
    code: `import { GlassButton, GlassSurface } from "@glass-hq/liquid-glass/react";

export function App() {
  return (
    <>
      <main>{/* Your page */}</main>
      <GlassSurface className="card" radius={32}>
        <GlassButton onClick={save}>Save</GlassButton>
      </GlassSurface>
    </>
  );
}`,
  },
  {
    label: 'JavaScript',
    language: 'ts',
    file: 'main.ts',
    code: `import { glass } from "@glass-hq/liquid-glass";

const button = glass(document.querySelector("button")!, {
  radius: "capsule",
  interactive: true,
});

// New options replace the ones before
button.update({ radius: "capsule", tint: "var(--accent)" });
button.remove();`,
  },
  {
    label: 'CSS',
    language: 'css',
    file: 'styles.css',
    code: `/* With Tailwind: its utilities win over the library's looks */
@layer theme, base, liquid-glass, components, utilities;
@import "tailwindcss";

/* For pages rendered on a server: elsewhere the library adds its own styles */
@import "@glass-hq/liquid-glass/styles.css";`,
  },
] as const;

export const DEMO_SNIPPETS = {
  surface: {
    file: 'Player.tsx',
    code: `<GlassSurface radius={32} className="player">
  <img src={cover} alt="" />
  <p>Instant Crush</p>
  <GlassButton aria-label="Like"><HeartIcon /></GlassButton>
</GlassSurface>`,
  },
  button: {
    file: 'Button.tsx',
    code: `<GlassButton>
  Get started <ArrowIcon />
</GlassButton>`,
  },
  toolbar: {
    file: 'Playback.tsx',
    code: `<GlassToolbar aria-label="Playback">
  <GlassToolbarButton aria-label="Play"><PlayIcon /></GlassToolbarButton>
  <GlassToolbarButton aria-label="Mute"><VolumeIcon /></GlassToolbarButton>
  {/* Splits the glass. GlassToolbarSeparator draws a line instead. */}
  <GlassToolbarSpacer />
  <GlassMenu>
    <GlassMenuTrigger render={<GlassToolbarButton />} aria-label="More">
      <MoreIcon />
    </GlassMenuTrigger>
    <GlassMenuPopup>
      <GlassMenuItem>Save to library</GlassMenuItem>
    </GlassMenuPopup>
  </GlassMenu>
</GlassToolbar>`,
  },
  tabBar: {
    file: 'Tabs.tsx',
    code: `{/* In a group, the button melts into the bar as it grows under a finger */}
<GlassGroup spacing={6} className="tabs">
  <GlassTabBar value={tab} onValueChange={setTab} aria-label="Tabs">
    <GlassTab value="home" icon={<HomeIcon />} label="Home" />
    <GlassTab value="messages" icon={<ChatIcon />} label="Messages" />
    <GlassTab value="inbox" icon={<InboxIcon />} label="Inbox" />
    <GlassTab value="profile" icon={<UserIcon />} label="Profile" />
  </GlassTabBar>
  <GlassButton className="search" aria-label="Search"><SearchIcon /></GlassButton>
</GlassGroup>`,
  },
  segmented: {
    file: 'Period.tsx',
    code: `{/* glass: for a control that floats over content */}
<GlassSegmented glass value={period} onValueChange={setPeriod} aria-label="Period">
  <GlassSegmentedItem value="day">Day</GlassSegmentedItem>
  <GlassSegmentedItem value="week">Week</GlassSegmentedItem>
  <GlassSegmentedItem value="month">Month</GlassSegmentedItem>
</GlassSegmented>`,
  },
  menu: {
    file: 'Actions.tsx',
    code: `<GlassMenu>
  <GlassMenuTrigger aria-label="More"><MoreIcon /></GlassMenuTrigger>
  <GlassMenuPopup align="center">
    <GlassMenuItem icon={<HeartIcon />} onSelect={save}>Save to library</GlassMenuItem>
    <GlassMenuSubmenu>
      <GlassMenuSubmenuTrigger icon={<ListIcon />}>Add to a playlist</GlassMenuSubmenuTrigger>
      <GlassMenuSubmenuPopup>
        <GlassMenuItem checked>Currents</GlassMenuItem>
      </GlassMenuSubmenuPopup>
    </GlassMenuSubmenu>
    <GlassMenuSeparator />
    <GlassMenuItem icon={<TrashIcon />} destructive>Remove</GlassMenuItem>
  </GlassMenuPopup>
</GlassMenu>`,
  },
  switch: {
    file: 'Switch.tsx',
    code: `<GlassSwitch checked={on} onCheckedChange={setOn} aria-label="Wi-Fi" />`,
  },
  slider: {
    file: 'Slider.tsx',
    code: `<GlassSlider value={value} onValueChange={setValue} step={25} ticks aria-label="Volume" />`,
  },
  colorPicker: {
    file: 'ColorPicker.tsx',
    code: `{/* The wheel is two CSS gradients. The app keeps the handle inside it. */}
<GlassPad
  className="wheel"
  value={at}
  onValueChange={(next) => setAt(insideCircle(next))}
  aria-label="Color"
  style={{ "--lg-pad-fill": color }}
/>`,
  },
  progressiveBlur: {
    file: 'Library.tsx',
    code: `<GlassProgressiveBlur top={96} bottom={96}>
  <div className="albums">{/* Scrolling content */}</div>
</GlassProgressiveBlur>`,
  },
  backdropsLab: {
    file: 'VanillaAndBackdrops.ts',
    code: `import { glass, refreshGlass } from "@glass-hq/liquid-glass";

// 框架无关：直接把任意 DOM 元素升级为实时折射液态玻璃
const handle = glass(cardElement, {
  radius: 28,
  interactive: true,
  material: "regular",
});

// 读取玻璃根据背后画面自动判定的明暗 tone（"light" | "dark"）
const stop = handle.onTone(() => console.log(handle.tone));
// 若手动向 Canvas 绘制了一帧，可通知引擎刷新捕获
refreshGlass();`,
  },
} as const;

export interface ApiProp {
  name: string;
  defaultVal?: string;
  type?: string;
  desc: string;
}

export interface ApiSection {
  title: string;
  summary?: string;
  props: ApiProp[];
}

export const API_COMPONENTS: ApiSection[] = [
  {
    title: '<GlassSurface>',
    summary: '一块玻璃。子元素在它上面，页面在它后面。',
    props: [
      { name: 'material', defaultVal: '"regular"', type: '"regular" | "clear"', desc: '磨砂并调和色调，或清晰并带有明亮边缘。' },
      { name: 'appearance', defaultVal: '"auto"', type: '"auto" | "light" | "dark"', desc: '"auto" 跟随页面的配色方案。未设置 tint 时，短边不超过 88 px 的玻璃还会随背后内容变暗或变亮，标签也随之变化。' },
      { name: 'tint', type: 'string', desc: '覆盖在玻璃上的 CSS 颜色，透明度决定强度。可以使用主题变量。' },
      { name: 'radius', defaultVal: '元素的 border-radius', type: 'number | "capsule" | [4]', desc: '圆角：胶囊形、一个半径，或每个角各一个半径。' },
      { name: 'interactive', defaultVal: 'false', type: 'boolean', desc: '像按钮一样，按下时变大，拉动时倾斜。' },
      { name: 'render', defaultVal: 'div', type: 'ReactElement', desc: '改用的元素，例如链接。' },
    ],
  },
  {
    title: '<GlassButton>',
    summary: '胶囊形玻璃，按下时变大，松开后弹回。也接受 GlassSurface 的玻璃属性。',
    props: [
      { name: 'render', defaultVal: 'button', type: 'ReactElement', desc: '改用的元素，例如链接。' },
    ],
  },
  {
    title: '<GlassProvider>',
    summary: '设置其中所有玻璃的 material 和 appearance。没有它，玻璃也能正常工作。',
    props: [
      { name: 'material, appearance', type: '"regular" | "clear", "auto" | "light" | "dark"', desc: '其中的玻璃未自行指定时使用的值。菜单始终为 regular，以保证可读。' },
      { name: 'backdrop', type: 'string', desc: '自身没有绘制背景的页面背后的颜色，例如窗口透明的应用。' },
    ],
  },
  {
    title: '<GlassGroup>',
    summary: '将其中的表面和按钮绘制成一整块玻璃，靠近时会融合在一起。由它统一接受 material、appearance 和 tint。',
    props: [
      { name: 'spacing', defaultVal: '8', type: 'number', desc: '靠近到多少距离时开始融合，以像素为单位。' },
    ],
  },
  {
    title: '<GlassToolbar>',
    summary: '一块玻璃上的一排 GlassToolbarButton，指针所指的按钮下方会出现胶囊。GlassToolbarSeparator 在它们之间画线，GlassToolbarSpacer 则将玻璃分开。也接受 GlassSurface 的玻璃属性。',
    props: [],
  },
  {
    title: '<GlassTabBar>',
    summary: 'iOS 的浮动标签栏。其项目为 GlassTab，每项是图标加下方的标签。也接受 GlassSurface 的玻璃属性。',
    props: [
      { name: 'value, defaultValue', type: 'string', desc: '选中的标签。' },
      { name: 'onValueChange', type: '(value: string) => void', desc: '选择改变时调用。' },
      { name: 'onReselect', type: '(value: string) => void', desc: '再次选择已选中的项时调用。' },
    ],
  },
  {
    title: '<GlassSegmented>',
    summary: '胶囊会升起成透镜的选择控件。其项目为 GlassSegmentedItem。',
    props: [
      { name: 'value, defaultValue', type: 'string', desc: '选中的项。' },
      { name: 'onValueChange', type: '(value: string) => void', desc: '选择改变时调用。' },
      { name: 'onReselect', type: '(value: string) => void', desc: '再次选择已选中的项时调用。' },
      { name: 'kind', defaultVal: '"radio"', type: '"radio" | "tabs"', desc: '屏幕阅读器对它的称呼：选项，或切换面板的标签。' },
      { name: 'glass', defaultVal: 'false', type: 'boolean', desc: '将其轨道变成玻璃，适用于悬浮在内容之上的控件。' },
    ],
  },
  {
    title: '<GlassMenu>',
    summary: '由 GlassMenuTrigger 和它变成的 GlassMenuPopup 组成，后者包含 GlassMenuItem。GlassMenuHeading 为其后的行添加标题，GlassMenuSeparator 用于分隔各行。',
    props: [
      { name: 'open, defaultOpen', defaultVal: 'false', type: 'boolean', desc: '菜单是否打开。' },
      { name: 'onOpenChange', type: '(open: boolean) => void', desc: '在打开或关闭时调用。' },
    ],
  },
  {
    title: '<GlassMenuTrigger>',
    summary: '会变成菜单的按钮。也接受 GlassSurface 的玻璃属性。',
    props: [
      { name: 'render', defaultVal: 'GlassButton', type: 'ReactElement', desc: '改用的元素，例如链接。' },
    ],
  },
  {
    title: '<GlassMenuPopup>',
    summary: '菜单本身，显示在整个页面之上并保持在窗口内。也接受 material 和 appearance。',
    props: [
      { name: 'align', defaultVal: '"auto"', type: '"auto" | "start" | "center" | "end"', desc: '与按钮的哪一侧对齐。"auto" 取决于按钮在窗口的哪一侧。' },
      { name: 'container', defaultVal: '页面，或已打开的模态对话框', type: 'Element', desc: '渲染的位置。' },
    ],
  },
  {
    title: '<GlassMenuItem>',
    summary: '菜单中的一行。',
    props: [
      { name: 'onSelect', type: '(event: Event) => void', desc: '被选中时调用。' },
      { name: 'icon, detail', type: 'ReactNode', desc: '前面的符号，以及下方较小的一行文字。' },
      { name: 'checked, current', type: 'boolean', desc: '前面的勾选标记，或标示当前所在位置的灰色。' },
      { name: 'destructive, disabled', type: 'boolean', desc: '红色表示无法撤销的操作，或显示为淡色。' },
      { name: 'closeOnSelect', defaultVal: 'true', type: 'boolean', desc: '选择它后是否关闭菜单。' },
      { name: 'render', defaultVal: 'div', type: 'ReactElement', desc: '改用的元素，例如链接。' },
    ],
  },
  {
    title: '<GlassMenuSubmenu>',
    summary: '由打开它的行 GlassMenuSubmenuTrigger，以及包含自身各行的 GlassMenuSubmenuPopup 组成。它会在原处打开，覆盖在所属菜单之上。',
    props: [
      { name: 'onOpenChange', type: '(open: boolean) => void', desc: '在打开或关闭时调用。' },
    ],
  },
  {
    title: '<GlassContextMenu>',
    summary: '用于某个区域的同一种菜单，配合 GlassContextMenuTrigger 使用：右键或长按会在指针处打开它。',
    props: [
      { name: 'ignore', type: 'string', desc: '用于 GlassContextMenuTrigger：保留自身右键行为的元素的选择器，例如链接和输入框。' },
    ],
  },
  {
    title: '<GlassSwitch>',
    summary: '开关，按住时滑块会升起成透镜。',
    props: [
      { name: 'checked, defaultChecked', defaultVal: 'false', type: 'boolean', desc: '是否开启。' },
      { name: 'onCheckedChange', type: '(checked: boolean) => void', desc: '开启或关闭时调用。' },
      { name: 'tint', defaultVal: '绿色', type: 'string', desc: '开启时轨道的颜色。' },
      { name: 'name', type: 'string', desc: '开启时随表单提交。' },
    ],
  },
  {
    title: '<GlassSlider>',
    summary: '水平滑块，拖动时滑块会升起成透镜。',
    props: [
      { name: 'value, defaultValue', type: 'number', desc: '当前值。' },
      { name: 'onValueChange', type: '(value: number) => void', desc: '每次变化时调用，拖动过程中也会调用。' },
      { name: 'onValueCommitted', type: '(value: number) => void', desc: '拖动或按键结束后调用。' },
      { name: 'min, max, step', defaultVal: '0, 100, 1', type: 'number', desc: '取值范围和步长。步长为 0 表示连续。' },
      { name: 'ticks', defaultVal: 'false', type: 'boolean', desc: '每一步显示一个刻度。' },
      { name: 'jumps', defaultVal: 'true', type: 'boolean', desc: '按下轨道时滑块是否移动到该处。' },
      { name: 'tint', defaultVal: '蓝色', type: 'string', desc: '轨道的已填充部分。' },
      { name: 'name', type: 'string', desc: '随表单提交该值。' },
    ],
  },
  {
    title: '<GlassPad>',
    summary: '可沿两个方向拖动的滑块，例如色轮。滑块手柄下方的内容由你自己绘制。',
    props: [
      { name: 'value', type: '{ x: number; y: number }', desc: '手柄的位置，从左上角算起，取值 0 到 1。' },
      { name: 'onValueChange', type: '(value: { x: number; y: number }) => void', desc: '调用时传入想要移到的位置。设为其他值即可让它保持在某个形状之内。' },
      { name: 'onValueCommitted', type: '() => void', desc: '拖动或按键结束后调用。' },
    ],
  },
  {
    title: '<GlassProgressiveBlur>',
    summary: '用它包裹滚动区域，滚动内容会朝你指定的边缘逐渐变模糊，就像工具栏下方的内容一样。',
    props: [
      { name: 'top, right, bottom, left', defaultVal: '0', type: 'number | string', desc: '模糊从每条边向内延伸的距离，以像素或任意 CSS 长度表示。0 表示该边保持清晰。' },
      { name: 'max', defaultVal: '64', type: 'number', desc: '内容在最边缘处的模糊程度，以像素为单位。' },
      { name: 'page', defaultVal: 'false', type: 'boolean', desc: '适用于整体滚动的页面：不含子元素时，会在窗口边缘模糊页面。' },
    ],
  },
  {
    title: '<GlassHighlight>',
    summary: '表面内跟随目标元素的胶囊，例如指针下方的那一行。',
    props: [
      { name: 'target', type: 'HTMLElement | null', desc: '要高亮的元素，null 表示不高亮。' },
    ],
  },
];

export const API_FUNCTIONS: Array<{ name: string; desc: string }> = [
  { name: 'useGlassTone()', desc: '用于 React：组件周围的玻璃当前是 "light" 还是 "dark"，不在玻璃上时为 null。' },
  { name: 'glass()', desc: '将元素变成玻璃：glass(element, options)，可使用 GlassSurface 的 material、appearance、tint、radius 和 interactive。返回 tone、onTone(listener)、update(options) 和 remove()。' },
  { name: 'glassDrawn()', desc: '当所有玻璃都显示页面当前状态时兑现的 Promise。' },
  { name: 'refreshGlass()', desc: '在发生它无法察觉的变化后重新绘制玻璃，例如你只绘制过一次的 canvas。' },
  { name: 'animateGlass()', desc: '在每帧玻璃绘制前运行步进函数直到返回 false，用于自驱动弹簧移动或缩放的玻璃。' },
  { name: 'setGlassBackdrop()', desc: '为自身没有绘制背景的页面设置背后的颜色，与 GlassProvider 的 backdrop 相同。' },
];

export const API_CSS_VARS: Array<{ vars: string[]; desc: string }> = [
  { vars: ['--lg-button-height', '--lg-button-padding'], desc: '按钮的高度和左右内边距。' },
  { vars: ['--lg-toolbar-item-size', '--lg-toolbar-item-padding', '--lg-toolbar-gap', '--lg-toolbar-padding', '--lg-toolbar-space'], desc: '工具栏的按钮、按钮之间和周围的空间，以及间隔所留的空间。' },
  { vars: ['--lg-tab-bar-height', '--lg-tab-icon-size', '--lg-tab-tint'], desc: '标签栏的高度、图标的大小，以及选中标签的颜色。' },
  { vars: ['--lg-segmented-height'], desc: '分段控件的高度。' },
  { vars: ['--lg-switch-height', '--lg-switch-on'], desc: '开关的高度，以及开启时的颜色。' },
  { vars: ['--lg-slider-height', '--lg-slider-fill', '--lg-slider-track'], desc: '滑块的高度，以及已填充部分和空白部分的颜色。' },
  { vars: ['--lg-menu-font'], desc: '菜单的文字大小，菜单中的其他尺寸都随它变化：17px，使用鼠标时为 13px。' },
  { vars: ['--lg-menu-row', '--lg-menu-padding', '--lg-menu-width'], desc: '菜单各行的高度、周围的留白以及菜单宽度。圆角由前两项决定。' },
  { vars: ['--lg-highlight', '--lg-row-radius'], desc: '高亮胶囊的颜色和圆角。' },
  { vars: ['--lg-focus-ring'], desc: '键盘焦点所在元素的轮廓。' },
];

export const API_LIMITS: string[] = [
  '组件在手机和平板上采用 iOS 的尺寸，使用鼠标时则更小。若要始终保持 iOS 的尺寸，请在 html 元素上设置 data-lg-sizes="touch"。',
  '玻璃会如实呈现页面，包括视频、canvas 和动画，但看不到 iframe 中的内容。',
  '来自其他网站的图片需要 CORS 标头。控制台会列出缺少标头的图片。',
  '需要 WebGL2、OffscreenCanvas、popover 以及 CSS 的 light-dark()：Safari 17.5、Chrome 123、Firefox 128 或更高版本。',
];
