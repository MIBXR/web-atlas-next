import {
  h,
  Fragment,
  createRoot,
  useState,
  Button,
  Select,
  Slider,
  SegmentedControl,
  Checkbox,
  CodeBlock,
  Dialog,
  DialogContent,
  DialogTrigger,
  Pause,
  Play,
  RotateCcw,
  CodeXml,
  Shuffle,
  Copy,
  Check,
} from '../../../../site/runtime/material-shell.js';
import { SHADER_FILES, loadShaderSources, createSandGlintRenderer } from './engine.js';

const PRESETS = [
  {
    id: 'diamond-dust',
    presetIndex: 0,
    title: '流麻闪粉',
    subtitle: 'Diamond Dust 复刻 · 双层微片 + 矿石流场 + 散景 + 胶片',
    interactiveCamera: true,
    defaults: {
      displayMode: 1,
      splitPos: 0.5,
      camYaw: 0,
      camPitch: 0,
      sunElev: 0.35,
      sunAzimuth: 0,
      sparkle: 0.56,
      glintIntensity: 1.0,
      focusDist: 2.85,
      aperture: 0.62,
      maxBokehRadius: 0.027,
      bloomStrength: 0.42,
      bloomThreshold: 1.05,
      chromaticAberration: 0.95,
      exposure: 1.18,
      filmGrain: 0.046,
      filmGrainEnabled: true,
      statelessFluid: false,
      flakeScale: 1.0,
      demoMode: 0,
      demoSplit: 0.5,
      badBloom: 0,
      grainSplit: 0,
      loupeAmt: 0,
      cocViz: 0,
      skipRefine: false,
    },
  },
  {
    id: 'sunset-sand',
    presetIndex: 1,
    title: '日落金沙',
    subtitle: '迁移 1 · Voronoi 石英微沙 + 自适应双层网格',
    interactiveCamera: true,
    defaults: {
      displayMode: 1,
      splitPos: 0.5,
      camYaw: 0,
      camPitch: -0.02,
      sunElev: 0.195,
      sunAzimuth: 0,
      sparkle: 0.7,
      glintIntensity: 2.25,
      focusDist: 13.1,
      aperture: 0.06,
      maxBokehRadius: 0.024,
      bloomStrength: 1.2,
      bloomThreshold: 1.45,
      chromaticAberration: 0.35,
      exposure: 1.08,
      filmGrain: 0.12,
      filmGrainEnabled: false,
      statelessFluid: false,
      flakeScale: 1.0,
      demoMode: 0,
      demoSplit: 0.5,
      badBloom: 0,
      grainSplit: 0,
      loupeAmt: 0,
      cocViz: 0,
      skipRefine: false,
    },
  },
  {
    id: 'sunlit-snow',
    presetIndex: 2,
    title: '阳春白雪',
    subtitle: '迁移 2 · 全场随机冰晶 + 细微棱镜色散',
    interactiveCamera: true,
    defaults: {
      displayMode: 1,
      splitPos: 0.5,
      camYaw: 0.02,
      camPitch: -0.04,
      sunElev: 0.21,
      sunAzimuth: 0.06,
      sparkle: 0.76,
      glintIntensity: 2.1,
      focusDist: 5.7,
      aperture: 0.24,
      maxBokehRadius: 0.024,
      bloomStrength: 0.4,
      bloomThreshold: 1.25,
      chromaticAberration: 0.34,
      exposure: 0.94,
      filmGrain: 0.02,
      filmGrainEnabled: false,
      statelessFluid: false,
      flakeScale: 1.0,
      demoMode: 0,
      demoSplit: 0.5,
      badBloom: 0,
      grainSplit: 0,
      loupeAmt: 0,
      cocViz: 0,
      skipRefine: false,
    },
  },
  {
    id: 'car-paint',
    presetIndex: 3,
    title: '珠光车漆',
    subtitle: '迁移 3 · 致密铝粉底层 + 清漆棚灯倒映',
    interactiveCamera: true,
    defaults: {
      displayMode: 0,
      splitPos: 0.5,
      camYaw: 0.18,
      camPitch: 0.05,
      sunElev: 0.24,
      sunAzimuth: 0.45,
      sparkle: 0.62,
      glintIntensity: 1.45,
      focusDist: 2.15,
      aperture: 0.65,
      maxBokehRadius: 0.022,
      bloomStrength: 0.52,
      bloomThreshold: 0.92,
      chromaticAberration: 0.32,
      exposure: 1.12,
      filmGrain: 0.024,
      filmGrainEnabled: false,
      statelessFluid: false,
      flakeScale: 1.0,
      demoMode: 0,
      demoSplit: 0.5,
      badBloom: 0,
      grainSplit: 0,
      loupeAmt: 0,
      cocViz: 0,
      skipRefine: false,
    },
  },
  {
    id: 'pipeline-lab',
    presetIndex: 4,
    title: '原理分屏实验',
    subtitle: '实时 GPU 教学对照 · 网格加密 / 5 点超采样 / 能量曲线 / 散景精修',
    interactiveCamera: false,
    defaults: {
      labExperiment: 'ssaa-matrix',
      displayMode: 0,
      splitPos: 0.5,
      camYaw: 0,
      camPitch: 0,
      sunElev: 0.35,
      sunAzimuth: 0,
      sparkle: 0.64,
      glintIntensity: 1.35,
      focusDist: 2.85,
      aperture: 0.72,
      maxBokehRadius: 0.036,
      bloomStrength: 0.45,
      bloomThreshold: 0.95,
      chromaticAberration: 0.55,
      exposure: 1.15,
      filmGrain: 0.0,
      filmGrainEnabled: false,
      statelessFluid: true,
      flakeScale: 36,
      demoMode: 2,
      demoSplit: 0.5,
      badBloom: 0,
      grainSplit: 0,
      loupeAmt: 0,
      cocViz: 0,
      skipRefine: false,
    },
  },
];

