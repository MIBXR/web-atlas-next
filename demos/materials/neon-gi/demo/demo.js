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
  createNeonGiRenderer,
} from './engine.js';

const PRESETS = [
  {
    id: 'neon-gallery',
    title: '霓虹走廊 · 主线复刻',
    subtitle: '360° 多射线采样 + 3 行 IGN 交错梯度抖动 + 墙棱倒角反光 + ACES',
    interactiveDrag: true,
    defaults: {
      ...DEFAULT_PARAMS,
      mode: 'main',
      rays: 24,
      range: 1.15,
      stage: 8,
      rightJitter: 2,
      splitEnabled: false,
      aces: true,
      safeOrigin: true,
      pointerActive: false,
    },
  },
  {
    id: 'jitter-compare',
    title: '抖动策略对照 · IGN',
    subtitle: '低采样 12 射线下实时分屏对照：固定 0° 扇叶条纹 vs hash21 雪花 vs IGN 软影',
    interactiveDrag: false,
    defaults: {
      ...DEFAULT_PARAMS,
      mode: 'lab',
      compareScene: 'corridor',
      rays: 12,
      range: 1.15,
      stage: 4,
      leftJitter: 0,
      rightJitter: 2,
      splitEnabled: true,
      splitX: 0.5,
      aces: true,
      safeOrigin: true,
      pointerActive: false,
    },
  },
  {
    id: 'pipeline-lab',
    title: '搭建演进拆解 · 8 步',
    subtitle: '脱离时间轴视频，在 GPU 上逐步交互验证双 SDF、单射线步进、360° 采样到 ACES 成品',
    interactiveDrag: false,
    defaults: {
      ...DEFAULT_PARAMS,
      mode: 'lab',
      rays: 12,
      range: 1.15,
      stage: 0,
      autoRotateRay: true,
      rayAngle: 0.9,
      rightJitter: 2,
      splitEnabled: false,
      aces: true,
      safeOrigin: true,
      pointerActive: false,
    },
  },
];

const PIPELINE_STAGES = [
  {
    value: '0',
    shortLabel: '双 SDF',
    label: '1. 双距离场等值线（scene_sdf）',
    note: '同时读取 9 处墙柱障碍 mapWalls(p) 与 4 盏彩灯 mapLights(p, t)，以 min(dWall, light.x) 绘制等值线，将任意形状灯管统一打包为 vec4(dist, rgb)。',
    defaultRays: 12,
  },
  {
    value: '1',
    shortLabel: '单线追灯',
    label: '2. 单射线慢转追灯（trace_light）',
    note: '所有像素朝同一方向 rd 执行 36 步球面追踪，仅按光源距离 dl.x 步进，命中 dl.x < 0.004 按距离平方衰减收色；无墙遮挡时，彩光带从灯管另一侧干净拉出。',
    defaultRays: 12,
  },
  {
    value: '2',
    shortLabel: '撞墙截断',
    label: '3. 双距离场撞墙截断（trace_wall）',
    note: '引入障碍地图 mapWalls：步长收紧为 min(dw, dl.x)，一旦 dw < 0.002 立即返回纯黑截断。9 处走廊墙体与圆柱同步现身，干净切出阴影边界。',
    defaultRays: 12,
  },
  {
    value: '3',
    shortLabel: '360°条纹',
    label: '4. 360° 均匀多射线循环（gi_loop）',
    note: '外层 sampleGI 将整圈 TAU 均匀分成 N 份（默认 12 条）累加求平均，彩色半影立刻浮现；但因全屏起步角同为 0°，阴影边缘裂成放射状扇叶条纹。',
    defaultRays: 12,
  },
  {
    value: '4',
    shortLabel: 'IGN 软影',
    label: '5. 加入 3 行 IGN 交错梯度抖动（gi_jitter）',
    note: '仅加 1 行 jitter = ign(gl_FragCoord.xy) 错开相邻像素的起步角，同样 12 条射线的放射条纹瞬间化开为细腻彩色半影；继续拉高射线数可观察收敛。',
    defaultRays: 12,
  },
  {
    value: '5',
    shortLabel: '墙皮外推',
    label: '6. safeRayOrigin 墙皮避开自遮挡（rim_origin）',
    note: '将采样范围微扩至 dWall > -0.02，并沿墙面法线把墙皮起点外推至 0.004，使墙角与墙棱能够准确抓到四周霓虹彩光。可取消勾选对照自遮挡黑边。',
    defaultRays: 24,
  },
  {
    value: '6',
    shortLabel: '地砖辉晕',
    label: '7. 工业地砖与体积辉晕（floor_lit）',
    note: '将辐射度 rad 乘以工业地砖反照率 floorAlbedo(p)，补入深蓝环境底光 vec3(0.023, 0.031, 0.047) 与 0.18 轻体积辉晕，走廊材质质感随之建立。',
    defaultRays: 24,
  },
  {
    value: '8',
    shortLabel: '倒角成品',
    label: '8. 墙棱倒角、白热灯芯与 ACES（finish）',
    note: '通过 compositeNeonChrome 叠回暗色墙体、被真实 rad 染亮的墙棱倒角与白热灯管，再经 acesTone 压回高光饱和度并做 1/1.45 伽马校正。',
    defaultRays: 24,
  },
];

