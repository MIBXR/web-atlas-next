import {
  Hct, argbFromHex, hexFromArgb, sourceColorFromImageBytes,
  SchemeTonalSpot, SchemeExpressive, SchemeVibrant, SchemeMonochrome,
} from '../vendor/material-color-utilities@0.4.0/index.js';

const $ = selector => document.querySelector(selector);
const variants = new Map([
  ['expressive', ['表现', SchemeExpressive]],
  ['tonal-spot', ['柔和', SchemeTonalSpot]],
  ['vibrant', ['鲜明', SchemeVibrant]],
  ['monochrome', ['单色', SchemeMonochrome]],
]);
const seeds = ['#FF7444', '#DB1453', '#9748FB', '#245CFF', '#008279', '#6B9221', '#FBBC04'];
const groups = [['primary','主色'], ['secondary','辅助色'], ['tertiary','第三色'], ['error','错误色']];
const swatches = groups.flatMap(([key,label]) => {
  const on = 'on' + key[0].toUpperCase() + key.slice(1);
  return [[key,label,on], [on,label + '上文字',key],
    [key+'Container',label+'容器',on+'Container'], [on+'Container',label+'容器上文字',key+'Container']];
});
const names = [...swatches.map(s => s[0]), 'surface','onSurface','onSurfaceVariant','surfaceDim',
  'surfaceBright','surfaceContainerLowest','surfaceContainerLow','surfaceContainer',
  'surfaceContainerHigh','surfaceContainerHighest','outline','outlineVariant','inverseSurface','inverseOnSurface'];
const variable = name => '--' + name.replace(/[A-Z]/g, c => '-' + c.toLowerCase());
const hex = color => hexFromArgb(color).toUpperCase();
let seed = seeds[5], style, themes, timer;

function notify(message) {
  clearTimeout(timer);
  $('#status').textContent = message;
  timer = setTimeout(() => $('#status').textContent = '', 2400);
}

function makeTheme(dark) {
  const Scheme = variants.get(style)[1];
  const scheme = new Scheme(Hct.fromInt(argbFromHex(seed)), dark, Number($('#contrast').value));
  return Object.fromEntries(names.map(name => [name, hex(scheme[name])]));
}

function paint() {
  const dark = window.AtlasEmbedTheme.theme === 'dark';
  const palette = dark ? themes.dark : themes.light;
  for (const name of names) document.documentElement.style.setProperty(variable(name), palette[name]);
  $('#theme').textContent = dark ? '切至浅色' : '切至深色';
  for (const [key,, on] of swatches) {
    const button = $('#' + key);
    button.style.setProperty('--swatch', palette[key]);
    button.style.setProperty('--text', palette[on]);
    button.querySelector('code').textContent = palette[key];
  }
}

function update() {
  themes = {light: makeTheme(false), dark: makeTheme(true)};
  $('output').textContent = Number($('#contrast').value).toFixed(1);
  $('.pick').style.background = seed;
  $('#color').value = seed;
  $('#hex').value = seed;
  const hct = Hct.fromInt(argbFromHex(seed));
  $('#hct').innerHTML = [['色相', hct.hue], ['彩度', hct.chroma], ['明度', hct.tone]]
    .map(([label, value]) => '<span>' + label + '<strong>' + value.toFixed(1) + '</strong></span>').join('');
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
  button.value = s;
  button.style.setProperty('--seed', s);
  button.setAttribute('aria-label', '选取 ' + s);
  button.onclick = () => setSeed(s);
  $('#seeds').append(button);
}
for (const [id, [label]] of variants) {
  const button = document.createElement('button');
  button.textContent = label;
  button.value = id;
  button.onclick = () => {
    changeStyle(id);
    bridge.changed();
  };
  $('nav').append(button);
}
for (const [key, label] of swatches) {
  const button = document.createElement('button');
  button.id = key;
  button.title = '复制 ' + variable(key);
  button.innerHTML = label + '<code></code>';
  button.onclick = async () => {
    const value = button.querySelector('code').textContent;
    try {
      await navigator.clipboard.writeText(value);
      notify('已复制 ' + value);
    } catch {
      window.prompt('复制 ' + label, value);
    }
  };
  $('#roles').append(button);
}

$('#color').oninput = e => setSeed(e.target.value);
$('#hex').onchange = e => {
  const value = e.target.value.trim().replace(/^#/, '');
  if (/^[0-9a-f]{6}$/i.test(value)) setSeed('#' + value);
  else {
    e.target.value = seed;
    notify('请输入六位十六进制色值');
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
      notify('图片中没有不透明的像素，请换一张图');
      return;
    }
    setSeed(hex(sourceColorFromImageBytes(pixels)));
    $('img').src = canvas.toDataURL();
    $('#image code').textContent = seed;
    $('#image').hidden = false;
  } catch {
    notify('无法提取颜色，请选择其他图片');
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
  link.href = URL.createObjectURL(new Blob([css], {type:'text/css'}));
  link.download = 'material-' + style + '-' + seed.slice(1) + '.css';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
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
  $('#number').textContent = '0' + (page+1) + ' / 03';
  $('#save').setAttribute('aria-pressed', saved.has(page));
  const petals = Array.from({length:count}, (_, i) =>
    '<path d="' + petal + '" transform="rotate(' + i*360/count + ')"/>').join('');
  const pollen = Array.from({length:12}, (_, i) =>
    '<circle cy="-25" r="3" transform="rotate(' + i*30 + ')"/>').join('');
  const blossom = (x,y,scale,color,center,angle) =>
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
$('#next').onclick = () => { page = (page+1) % specimens.length; draw(); };
$('#save').onclick = () => {
  if (saved.has(page)) saved.delete(page); else saved.add(page);
  draw();
  notify(saved.has(page) ? '本页已收藏 ' + $('#name').textContent : '已取消收藏');
};

const fromUrl = () => new URLSearchParams(location.search).get('demo') || 'expressive';
if (changeStyle(fromUrl()) === false) changeStyle('expressive');
draw();
const bridge = window.AtlasEmbedDemo.connect({
  read: () => style,
  select: target => changeStyle(target.query?.demo ?? target.id),
});
addEventListener('popstate', () => changeStyle(fromUrl()));
