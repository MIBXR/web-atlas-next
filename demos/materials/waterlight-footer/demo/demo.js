import {
  h,
  createRoot,
  useState,
  Button,
  Select,
  Slider,
  SegmentedControl,
  Checkbox,
  SearchField,
  Dialog,
  DialogTrigger,
  DialogContent,
  CodeBlock,
  CodeXml,
  Play,
  Pause,
  RotateCcw,
  Copy,
  Check,
} from '../../../../site/runtime/material-shell.js';

import { recipe, edits } from './scenes/forward/recipes.js';

const $ = (selector) => document.querySelector(selector);
const stage = $('#stage');
const frame = $('#scene-frame');
const forward = $('#forward-frame');
const frames = [frame, forward];
const video = $('video');
const astralNav = $('#astral-nav');
const forwardNav = astralNav.cloneNode(true);
forwardNav.removeAttribute('id');
$('#world').append(forwardNav);
const hint = $('#stage-hint');
const toolbar = createRoot($('#toolbar'));
const params = createRoot($('#parameters'));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const query = new URLSearchParams(location.search);

const daylight = {
  author: 'Putri Karunia',
  files: ['drawing.js', 'water.js', 'daylight.js', 'index.html'],
};
const SCENES = {
  'daylight-rays': { ...daylight, look: 'rays', label: 'Daylight · 光柱' },
  'daylight-bloom': { ...daylight, look: 'bloom', label: 'Daylight · 柔光' },
  'daylight-mist': { ...daylight, look: 'mist', label: 'Daylight · 水彩' },
  astralight: {
    look: 'astralight',
    label: 'Astralight · 星海',
    author: 'Murasaki 紫',
    astral: true,
    files: ['lettering.js', 'sea.js', 'lights.js', 'main.js', 'index.html'],
  },
  'daylight-pond': { look: 'pond', label: 'Daylight · 荷花与鱼', author: 'Putri Karunia', recording: true },
  lagoon: { look: 'lagoon', label: 'Lagoon · 绿松石浅滩' },
  nocturne: { look: 'nocturne', label: 'Nocturne · 暮色狭谷' },
};

const options = (entries) => Object.entries(entries).map(([value, label]) => ({ value, label }));
const views = Object.entries(SCENES).map(([value, meta]) => ({ value, label: meta.label }));
const wordOptions = [
  'Daylight',
  'Astralight',
  'Lagoon',
  'Nocturne',
  'Waterlight',
  'Lunagraph',
  'Web Atlas',
].map((value) => ({ value, label: value }));
const capture = query.get('capture') === 'canvas';
const editText = {
  quiet: '鱼照常游，水慢一半，右边透一点暖光。',
  sun: '只把光源移到右侧，保留镜头与岸石。',
  calm: '让水面慢下来，岩面反光的节奏保持不变。',
  brand: '换成 Estuary，缩小字标，向左上方移动。',
  lens: '镜头再开阔一点，潜深一些。',
  rich: '让高光更亮，保留岩石形状。',
  clear: '去掉岸草与浮叶，露出两岸轮廓。',
  cosmos: '转动星带，放慢云层，让星尘更亮，流星更淡。',
  golden: '把太阳移向右侧，换成青绿色的水和暖色侧光。',
};
function commands(meta) {
  if (meta.astral) return ['cosmos', 'brand'];
  if (meta.recording) return ['quiet', 'clear', 'sun', 'calm', 'brand', 'rich', 'lens'];
  if (meta.files) return ['sun', 'calm', 'brand', 'rich', 'lens'];
  return ['golden', 'calm', 'brand', 'rich', 'clear'];
}
function modes(meta) {
  if (meta.files)
    return options({ triple: '三路对照', pair: '双栏', code: '单看', edit: '改稿', original: '原作' });
  if (meta.recording) return options({ pair: '录屏对照', code: '单看', edit: '改稿', original: '完整录屏' });
  return options({ code: '单看', edit: '改稿' });
}

