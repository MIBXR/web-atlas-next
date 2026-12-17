import palettes from './palettes.js';

const byId = id => document.getElementById(id);
const panel = byId('print'), list = byId('list'), catalog = byId('catalog');
const paper = byId('paper'), accent = byId('accent'), search = byId('search');
const friendly = byId('friendly'), images = byId('images'), details = byId('details');
const format = n => String(n).padStart(2, '0');
const index = row => format(palettes.indexOf(row) + 1);
const tones = colors => colors.map(color => '<i style="background:' + color + '"></i>').join('');
const mobile = matchMedia('(max-width: 820px)');
let current = palettes.find(row => row.name === 'Hiroshige');
let visible = palettes;
let timer;

function light(color) {
  const rgb = color.slice(1).match(/../g).map(channel => parseInt(channel, 16) / 255)
    .map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  return .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2];
}

function contrast(a, b) {
  const [low, high] = [light(a), light(b)].sort((x, y) => x - y);
  return (high + .05) / (low + .05);
}

function ink(background) {
  const best = current.colors.toSorted((x, y) => contrast(y, background) - contrast(x, background))[0];
  if (contrast(best, background) >= 4.5) return best;
  return light(background) > .179 ? '#000000' : '#ffffff';
}

function roles() {
  const bg = paper.value, marker = accent.value;
  return { paper: bg, ink: ink(bg), accent: marker, 'on-accent': ink(marker) };
}

function paint() {
  const vars = roles();
  for (const [key, value] of Object.entries(vars)) panel.style.setProperty('--' + key, value);
  for (const select of [paper, accent]) select.parentElement.style.setProperty('--dot', select.value);
  byId('ratio').textContent = '正文对比度 ' + contrast(vars.paper, vars.ink).toFixed(2) + '∶1';
}

function defaults() {
  paper.value = current.colors.toSorted((a,b) => light(b) - light(a))[0];
  accent.value = current.colors.find(color => color !== paper.value);
  paint();
}

function select(row, scroll = true) {
  current = row;
  const { colors, name, title, date, artist, image } = row;
  byId('position').textContent = index(row) + ' / ' + palettes.length;
  byId('name').textContent = name;
  byId('work').textContent = title;
  byId('date').textContent = image ? [artist, date].filter(Boolean).join(' · ') : '色板构成示意';
  byId('art').ariaLabel = image ? '查看完整作品 ' + title : '查看配色资料';
  byId('art').innerHTML = image
    ? '<img alt="' + title + '" src="' + image + '">'
    : '<div class="abstract">' + colors.map((color, i) =>
      '<i style="background:' + color + ';inset:' + i * 50 / colors.length + '%"></i>').join('') + '</div>';
  byId('swatches').replaceChildren(...colors.map((color, i) => {
    const key = document.createElement('button');
    key.style.backgroundColor = color;
    key.style.color = ink(color);
    key.title = key.ariaLabel = '复制 ' + color;
    key.innerHTML = '<span>' + format(i + 1) + '</span><b>' + color + '</b>';
    key.onclick = () => copy(color, '已复制 ' + color);
    return key;
  }));
  byId('counter').textContent = colors.length + ' 色 · 点色块复制 HEX';
  for (const select of [paper, accent]) {
    select.replaceChildren(...colors.map((color, i) => new Option(format(i + 1) + ' ' + color, color)));
  }
  defaults();
  for (const option of list.children) option.setAttribute('aria-pressed', option.dataset.name === name);
  const active = list.querySelector('[aria-pressed=true]');
  if (scroll && active) list.scrollTop = active.offsetTop - (list.clientHeight - active.clientHeight) / 2;
}

function closeCatalog() {
  catalog.classList.remove('show');
  panel.parentElement.inert = false;
  byId('browse').closest('header').inert = false;
  if (mobile.matches) byId('browse').focus();
}

function filter() {
  const query = search.value.trim().toLowerCase();
  visible = palettes.filter(row => (!friendly.checked || row.friendly) && (!images.checked || row.image)
    && [row.name, row.title, row.label, row.artist, row.id, ...row.colors].join(' ').toLowerCase().includes(query));
  byId('count').textContent = visible.length + ' 组';
  list.replaceChildren(...visible.map(row => {
    const item = document.createElement('button');
    item.dataset.name = row.name;
    item.setAttribute('aria-pressed', row === current);
    item.innerHTML = '<span>' + row.name + '</span><small>' + row.title + '</small><div>' + tones(row.colors) + '</div>';
    item.onclick = () => { select(row, false); closeCatalog(); };
    return item;
  }));
  if (!visible.length) list.textContent = '没有匹配的色板，试试其他词。';
  list.scrollTop = 0;
  byId('previous').disabled = byId('next').disabled = !visible.length;
}

function step(direction) {
  const i = visible.indexOf(current);
  const next = i < 0 ? (direction > 0 ? 0 : visible.length - 1) : (i + direction + visible.length) % visible.length;
  select(visible[next]);
}

async function copy(value, success) {
  const message = byId('message');
  try {
    await navigator.clipboard.writeText(value);
    message.textContent = success;
    clearTimeout(timer);
    timer = setTimeout(() => { message.textContent = ''; }, 1800);
  } catch {
    window.prompt('请手动复制', value);
  }
}

function open() {
  const { title, image, label, id, artist, date, credit, name, friendly } = current;
  const detail = byId('detail');
  detail.innerHTML = (image ? '<img src="' + image + '" alt="' + title + '">' : '')
    + '<div class="band">' + tones(current.colors) + '</div>'
    + '<h2>' + title + '</h2><p>' + [artist, date, label, credit].filter(Boolean).join('<br>') + '</p>'
    + '<p>MetBrewer · ' + name + (friendly ? ' · 上游标记为色觉友好' : '') + '</p>'
    + (id ? '<a href="https://www.metmuseum.org/art/collection/search/' + id + '" target="_blank" rel="noopener">大都会艺术博物馆藏品页 ↗</a>' : '');
  details.showModal();
  details.scrollTop = 0;
}

byId('art').onclick = byId('open').onclick = open;
byId('previous').onclick = () => step(-1);
byId('next').onclick = () => step(1);
byId('browse').onclick = () => {
  catalog.classList.add('show');
  panel.parentElement.inert = true;
  byId('browse').closest('header').inert = true;
  search.focus();
  list.querySelector('[aria-pressed=true]')?.scrollIntoView({ block:'nearest' });
};
byId('close').onclick = closeCatalog;
mobile.addEventListener('change', closeCatalog);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && catalog.classList.contains('show')) closeCatalog();
});
search.oninput = images.onchange = friendly.onchange = filter;
paper.onchange = accent.onchange = paint;
byId('reset').onclick = defaults;
byId('flip').onclick = () => {
  const sorted = current.colors.toSorted((a,b) => light(a) - light(b));
  const dark = sorted[0], bright = sorted.at(-1);
  paper.value = contrast(paper.value, dark) > contrast(paper.value, bright) ? dark : bright;
  paint();
};
byId('copy').onclick = () => {
  const vars = roles();
  current.colors.forEach((color,i) => { vars['color-' + (i+1)] = color; });
  const css = Object.entries(vars).map(([key, hex]) => '  --' + key + ': ' + hex + ';').join('\n');
  copy(':root {\n' + css + '\n}', '已复制 ' + current.name + ' 配色与页面变量');
};
filter();
select(current);
