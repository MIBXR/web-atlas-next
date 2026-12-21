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
import {
  SHADER_FILES,
  DEFAULT_PARAMS,
  loadShaderSources,
  createWiredFrostedGlassRenderer,
} from './engine.js';

const PRESETS = [
  {
    id: 'wired-glass',
    title: '夹丝压花玻璃',
    subtitle: '主线复刻 · 深度模糊 + 双尺度 Voronoi 折射 + 夹层丝网 + 双波瓣 GGX',
    interactiveTilt: true,
    defaults: {
      ...DEFAULT_PARAMS,
      viewMode: 0,
      rain: 0,
      split: 0,
      wind: 0.35,
      pebbleScale: 3.0,
    },
  },
  {
    id: 'rain-glass',
    title: '雨滴滑落模式',
    subtitle: '湿润折射 · 静态微珠 + 双层重力滑落轨迹 + 局部水滴透镜高光',
    interactiveTilt: true,
    defaults: {
      ...DEFAULT_PARAMS,
      viewMode: 0,
      rain: 1.0,
      split: 0,
      wind: 0.55,
      glare: 0.36,
      pebbleScale: 3.0,
    },
  },
  {
    id: 'pipeline-lab',
    title: '原理分屏实验',
    subtitle: '实时 GPU 拆解 · 深度感知模糊 / Voronoi 法线演进 / 微表面 GGX 高光',
    interactiveTilt: true,
    defaults: {
      ...DEFAULT_PARAMS,
      labExperiment: 'depth-blur',
      viewMode: 1,
      compareMix: 0.5,
      depthViewMix: 0,
      uniformBlurMix: 1,
      pebblePhase: 3.6,
      chromaBoost: 1.8,
      flatNormalMix: 0,
      wireOpacity: 0,
      wind: 0.25,
    },
  },
];

const LAB_EXPERIMENTS = [
  {
    id: 'depth-blur',
    label: '深度感知模糊 vs 均匀模糊',
    note: '右侧按叶片离玻璃的真实光学深度混合 4 级 Kawase 模糊金字塔（近清远雾）；左侧可切为均匀高斯模糊或清晰原景，并可叠加光学深度热力图。',
    interactiveTilt: true,
    overrides: {
      viewMode: 1,
      compareMix: 0.5,
      uniformBlurMix: 1,
      depthViewMix: 0,
      frost: 0.96,
      maxTiltDeg: 14,
    },
  },
  {
    id: 'voronoi-normal',
    label: 'Voronoi 高度场 → 平滑圆包 → 烘焙法线 → 折射色散',
    note: '拖动阶段值观察压花玻璃微表面的完整推导链：0 为锐利蜂窝，1 经平滑最小（smin）柔化为压花圆包，2 差分求得切线法线，3 叠入双尺度旋转烘焙法线，3.4–4.0 施加折射、RGB 色散与左右分屏对照。',
    interactiveTilt: true,
    overrides: {
      viewMode: 2,
      pebblePhase: 3.65,
      compareMix: 0.5,
      chromaBoost: 1.8,
      pebbleScale: 2.4,
      bumpStrength: 0.24,
      frost: 0.96,
      maxTiltDeg: 12,
    },
  },
  {
    id: 'glare-microfacet',
    label: '平面镜面 vs 压花微表面 GGX 高光',
    note: '移动指针或拖动混合滑块对比：平整玻璃只映出呆板整片反光，引入压花微法线后，仅斜面对准半程向量的颗粒会被双波瓣 GGX 点亮并随视角流动。',
    interactiveTilt: true,
    overrides: {
      viewMode: 0,
      rain: 0,
      split: 0,
      flatNormalMix: 0,
      glare: 0.58,
      bumpStrength: 0.26,
      pebbleScale: 2.8,
      wireOpacity: 0,
      maxTiltDeg: 20,
    },
  },
];