const LAB_EXPERIMENTS = [
  {
    id: 'ssaa-matrix',
    label: '单点采样 vs 5 点超采样（像素矩阵）',
    note: '左侧仅测像素中心，亮片掠过边缘时剧烈跳闪；右侧在像素内并行检测中心 + 四角共 5 点，边缘平滑过渡。',
    presetIndex: 4,
    overrides: { demoMode: 2, displayMode: 0, demoSplit: 0.5, cocViz: 0, badBloom: 0, skipRefine: false },
    hasSplit: true,
  },
  {
    id: 'facet-density',
    label: '光滑平面 → 离散旋转微片加密',
    note: '拖动网格密度，从 1×1 光滑塑料高光一路敲碎加密至 240×240 离散倾斜微面元，观察高光如何碎成星点。',
    presetIndex: 4,
    overrides: { demoMode: 1, displayMode: 0, flakeScale: 32, cocViz: 0, badBloom: 0, skipRefine: false },
    hasDensity: true,
  },
  {
    id: 'energy-curve',
    label: '均匀强光 vs 三次方能量分布',
    note: '10×6 旋转 3D 金属微片阵列：左侧所有微片同高强度易糊白；右侧按三次方衰减，仅少数精准对准半程向量时迸发星芒。',
    presetIndex: 4,
    overrides: { demoMode: 3, displayMode: 0, demoSplit: 0.5, cocViz: 0, badBloom: 0, skipRefine: false },
    hasSplit: true,
  },
  {
    id: 'bokeh-points',
    label: '64 点 Shirley 散景与 3×3 精修',
    note: '7 颗不同深度的独立 HDR 点光源直接送入真实 Pass 2/3；可开关 3×3 深度精修并调节最大散景半径。',
    presetIndex: 4,
    overrides: { demoMode: 4, displayMode: 1, maxBokehRadius: 0.036, bloomStrength: 0.36, cocViz: 0, badBloom: 0, skipRefine: false },
    hasBokehLab: true,
  },
  {
    id: 'sand-plastic-split',
    label: '日落金沙 · 塑料高光 vs 微沙闪光',
    note: '左侧为平滑法线的连续塑料高光，右侧为 Voronoi 石英微沙法线与自适应双层网格产生的碎金闪烁。',
    presetIndex: 1,
    overrides: {
      demoMode: 1,
      displayMode: 0,
      demoSplit: 0.5,
      camYaw: 0,
      camPitch: -0.02,
      sunElev: 0.195,
      sunAzimuth: 0,
      sparkle: 0.7,
      glintIntensity: 2.25,
      bloomStrength: 1.0,
      bloomThreshold: 1.45,
      exposure: 1.08,
      cocViz: 0,
      badBloom: 0,
      skipRefine: false,
    },
    hasSplit: true,
    interactiveCamera: true,
  },
  {
    id: 'coc-depth',
    label: '流麻微距 · 离焦 CoC 深度热力带',
    note: '可视化 Pass 1 写入 Alpha 通道的有符号离焦半径：前景暖橙、远景冰蓝、中间斜带为清晰合焦面。',
    presetIndex: 0,
    overrides: {
      demoMode: 0,
      displayMode: 1,
      cocViz: 1,
      focusDist: 2.85,
      aperture: 0.68,
      camYaw: 0,
      camPitch: 0,
      statelessFluid: true,
      badBloom: 0,
      skipRefine: false,
    },
    hasFocusLab: true,
    interactiveCamera: true,
  },
];

