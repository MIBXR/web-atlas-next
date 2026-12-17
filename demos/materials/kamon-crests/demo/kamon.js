import { MANIFEST, MOTIF_FAMILIES, manifest, variantsOf } from '../vendor/@johnmorrisdotca/kamon-crests@1.17.0/dist/manifest.js';
import { crest, crestSteps } from '../vendor/@johnmorrisdotca/kamon-crests@1.17.0/dist/load.js';
import { FRAME_IDS as catalogueFrames } from '../vendor/@johnmorrisdotca/kamon-crests@1.17.0/dist/parts.js';
import { fullBuilt, staticSvg, stepsOf } from '../vendor/@johnmorrisdotca/kamon-crests@1.17.0/dist/animate.js';
import { exportCrestSvg } from '../vendor/@johnmorrisdotca/kamon-crests@1.17.0/dist/export.js';
import {
  ARRANGEMENT_COUNTS, FRAME_IDS, compose, isChiral, sameParts, unitsOf,
} from '../vendor/@johnmorrisdotca/kamon-crests@1.17.0/demo/compose.js';
import { showDrawing, stop, term } from './construction.js';
import { bookSource } from './provenance.js';

const $ = id => document.getElementById(id);
const bridge = window.AtlasEmbedDemo;
const home = 'maru-ni-hidari-mitsu-tomoe';
const tabs = [...document.querySelectorAll('nav button')];
const chapters = { plants: '植物', animals: '动物', nature: '天象与自然', objects: '器物', buildings: '建筑', patterns: '几何纹样', characters: '文字' };
const families = new Map(MOTIF_FAMILIES.map(f => [f.id, f]));
const units = unitsOf(MANIFEST);
const layouts = { single: '居中', radial: '旋转对称', ring: '正向环列', rows: '横向排列', facing: '左右相对' };
const pageSize = 36;
let page = 1;
let current = manifest(home);
let demo = 'construction';
let returnTo = demo;
let drawing;
let version = 0;
let settings;
let connection;

function populate(id, values, caption) {
  $(id).replaceChildren(...values.map(v => new Option(caption(v), v)));
}

populate('chapter', ['', ...Object.keys(chapters)], key => chapters[key] ?? '全部类别');
populate('frame', ['', ...catalogueFrames], key => key ? term(key) : '全部外框');
populate('border', FRAME_IDS, term);
populate('layout', Object.keys(layouts), key => layouts[key]);

function parseSpec(query) {
  const motif = units.has(query.get('motif')) ? query.get('motif') : 'plum';
  const arrangement = Object.hasOwn(layouts, query.get('arr')) ? query.get('arr') : 'ring';
  const frame = FRAME_IDS.includes(query.get('frame')) ? query.get('frame') : 'ring-medium';
  const counts = ARRANGEMENT_COUNTS[arrangement];
  const count = counts.includes(+query.get('count')) ? +query.get('count') : counts.includes(3) ? 3 : counts[0];
  return { motif, frame, arrangement, count, mirror: query.get('turn') === 'mirror' && isChiral(units.get(motif)) };
}

function read() {
  const spec = demo === 'compose' ? settings : {};
  return {
    id: demo,
    href: bridge.buildUrl(demo, {
      crest: current.id === home ? null : current.id,
      motif: spec.motif, arr: spec.arrangement, count: spec.count,
      frame: spec.frame, turn: spec.mirror ? 'mirror' : null,
    }),
  };
}

function openFromLocation() {
  const query = new URLSearchParams(location.search);
  current = manifest(query.get('crest') ?? '') ?? manifest(home);
  settings = parseSpec(query);
  return show(query.get('demo') || 'construction');
}

const thumbnails = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    thumbnails.unobserve(target);
    const placeholder = target.querySelector('.placeholder');
    crest(target.dataset.id).then(svg => {
      placeholder.outerHTML = svg;
    }).catch(() => {
      placeholder.lang = 'zh-CN';
      placeholder.textContent = '预览加载失败';
    });
  }
}, { rootMargin: '180px' });

function tile(record, number, motif) {
  const button = document.createElement('button');
  button.className = 'tile';
  button.dataset.id = record.id;
  button.lang = motif ? 'zh-CN' : 'ja';
  if (motif ? motif === settings.motif : record === current) button.setAttribute('aria-current', 'true');
  if (motif) button.dataset.motif = motif;
  if (number) {
    const code = document.createElement('small');
    code.textContent = '№ ' + record.no;
    button.append(code);
  }
  const placeholder = document.createElement('span');
  placeholder.className = 'placeholder';
  button.append(placeholder, motif ? term(motif) : record.name.ja);
  thumbnails.observe(button);
  return button;
}

