import { materialFeedback } from '../../../../site/runtime/material-feedback.js';
import {
  Hct, argbFromHex, hexFromArgb, sourceColorFromImageBytes,
  SchemeTonalSpot, SchemeExpressive, SchemeVibrant, SchemeMonochrome,
} from '../vendor/material-color-utilities@0.4.0/index.js';

const $ = selector => document.querySelector(selector);
const variants = new Map([
  ['expressive', ['表现', SchemeExpressive, 'SchemeExpressive：主色相大幅偏离源色（+240°），呈现富有表现力的撞色层次']],
  ['tonal-spot', ['柔和', SchemeTonalSpot, 'SchemeTonalSpot：Android Material You 默认方案，忠于源色相且彩度克制']],
  ['vibrant', ['鲜明', SchemeVibrant, 'SchemeVibrant：将主色彩度推至 sRGB 色域上限，强化主操作张力']],
  ['monochrome', ['单色', SchemeMonochrome, 'SchemeMonochrome：全系彩度归零，仅以 HCT 明度阶梯区分界面层级']],
]);
const seeds = ['#FF7444', '#DB1453', '#9748FB', '#245CFF', '#008279', '#6B9221', '#FBBC04'];
const groups = [['primary', '主色'], ['secondary', '辅助色'], ['tertiary', '第三色'], ['error', '错误色']];
const swatches = groups.flatMap(([key, label]) => {
  const on = 'on' + key[0].toUpperCase() + key.slice(1);
  return [[key, label, on], [on, label + '上文字', key],
    [key + 'Container', label + '容器', on + 'Container'], [on + 'Container', label + '容器上文字', key + 'Container']];
});
const names = [...swatches.map(s => s[0]), 'surface', 'onSurface', 'onSurfaceVariant', 'surfaceDim',
  'surfaceBright', 'surfaceContainerLowest', 'surfaceContainerLow', 'surfaceContainer',
  'surfaceContainerHigh', 'surfaceContainerHighest', 'outline', 'outlineVariant', 'inverseSurface', 'inverseOnSurface'];
const variable = name => '--' + name.replace(/[A-Z]/g, c => '-' + c.toLowerCase());
const hex = color => hexFromArgb(color).toUpperCase();
let seed = seeds[5], style, themes;
const { copy, notify } = materialFeedback($('#status'));

const checkSvg = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>';
const copySvg = '<svg class="role-copy" aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';

const hctSpecs = [['色相', 'H', '°'], ['彩度', 'C', ''], ['明度', 'T', '']];
const hctValueNodes = hctSpecs.map(([label, abbr, unit]) => {
  const card = document.createElement('div');
  card.className = 'hct-card';
  card.innerHTML =
    '<span class="hct-label"><span>' + label + '</span><abbr aria-hidden="true">' + abbr + '</abbr></span>' +
    '<strong class="hct-value"><span class="hct-num"></span>' +
    (unit ? '<span class="hct-unit">' + unit + '</span>' : '') +
    '</strong>';
  $('#hct').append(card);
  return card.querySelector('.hct-num');
});

function makeTheme(dark) {
  const Scheme = variants.get(style)[1];
  const scheme = new Scheme(Hct.fromInt(argbFromHex(seed)), dark, Number($('#contrast').value));
  return Object.fromEntries(names.map(name => [name, hex(scheme[name])]));
}

function paint() {
  const dark = window.AtlasEmbedTheme.theme === 'dark';
  const palette = dark ? themes.dark : themes.light;
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  for (const name of names) document.documentElement.style.setProperty(variable(name), palette[name]);
  const themeBtn = $('#theme');
  themeBtn.dataset.dark = dark ? 'true' : 'false';
  themeBtn.setAttribute('aria-label', dark ? '切换至浅色主题' : '切换至深色主题');
  themeBtn.querySelector('.theme-label').textContent = dark ? '切至浅色' : '切至深色';
  for (const [key,, on] of swatches) {
    const button = $('#' + key);
    button.style.setProperty('--swatch', palette[key]);
    button.style.setProperty('--text', palette[on]);
    button.querySelector('code').textContent = palette[key];
  }
}