const FRAME_MS = 1000 / 60;
const $ = (id) => document.getElementById(id);

const stageEl = $('stage');
const canvasEl = $('shader-canvas');
const hintEl = $('stage-hint');
const fallbackEl = $('stage-fallback');
const fallbackDetailEl = $('stage-fallback-detail');
const statusEl = $('render-status');
const toolbarRoot = createRoot($('toolbar'));
const paramsRoot = createRoot($('parameters'));

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const initialQuery = new URLSearchParams(location.search);

let activeDef = PRESETS[0];
let state = createInitialState(PRESETS[0]);
let shaderFiles = SHADER_FILES.map((item) => ({ ...item, source: '' }));
let renderer = null;
let ready = false;
let userPaused = reducedMotion.matches;
let isIntersecting = true;
let rafId = 0;
let lastFrameTime = 0;
let demoConn = null;
const drag = { active: false, x: 0, y: 0 };

function createInitialState(def) {
  const base = {
    ...def.defaults,
    preset: def.presetIndex,
    time: 1.8,
    deltaTime: 0.016,
  };
  if (def.id === 'pipeline-lab') {
    const exp = LAB_EXPERIMENTS.find((item) => item.id === base.labExperiment) || LAB_EXPERIMENTS[0];
    return {
      ...base,
      ...exp.overrides,
      preset: exp.presetIndex,
      labExperiment: exp.id,
    };
  }
  return base;
}

function activeLabExperiment() {
  if (activeDef.id !== 'pipeline-lab') return null;
  return LAB_EXPERIMENTS.find((item) => item.id === state.labExperiment) || LAB_EXPERIMENTS[0];
}

function isCameraInteractive() {
  if (activeDef.id === 'pipeline-lab') {
    return Boolean(activeLabExperiment()?.interactiveCamera);
  }
  return activeDef.interactiveCamera;
}

function syncStageMetadata() {
  const interactive = isCameraInteractive();
  stageEl.dataset.interactive = interactive ? 'true' : 'false';
  hintEl.textContent = interactive ? '拖拽画布旋转视角 · WebGL2 实时管线' : '拖动右侧滑块观察实时 GPU 拆解对照';
  canvasEl.setAttribute('aria-label', `${activeDef.title}，WebGL2 实时着色器演示`);
}

function renderOnce(freezeFluid = false) {
  if (!renderer || !ready) return;
  renderer.render({ ...state, freezeFluid });
}

function stopLoop() {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
}

function tick(now) {
  rafId = 0;
  if (!renderer || !ready || userPaused || !isIntersecting || document.hidden) return;
  const elapsed = now - lastFrameTime;
  if (elapsed >= 16.2) {
    const dt = Math.min(elapsed * 0.001, 0.05);
    lastFrameTime = now - (elapsed % FRAME_MS);
    state.deltaTime = dt;
    state.time += dt;
    renderer.render({ ...state, freezeFluid: false });
  }
  rafId = requestAnimationFrame(tick);
}