const PEBBLE_PHASE_STAGES = [
  { value: '0', label: 'Voronoi' },
  { value: '1', label: '平滑圆包' },
  { value: '2', label: '法线贴图' },
  { value: '3', label: '烘焙法线' },
  { value: '3.7', label: '折射分屏' },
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

const pointer = {
  active: false,
  targetX: 0.18,
  targetY: 0.14,
  smoothX: 0.18,
  smoothY: 0.14,
};

function createInitialState(def) {
  const base = {
    ...def.defaults,
    time: 2.4,
    mouseX: 0.18,
    mouseY: 0.14,
  };
  if (def.id === 'pipeline-lab') {
    const exp = LAB_EXPERIMENTS.find((item) => item.id === base.labExperiment) || LAB_EXPERIMENTS[0];
    return {
      ...base,
      ...exp.overrides,
      labExperiment: exp.id,
    };
  }
  return base;
}

function activeLabExperiment() {
  if (activeDef.id !== 'pipeline-lab') return null;
  return LAB_EXPERIMENTS.find((item) => item.id === state.labExperiment) || LAB_EXPERIMENTS[0];
}

function isTiltInteractive() {
  if (activeDef.id === 'pipeline-lab') {
    return Boolean(activeLabExperiment()?.interactiveTilt);
  }
  return Boolean(activeDef.interactiveTilt);
}

function syncStageMetadata() {
  const interactive = isTiltInteractive();
  stageEl.dataset.interactive = interactive ? 'true' : 'false';
  hintEl.textContent =
    activeDef.id === 'pipeline-lab'
      ? '切换实验并拖动滑块观察实时 GPU 拆解对照'
      : '移动指针体验 3D 压花高光流动 · WebGL2 实时管线';
  canvasEl.setAttribute('aria-label', `${activeDef.title}，WebGL2 实时着色器演示`);
}

function renderOnce() {
  if (!renderer || !ready) return;
  renderer.render({
    ...state,
    mouseX: pointer.smoothX,
    mouseY: pointer.smoothY,
  });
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
    state.time += dt;

    const desiredX = pointer.active ? pointer.targetX : Math.cos(state.time * 0.52) * 0.42;
    const desiredY = pointer.active ? pointer.targetY : Math.sin(state.time * 0.44) * 0.32;
    const lerp = 1 - Math.exp(-dt * 5.6);
    pointer.smoothX += (desiredX - pointer.smoothX) * lerp;
    pointer.smoothY += (desiredY - pointer.smoothY) * lerp;

    renderOnce();
  }
  rafId = requestAnimationFrame(tick);
}

function syncPlayback() {
  renderToolbar();
  if (!renderer || !ready) return;
  if (userPaused || !isIntersecting || document.hidden) {
    stopLoop();
    renderOnce();
    return;
  }
  if (!rafId) {
    lastFrameTime = performance.now();
    rafId = requestAnimationFrame(tick);
  }
}

function updateState(patch) {
  Object.assign(state, patch);
  syncStageMetadata();
  renderParams();
  renderOnce();
}

function selectPreset(id, options = {}) {
  const def = PRESETS.find((item) => item.id === id) || PRESETS[0];
  activeDef = def;
  const keepTime = state.time;
  state = createInitialState(def);
  if (!options.resetTime) state.time = keepTime;
  if (options.resetTime) {
    pointer.active = false;
    pointer.targetX = 0.18;
    pointer.targetY = 0.14;
    pointer.smoothX = 0.18;
    pointer.smoothY = 0.14;
  }
  syncStageMetadata();
  renderToolbar();
  renderParams();
  renderOnce();
  demoConn?.changed();
}

function selectLabExperiment(expId) {
  const exp = LAB_EXPERIMENTS.find((item) => item.id === expId) || LAB_EXPERIMENTS[0];
  const base = createInitialState(PRESETS.find((item) => item.id === 'pipeline-lab'));
  state = {
    ...base,
    ...exp.overrides,
    labExperiment: exp.id,
    time: state.time,
  };
  syncStageMetadata();
  renderParams();
  renderOnce();
}

function nearestPhaseStage(phase) {
  let best = PEBBLE_PHASE_STAGES[0].value;
  let minDiff = Infinity;
  for (const stage of PEBBLE_PHASE_STAGES) {
    const diff = Math.abs(Number(stage.value) - phase);
    if (diff < minDiff) {
      minDiff = diff;
      best = stage.value;
    }
  }
  return best;
}