function replaceTiles(container, children) {
  for (const tile of container.children) thumbnails.unobserve(tile);
  container.replaceChildren(...children);
}

const index = MANIFEST.map(record => {
  const { id, name, motifs, aliases, families: houses } = record;
  const family = families.get(record.family);
  const words = [id, ...Object.values(name), ...aliases, family.ja, chapters[family.chapter], term(record.frame),
    ...motifs.flatMap(m => [term(m.motif), term(m.arrangement)]),
    ...houses.flatMap(h => [h.ja, h.reading, h.en])];
  return { record, chapter: family.chapter, text: words.join(' ').toLowerCase() };
});

function list() {
  const keyword = $('keyword').value.toLowerCase().trim();
  const matches = index.filter(({ record, chapter, text }) =>
    (!$('chapter').value || chapter === $('chapter').value)
    && (!$('frame').value || record.frame === $('frame').value)
    && (!$('origin').value || record.origin === $('origin').value)
    && (/^\d+$/.test(keyword) ? record.no === Number(keyword) : text.includes(keyword)));
  const pages = Math.ceil(matches.length / pageSize);
  $('results').textContent = matches.length ? '找到 ' + matches.length + ' 枚家纹' : '没有符合条件的家纹，请调整筛选。';
  $('pages').textContent = page + ' / ' + pages;
  $('prev-page').disabled = page === 1;
  $('next-page').disabled = page >= pages;
  $('paging').hidden = pages < 2;
  replaceTiles($('cards'), matches.slice((page - 1) * pageSize, page * pageSize).map(({ record }) => tile(record, true)));
}

function changePage(n) {
  page = n;
  list();
  window.scrollTo(0, 0);
}
$('prev-page').onclick = () => changePage(page - 1);
$('next-page').onclick = () => changePage(page + 1);
document.querySelector('.filters').oninput = () => changePage(1);
$('clear').onclick = () => {
  for (const field of document.querySelectorAll('.filters input, .filters select')) field.value = '';
  changePage(1);
};
$('back').onclick = () => show(returnTo);

function choose(event) {
  const record = manifest(event.target.closest('[data-id]')?.dataset.id ?? '');
  if (!record) return;
  current = record;
  show(demo === 'compare' || demo === 'catalogue' && returnTo === 'compare' ? 'compare' : 'construction');
}
$('cards').onclick = choose;
$('variants').onclick = choose;

function related(records, title) {
  $('related').hidden = records.length === 0;
  $('siblings').textContent = title + ' · ' + records.length;
  replaceTiles($('variants'), records.map(record => tile(record, false)));
  $('variants').classList.remove('expanded');
  $('expand').textContent = '展开';
  $('expand').setAttribute('aria-expanded', 'false');
  requestAnimationFrame(alignVariants);
}

function alignVariants() {
  const strip = $('variants');
  const selected = strip.querySelector('[aria-current]');
  strip.scrollLeft = selected ? selected.offsetLeft + (selected.offsetWidth - strip.clientWidth) / 2 : 0;
  $('expand').hidden = !strip.classList.contains('expanded') && strip.scrollWidth <= strip.clientWidth;
}

$('expand').onclick = () => {
  const expanded = $('variants').classList.toggle('expanded');
  $('expand').setAttribute('aria-expanded', expanded);
  $('expand').textContent = expanded ? '收起' : '展开';
  if (!expanded) alignVariants();
};
window.addEventListener('resize', alignVariants);

function describeCrest(record) {
  $('name').lang = 'ja';
  $('name').textContent = record.name.ja;
  const parts = record.motifs.map(m => m.count === 1 ? term(m.motif) : term(m.motif) + ' × ' + m.count + '（' + term(m.arrangement) + '）');
  $('summary').textContent = ['№ ' + record.no, term(record.frame), ...parts].join(' · ');
  const details = $('details');
  details.replaceChildren();
  const reading = document.createElement('p');
  reading.textContent = '读音　' + record.name.reading + ' · ' + record.name.romaji;
  details.append(reading);
  if (record.families.length) {
    const names = document.createElement('p');
    names.textContent = '用纹者　' + record.families.map(f => f.ja).join('、');
    details.append(names);
  }
  const source = bookSource(record.id);
  const entry = document.createElement('p');
  if (source) {
    const link = document.createElement('a');
    link.href = source.url;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = source.label + ' ↗';
    entry.append(link);
  } else {
    entry.textContent = '衍生变体，原书中没有独立图版。';
  }
  details.append(entry);
  const siblings = variantsOf(record.id);
  related(siblings.length > 1 ? siblings : [], '同题变体');
}