function syncPlayback() {
  renderToolbar();
  if (!renderer || !ready) return;
  if (userPaused || !isIntersecting || document.hidden) {
    stopLoop();
    renderOnce(true);
    return;
  }
  if (!rafId) {
    lastFrameTime = performance.now();
    rafId = requestAnimationFrame(tick);
  }
}

function updateState(patch, options = {}) {
  Object.assign(state, patch);
  if (options.resetFluid) renderer?.resetFluid();
  syncStageMetadata();
  renderParams();
  renderOnce(userPaused || document.hidden);
}

function selectPreset(id, options = {}) {
  const def = PRESETS.find((item) => item.id === id) || PRESETS[0];
  activeDef = def;
  const keepTime = state.time;
  state = createInitialState(def);
  if (!options.resetTime) state.time = keepTime;
  renderer?.resetFluid();
  syncStageMetadata();
  renderToolbar();
  renderParams();
  renderOnce(userPaused || document.hidden);
  demoConn?.changed();
}

function selectLabExperiment(expId) {
  const exp = LAB_EXPERIMENTS.find((item) => item.id === expId) || LAB_EXPERIMENTS[0];
  const base = createInitialState(PRESETS.find((item) => item.id === 'pipeline-lab'));
  state = {
    ...base,
    ...exp.overrides,
    preset: exp.presetIndex,
    labExperiment: exp.id,
    time: state.time,
  };
  renderer?.resetFluid();
  syncStageMetadata();
  renderParams();
  renderOnce(userPaused || document.hidden);
}

function SourceDialogBody({ files }) {
  const [selectedFile, setSelectedFile] = useState(files[2]?.filename || files[0]?.filename || '');
  const [copiedAll, setCopiedAll] = useState(false);
  const current = files.find((item) => item.filename === selectedFile) || files[0];

  const handleCopyAll = async () => {
    const merged = files
      .map((item) => `// ===========================================================================\n// ${item.filename} — ${item.passLabel}\n// ===========================================================================\n${item.source.trim()}`)
      .join('\n\n');
    try {
      await navigator.clipboard.writeText(merged);
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 1800);
    } catch {
      statusEl.textContent = '复制失败，请从代码框手动选取内容。';
    }
  };

  return h('div', { className: 'shader-dialog-body' },
    h('div', { className: 'shader-dialog-bar' },
      h(Select, {
        label: 'GLSL 着色器文件',
        value: current.filename,
        onValueChange: setSelectedFile,
        options: files.map((item) => ({ value: item.filename, label: item.filename })),
      }),
      h(Button, { variant: 'secondary', size: 'sm', onClick: handleCopyAll },
        h(copiedAll ? Check : Copy, { size: 15, 'aria-hidden': 'true' }),
        copiedAll ? '已复制全部 6 个文件' : '复制全部 6 文件',
      ),
    ),
    h('p', { className: 'shader-pass-caption' }, `${current.passLabel} · GLSL ES 3.00`),
    h(CodeBlock, {
      code: current.source || '// 正在加载着色器源码…',
      filename: current.filename,
      language: 'glsl',
      maxLines: 16,
    }),
    h('div', { className: 'source-actions' },
      h('div', { className: 'source-actions-links' },
        h('a', { href: 'https://www.shadertoy.com/view/7Xy3WW', target: '_blank', rel: 'noopener noreferrer' }, '原作 Shadertoy (7Xy3WW)'),
        h('a', { href: 'https://shader02.hkz404.com/lessons/sand-glint/', target: '_blank', rel: 'noopener noreferrer' }, 'Hankz 解析页'),
        h('a', { href: 'LICENSES.md', target: '_blank', rel: 'noopener noreferrer' }, '许可与署名'),
      ),
    ),
  );
}