const QUICK_STAGES = [
  { value: '0', label: '双 SDF' },
  { value: '2', label: '撞墙' },
  { value: '3', label: '条纹' },
  { value: '4', label: 'IGN' },
  { value: '8', label: '成品' },
];

const JITTER_LABELS = {
  '0': '固定 0°（扇叶条纹）',
  '1': 'hash21 白噪声（结块雪花）',
  '2': '交错梯度 IGN（细腻软影）',
};

const QUALITY_TIERS = {
  low: { label: '流畅', maxPixels: 135000, maxDpr: 1.0 },
  balanced: { label: '均衡', maxPixels: 230400, maxDpr: 1.0 },
  high: { label: '高清', maxPixels: 518400, maxDpr: 1.25 },
  native: { label: '原生', maxPixels: Infinity, maxDpr: 1.5 },
};

const FPS_OPTIONS = [
  { value: '24', label: '24 FPS' },
  { value: '30', label: '30 FPS' },
  { value: '60', label: '60 FPS' },
];

const $ = (id) => document.getElementById(id);

const stageEl = $('stage');
const canvasEl = $('shader-canvas');
const metricsEl = $('stage-metrics');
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
const perfPrefs = {
  quality: initialQuery.get('atlasQuality') === 'light' ? 'low' : 'balanced',
  maxFps: 30,
};
let shaderFiles = SHADER_FILES.map((item) => ({ ...item, source: '' }));
let renderer = null;
let ready = false;
let userPaused = reducedMotion.matches;
let isIntersecting = true;
let isDragging = false;
let rafId = 0;
let lastFrameTime = 0;
let fpsWindowStart = 0;
let fpsFrameCount = 0;
let measuredFps = 0;
let demoConn = null;

function updateMetricsDisplay() {
  if (!metricsEl || !ready) return;
  const resText = `${canvasEl.width}×${canvasEl.height}`;
  if (userPaused || !isIntersecting || document.hidden) {
    metricsEl.textContent = `已暂停 · ${resText}`;
  } else if (measuredFps > 0) {
    metricsEl.textContent = `${measuredFps} FPS · ${resText}`;
  } else {
    metricsEl.textContent = `-- FPS · ${resText}`;
  }
}

function resetFpsMeter(now = performance.now()) {
  fpsWindowStart = now;
  fpsFrameCount = 0;
  measuredFps = 0;
  updateMetricsDisplay();
}

function createInitialState(def) {
  return {
    ...def.defaults,
    time: 2.1,
  };
}

function isStageDraggable() {
  return activeDef.id === 'neon-gallery';
}