function defaults(id, url = new URLSearchParams()) {
  const meta = SCENES[id];
  const allowed = modes(meta);
  const mode = capture ? 'code' : (allowed.find((m) => m.value === url.get('mode'))?.value ?? allowed[0].value);
  const base = recipe(meta.look);
  const choices = ['original', 'channel', 'open'];
  if (meta.files && !meta.astral) choices.push('bay');
  const composition = choices.includes(url.get('composition')) ? url.get('composition') : base.composition;
  const c = recipe(meta.look, { composition });
  const requests = commands(meta);
  return {
    id,
    mode,
    composition,
    route: meta.files && url.get('route') === 'reverse' ? 'reverse' : 'forward',
    phase: ['1', '2', '3', '4'].includes(url.get('phase')) ? url.get('phase') : '4',
    edit: requests.includes(url.get('edit')) ? url.get('edit') : requests[0],
    frame:
      !capture && mode === 'code' && (url.get('frame') === 'wide' || (!url.has('frame') && !meta.author))
        ? 'wide'
        : 'poster',
    preset: c.word,
    customWord: '',
    nav: c.nav,
    line: c.line,
    waves: c.waves,
    light: c.light,
    ink: c.ink,
    angle: c.angle,
    pitch: c.pitch,
    sun: c.sun,
    brush: c.brush,
    speed: 1,
    quality: 'high',
    fps: '60',
  };
}

const state = defaults(views.find((v) => v.value === query.get('demo'))?.value ?? views[0].value, query);
let time = Number(query.get('t') ?? 0);
let paused = reduced.matches || query.get('paused') === '1';
let visible = false;
let raf = 0;
let lastTs = 0;
let lastDrawTs = 0;

let pointer = [0, 0];
const sourceCache = new Map();

createRoot($('#retry')).render(h(Button, { size: 'sm', onClick: loadSceneFrames }, '重新加载场景'));

if (capture) document.body.classList.add('capture');

function activeWord() {
  return state.customWord.trim() || state.preset;
}

const hasVideo = () => !$('#reference').hidden;
const duration = () => (SCENES[state.id].recording ? 64.195 : 10);
function activeFrames() {
  return frames.filter((item) => !item.closest('#live, #forward').hidden);
}

function pushSceneConfig() {
  const meta = SCENES[state.id];
  const { nav, line, waves, light, ink, quality, phase, composition, angle, pitch, sun, brush } = state;
  const common = { word: activeWord(), nav, line, waves, light, ink, quality, pointer };
  const original =
    state.mode === 'edit'
      ? recipe(meta.look, { quality })
      : recipe(meta.look, { ...common, phase, composition, angle, pitch, sun, brush });
  for (const item of activeFrames()) {
    const cfg = item === frame && state.mode !== 'edit' ? common : original;
    const change = state.mode === 'edit' && item === forward ? edits[state.edit] : {};
    item.contentWindow.__remake?.setConfig({ ...cfg, ...change });
  }
}

function pushSceneTime() {
  for (const item of activeFrames()) item.contentWindow.__remake?.setTime(time);
}

function followVideo() {
  if (!video.duration || video.seeking) return;
  time = video.currentTime;
}

function tick(now) {
  const dt = Math.min(0.1, Math.max(0, (now - lastTs) * 0.001));
  lastTs = now;
  if (hasVideo()) {
    followVideo();
  } else {
    time += dt * state.speed;
    if (SCENES[state.id].files) time %= 10;
  }
  const interval = state.fps === '30' ? 32 : 0;
  if (!interval || now - lastDrawTs >= interval) {
    lastDrawTs = now;
    pushSceneTime();
  }
  raf = requestAnimationFrame(tick);
}

function syncPlayback() {
  cancelAnimationFrame(raf);
  const running = !paused && visible && !document.hidden;
  if (running && state.mode !== 'original') {
    lastTs = performance.now();
    lastDrawTs = 0;
    raf = requestAnimationFrame(tick);
  }
  if (running && hasVideo()) {
    if (video.paused) {
      video.play().catch((error) => {
        if (error.name !== 'AbortError') console.warn(error);
      });
    }
  } else {
    if (hasVideo() && !video.paused) followVideo();
    video.pause();
    pushSceneTime();
  }
}

function fitHeader() {
  const header = $('#masthead');
  if (video.videoHeight !== 1018) {
    header.hidden = true;
    return;
  }
  const strip = document.createElement('canvas');
  strip.width = 720;
  strip.height = 176;
  strip.getContext('2d').drawImage(video, 0, 0);
  header.src = strip.toDataURL();
  header.hidden = false;
}

function alignVideo() {
  video.playbackRate = state.speed;
  if (hasVideo() && video.duration) {
    time = ((time % video.duration) + video.duration) % video.duration;
    video.currentTime = time;
  }
}