function syncContrast() {
  const raw = Number($('#contrast').value);
  const contrast = Math.abs(raw) < 0.001 ? 0 : raw;
  const t = (contrast + 1) / 2;
  const slider = $('#contrast-slider');
  slider.style.setProperty('--t', t.toFixed(4));
  slider.dataset.dir = contrast > 0 ? 'pos' : contrast < 0 ? 'neg' : 'zero';
  slider.dataset.edge = t <= 0.08 ? 'start' : t >= 0.92 ? 'end' : '';
  const formatted = contrast > 0 ? '+' + contrast.toFixed(1) : contrast.toFixed(1);
  const output = $('#contrast-value');
  output.textContent = formatted;
  output.dataset.active = contrast !== 0 ? 'true' : 'false';
  $('#contrast').setAttribute('aria-valuetext', contrast === 0 ? '标准 0.0' : '对比度 ' + formatted);
  $('#reset').disabled = contrast === 0;
}

function update() {
  themes = { light: makeTheme(false), dark: makeTheme(true) };
  syncContrast();
  $('.pick').style.background = seed;
  $('#color').value = seed;
  $('#hex').value = seed;
  const hct = Hct.fromInt(argbFromHex(seed));
  const values = [hct.hue, hct.chroma, hct.tone];
  for (let i = 0; i < values.length; i++) hctValueNodes[i].textContent = values[i].toFixed(1);
  for (const button of $('#seeds').children) button.setAttribute('aria-pressed', button.value === seed);
  for (const button of $('nav').children) button.setAttribute('aria-pressed', button.value === style);
  paint();
}

function changeStyle(next) {
  if (!variants.has(next)) return false;
  style = next;
  update();
}

function setSeed(value) {
  $('#image').hidden = true;
  seed = value.toUpperCase();
  update();
}

for (const s of seeds) {
  const button = document.createElement('button');
  button.type = 'button';
  button.value = s;
  button.style.setProperty('--seed', s);
  button.style.setProperty('--seed-check', Hct.fromInt(argbFromHex(s)).tone > 68 ? '#1D1B20' : '#FFFFFF');
  button.setAttribute('aria-label', '选取预设源色 ' + s);
  button.innerHTML = checkSvg;
  button.onclick = () => setSeed(s);
  $('#seeds').append(button);
}
for (const [id, [label, , desc]] of variants) {
  const button = document.createElement('button');
  button.type = 'button';
  button.value = id;
  button.title = desc;
  button.innerHTML = checkSvg.replace('<svg ', '<svg class="scheme-check" width="16" height="16" ') + '<span>' + label + '</span>';
  button.onclick = () => {
    changeStyle(id);
    bridge.changed();
  };
  $('nav').append(button);
}
const copiedTimers = new WeakMap();
for (const [key, label] of swatches) {
  const button = document.createElement('button');
  button.type = 'button';
  button.id = key;
  button.title = '点击复制 ' + label + '（' + variable(key) + '）';
  button.innerHTML =
    '<span class="role-top"><span class="role-name">' + label + '</span>' + copySvg + '</span>' +
    '<span class="role-bottom"><code></code><span class="role-hint" aria-hidden="true">复制</span></span>';
  button.onclick = () => {
    const value = button.querySelector('code').textContent;
    const hint = button.querySelector('.role-hint');
    copy(value, '已复制' + label + ' ' + value);
    clearTimeout(copiedTimers.get(button));
    hint.textContent = '已复制';
    button.classList.add('is-copied');
    copiedTimers.set(button, setTimeout(() => {
      hint.textContent = '复制';
      button.classList.remove('is-copied');
    }, 1100));
  };
  $('#roles').append(button);
}