function renderToolbar() {
  const hosted = Boolean(window.AtlasEmbedDemo?.hosted);
  const playLabel = userPaused ? '播放' : '暂停';
  const iconButton = (label, Icon, props) =>
    h(Button, { variant: 'secondary', size: 'sm', title: label, 'aria-label': label, ...props }, h(Icon, { size: 16, 'aria-hidden': 'true' }));

  toolbarRoot.render([
    !hosted && h('div', { className: 'material-choice', key: 'preset' },
      h(Select, {
        label: '场景与实验',
        value: activeDef.id,
        onValueChange: (val) => selectPreset(val),
        options: PRESETS.map((item) => ({ value: item.id, label: item.title })),
      }),
    ),
    h('div', { key: 'actions', className: 'material-actions' },
      hosted && iconButton('切换场景', Shuffle, {
        onClick: () => {
          const next = PRESETS[(PRESETS.indexOf(activeDef) + 1) % PRESETS.length];
          selectPreset(next.id);
        },
      }),
      iconButton(playLabel, userPaused ? Play : Pause, {
        disabled: !ready,
        onClick: () => {
          userPaused = !userPaused;
          syncPlayback();
        },
      }),
      iconButton('重置参数与视角', RotateCcw, {
        onClick: () => selectPreset(activeDef.id, { resetTime: true }),
      }),
      h(Dialog, null,
        h(DialogTrigger, { asChild: true }, iconButton('查看完整 GLSL 源码', CodeXml)),
        h(DialogContent, { title: 'GLSL ES 3.00 完整管线源码（6 个文件）', 'aria-describedby': undefined },
          h(SourceDialogBody, { files: shaderFiles }),
        ),
      ),
    ),
  ]);
}

