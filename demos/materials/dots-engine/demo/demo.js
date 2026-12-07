import { createElement, createRoot, DotMatrix } from '../vendor/dots-engine@2026-12-01/dist/dot-matrix.js';
import { examples } from './examples-data.js';

const upstream = 'https://dotsengine.dev';
const themeKey = 'dots-engine:theme';
const themeToggle = document.querySelector('.theme-toggle');
const filters = document.querySelector('.filters');
const radios = Array.from(filters.querySelectorAll('input'));
const gallery = document.querySelector('#gallery');
const counts = document.querySelector('#counts');
const template = document.querySelector('#example-card');
const copyFeedback = document.querySelector('#copy-feedback');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const themeApi = window.AtlasEmbedTheme;
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const dark = theme === 'dark';
  themeToggle.setAttribute('aria-pressed', String(dark));
  themeToggle.setAttribute('aria-label', dark ? 'Light mode' : 'Dark mode');
  themeToggle.title = dark ? 'Light mode' : 'Dark mode';
}

if (themeApi) {
  setTheme(themeApi.theme);
  themeApi.subscribe(setTheme);
} else {
  setTheme(sessionStorage.getItem(themeKey) === 'dark' ? 'dark' : 'light');
}
themeToggle.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  if (themeApi) {
    themeApi.setManual(theme);
  } else {
    setTheme(theme);
    sessionStorage.setItem(themeKey, theme);
  }
});

async function copyCommand(code) {
  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(code.textContent);
      return true;
    } catch {
      // The synchronous fallback works when embedded clipboard permission is denied.
    }
  }
  const selection = getSelection();
  const range = document.createRange();
  range.selectNodeContents(code);
  selection.removeAllRanges();
  selection.addRange(range);
  const copied = document.execCommand('copy');
  selection.removeAllRanges();
  return copied;
}

function makeCard(example) {
  const { slug, title, lattice, dot } = example;
  const element = template.content.firstElementChild.cloneNode(true);
  const preview = element.querySelector('.example-preview');
  const playground = element.querySelector('.playground');
  const code = element.querySelector('code');
  const copy = element.querySelector('.copy');
  element.dataset.example = slug;
  element.querySelector('h2').textContent = title.split(' · ')[0];
  element.querySelector('.example-label p').textContent = `${lattice} · ${dot}`;
  playground.href = `${upstream}/playground?example=${slug}`;
  playground.setAttribute('aria-label', `Open ${title} in the playground (new tab)`);
  code.textContent = `npx shadcn@latest add ${upstream}/r/${slug}.json`;
  code.setAttribute('aria-label', `Install command for ${title}`);

  let feedbackTimer;
  copy.addEventListener('click', async () => {
    if (!await copyCommand(code)) return;
    copyFeedback.textContent = 'Copied';
    copy.dataset.copied = '';
    copy.title = 'Copied';
    clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => {
      delete copy.dataset.copied;
      copy.title = 'Copy install command';
      copyFeedback.textContent = '';
    }, 1600);
  });

  return { ...example, element, preview };
}

const cards = examples.map(makeCard);
const cardsByPreview = new Map(cards.map(card => [card.preview, card]));
const nearby = new Set();

function paint(card, near) {
  if (!card.root && !near) return;
  const state = near && !reducedMotion.matches ? 'running' : 'paused';
  if (card.state === state) return;
  card.root ??= createRoot(card.preview);
  card.state = state;
  card.root.render(createElement(DotMatrix, {
    'aria-label': card.title,
    pattern: card.pattern,
    lattice: card.lattice,
    size: card.lattice === 'capsule' || card.lattice === 'bar' ? 44 : 72,
    look: { dot: card.dot },
    color: card.color,
    value: card.value,
    state,
  }));
}

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.target.isConnected) continue;
    const card = cardsByPreview.get(entry.target);
    if (entry.isIntersecting) nearby.add(card);
    else nearby.delete(card);
    paint(card, entry.isIntersecting);
  }
}, { rootMargin: '200px 0px' });

reducedMotion.addEventListener('change', () => {
  for (const card of nearby) paint(card, true);
});

let currentKind = 'all';

function validKind(raw) {
  const normalized = String(raw ?? '').trim().toLowerCase();
  return radios.some(radio => radio.value === normalized) ? normalized : null;
}

function renderKind(kind) {
  currentKind = kind;
  const visible = kind === 'all' ? cards : cards.filter(card => card.kind === kind);
  for (const radio of radios) radio.checked = radio.value === kind;
  const patterns = new Set(visible.map(card => card.pattern)).size;
  const layouts = new Set(visible.map(card => card.lattice)).size;
  counts.textContent = `${visible.length} examples · ${patterns} patterns · ${layouts} layouts`;

  observer.disconnect();
  for (const card of nearby) paint(card, false);
  nearby.clear();
  gallery.replaceChildren(...visible.map(card => card.element));
  for (const card of visible) observer.observe(card.preview);
}

function updateStandaloneUrl(kind) {
  const url = new URL(location.href);
  url.searchParams.set('demo', kind);
  history.replaceState(history.state, '', url);
}

const query = new URLSearchParams(location.search);
const initialKind = validKind(query.get('demo') ?? query.get('kind')) ?? 'all';
renderKind(initialKind);

const demoConn = window.AtlasEmbedDemo?.connect({
  read: () => ({ id: currentKind, href: `index.html?demo=${encodeURIComponent(currentKind)}` }),
  select(target) {
    const next = validKind(target.query?.demo ?? target.query?.kind ?? target.id);
    if (!next) return false;
    renderKind(next);
    return true;
  },
});

filters.addEventListener('change', event => {
  const kind = validKind(event.target.value);
  if (!kind) return;
  renderKind(kind);
  if (demoConn) demoConn.changed();
  else updateStandaloneUrl(kind);
});
