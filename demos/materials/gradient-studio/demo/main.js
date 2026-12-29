import { h, createRoot, useEffect, useRef, useState, Fragment, Button, Select, Layers, Pause, Play } from '../../../../site/runtime/material-shell.js';
import { materialFeedback } from '../../../../site/runtime/material-feedback.js';
import { Studio } from './studio.js';
import { paletteOptions } from './palettes.js';
import { cardLook, defaultPreset } from './presets.js';

const menus = [
  { value: 'texture', label: '纹理渐变总览', author: 'Sujin K' },
  { value: 'glass', label: '玻璃渐变总览', author: 'Areesha Fatima' },
  { value: 'studio', label: '工作台' },
];
const embed = window.AtlasEmbedDemo;
const loading = window.AtlasMaterialLoading;
const feedback = materialFeedback(document.querySelector('.copy-result'));

function readRoute() {
  const query = new URLSearchParams(location.search);
  const page = menus.find(item => item.value === query.get('demo'))?.value ?? menus[0].value;
  return { page, preset: query.get('preset') };
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function darkInk(color) {
  const [r, g, b] = [1, 3, 5].map(i => {
    const c = parseInt(color.slice(i, i + 2), 16) / 255;
    return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
  });
  return .2126 * r + .7152 * g + .0722 * b > .19;
}

function PreviewStrip({ group, works, colors, playing, setPlaying, enter }) {
  const stem = 'assets/' + group.value + '-preview';
  const video = useRef(null);
  const [visible, setVisible] = useState(false);
  const [file, setFile] = useState('');
  const [failed, setFailed] = useState(false);
  const active = visible && playing;

  useEffect(() => {
    let inView = false;
    const sync = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(video.current);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  // A single decoded timeline keeps all ten columns and the four color boundaries in sync.
  useEffect(() => {
    if (file) return () => URL.revokeObjectURL(file);
    if (!active || failed) return;
    const controller = new AbortController();
    const { signal } = controller;
    fetch(stem + '.mp4', { signal }).then(response => {
      if (!response.ok) throw new Error(response.statusText);
      return response.blob();
    }).then(blob => {
      if (!signal.aborted) setFile(URL.createObjectURL(blob.slice(0, blob.size, 'video/mp4')));
    }).catch(() => {
      if (!signal.aborted) setFailed(true);
    });
    return () => controller.abort();
  }, [active, failed, file, stem]);

  useEffect(() => {
    const el = video.current;
    if (!active || !file) return;
    el.play().catch(error => {
      if (error.name === 'NotAllowedError') setPlaying(false);
      else if (error.name !== 'AbortError') setFailed(true);
    });
    return () => el.pause();
  }, [active, file, setPlaying]);

  return h(Fragment, null,
    h('div', { className: 'prints', 'aria-label': group.label },
      h('div', { className: 'reel' },
        h('img', { className: 'poster', src: stem + '.jpg', alt: '', width: 1600, height: 880 }),
        h('video', {
          ref: video, src: file || undefined, muted: true, loop: true, playsInline: true, 'aria-hidden': true,
          onPlaying: e => { e.currentTarget.dataset.played = ''; }, onError: () => setFailed(true),
        }),
        works.map((work, index) => {
          const label = work.time || String(index + 1).padStart(2, '0');
          const swatches = work.colors ?? colors;
          const light = work.colors ? darkInk(swatches[0]) : work.paper;
          return h(Button, {
            key: work.id, variant: 'ghost', className: 'strip',
            'aria-label': label + ' ' + work.name + ' ' + work.zh + '，进入工作台',
            title: work.name + ' · ' + work.zh,
            onClick: () => enter('studio', work.id),
          }, h('span', { className: 'strip-content' },
            h('span', { className: light ? 'strip-title light' : 'strip-title' },
              h('strong', null, work.name), h('b', null, work.zh), h('span', null, label)),
            h('span', { className: 'strip-colors' }, swatches.map(hex =>
              h('span', { key: hex, className: darkInk(hex) ? 'ink' : '' }, hex)))));
        }))),
    failed && h('div', { className: 'preview-error', role: 'alert' }, '预览未能播放',
      h(Button, { variant: 'secondary', size: 'sm', onClick() {
        setFailed(false);
        setFile('');
        setPlaying(true);
      } }, '重试')));
}

function Overview({ group, works, colors, enter }) {
  const [playing, setPlaying] = useState(() => !reducedMotion.matches);
  useEffect(() => {
    const sync = () => setPlaying(!reducedMotion.matches);
    reducedMotion.addEventListener('change', sync);
    return () => reducedMotion.removeEventListener('change', sync);
  }, []);
  const label = playing ? '暂停预览' : '播放预览';
  const texture = group.value === 'texture';
  return h(Fragment, null,
    h('header', { className: 'material-toolbar preview-toolbar' },
      h('strong', null, group.author),
      h('div', { className: 'material-actions' },
        h(Button, { size: 'sm', variant: 'secondary', 'aria-label': label, title: label, onClick: () => setPlaying(!playing) },
          h(playing ? Pause : Play, { 'aria-hidden': true })),
        h(Button, { size: 'sm', variant: 'ghost', onClick: () => enter(texture ? 'glass' : 'texture') },
          texture ? '玻璃渐变' : '纹理渐变'),
        h(Button, { size: 'sm', onClick: () => enter('studio') }, h(Layers, { 'aria-hidden': true }), '工作台'))),
    h(PreviewStrip, { key: group.value, group, works, colors, playing, setPlaying, enter }));
}

function App({ groups, palettes, initial, programs, prompts, colors }) {
  const works = [...groups.texture, ...groups.glass];
  const [route, setRoute] = useState(initial);
  const current = useRef(initial);
  const bridge = useRef(null);
  const selected = works.find(item => item.id === route.preset);
  const group = menus.find(item => item.value === route.page);
  const [look, setLook] = useState(() => cardLook(selected, palettes));
  const [generation, reset] = useState(0);
  const [started, setStarted] = useState(initial.page === 'studio');

  function enter(page, preset, restoring = false) {
    if (!menus.some(item => item.value === page)) return false;
    const lastPage = current.current.page;
    const fromOtherGroup = lastPage !== 'studio' && !groups[lastPage].some(item => item.id === current.current.preset);
    const entry = !preset && page === 'studio' && fromOtherGroup ? defaultPreset[lastPage] : preset;
    const card = works.find(item => item.id === entry);
    if (card) {
      setLook(cardLook(card, palettes));
      reset(n => n + 1);
    }
    const next = { page, preset: card?.id ?? current.current.preset };
    current.current = next;
    setRoute(next);
    if (page === 'studio') {
      setStarted(true);
      if (embed.hosted) sessionStorage.setItem('gradient-studio.preset', next.preset);
    }
    if (page !== lastPage) window.scrollTo(0, 0);
    if (!restoring) bridge.current?.changed();
    return true;
  }

  useEffect(() => {
    bridge.current = embed.connect({
      read() {
        const { page, preset } = current.current;
        const href = embed.buildUrl(page, { preset: page === 'studio' ? preset : null });
        return { id: page, href };
      },
      select: ({ id, query }) => enter(query?.demo || id, query?.preset),
    });
    function restore() {
      const target = readRoute();
      enter(target.page, target.preset, true);
    }
    if (!embed.hosted) window.addEventListener('popstate', restore);
    return () => {
      bridge.current.dispose();
      window.removeEventListener('popstate', restore);
    };
  }, []);

  return h(Fragment, null,
    !embed.hosted && h('div', { className: 'standalone-nav' },
      h(Select, { label: '查看', options: menus, value: route.page, onValueChange: page => enter(page) })),
    route.page !== 'studio' && h(Overview, { group, works: groups[route.page], colors, enter }),
    started && h('div', { className: 'studio-view', hidden: route.page !== 'studio' },
      h(Studio, {
        groups, selected, look, setLook, generation, enter, active: route.page === 'studio',
        programs, palettes, prompts, feedback,
      })));
}

async function read(path) {
  const result = await fetch(path);
  if (!result.ok) throw new Error(path);
  return result.text();
}

async function start() {
  const [texture, glass, textureSource, glassSource, textureGuide, glassGuide] = await Promise.all([
    read('demo/texture.json').then(JSON.parse), read('demo/glass.json').then(JSON.parse),
    read('assets/gradient.frag'), read('demo/glass.frag'),
    read('assets/gradient-cheat-sheet.txt'), read('demo/glass-guide.txt'),
  ]);
  const groups = { texture: texture.works, glass: glass.works };
  const initial = readRoute();
  const saved = embed.hosted && initial.page === 'studio' && sessionStorage.getItem('gradient-studio.preset');
  const key = initial.preset || saved;
  initial.preset = [...groups.texture, ...groups.glass].find(item => item.id === key)?.id ?? defaultPreset.texture;
  if (initial.page !== 'studio') await loading.image('assets/' + initial.page + '-preview.jpg');
  createRoot(document.querySelector('main')).render(h(App, {
    initial, groups, colors: texture.colors, palettes: paletteOptions(glass.works),
    programs: { texture: textureSource, glass: glassSource },
    prompts: { texture: textureGuide, glass: glassGuide },
  }));
}

loading.run(start());