function renderParams() {
  if (activeDef.id === 'pipeline-lab') {
    const exp = activeLabExperiment();
    paramsRoot.render(
      h(Fragment, null,
        h('div', { className: 'param-section' },
          h(Select, {
            label: '原理对照实验',
            value: exp.id,
            onValueChange: selectLabExperiment,
            options: LAB_EXPERIMENTS.map((item) => ({ value: item.id, label: item.label })),
          }),
          h('p', { className: 'param-note' }, exp.note),
        ),
        h('div', { className: 'param-grid' },
          exp.hasSplit && h(Slider, {
            key: 'demoSplit',
            label: '分屏对照线',
            min: 0.05,
            max: 0.95,
            step: 0.01,
            value: state.demoSplit,
            format: (v) => `${Math.round(v * 100)}%`,
            onValueChange: (val) => updateState({ demoSplit: val }),
          }),
          exp.hasDensity && h(Slider, {
            key: 'flakeScale',
            label: '微片网格密度 N×N',
            min: 1,
            max: 240,
            step: 1,
            value: state.flakeScale,
            format: (v) => (v <= 1 ? '1 (光滑)' : `${Math.round(v)}×${Math.round(v)}`),
            onValueChange: (val) => updateState({ flakeScale: val }),
          }),
          exp.hasBokehLab && h(Fragment, null,
            h(Slider, {
              key: 'maxBokehRadius',
              label: '最大散景半径',
              min: 0.008,
              max: 0.05,
              step: 0.001,
              value: state.maxBokehRadius,
              format: (v) => v.toFixed(3),
              onValueChange: (val) => updateState({ maxBokehRadius: val }),
            }),
            h(Slider, {
              key: 'bloomStrength',
              label: 'Bloom 辉光',
              min: 0,
              max: 1.0,
              step: 0.02,
              value: state.bloomStrength,
              format: (v) => v.toFixed(2),
              onValueChange: (val) => updateState({ bloomStrength: val }),
            }),
            h(Checkbox, {
              key: 'refine',
              label: '启用 Pass 3 · 3×3 深度加权精修',
              description: '抹平 64 点圆盘内部的采样纹路并保持焦面边缘锐利',
              checked: !state.skipRefine,
              onCheckedChange: (checked) => updateState({ skipRefine: !checked }),
            }),
          ),
          exp.hasFocusLab && h(Fragment, null,
            h(Slider, {
              key: 'focusDist',
              label: '对焦距离',
              min: 1.2,
              max: 8.0,
              step: 0.05,
              value: state.focusDist,
              format: (v) => `${v.toFixed(2)} m`,
              onValueChange: (val) => updateState({ focusDist: val }),
            }),
            h(Slider, {
              key: 'aperture',
              label: '散景光圈',
              min: 0,
              max: 1.6,
              step: 0.02,
              value: state.aperture,
              format: (v) => v.toFixed(2),
              onValueChange: (val) => updateState({ aperture: val }),
            }),
          ),
        ),
      ),
    );
    return;
  }

  const isDiamondDust = activeDef.presetIndex === 0;
  paramsRoot.render(
    h(Fragment, null,
      h('div', { className: 'param-section' },
        h(SegmentedControl, {
          label: '景深管线模式',
          value: String(state.displayMode),
          onValueChange: (val) => updateState({ displayMode: Number(val) }),
          options: [
            { value: '1', label: '4-Pass 散景' },
            { value: '0', label: '关闭散景' },
            { value: '2', label: '分屏对照' },
          ],
        }),
        state.displayMode === 2 && h(Slider, {
          key: 'splitPos',
          label: '分屏分割线',
          min: 0.05,
          max: 0.95,
          step: 0.01,
          value: state.splitPos,
          format: (v) => `${Math.round(v * 100)}%`,
          onValueChange: (val) => updateState({ splitPos: val }),
        }),
      ),
      h('div', { className: 'param-grid' },
        h(Slider, {
          key: 'sparkle',
          label: '微片锐度 / 闪烁感',
          min: 0.1,
          max: 0.98,
          step: 0.01,
          value: state.sparkle,
          format: (v) => v.toFixed(2),
          onValueChange: (val) => updateState({ sparkle: val }),
        }),
        h(Slider, {
          key: 'glintIntensity',
          label: '高光强度',
          min: 0.2,
          max: 2.8,
          step: 0.05,
          value: state.glintIntensity,
          format: (v) => v.toFixed(2),
          onValueChange: (val) => updateState({ glintIntensity: val }),
        }),
        h(Slider, {
          key: 'focusDist',
          label: '对焦距离',
          min: 1.2,
          max: 20.0,
          step: 0.05,
          value: state.focusDist,
          format: (v) => `${v.toFixed(2)} m`,
          onValueChange: (val) => updateState({ focusDist: val }),
        }),
        h(Slider, {
          key: 'aperture',
          label: '散景光圈',
          min: 0.0,
          max: 1.6,
          step: 0.02,
          value: state.aperture,
          format: (v) => v.toFixed(2),
          onValueChange: (val) => updateState({ aperture: val }),
        }),
        h(Slider, {
          key: 'bloomStrength',
          label: 'Bloom 辉光',
          min: 0.0,
          max: 1.2,
          step: 0.02,
          value: state.bloomStrength,
          format: (v) => v.toFixed(2),
          onValueChange: (val) => updateState({ bloomStrength: val }),
        }),
      ),
      isDiamondDust && h(Fragment, null,
        h('div', { className: 'param-divider' }),
        h('div', { className: 'param-toggles' },
          h(Checkbox, {
            label: '底层矿石颜料流场（Buffer A）',
            description: '开启 512×512 实时 Ping-Pong 无散度流体；关闭时退回无状态解析底色',
            checked: !state.statelessFluid,
            onCheckedChange: (checked) => updateState({ statelessFluid: !checked }, { resetFluid: Boolean(checked) }),
          }),
          h(Checkbox, {
            label: '35mm 电影胶片颗粒',
            description: 'RGB 三通道独立旋转梯度噪声，集中于中间调',
            checked: state.filmGrainEnabled,
            onCheckedChange: (checked) => updateState({ filmGrainEnabled: Boolean(checked) }),
          }),
          h(Slider, {
            key: 'filmGrain',
            label: '胶片颗粒强度',
            min: 0.0,
            max: 0.12,
            step: 0.002,
            disabled: !state.filmGrainEnabled,
            value: state.filmGrain,
            format: (v) => v.toFixed(3),
            onValueChange: (val) => updateState({ filmGrain: val, filmGrainEnabled: val > 0 || state.filmGrainEnabled }),
          }),
        ),
      ),
    ),
  );
}