function loadSceneFrames() {
  const { look } = SCENES[state.id];
  $('#stage-fallback').hidden = true;
  for (const item of activeFrames()) {
    const page = item === forward || state.mode === 'edit' ? 'forward' : state.id;
    const src = `demo/scenes/${page}/index.html?look=${look}&paused=1`;
    if (item.dataset.src === src && item.dataset.failed !== 'true') continue;
    item.dataset.src = src;
    item.contentWindow.location.replace(src);
  }
}

function loadVideoSource(id) {
  const src = `demo/media/${id}.mp4`;
  if (video.dataset.scene !== id) {
    video.dataset.scene = id;
    $('#masthead').hidden = true;
    video.pause();
    video.preload = 'auto';
    video.src = src;
  } else {
    alignVideo();
  }
}

const stages = {
  day: ['三维光照', '色阶分明暗', '笔触与配色', '冷色描线'],
  sky: ['星云与水面', '星河色带', '水波与笔触', '星尘与流星'],
};
const guidance = {
  day: [
    '转动视角，观察近石与远岸的遮挡。',
    '移动太阳，观察岩面受光分成几档。',
    '改变笔触半径，观察碎光如何合成色块。',
    '调整墨线，观察水纹与岩岸交界。',
  ],
  sky: [
    '转动视角，观察水面与远处星云的视差。',
    '沿深蓝暗部寻找粉紫云带和青色亮弧。',
    '调整笔触半径，观察水纹和星云边缘。',
    '留意四芒星穿过字标后拖出的冷白光尾。',
  ],
};

function layout() {
  const meta = SCENES[state.id];
  const triple = state.mode === 'triple';
  const editing = state.mode === 'edit';
  const compare = triple || state.mode === 'pair' || editing;
  $('#pair').classList.toggle('wide', state.frame === 'wide' && state.mode === 'code');
  $('#pair').classList.toggle('paired', compare);
  $('#pair').classList.toggle('triple', triple);
  $('#pair').classList.toggle('recording', Boolean(meta.recording) && !editing);
  $('#pair').classList.toggle('full-film', Boolean(meta.recording) && state.mode === 'original');
  $('#live').hidden = !(editing || triple || (state.mode !== 'original' && state.route === 'reverse'));
  $('#forward').hidden = !(editing || triple || (state.mode !== 'original' && state.route === 'forward'));
  $('#reference').hidden = editing || state.mode === 'code';
  for (const label of document.querySelectorAll('#pair > div > span')) label.hidden = !compare;
  $('#reference > span').textContent = (meta.recording ? '作者录屏' : '原作') + ' · ' + meta.author;
  $('#live > span').textContent = editing ? '改稿前' : '反向复刻';
  frame.title = editing ? '正向制作原稿' : '反向复刻';
  $('#forward > span').textContent = editing
    ? '改稿后'
    : '正向制作 · ' + stages[meta.astral ? 'sky' : 'day'][state.phase - 1];
  video.classList.toggle('astral', Boolean(meta.astral));
  astralNav.hidden = forwardNav.hidden = !(meta.astral && !editing && state.nav && !capture);
  const note = guidance[meta.astral ? 'sky' : 'day'][state.phase - 1];
  if (editing) hint.textContent = '“' + editText[state.edit] + '”';
  else if (meta.recording && compare)
    hint.textContent = '左侧取自作者的操作录屏，机位随演示变化。选择「完整录屏」查看参数面板。';
  else if ($('#forward').hidden) hint.textContent = '划过水面可微调波光。单看时可切换宽幅页脚。';
  else
    hint.textContent =
      note + (meta.astral ? ' 星河制作方法由本库推演。' : !meta.author ? ' 本库原创迁移场景。' : '');
}

async function loadSceneSources(id) {
  if (sourceCache.has(id)) return sourceCache.get(id);
  const files = [
    ...[
      'recipes.js',
      'main.js',
      'world.js',
      'rocks.js',
      'banks.js',
      'life.js',
      'shaders.js',
      'galaxy.js',
      'type.js',
      'index.html',
    ].map((file) => 'forward/' + file),
    ...(SCENES[id].files ?? []).map((file) => id + '/' + file),
  ];
  const loaded = await Promise.all(
    files.map(async (name) => {
      const res = await fetch(`demo/scenes/${name}`);
      return { name, code: await res.text() };
    }),
  );
  sourceCache.set(id, loaded);
  return loaded;
}

function iconButton(label, Icon, props = {}) {
  return h(
    Button,
    {
      variant: 'secondary',
      size: 'sm',
      title: label,
      'aria-label': label,
      ...props,
    },
    h(Icon, { size: 15, 'aria-hidden': 'true' }),
  );
}