function showUnits() {
  const keyword = $('search-unit').value.toLowerCase().trim();
  const matches = [...units].filter(([key, unit]) =>
    [term(key), ...Object.values(unit.name), key].some(text => text.toLowerCase().includes(keyword)));
  $('empty').hidden = matches.length !== 0;
  replaceTiles($('unit-list'), matches.map(([key, unit]) => tile(unit, false, key)));
  $('unit-list').scrollTop = 0;
}

$('motif').onclick = () => {
  $('search-unit').value = '';
  showUnits();
  $('picker').showModal();
  $('search-unit').focus();
};
$('search-unit').oninput = showUnits;
$('close').onclick = () => $('picker').close();
$('unit-list').onclick = event => {
  const button = event.target.closest('[data-motif]');
  if (!button) return;
  $('picker').close();
  settings.motif = button.dataset.motif;
  if (!isChiral(units.get(settings.motif))) settings.mirror = false;
  show('compose', false);
};

function setupBuilder(source) {
  const { motif, frame, arrangement, count, mirror } = settings;
  const label = document.createElement('span');
  label.textContent = term(motif);
  $('motif').innerHTML = staticSvg(source);
  $('motif').append(label);
  $('motif').setAttribute('aria-label', '选择母题，当前为' + label.textContent);
  $('border').value = frame;
  $('layout').value = arrangement;
  populate('copies', ARRANGEMENT_COUNTS[arrangement], n => n + ' 次');
  $('copies').value = count;
  $('copies').disabled = ARRANGEMENT_COUNTS[arrangement].length === 1;
  $('flip').hidden = !isChiral(units.get(motif));
  $('mirror').checked = mirror;
}

$('builder').onchange = () => {
  settings = parseSpec(new URLSearchParams({
    motif: settings.motif, frame: $('border').value, arr: $('layout').value,
    count: $('copies').value, turn: $('mirror').checked ? 'mirror' : '',
  }));
  show('compose', false);
};

function describeComposition(unit) {
  $('name').lang = 'zh-CN';
  $('name').textContent = term(settings.motif) + ' · ' + layouts[settings.arrangement];
  $('summary').textContent = '母题原图　' + unit.name.ja;
  const matches = sameParts(MANIFEST, { unit, ...settings });
  $('details').textContent = '这是用原作部件组合的新图。' + (matches.length ? '点开下方家纹，对照相同部件的不同画法。' : '');
  related(matches, '相同部件的家纹');
}

async function show(id, scroll = true) {
  const mine = ++version;
  if ($('picker').open) $('picker').close();
  stop();
  const tab = tabs.find(b => b.dataset.demo === id) ?? tabs[0];
  if (id === 'catalogue' && demo !== 'catalogue') returnTo = demo;
  demo = tab.dataset.demo;
  const composing = demo === 'compose';
  const browsing = demo === 'catalogue';
  for (const b of tabs) b.setAttribute('aria-current', tab === b ? 'page' : 'false');
  $('error').hidden = true;
  $('catalogue').hidden = !browsing;
  $('work').hidden = browsing || scroll;
  $('loading').hidden = browsing || !scroll;
  $('save').disabled = true;
  if (scroll) window.scrollTo(0, 0);
  if (browsing) {
    list();
  } else {
    const record = composing ? units.get(settings.motif) : current;
    try {
      const source = await crestSteps(record.id);
      if (version !== mine) return false;
      $('builder').hidden = !composing;
      if (composing) {
        setupBuilder(source);
        drawing = compose({ unit: source, ...settings }, { fullBuilt, stepsOf });
        describeComposition(record);
      } else {
        drawing = source;
        describeCrest(record);
      }
      $('drawing').setAttribute('aria-label', $('name').textContent);
      showDrawing(drawing, demo, demo === 'construction' && record.id === home);
      $('work').hidden = false;
      $('save').disabled = false;
    } catch (error) {
      if (version !== mine) return false;
      console.error(error);
      $('error').hidden = false;
      return false;
    } finally {
      if (version === mine) $('loading').hidden = true;
    }
  }
  connection?.changed();
  return true;
}

for (const button of document.querySelectorAll('[data-demo]')) {
  button.onclick = () => show(button.dataset.demo);
}
$('retry').onclick = () => location.reload();
$('save').onclick = async () => {
  const file = demo === 'compose'
    ? { data: staticSvg(drawing), filename: 'kamon-' + settings.motif + '-' + settings.arrangement + '-' + settings.count + '.svg' }
    : await exportCrestSvg(current.id, { language: 'ja' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([file.data], { type: 'image/svg+xml' }));
  link.download = file.filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};

openFromLocation();
connection = bridge.connect({
  read,
  select: target => tabs.some(b => b.dataset.demo === target.id) && show(target.id),
});
if (!bridge.hosted) addEventListener('popstate', openFromLocation);
