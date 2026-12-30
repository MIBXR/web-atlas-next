import { h, createRoot, useEffect, useLayoutEffect, useRef, useState, Button, ChevronRight, SlidersHorizontal } from '../../../../site/runtime/material-shell.js';
import { cards } from './cards.js';
import { display, render } from './render.js';
import { Studio } from './studio.js';

const embed = window.AtlasEmbedDemo;
const initialCard = cards.find(c => c.id === 'hachures');
const preset = card => ({ card, ink: card.ink, scale: 1, strength: 1 });

function readRoute() {
  const query = new URLSearchParams(location.search);
  const card = cards.find(c => c.id === query.get('preset')) ?? initialCard;
  const ink = query.get('ink');
  const within = (key, min, max) => {
    const value = Number(query.get(key));
    return value >= min && value <= max ? value : 1;
  };
  const page = query.get('demo') === 'studio' ? 'studio' : 'gallery';
  return { page, card, ink: /^[a-f0-9]{6}$/i.test(ink) ? '#' + ink : card.ink,
    scale: within('scale', .55, 1.8), strength: within('strength', .35, 1.25), compare: query.get('compare') === '1' };
}

function locationFor({ page, card, ink, scale, strength, compare }) {
  const active = page === 'studio';
  return { id: page, href: embed.buildUrl(active ? page : null, {
    preset: active ? card.id : null,
    ink: active && ink !== card.ink ? ink.slice(1) : null,
    scale: active && scale !== 1 ? scale : null,
    strength: active && strength !== 1 ? strength : null,
    compare: active && compare ? 1 : null,
  }) };
}

function Gallery({ open, ready }) {
  const root = useRef(null);
  useLayoutEffect(() => {
    const canvases = [...root.current.querySelectorAll('canvas')];
    const pending = new Set();
    let frame;
    function draw(canvas) {
      const card = cards[Number(canvas.dataset.index)];
      const width = Math.round(canvas.clientWidth * devicePixelRatio);
      if (!width || (width === canvas.width && canvas.dataset.painted)) return;
      const sample = render(document.createElement('canvas'), card, {}, Math.max(816, width * 1.5));
      display(canvas, sample);
      canvas.dataset.painted = 'true';
    }
    function flush() {
      const start = performance.now();
      for (const canvas of pending) {
        pending.delete(canvas);
        draw(canvas);
        if (performance.now() - start > 14) break;
      }
      frame = pending.size ? requestAnimationFrame(flush) : 0;
    }
    function schedule(canvas) {
      pending.add(canvas);
      if (!frame) frame = requestAnimationFrame(flush);
    }
    const sizes = new ResizeObserver(entries => entries.forEach(({ target }) => schedule(target)));
    for (const canvas of canvases) {
      sizes.observe(canvas);
      const bounds = canvas.getBoundingClientRect();
      if (bounds.bottom > 0 && bounds.top < innerHeight) draw(canvas);
      else schedule(canvas);
    }
    ready();
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
    };
  }, []);

  return h('section', { ref: root, className: 'gallery', 'aria-label': '二十种画法' },
    !embed.hosted && h('div', { className: 'material-toolbar' },
      h('h1', null, '石头的 20 种画法'),
      h(Button, { size: 'sm', variant: 'secondary', onClick: () => open() }, h(SlidersHorizontal), '工作台')),
    h('div', { className: 'sheets' }, cards.map((card, index) =>
      h(Button, { className: 'sheet', key: card.id, variant: 'ghost', onClick: () => open(card),
        'aria-label': card.label + ' ' + card.zh + ' · ' + card.name, 'data-preset': card.id },
      h('span', { className: 'sheet-inner' },
        h('canvas', { 'data-index': index, 'aria-hidden': true }),
        h('span', { className: 'caption' }, card.zh, h(ChevronRight, { 'aria-hidden': true })))))));
}

function App({ ready }) {
  const [view, setView] = useState(readRoute);
  const [visited, setVisited] = useState(view.page === 'gallery');
  const state = useRef(view);
  const bridge = useRef(null);
  const scroll = useRef(0);
  const [upload, setUpload] = useState(null);
  useEffect(() => () => { if (upload) URL.revokeObjectURL(upload.url); }, [upload]);

  function update(patch, action = 'adjust') {
    const before = state.current;
    const next = { ...before, ...patch };
    if (next.page === 'gallery') setVisited(true);
    if (before.page === 'gallery' && next.page !== before.page) scroll.current = window.scrollY;
    state.current = next;
    setView(next);
    if (action === 'restore') return;
    if (!embed.hosted && action === 'adjust') history.replaceState(history.state, '', locationFor(next).href);
    else bridge.current?.changed();
  }

  function go(page, card) {
    if (card) setUpload(null);
    update(card ? { page, ...preset(card) } : { page }, 'navigate');
  }

  useLayoutEffect(() => {
    if (view.page === 'gallery') {
      window.scrollTo(0, scroll.current);
      if (scroll.current) document.querySelector('[data-preset="' + view.card.id + '"]')?.focus({ preventScroll: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [view.page]);

  useEffect(() => {
    bridge.current = embed.connect({
      read: () => locationFor(state.current),
      select: ({ id }) => {
        if (id !== 'gallery' && id !== 'studio') return false;
        go(id);
        return true;
      },
    });
    const restore = () => update(readRoute(), 'restore');
    if (!embed.hosted) window.addEventListener('popstate', restore);
    return () => {
      bridge.current.dispose();
      window.removeEventListener('popstate', restore);
    };
  }, []);

  return h('div', null,
    visited && h('div', { hidden: view.page !== 'gallery' },
      h(Gallery, { ready, open: card => go('studio', card) })),
    view.page === 'studio' && h(Studio, { view, update, select: card => update(preset(card)), back: () => go('gallery'),
      upload, setUpload, ready }));
}

async function start() {
  await document.fonts.load('465 58px StoneSans');
  await new Promise(ready => createRoot(document.querySelector('main')).render(h(App, { ready })));
}
window.AtlasMaterialLoading.run(start());