function SourceModal({ sceneId }) {
  const [files, setFiles] = useState([]);
  const [selected, setSelected] = useState('forward/recipes.js');
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const openChanged = async (open) => {
    if (!open) return;
    const loaded = await loadSceneSources(sceneId);
    setFiles(loaded);
    setSelected(loaded[0]?.name ?? '');
  };

  const current = files.find((f) => f.name === selected) ?? files[0];
  const copyCode = async () => {
    if (!current) return;
    try {
      await navigator.clipboard.writeText(current.code);
      setCopyError(false);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopyError(true);
    }
  };

  return h(
    Dialog,
    { onOpenChange: openChanged },
    h(DialogTrigger, { asChild: true }, iconButton('查看场景源码', CodeXml)),
    h(
      DialogContent,
      { title: `${SCENES[sceneId].label} · 场景源码`, maxWidth: 780 },
      h(
        'div',
        { className: 'source' },
        h(Select, {
          label: '源码文件',
          value: current?.name ?? selected,
          options: (files.length ? files : [{ name: selected }]).map((f) => ({
            value: f.name,
            label: `${f.name.startsWith('forward/') ? '正向' : '反向'} · ${f.name}`,
          })),
          onValueChange: (value) => {
            setSelected(value);
            setCopied(false);
          },
        }),
        h(
          Button,
          { variant: 'outline', size: 'sm', onClick: copyCode },
          h(copied ? Check : Copy, { size: 14 }),
          copied ? '已复制' : '复制当前文件',
        ),
        copyError && h('p', { role: 'status' }, '剪贴板不可用，请在下方选取并复制源码。'),
        h(CodeBlock, {
          code: current?.code ?? '正在读取纯代码源码…',
          language: (current?.name ?? '').endsWith('.html') ? 'html' : 'javascript',
        }),
      ),
    ),
  );
}

function currentDemo() {
  const { id, mode, route, frame, phase, composition } = state;
  const args = new URLSearchParams({ demo: id, mode, route, frame, phase, composition });
  if (mode === 'edit') args.set('edit', state.edit);
  if (paused) {
    args.set('paused', '1');
    args.set('t', time.toFixed(3));
  }
  if (query.has('theme')) args.set('theme', query.get('theme'));
  return { id, href: 'index.html?' + args, title: SCENES[id].label };
}

function update(patch) {
  if ('mode' in patch && hasVideo() && !paused) followVideo();
  if ('composition' in patch) {
    const c = recipe(SCENES[state.id].look, patch);
    Object.assign(state, { sun: c.sun, brush: c.brush, ink: c.ink });
  }
  Object.assign(state, patch);
  if (state.mode !== 'code') state.frame = 'poster';
  if ('mode' in patch || 'route' in patch || 'frame' in patch) {
    layout();
    loadSceneFrames();
    connection.report(currentDemo());
  } else if ('phase' in patch || 'composition' in patch || 'edit' in patch) {
    layout();
    connection.report(currentDemo());
  }
  pushSceneConfig();
  renderControls();
  if (hasVideo() && 'mode' in patch) {
    loadVideoSource(state.id);
  }
  if ('speed' in patch) video.playbackRate = state.speed;
  syncPlayback();
}

function resetScene() {
  const mode = state.mode;
  const frameMode = state.frame;
  Object.assign(state, defaults(state.id), {
    mode,
    route: state.route,
    frame: mode === 'code' ? frameMode : 'poster',
  });
  pointer = [0, 0];
  time = 0;
  layout();
  connection.report(currentDemo());
  pushSceneConfig();
  alignVideo();
  pushSceneTime();
  renderControls();
  syncPlayback();
}

function select(id, notify = true, url = new URLSearchParams()) {
  const next = defaults(id, url);
  const sameViews = modes(SCENES[state.id])[0].value === modes(SCENES[id])[0].value;
  if (!url.has('mode') && notify && (state.mode === 'edit' || sameViews)) next.mode = state.mode;
  if (!url.has('frame') && next.mode === 'code' && state.mode === 'code' && notify) next.frame = state.frame;
  if (!url.has('route') && notify && SCENES[id].files) next.route = state.route;
  next.quality = state.quality;
  next.fps = state.fps;
  Object.assign(state, next);
  pointer = [0, 0];
  time = Number(url.get('t') ?? 0);
  if (url.has('paused')) paused = url.get('paused') === '1';
  layout();
  loadSceneFrames();
  if (hasVideo()) loadVideoSource(state.id);
  pushSceneConfig();
  renderControls();
  syncPlayback();
  if (notify) connection.report(currentDemo());
}

