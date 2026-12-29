import { h, createRoot, useEffect, useRef, useState, Fragment, Button, Select, Layers } from '../../../../site/runtime/material-shell.js';
import { materialFeedback } from '../../../../site/runtime/material-feedback.js';
import { Studio } from './studio.js';
import { paletteOptions } from './palettes.js';
import { cardLook } from './presets.js';

const menus = [
  { value: 'glass', label: '玻璃渐变总览', author: 'Areesha Fatima', preview: 'assets/glass.jpg' },
  { value: 'texture', label: '纹理渐变总览', author: 'Sujin K', preview: 'assets/texture.jpg' },
  { value: 'studio', label: '工作台' },
];
const embed = window.AtlasEmbedDemo;
const loading = window.AtlasMaterialLoading;
const feedback = materialFeedback(document.querySelector('.copy-result'));

function readRoute() {
  const query = new URLSearchParams(location.search);
  const page = menus.find(item => item.value === query.get('demo'))?.value ?? 'glass';
  return { page, preset: query.get('preset') };
}

function Overview({ group, works, enter }) {
  return h('div', { className: 'prints', 'aria-label': group.label },
    works.map((work, index) => {
      const label = work.time || String(index + 1).padStart(2, '0');
      return h(Button, {
        key: work.id, variant: 'ghost', className: 'strip',
        'aria-label': label + ' ' + work.name + ' ' + work.zh + '，进入工作台',
        title: work.name + ' · ' + work.zh,
        onClick: () => enter('studio', work.id),
      }, h('img', { alt: '', width: 744, height: 4096, src: group.preview,
        style: { objectPosition: (index * 100 / (works.length - 1)) + '% center' } }),
      h('span', { className: 'strip-label' }, label));
    }));
}

function App({ groups, palettes, initial, programs, prompts }) {
  const works = [...groups.glass, ...groups.texture];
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
    const entry = !preset && page === 'studio' && fromOtherGroup ? (lastPage === 'glass' ? 'reeded' : 'smoke') : preset;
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
    window.scrollTo(0, 0);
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
    route.page !== 'studio' && h(Fragment, null,
        h('header', { className: 'material-toolbar' },
          h('strong', null, group.author),
          h('div', { className: 'material-actions' },
            h(Button, { size: 'sm', variant: 'ghost', onClick: () => enter(route.page === 'glass' ? 'texture' : 'glass') },
              route.page === 'glass' ? '纹理渐变' : '玻璃渐变'),
            h(Button, { size: 'sm', onClick: () => enter('studio') }, h(Layers, { 'aria-hidden': true }), '工作台'))),
        h(Overview, { group, works: groups[route.page], enter })),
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
  const [glass, texture, glassSource, textureSource, glassGuide, textureGuide] = await Promise.all([
    read('demo/glass.json').then(JSON.parse), read('demo/texture.json').then(JSON.parse),
    read('demo/glass.frag'), read('assets/gradient.frag'),
    read('demo/glass-guide.txt'), read('assets/gradient-cheat-sheet.txt'),
  ]);
  const groups = { glass: glass.works, texture: texture.works };
  const initial = readRoute();
  const saved = embed.hosted && initial.page === 'studio' && sessionStorage.getItem('gradient-studio.preset');
  const key = initial.preset || saved;
  initial.preset = [...groups.glass, ...groups.texture].find(item => item.id === key)?.id ?? 'smoke';
  if (initial.page !== 'studio') await loading.image(menus.find(item => item.value === initial.page).preview);
  createRoot(document.querySelector('main')).render(h(App, {
    initial, groups, palettes: paletteOptions(glass.works),
    programs: { glass: glassSource, texture: textureSource },
    prompts: { glass: glassGuide, texture: textureGuide },
  }));
}

loading.run(start());