$('#color').oninput = e => setSeed(e.target.value);
$('#hex').onchange = e => {
  const value = e.target.value.trim().replace(/^#/, '');
  if (/^[0-9a-f]{6}$/i.test(value)) setSeed('#' + value);
  else {
    e.target.value = seed;
    notify('请输入有效的 6 位十六进制色值，例如 #6B9221');
  }
};
$('#hex').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
$('#contrast').oninput = update;
$('#reset').onclick = () => {
  $('#contrast').value = 0;
  update();
};
$('#theme').onclick = () => window.AtlasEmbedTheme.setManual(window.AtlasEmbedTheme.theme === 'dark' ? 'light' : 'dark');
window.AtlasEmbedTheme.subscribe(paint);
$('#upload').onclick = () => $('#file').click();
$('#file').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = '';
  const url = URL.createObjectURL(file);
  $('#upload').disabled = true;
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 160 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(scale * image.width));
    canvas.height = Math.max(1, Math.round(scale * image.height));
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    if (!pixels.some((v, i) => i % 4 === 3 && v === 255)) {
      notify('所选图片不含完全不透明像素，无法取色，请换一张图');
      return;
    }
    setSeed(hex(sourceColorFromImageBytes(pixels)));
    $('img').src = canvas.toDataURL();
    $('#image code').textContent = seed;
    $('#image').hidden = false;
    notify('已从本地图片提取源色 ' + seed);
  } catch {
    notify('无法解码该图片或提取源色，请尝试其他图片');
  } finally {
    URL.revokeObjectURL(url);
    $('#upload').disabled = false;
  }
};
$('#export').onclick = () => {
  const block = (selector, colors) => selector + ' {\n' +
    names.map(key => '  ' + variable(key) + ': ' + colors[key] + ';').join('\n') + '\n}\n';
  const css = block(':root', themes.light) + '\n' + block('[data-theme="dark"]', themes.dark);
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([css], { type: 'text/css' }));
  link.download = 'material-' + style + '-' + seed.slice(1) + '.css';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  notify('已导出深浅双主题 CSS（含 30 项语义角色变量）');
};

const specimens = [
  ['波斯菊', 'Cosmos bipinnatus', 8, 'M0 0 C-12 -33 -63 -119 -35 -132 L-19 -126 L-4 -139 L13 -125 L29 -134 C60 -126 19 -37 0 0Z'],
  ['雏菊', 'Bellis perennis', 18, 'M0 0 C-23 -95 -23 -139 0 -139 C23 -139 23 -95 0 0Z'],
  ['银莲花', 'Anemone coronaria', 6, 'M0 0 C-170 -170 170 -170 0 0Z'],
];
let page = 0;
const saved = new Set();
function draw() {
  const [name, latin, count, petal] = specimens[page];
  $('#name').textContent = name;
  $('#latin').textContent = latin;
  $('#number').textContent = '0' + (page + 1) + ' / 03';
  $('#save').setAttribute('aria-pressed', saved.has(page));
  $('#save').setAttribute('aria-label', (saved.has(page) ? '取消收藏' : '收藏') + name);
  const petals = Array.from({ length: count }, (_, i) =>
    '<path d="' + petal + '" transform="rotate(' + i * 360 / count + ')"/>').join('');
  const pollen = Array.from({ length: 12 }, (_, i) =>
    '<circle cy="-25" r="3" transform="rotate(' + i * 30 + ')"/>').join('');
  const blossom = (x, y, scale, color, center, angle) =>
    '<g transform="translate(' + x + ' ' + y + ') scale(' + scale + ') rotate(' + angle + ')" fill="var(--' + color + ')">' +
    petals + '<circle r="38" fill="var(--' + center + ')"/>' + pollen + '<circle r="13"/></g>';
  $('#flower').innerHTML = `
    <path stroke="var(--on-primary-container)" stroke-width="7" fill="none" d="M300 360Q340 232 310 145M164 360Q188 240 49 190M476 360Q439 155 563 96"/>
    <path fill="var(--secondary)" d="M304 344Q160 343 154 194Q277 205 304 344M434 325Q428 190 530 208Q550 304 434 325M118 338Q46 228 -8 301V338Z"/>
    <path fill="var(--tertiary)" d="M305 340Q320 236 431 229Q433 330 305 340M473 245Q391 197 425 114Q485 135 473 245"/>
    ${blossom(47, 174, .79, 'tertiary', 'tertiary-container', 20)}
    ${blossom(560, 113, .74, 'secondary', 'primary-container', 12)}
    ${blossom(305, 146, 1.03, 'primary', 'primary-container', 8)}
  `;
}
$('#next').onclick = () => { page = (page + 1) % specimens.length; draw(); };
$('#save').onclick = () => {
  if (saved.has(page)) saved.delete(page); else saved.add(page);
  draw();
  notify(saved.has(page) ? '已收藏「' + $('#name').textContent + '」' : '已取消收藏「' + $('#name').textContent + '」');
};

const fromUrl = () => new URLSearchParams(location.search).get('demo') || 'expressive';
if (changeStyle(fromUrl()) === false) changeStyle('expressive');
draw();
const bridge = window.AtlasEmbedDemo.connect({
  read: () => style,
  select: target => changeStyle(target.query?.demo ?? target.id),
});
addEventListener('popstate', () => changeStyle(fromUrl()));
window.AtlasMaterialLoading.run();