function renderToolbar() {
  const scenePicker = h(
    'div',
    { className: 'material-choice', key: 'choice' },
    h(Select, { label: '场景视图', value: state.id, options: views, onValueChange: (id) => select(id) }),
  );

  toolbar.render([
    scenePicker,
    h(
      'div',
      { className: 'material-actions', key: 'actions' },
      iconButton(paused ? '继续播放' : '暂停播放', paused ? Play : Pause, {
        onClick: () => {
          paused = !paused;
          syncPlayback();
          renderControls();
        },
      }),
      h(SegmentedControl, {
        label: '对照视图',
        value: state.mode,
        options: modes(SCENES[state.id]),
        onValueChange: (mode) => update({ mode }),
      }),
      h(SourceModal, { sceneId: state.id, key: `src-${state.id}` }),
      iconButton('重置当前场景参数', RotateCcw, { onClick: resetScene }),
    ),
  ]);
}

function renderParams() {
  const group = (key, ...children) => h('section', { className: 'group', key }, ...children);
  const segment = (key, label, items) =>
    h(SegmentedControl, {
      label,
      value: state[key],
      options: options(items),
      onValueChange: (value) => update({ [key]: value }),
    });
  const slider = (key, label, min, max, step) =>
    h(Slider, {
      label,
      min,
      max,
      step,
      value: state[key],
      format: (v) => v.toFixed(2),
      onValueChange: (value) => update({ [key]: value }),
    });

  const meta = SCENES[state.id];
  const sky = meta.astral;
  const editing = state.mode === 'edit';
  const names = stages[sky ? 'sky' : 'day'];
  const seek = (value) => {
    time = value;
    alignVideo();
    pushSceneTime();
    renderParams();
  };
  const playback = group(
    'playback',
    paused &&
      h(Slider, {
        label: '同步时间',
        min: 0,
        max: duration() - 1 / 60,
        step: 1 / 60,
        value: time % duration(),
        format: (v) => v.toFixed(2) + ' s',
        onValueChange: seek,
      }),
    slider('speed', '动画流速', 0.25, 2, 0.05),
  );
  if (state.mode === 'original') {
    params.render([
      playback,
      meta.recording &&
        group(
          'timestamps',
          h(
            'div',
            { className: 'timestamps' },
            ...[
              ['花与游鱼', 2],
              ['相机深度', 12],
              ['俯仰', 27],
              ['太阳方位', 52],
            ].map(([text, seconds]) =>
              h(
                Button,
                {
                  key: text,
                  variant: 'secondary',
                  size: 'sm',
                  onClick: () => {
                    paused = true;
                    syncPlayback();
                    seek(seconds);
                    renderToolbar();
                  },
                },
                text + ' · ' + seconds + 's',
              ),
            ),
          ),
        ),
    ]);
    return;
  }
  const landscapes = sky
    ? { original: '星河 · 原构图', channel: '斜向星带', open: '远眺星云' }
    : {
        original: meta.files ? '光水 · 原构图' : '双岸浅湾',
        ...(meta.files && { bay: '双岸浅湾 · 独立布景' }),
        channel: '狭谷水道',
        open: '开阔浅滩',
      };
  const paramsForEdit = commands(meta).map((value) => ({
    value,
    label: {
      sun: '右侧来光',
      calm: '减缓水面',
      brand: '更换字标',
      lens: '拓宽镜头',
      rich: '点亮水光',
      clear: '移除植被',
      cosmos: '斜向星带',
      quiet: '暖光静水',
      golden: '暖色侧光',
    }[value],
  }));
  const forwardVisible = !$('#forward').hidden;
  params.render([
    meta.files &&
      !editing &&
      state.mode !== 'triple' &&
      group('route', segment('route', '制作路线', { reverse: '反向复刻', forward: '正向制作' })),
    editing &&
      group(
        'edit',
        h(Select, {
          label: '改稿指令',
          value: state.edit,
          options: paramsForEdit,
          onValueChange: (edit) => update({ edit }),
        }),
        h('p', { className: 'description' }, '两边共用时间，右侧只改变指令涉及的参数。'),
      ),
    forwardVisible &&
      !editing &&
      group(
        'process',
        h('span', { className: 'phase-title' }, '正向制作 · ' + names[state.phase - 1]),
        segment(
          'phase',
          '正向制作阶段',
          sky ? { 1: '空间', 2: '色带', 3: '笔触', 4: '流星' } : { 1: '光照', 2: '色阶', 3: '笔触', 4: '描线' },
        ),
        h(Select, {
          label: '场景迁移',
          value: state.composition,
          options: options(landscapes),
          onValueChange: (composition) => update({ composition }),
        }),
      ),
    state.mode === 'code' && group('frame', segment('frame', '画幅比例', { poster: '竖幅', wide: '宽幅页脚' })),
    playback,
    !editing &&
      group(
        'brand',
        h(Select, {
          label: '字标示例',
          value: state.preset,
          options: wordOptions,
          onValueChange: (preset) => update({ preset, customWord: '' }),
        }),
        h(SearchField, {
          label: '自定义字标',
          placeholder: '输入英文品牌字标',
          value: state.customWord,
          onValueChange: (customWord) => update({ customWord }),
        }),
        h(Checkbox, {
          label: '显示页脚导航',
          checked: state.nav,
          onCheckedChange: (checked) => update({ nav: checked === true }),
        }),
      ),
    !editing &&
      group(
        'tune',
        h(
          'details',
          null,
          h('summary', null, '调节画面'),
          h(
            'div',
            { className: 'tuning' },
            forwardVisible && slider('angle', '环绕角度', -12, 12, 0.5),
            forwardVisible && slider('pitch', '俯仰角度', -6, 6, 0.25),
            forwardVisible && slider('sun', sky ? '星光方位' : '太阳方位', -0.65, 0.65, 0.01),
            forwardVisible && slider('brush', '笔触半径', 0, 3, 0.05),
            slider('line', '浸水线高度', 0.35, 0.55, 0.01),
            slider('waves', '波浪起伏', 0.3, 1.8, 0.02),
            slider('light', sky ? '星尘与流星' : '光束与星芒', 0.2, 1.8, 0.02),
            slider('ink', '赛璐珞墨线', 0, 1.6, 0.02),
          ),
        ),
      ),
    group(
      'render',
      segment('quality', '渲染清晰度', { standard: '标准', high: '高清' }),
      segment('fps', '目标帧率', { 30: '30 FPS', 60: '60 FPS' }),
    ),
  ]);
}