function syncStageMetadata() {
  const draggable = isStageDraggable();
  stageEl.dataset.interactive = draggable ? 'true' : 'false';
  if (activeDef.id === 'neon-gallery') {
    hintEl.textContent = state.pointerActive
      ? '拖拽中 · 暖金光球跟随指针移动（点重置恢复自动巡游）'
      : '拖拽画布移动暖金光球，实时观察彩色软阴影与墙棱泛光';
  } else if (activeDef.id === 'jitter-compare') {
    const leftName = JITTER_LABELS[String(state.leftJitter)] || '固定 0°';
    const rightName = JITTER_LABELS[String(state.rightJitter)] || 'IGN';
    hintEl.textContent = `左：${leftName} ｜ 右：${rightName}`;
  } else {
    const meta = PIPELINE_STAGES.find((s) => Number(s.value) === state.stage) || PIPELINE_STAGES[0];
    hintEl.textContent = meta.label;
  }
  canvasEl.setAttribute('aria-label', `${activeDef.title}，WebGL2 实时着色器演示`);
}

function renderOnce() {
  if (!renderer || !ready) return;
  const effectiveMode =
    activeDef.id === 'jitter-compare' && state.compareScene === 'lamp'
      ? 'lamp'
      : activeDef.id === 'neon-gallery'
        ? 'main'
        : 'lab';

  renderer.render({
    ...state,
    mode: effectiveMode,
    rayAngle:
      activeDef.id === 'pipeline-lab' && (state.stage === 1 || state.stage === 2) && state.autoRotateRay
        ? state.time * 0.7
        : state.rayAngle,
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
  const targetMs = 1000 / perfPrefs.maxFps;
  const elapsed = now - lastFrameTime;
  if (elapsed >= targetMs - 1.5) {
    const dt = Math.min(elapsed * 0.001, 0.08);
    // Reset baseline to `now` (never catch-up burst) so integrated GPUs always keep breathing room
    lastFrameTime = now;
    state.time += dt;
    renderOnce();

    fpsFrameCount += 1;
    const winElapsed = now - fpsWindowStart;
    if (winElapsed >= 450) {
      measuredFps = Math.round((fpsFrameCount * 1000) / winElapsed);
      fpsWindowStart = now;
      fpsFrameCount = 0;
      updateMetricsDisplay();
    }
  }
  rafId = requestAnimationFrame(tick);
}

function syncPlayback() {
  renderToolbar();
  if (!renderer || !ready) return;
  if (userPaused || !isIntersecting || document.hidden) {
    stopLoop();
    resetFpsMeter();
    renderOnce();
    return;
  }
  if (!rafId) {
    const now = performance.now();
    lastFrameTime = now;
    resetFpsMeter(now);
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
  isDragging = false;
  syncStageMetadata();
  renderToolbar();
  renderParams();
  renderOnce();
  demoConn?.changed();
}

function selectPipelineStage(stageVal) {
  const num = Number(stageVal);
  const meta = PIPELINE_STAGES.find((s) => Number(s.value) === num) || PIPELINE_STAGES[0];
  updateState({
    stage: num,
    rays: meta.defaultRays,
    rightJitter: num === 3 ? 0 : 2,
    safeOrigin: true,
    aces: true,
  });
}

function nearestQuickStage(stageNum) {
  let best = QUICK_STAGES[0].value;
  let minDiff = Infinity;
  for (const item of QUICK_STAGES) {
    const diff = Math.abs(Number(item.value) - stageNum);
    if (diff < minDiff) {
      minDiff = diff;
      best = item.value;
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
      .map(
        (item) =>
          `// ===========================================================================\n// ${item.filename} — ${item.passLabel}\n// ===========================================================================\n${item.source.trim()}`,
      )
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
        copiedAll ? '已复制全部 4 个文件' : '复制全部 4 文件',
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
        h('a', { href: 'https://shader01.hkz404.com/lessons/neon-gi/', target: '_blank', rel: 'noopener noreferrer' }, 'Hankz 原课页 (NO.021)'),
        h('a', { href: 'https://iquilezles.org/articles/distfunctions2d/', target: '_blank', rel: 'noopener noreferrer' }, 'IQ 2D SDF 距离场'),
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
      iconButton('重置参数与光球', RotateCcw, {
        onClick: () => selectPreset(activeDef.id, { resetTime: true }),
      }),
      h(Dialog, null,
        h(DialogTrigger, { asChild: true }, iconButton('查看完整 GLSL 源码', CodeXml)),
        h(DialogContent, { title: 'GLSL ES 3.00 完整管线源码（4 个文件）', 'aria-describedby': undefined },
          h(SourceDialogBody, { files: shaderFiles }),
        ),
      ),
    ),
  ]);
}

function renderPerfSection() {
  return h(Fragment, null,
    h('div', { className: 'param-divider' }),
    h('div', { className: 'param-section' },
      h(SegmentedControl, {
        label: '渲染像素档位',
        value: perfPrefs.quality,
        onValueChange: (val) => {
          perfPrefs.quality = val;
          renderParams();
          resizeCanvas();
          resetFpsMeter();
        },
        options: Object.entries(QUALITY_TIERS).map(([value, tier]) => ({
          value,
          label: tier.label,
        })),
      }),
      h(SegmentedControl, {
        label: '帧率上限',
        value: String(perfPrefs.maxFps),
        onValueChange: (val) => {
          perfPrefs.maxFps = Number(val);
          lastFrameTime = performance.now();
          resetFpsMeter(lastFrameTime);
          renderParams();
        },
        options: FPS_OPTIONS,
      }),
      h('p', { className: 'param-note' },
        `默认「均衡 + 30 FPS + 24 射线」兼顾核显流畅度；高性能独显可随时拉至高清/原生、60 FPS 与 48–64 射线。`,
      ),
    ),
  );
}

function renderParams() {
  if (activeDef.id === 'jitter-compare') {
    const isLamp = state.compareScene === 'lamp';
    paramsRoot.render(
      h(Fragment, null,
        h('div', { className: 'param-section' },
          h(SegmentedControl, {
            label: '对照场景',
            value: state.compareScene || 'corridor',
            onValueChange: (val) =>
              updateState({
                compareScene: val,
                rays: val === 'lamp' ? 12 : state.rays,
              }),
            options: [
              { value: 'corridor', label: '霓虹走廊辐射度' },
              { value: 'lamp', label: '3×3 像素邻域单灯' },
            ],
          }),
          h('p', { className: 'param-note' },
            isLamp
              ? '按上游单灯 3×3 邻域融合实验放大像素格：0° 连亮连黑裂成宽条纹，hash21 随机扎堆成粗雪花，IGN 把 9 邻域起步角均匀错开，视觉自然柔化。'
              : '在低采样（如 12 射线）的裸辐射度画面上直接分屏：左侧选固定 0° 或 hash21 白噪声，右侧看 3 行交错梯度噪声 IGN 如何一举抹平条纹与结团。',
          ),
        ),
        h('div', { className: 'param-section' },
          h(SegmentedControl, {
            label: '左侧对照算法',
            value: String(state.leftJitter),
            onValueChange: (val) => updateState({ leftJitter: Number(val) }),
            options: [
              { value: '0', label: '固定 0°' },
              { value: '1', label: 'hash21 白噪声' },
            ],
          }),
          !isLamp && h(SegmentedControl, {
            label: '渲染层级',
            value: String(state.stage === 8 ? 8 : 4),
            onValueChange: (val) => updateState({ stage: Number(val) }),
            options: [
              { value: '4', label: '纯 GI 辐射度' },
              { value: '8', label: '完整霓虹走廊' },
            ],
          }),
        ),
        h('div', { className: 'param-grid' },
          h(Slider, {
            key: 'splitX',
            label: '左右分屏线',
            min: 0.05,
            max: 0.95,
            step: 0.01,
            value: state.splitX,
            format: (v) => `${Math.round(v * 100)}%`,
            onValueChange: (val) => updateState({ splitX: val }),
          }),
          h(Slider, {
            key: 'rays',
            label: '采样射线数 (u_rays)',
            min: 6,
            max: 64,
            step: 2,
            value: state.rays,
            format: (v) => `${Math.round(v)} 条`,
            onValueChange: (val) => updateState({ rays: val }),
          }),
          h(Slider, {
            key: 'range',
            label: '光照范围 (u_range)',
            min: 0.4,
            max: 2.0,
            step: 0.05,
            value: state.range,
            format: (v) => v.toFixed(2),
            onValueChange: (val) => updateState({ range: val }),
          }),
        ),
        renderPerfSection(),
      ),
    );
    return;
  }

  if (activeDef.id === 'pipeline-lab') {
    const currentStage = PIPELINE_STAGES.find((s) => Number(s.value) === state.stage) || PIPELINE_STAGES[0];
    const isSingleRay = state.stage === 1 || state.stage === 2;
    const usesMultiRay = state.stage >= 3;

    paramsRoot.render(
      h(Fragment, null,
        h('div', { className: 'param-section' },
          h(Select, {
            label: '搭建演进步骤（8 步主线）',
            value: String(state.stage),
            onValueChange: selectPipelineStage,
            options: PIPELINE_STAGES.map((s) => ({ value: s.value, label: s.label })),
          }),
          h(SegmentedControl, {
            label: '快速跳转关键里程碑',
            value: nearestQuickStage(state.stage),
            onValueChange: selectPipelineStage,
            options: QUICK_STAGES,
          }),
          h('p', { className: 'param-note' }, currentStage.note),
        ),
        h('div', { className: 'param-grid' },
          isSingleRay && h(Slider, {
            key: 'rayAngle',
            label: '单射线探测角',
            min: 0,
            max: 360,
            step: 2,
            disabled: state.autoRotateRay,
            value: Math.round((((state.rayAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) * 180 / Math.PI),
            format: (v) => `${Math.round(v)}°`,
            onValueChange: (deg) => updateState({ rayAngle: (deg * Math.PI) / 180 }),
          }),
          usesMultiRay && h(Slider, {
            key: 'rays',
            label: '采样射线数 (u_rays)',
            min: 6,
            max: 64,
            step: 2,
            value: state.rays,
            format: (v) => `${Math.round(v)} 条`,
            onValueChange: (val) => updateState({ rays: val }),
          }),
          state.stage >= 1 && h(Slider, {
            key: 'range',
            label: '光照范围 (u_range)',
            min: 0.4,
            max: 2.0,
            step: 0.05,
            value: state.range,
            format: (v) => v.toFixed(2),
            onValueChange: (val) => updateState({ range: val }),
          }),
        ),
        (isSingleRay || state.stage === 5 || state.stage === 8) && h(Fragment, null,
          h('div', { className: 'param-divider' }),
          h('div', { className: 'param-toggles' },
            isSingleRay && h(Checkbox, {
              label: '慢速自动旋转单射线方向',
              description: '复现课件中 rd = vec2(cos(t*0.7), sin(t*0.7)) 逐角检查追灯与撞墙',
              checked: Boolean(state.autoRotateRay),
              onCheckedChange: (checked) => updateState({ autoRotateRay: checked }),
            }),
            state.stage === 5 && h(Checkbox, {
              label: '启用 safeRayOrigin 墙皮外推',
              description: '关闭后墙皮起点落在 dWall < 0.002 内会瞬间自遮挡归零变黑',
              checked: Boolean(state.safeOrigin),
              onCheckedChange: (checked) => updateState({ safeOrigin: checked }),
            }),
            state.stage === 8 && h(Checkbox, {
              label: '启用 ACES Filmic 色调映射',
              description: '关闭后回退直接截断与 1/1.45 伽马，高光区易过曝发白',
              checked: Boolean(state.aces),
              onCheckedChange: (checked) => updateState({ aces: checked }),
            }),
          ),
        ),
        renderPerfSection(),
      ),
    );
    return;
  }

  // Default preset: neon-gallery
  paramsRoot.render(
    h(Fragment, null,
      h('div', { className: 'param-section' },
        h(SegmentedControl, {
          label: '角度抖动策略',
          value: String(state.rightJitter),
          onValueChange: (val) => updateState({ rightJitter: Number(val) }),
          options: [
            { value: '2', label: 'IGN 交错梯度' },
            { value: '1', label: 'hash21' },
            { value: '0', label: '固定 0°' },
          ],
        }),
        h('p', { className: 'param-note' },
          '在默认 IGN + ACES 且未拖拽光球时，直接运行上游原字节 neon-gi.frag.glsl；降低射线数并切换抖动策略可即时看到扇叶条纹与雪花对比。',
        ),
      ),
      h('div', { className: 'param-grid' },
        h(Slider, {
          key: 'rays',
          label: '采样射线数 (u_rays)',
          min: 6,
          max: 64,
          step: 2,
          value: state.rays,
          format: (v) => `${Math.round(v)} 条`,
          onValueChange: (val) => updateState({ rays: val }),
        }),
        h(Slider, {
          key: 'range',
          label: '光照范围 (u_range)',
          min: 0.4,
          max: 2.0,
          step: 0.05,
          value: state.range,
          format: (v) => v.toFixed(2),
          onValueChange: (val) => updateState({ range: val }),
        }),
      ),
      h('div', { className: 'param-divider' }),
      h('div', { className: 'param-toggles' },
        h(Checkbox, {
          label: 'ACES Filmic 色调映射',
          description: '压回霓虹灯管高光过曝并保留暗部彩影饱和度',
          checked: Boolean(state.aces),
          onCheckedChange: (checked) => updateState({ aces: checked }),
        }),
        h(Checkbox, {
          label: '锁定手动拖拽的暖金光球',
          description: '在画布上按下拖拽即可移动暖金光球；取消勾选恢复自动轨迹巡游',
          checked: Boolean(state.pointerActive),
          onCheckedChange: (checked) => updateState({ pointerActive: checked }),
        }),
      ),
      renderPerfSection(),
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
  statusEl.textContent = `${message}；仍可在工具栏打开「查看完整 GLSL 源码」查阅全部 4 个着色器文件。`;
  renderToolbar();
}

function bindStagePointer() {
  const mapEventToWorld = (event) => {
    const rect = stageEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const uvX = (event.clientX - rect.left) / rect.width;
    const uvY = 1 - (event.clientY - rect.top) / rect.height;
    const aspect = rect.width / rect.height;
    return {
      x: (uvX * 2 - 1) * aspect,
      y: uvY * 2 - 1,
    };
  };

  stageEl.addEventListener('pointerdown', (event) => {
    if (!isStageDraggable()) return;
    const pt = mapEventToWorld(event);
    if (!pt) return;
    isDragging = true;
    stageEl.setPointerCapture?.(event.pointerId);
    updateState({
      pointerActive: true,
      pointerX: pt.x,
      pointerY: pt.y,
    });
  });

  stageEl.addEventListener('pointermove', (event) => {
    if (!isDragging || !isStageDraggable()) return;
    const pt = mapEventToWorld(event);
    if (!pt) return;
    state.pointerX = pt.x;
    state.pointerY = pt.y;
    state.pointerActive = true;
    renderOnce();
  });

  const endDrag = () => {
    isDragging = false;
  };
  stageEl.addEventListener('pointerup', endDrag);
  stageEl.addEventListener('pointercancel', endDrag);
}

function resizeCanvas() {
  if (!renderer) return;
  const rect = stageEl.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const tier = QUALITY_TIERS[perfPrefs.quality] || QUALITY_TIERS.balanced;
  const dpr = Math.min(window.devicePixelRatio || 1, tier.maxDpr);
  let w = Math.max(2, Math.floor(rect.width * dpr));
  let h = Math.max(2, Math.floor(rect.height * dpr));
  if (Number.isFinite(tier.maxPixels) && w * h > tier.maxPixels) {
    const scale = Math.sqrt(tier.maxPixels / (w * h));
    w = Math.max(2, Math.floor(w * scale));
    h = Math.max(2, Math.floor(h * scale));
  }
  renderer.resize(w, h);
  updateMetricsDisplay();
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

  demoConn =
    window.AtlasEmbedDemo?.connect({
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
      renderer = createNeonGiRenderer(canvasEl, loaded.sources);
    } catch (error) {
      showFallback(error?.message || 'WebGL2 初始化失败');
      return;
    }

    ready = true;
    stageEl.dataset.mode = 'gpu';
    fallbackEl.hidden = true;
    statusEl.textContent = '';
    resizeCanvas();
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
    reducedMotion.addEventListener('change', (ev) => {
      userPaused = ev.matches;
      syncPlayback();
    });
    window.addEventListener('pagehide', () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      renderer?.dispose();
    });
  })().catch((err) => {
    showFallback(err?.message || '初始化着色器失败');
  });

  if (window.AtlasMaterialLoading?.run) {
    window.AtlasMaterialLoading.run(startup);
  } else {
    await startup;
  }
}

boot();