function showFallback(message) {
  if (initialQuery.has('atlasQuality')) window.AtlasMaterialLoading?.fail('着色器初始化失败');
  ready = false;
  stopLoop();
  stageEl.dataset.mode = 'fallback';
  fallbackEl.hidden = false;
  fallbackDetailEl.textContent = message;
  statusEl.textContent = `${message}；仍可在工具栏打开「查看完整 GLSL 源码」查阅全部 6 个着色器文件。`;
  renderToolbar();
}

function bindCanvasPointer() {
  canvasEl.addEventListener('pointerdown', (event) => {
    if (!isCameraInteractive() || event.button !== 0) return;
    drag.active = true;
    drag.x = event.clientX;
    drag.y = event.clientY;
    stageEl.dataset.dragging = 'true';
    canvasEl.setPointerCapture(event.pointerId);
  });

  canvasEl.addEventListener('pointermove', (event) => {
    if (!drag.active) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    drag.x = event.clientX;
    drag.y = event.clientY;
    state.camYaw += dx * 0.004;
    state.camPitch = Math.max(-0.35, Math.min(0.35, state.camPitch - dy * 0.003));
    if (userPaused) renderOnce(true);
  });

  const endDrag = () => {
    drag.active = false;
    delete stageEl.dataset.dragging;
  };
  canvasEl.addEventListener('pointerup', endDrag);
  canvasEl.addEventListener('pointercancel', endDrag);
}

function resizeCanvas() {
  if (!renderer) return;
  const rect = stageEl.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 1) * (initialQuery.get('atlasQuality') === 'light' ? 0.65 : 1);
  const w = Math.max(2, Math.floor(rect.width * dpr));
  const h = Math.max(2, Math.floor(rect.height * dpr));
  renderer.resize(w, h);
  renderOnce(userPaused || document.hidden);
}

async function boot() {
  const requested = initialQuery.get('demo');
  if (requested) {
    const matched = PRESETS.find((item) => item.id === requested);
    if (matched) {
      activeDef = matched;
      state = createInitialState(matched);
    }
  }
  syncStageMetadata();
  renderToolbar();
  renderParams();
  bindCanvasPointer();

  demoConn = window.AtlasEmbedDemo?.connect({
    read: () => ({
      id: activeDef.id,
      href: `index.html?demo=${encodeURIComponent(activeDef.id)}`,
      title: activeDef.title,
    }),
    select(target) {
      const req = target.query?.demo ?? target.id;
      if (!PRESETS.some((item) => item.id === req)) return false;
      selectPreset(req);
      return true;
    },
  }) ?? null;

  const startup = (async () => {
    const loaded = await loadShaderSources();
    shaderFiles = loaded.files;
    renderToolbar();

    try {
      renderer = createSandGlintRenderer(canvasEl, loaded.sources);
    } catch (error) {
      showFallback(error?.message || 'WebGL2 初始化失败');
      return;
    }

    ready = true;
    stageEl.dataset.mode = 'gpu';
    fallbackEl.hidden = true;
    resizeCanvas();
    if (!renderer.supportsHdrFloat) {
      statusEl.textContent = '当前设备未提供浮点帧缓冲扩展，已自动回退为 8-bit 帧缓冲渲染。';
    } else {
      statusEl.textContent = '';
    }
    syncPlayback();

    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(stageEl);
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isIntersecting = Boolean(entries[0]?.isIntersecting);
        syncPlayback();
      },
      { threshold: 0.02 },
    );
    intersectionObserver.observe(stageEl);

    document.addEventListener('visibilitychange', syncPlayback);
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) userPaused = true;
      syncPlayback();
    });
    window.addEventListener('pagehide', () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      renderer?.dispose();
      renderer = null;
    });
  })();

  if (window.AtlasMaterialLoading?.run) {
    window.AtlasMaterialLoading.run(startup);
  } else {
    await startup;
  }
}

boot();