function renderControls() {
  renderToolbar();
  renderParams();
}

function attachIframePointer(frame) {
  const win = frame.contentWindow;
  if (!win) return;
  win.addEventListener(
    'pointermove',
    (event) => {
      const w = win.innerWidth || 1;
      const h = win.innerHeight || 1;
      pointer = [
        Math.max(-1, Math.min(1, (event.clientX / w) * 2 - 1)),
        Math.max(-1, Math.min(1, (event.clientY / h) * 2 - 1)),
      ];
      pushSceneConfig();
    },
    { passive: true },
  );
  win.addEventListener(
    'pointerleave',
    () => {
      pointer = [0, 0];
      pushSceneConfig();
    },
    { passive: true },
  );
}

const connection = window.AtlasEmbedDemo.connect({
  read: currentDemo,
  select({ id, query: q }) {
    const view = q?.demo ?? id;
    if (!SCENES[view]) return false;
    select(view, false, new URLSearchParams(q));
    return true;
  },
});

window.addEventListener('popstate', () => {
  const url = new URLSearchParams(location.search);
  select(views.find((v) => v.value === url.get('demo'))?.value ?? views[0].value, false, url);
});

for (const item of frames) {
  item.addEventListener('load', () => {
    if (!item.dataset.src || item.contentWindow.location.href === 'about:blank') return;
    const failed = !item.contentWindow.__remake;
    item.dataset.failed = String(failed);
    $('#stage-fallback').hidden = !activeFrames().some((el) => el.dataset.failed === 'true');
    if (failed) return;
    attachIframePointer(item);
    pushSceneConfig();
    pushSceneTime();
  });
}

video.addEventListener('loadedmetadata', alignVideo);
video.addEventListener('loadeddata', fitHeader);

reduced.addEventListener('change', (event) => {
  if (event.matches) {
    paused = true;
    syncPlayback();
    renderControls();
  }
});
document.addEventListener('visibilitychange', syncPlayback);

async function boot() {
  layout();
  renderControls();
  const ready = activeFrames().map(
    (item) => new Promise((resolve) => item.addEventListener('load', resolve, { once: true })),
  );
  loadSceneFrames();
  if (hasVideo()) loadVideoSource(state.id);
  await Promise.all(ready);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  }).observe(stage);
  pushSceneConfig();
  pushSceneTime();
}

window.AtlasMaterialLoading.run(boot());