function SourceDialogBody({ files }) {
  const [selectedFile, setSelectedFile] = useState(files[0]?.filename || '');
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
        copiedAll ? '已复制全部 10 个文件' : '复制全部 10 文件',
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
        h('a', { href: 'https://github.com/neilsonnn/toy-rain-webgpu', target: '_blank', rel: 'noopener noreferrer' }, '原作者仓库 (toy-rain-webgpu)'),
        h('a', { href: 'https://x.com/neilsonks/status/2118757539957633115', target: '_blank', rel: 'noopener noreferrer' }, '原作者 X 演示'),
        h('a', { href: 'https://shader02.hkz404.com/lessons/wired-frosted-glass/', target: '_blank', rel: 'noopener noreferrer' }, 'Hankz 解析页'),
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
        h(DialogContent, { title: 'GLSL ES 3.00 完整管线源码（10 个文件）', 'aria-describedby': undefined },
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
        exp.id === 'depth-blur' && h(Fragment, null,
          h('div', { className: 'param-section' },
            h(SegmentedControl, {
              label: '左侧对照画面',
              value: String(state.uniformBlurMix > 0.5 ? 1 : 0),
              onValueChange: (val) => updateState({ uniformBlurMix: Number(val) }),
              options: [
                { value: '1', label: '均匀模糊' },
                { value: '0', label: '清晰原景' },
              ],
            }),
          ),
          h('div', { className: 'param-grid' },
            h(Slider, {
              key: 'compareMix',
              label: '分屏对照线',
              min: 0.05,
              max: 0.95,
              step: 0.01,
              value: state.compareMix,
              format: (v) => `${Math.round(v * 100)}%`,
              onValueChange: (val) => updateState({ compareMix: val }),
            }),
            h(Slider, {
              key: 'depthViewMix',
              label: '光学深度热力图叠加',
              min: 0,
              max: 1,
              step: 0.02,
              value: state.depthViewMix,
              format: (v) => `${Math.round(v * 100)}%`,
              onValueChange: (val) => updateState({ depthViewMix: val }),
            }),
            h(Slider, {
              key: 'frost',
              label: '磨砂雾度 (Frost)',
              min: 0.1,
              max: 1,
              step: 0.01,
              value: state.frost,
              format: (v) => v.toFixed(2),
              onValueChange: (val) => updateState({ frost: val }),
            }),
          ),
        ),
        exp.id === 'voronoi-normal' && h(Fragment, null,
          h('div', { className: 'param-section' },
            h(SegmentedControl, {
              label: '快速跳转演进阶段',
              value: nearestPhaseStage(state.pebblePhase),
              onValueChange: (val) => updateState({ pebblePhase: Number(val) }),
              options: PEBBLE_PHASE_STAGES,
            }),
          ),
          h('div', { className: 'param-grid' },
            h(Slider, {
              key: 'pebblePhase',
              label: '演进阶段 (Phase)',
              min: 0,
              max: 4,
              step: 0.05,
              value: state.pebblePhase,
              format: (v) => v.toFixed(2),
              onValueChange: (val) => updateState({ pebblePhase: val }),
            }),
            h(Slider, {
              key: 'compareMix',
              label: '折射前后分屏线',
              min: 0.05,
              max: 0.95,
              step: 0.01,
              disabled: state.pebblePhase <= 3.0,
              value: state.compareMix,
              format: (v) => `${Math.round(v * 100)}%`,
              onValueChange: (val) => updateState({ compareMix: val }),
            }),
            h(Slider, {
              key: 'chromaBoost',
              label: 'RGB 色散放大倍率',
              min: 1,
              max: 4,
              step: 0.1,
              disabled: state.pebblePhase <= 3.0,
              value: state.chromaBoost,
              format: (v) => `${v.toFixed(1)}×`,
              onValueChange: (val) => updateState({ chromaBoost: val }),
            }),
            h(Slider, {
              key: 'pebbleScale',
              label: '压花密度 (Pebble Scale)',
              min: 0.8,
              max: 3,
              step: 0.05,
              value: state.pebbleScale,
              format: (v) => v.toFixed(2),
              onValueChange: (val) => updateState({ pebbleScale: val }),
            }),
          ),
        ),
        exp.id === 'glare-microfacet' && h(Fragment, null,
          h('div', { className: 'param-section' },
            h(SegmentedControl, {
              label: '微表面形态',
              value: state.flatNormalMix >= 0.5 ? '1' : '0',
              onValueChange: (val) => updateState({ flatNormalMix: Number(val) }),
              options: [
                { value: '0', label: '压花微表面' },
                { value: '1', label: '完全平镜' },
              ],
            }),
          ),
          h('div', { className: 'param-grid' },
            h(Slider, {
              key: 'flatNormalMix',
              label: '平整度混合',
              min: 0,
              max: 1,
              step: 0.02,
              value: state.flatNormalMix,
              format: (v) => `${Math.round(v * 100)}%`,
              onValueChange: (val) => updateState({ flatNormalMix: val }),
            }),
            h(Slider, {
              key: 'glare',
              label: '光源高光 (Glare)',
              min: 0,
              max: 1,
              step: 0.02,
              value: state.glare,
              format: (v) => v.toFixed(2),
              onValueChange: (val) => updateState({ glare: val }),
            }),
            h(Slider, {
              key: 'wireOpacity',
              label: '夹丝网可见度',
              min: 0,
              max: 1,
              step: 0.05,
              value: state.wireOpacity,
              format: (v) => `${Math.round(v * 100)}%`,
              onValueChange: (val) => updateState({ wireOpacity: val }),
            }),
            h(Slider, {
              key: 'maxTiltDeg',
              label: '倾角幅度',
              min: 4,
              max: 24,
              step: 1,
              value: state.maxTiltDeg,
              format: (v) => `${Math.round(v)}°`,
              onValueChange: (val) => updateState({ maxTiltDeg: val }),
            }),
          ),
        ),
      ),
    );
    return;
  }

  const isRainMode = activeDef.id === 'rain-glass';
  paramsRoot.render(
    h(Fragment, null,
      h('div', { className: 'param-section' },
        h(SegmentedControl, {
          label: '视图对照',
          value: String(state.split > 0.5 ? 1 : 0),
          onValueChange: (val) => updateState({ split: Number(val) }),
          options: [
            { value: '0', label: isRainMode ? '完整雨窗' : '完整玻璃' },
            { value: '1', label: '原景｜玻璃分屏' },
          ],
        }),
      ),
      h('div', { className: 'param-grid' },
        isRainMode && h(Slider, {
          key: 'rain',
          label: '雨滴与水迹强度',
          min: 0,
          max: 1,
          step: 0.02,
          value: state.rain,
          format: (v) => `${Math.round(v * 100)}%`,
          onValueChange: (val) => updateState({ rain: val }),
        }),
        h(Slider, {
          key: 'frost',
          label: '磨砂雾度 (Frost)',
          min: 0.1,
          max: 1,
          step: 0.01,
          value: state.frost,
          format: (v) => v.toFixed(2),
          onValueChange: (val) => updateState({ frost: val }),
        }),
        h(Slider, {
          key: 'bumpStrength',
          label: '压花凹凸 (Pebble Bump)',
          min: 0,
          max: 0.45,
          step: 0.01,
          value: state.bumpStrength,
          format: (v) => v.toFixed(2),
          onValueChange: (val) => updateState({ bumpStrength: val }),
        }),
        !isRainMode && h(Slider, {
          key: 'pebbleScale',
          label: '压花密度 (Pebble Scale)',
          min: 0.8,
          max: 3,
          step: 0.05,
          value: state.pebbleScale,
          format: (v) => v.toFixed(2),
          onValueChange: (val) => updateState({ pebbleScale: val }),
        }),
        !isRainMode && h(Slider, {
          key: 'refract',
          label: '凹凸折射 (Refraction)',
          min: 0,
          max: 0.14,
          step: 0.005,
          value: state.refract,
          format: (v) => v.toFixed(3),
          onValueChange: (val) => updateState({ refract: val }),
        }),
        h(Slider, {
          key: 'glare',
          label: '光源高光 (Glare)',
          min: 0,
          max: 1,
          step: 0.02,
          value: state.glare,
          format: (v) => v.toFixed(2),
          onValueChange: (val) => updateState({ glare: val }),
        }),
        h(Slider, {
          key: 'maxTiltDeg',
          label: '倾角幅度 (Tilt Range)',
          min: 4,
          max: 24,
          step: 1,
          value: state.maxTiltDeg,
          format: (v) => `${Math.round(v)}°`,
          onValueChange: (val) => updateState({ maxTiltDeg: val }),
        }),
        h(Slider, {
          key: 'wireOpacity',
          label: '夹丝网可见度 (Wire)',
          min: 0,
          max: 1,
          step: 0.05,
          value: state.wireOpacity,
          format: (v) => `${Math.round(v * 100)}%`,
          onValueChange: (val) => updateState({ wireOpacity: val }),
        }),
      ),
      h('div', { className: 'param-divider' }),
      h('div', { className: 'param-toggles' },
        h(Checkbox, {
          label: '3D 绿植微风摆动',
          description: '在叶片顶点着色器中启用双频正弦阵风与叶尖颤动',
          checked: state.wind > 0.05,
          onCheckedChange: (checked) => updateState({ wind: checked ? (isRainMode ? 0.55 : 0.35) : 0 }),
        }),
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
  statusEl.textContent = `${message}；仍可在工具栏打开「查看完整 GLSL 源码」查阅全部 10 个着色器文件。`;
  renderToolbar();
}

function bindStagePointer() {
  const updateFromEvent = (event) => {
    if (!isTiltInteractive()) return;
    const rect = stageEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointer.active = true;
    pointer.targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
    pointer.targetY = Math.max(-1, Math.min(1, -(((event.clientY - rect.top) / rect.height) * 2 - 1)));
    if (userPaused) {
      pointer.smoothX = pointer.targetX;
      pointer.smoothY = pointer.targetY;
      renderOnce();
    }
  };

  stageEl.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'mouse' || event.buttons > 0) {
      updateFromEvent(event);
    }
  });
  stageEl.addEventListener('pointerdown', (event) => {
    if (!isTiltInteractive()) return;
    updateFromEvent(event);
  });
  stageEl.addEventListener('pointerleave', () => {
    pointer.active = false;
  });
}

function resizeCanvas() {
  if (!renderer) return;
  const rect = stageEl.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const w = Math.max(2, Math.floor(rect.width * dpr));
  const h = Math.max(2, Math.floor(rect.height * dpr));
  renderer.resize(w, h);
  renderOnce();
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
  bindStagePointer();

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
      renderer = createWiredFrostedGlassRenderer(canvasEl, loaded.sources);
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
