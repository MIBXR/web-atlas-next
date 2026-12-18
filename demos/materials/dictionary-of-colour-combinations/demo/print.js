import { materialFeedback } from '../../../../site/runtime/material-feedback.js';

const $ = id => document.getElementById(id);
const groups = new Map();
const number = n => String(n).padStart(3,'0');
let current = 155, size = 0, results, inks;
const { copy, notify } = materialFeedback($('notice'));

const art = document.querySelector('.book');
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const patterns = [
  {id:69278, name:'松枝', crop:[.15,.215,.748,.616], threshold:182},
  {id:69367, name:'流水菊', crop:[.11,.19,.77,.55], threshold:148},
  {id:65308, name:'菊枝', crop:[.08,.15,.81,.57], threshold:160}
];
const sheets = [
  ['1191860-6-1600',75,2], ['1191862-15-2000',147,3], ['1191862-16-2000',151,3],
  ['1191862-18-2000',155,3], ['1191868-8-2000',251,5]
];
const names = `
赫莫萨粉 科林斯粉 浮雕粉 鹿褐 浅灰褐 珊瑚红 肤粉 石榴粉 曙红粉 尖晶红
旧玫瑰红 蒲桃红甲 蒲桃红乙 生赭 葡萄茶 碧玉红 光谱红 橙红 伊特鲁里亚红 熟赭
赭红 朱红 胭脂红 印度深红 玫紫 石榴紫 绣球红 砖红 洋红 庞贝红
正红 棕色 海氏赤褐 凡戴克红 三色堇紫 淡焦红 紫红 维多利亚红 硫黄 淡柠黄
那不勒斯黄 象牙黄 贝壳粉 浅粉桂皮 粉桂皮 桂皮黄 乳黄 金黄 葡萄桂皮 赭鲑色
驼黄 枫色 浅橄榄黄 原麻黄 正黄 柠檬黄 杏黄 黄铁矿黄 橄榄赭 土黄
橙黄 黄橙 杏橙 橙色 桃红 英国红 桂皮红 橙褐 硫磺黄 卡其
香橼黄 黄晶色 浅黄晶 深黄晶 浅灰橄榄 克朗绿 橄榄色 橙晶色 苏丹棕 橄榄绿
浅棕橄榄 深灰橄榄 淡生褐 墨棕 茜棕 烟草棕 凡戴克棕 松石绿 灰青绿 深灰青
黄绿 浅绿黄 夜绿 橄榄黄 蒿绿 安多弗绿 树蛙绿 铬绿 开心果绿 海绿
苯绿 浅瓷绿 正绿 暗翠绿 油绿 二胺绿 哥萨克绿 林肯绿 黑橄榄 深岩绿
尼罗绿 淡王蓝 浅灰青蓝 鼠尾草蓝 钴绿 炉甘石蓝 威尼斯绿 天蓝 孔雀蓝 绿蓝
奥林匹克蓝 正蓝 安特卫普蓝 瑞士蓝 深美第奇蓝 幽绿 里昂深蓝 紫蓝 范德普尔蓝 深泰尔蓝
暗紫黑 深靛蓝 深石板绿 灰薰衣草甲 灰薰衣草乙 蕾丽兰粉 丁香紫 泽兰紫 淡藕紫 乌头紫
灰蓝紫 柔暗紫 蓝紫 灰褐紫 深铅紫 斑鸠菊紫 深石板紫 灰棕 紫胭脂 紫色
红紫 伞鸟紫 暗茜紫 白色 中性灰 矿物灰 暖灰 石板灰 黑色`.trim().split(/\s+/);

let stencil, pendingImage, mask, pixels;
function draw() {
  if (!mask || !inks) return;
  const {width:w,height:h} = canvas;
  const colors = inks.map(c => c.rgb);
  const split = +$('level').value / 100;
  // 按型纸透光度分开纹样和底色，分染线两侧各用一组套色。
  for (let y=0; y<h; y++) {
    const edge = (split * 1.52 - .26 + .25 * Math.sin(3.6 * y/h - 2.8)) * w;
    for (let x=0; x<w; x++) {
      const i = y*w+x;
      const k = mask[i];
      const right = x > edge;
      const paper = right ? colors[1] : colors[0];
      const ink = colors.length === 2 ? colors[right ? 0 : 1] : (right && colors[3]) || colors[2];
      for (let c=0;c<3;c++) pixels.data[i*4+c] = ink[c] + k*(paper[c]-ink[c]);
    }
  }
  ctx.putImageData(pixels,0,0);
}

async function loadPattern(p) {
  stencil = p;
  mask = null;
  canvas.hidden = true;
  $('museum').hidden = true;
  $('progress').textContent = '正在载入' + p.name + '型纸…';
  $('retry').hidden = true;
  for (const btn of $('motifs').children) btn.setAttribute('aria-pressed',btn.textContent === p.name);
  const request = window.AtlasMaterialLoading.image('assets/'+p.id+'.jpg');
  pendingImage = request;
  let img;
  try { img = await request; }
  catch {
    if (request !== pendingImage) return;
    $('progress').textContent = p.name + '型纸载入失败';
    $('retry').hidden = false;
    return;
  }
  if (request !== pendingImage) return;
  const [x,y,w,h] = p.crop;
  const sw = Math.min(w*img.width,h*img.height*canvas.width/canvas.height);
  ctx.drawImage(img,x*img.width+(w*img.width-sw)/2,y*img.height,sw,h*img.height,0,0,canvas.width,canvas.height);
  pixels = ctx.getImageData(0,0,canvas.width,canvas.height);
  mask = new Float32Array(canvas.width*canvas.height);
  for (let i=0; i<mask.length; i++) {
    const tone = pixels.data[i*4+1];
    mask[i] = Math.max(0, Math.min(1, .5+(tone-p.threshold)/86));
  }
  canvas.setAttribute('aria-label',p.name+'纹样配色试染');
  $('museum').href = 'https://www.metmuseum.org/art/collection/search/'+p.id;
  draw();
  canvas.hidden = false;
  $('museum').hidden = false;
  $('progress').textContent = '';
}
$('retry').onclick = () => loadPattern(stencil);
for (const p of patterns) {
  const btn = document.createElement('button');
  btn.textContent = p.name;
  btn.onclick = () => loadPattern(p);
  $('motifs').append(btn);
}
function showSheet([file, first, volume]) {
  const [pid, page] = file.split('-');
  $('scan').src = 'assets/'+file+'.jpg';
  $('archive').href = 'https://dl.ndl.go.jp/pid/'+pid+'/1/'+page;
  $('archive').querySelector('span').textContent = '第 '+volume+' 辑 · 第 '+page+' 幅';
  const positions = ['右上','右下','左上','左下'];
  const target = positions[current-first] ? current : first;
  const ordinal = target - (volume === 2 ? 0 : volume === 3 ? 120 : 240);
  $('location').textContent = '数字辞典第 '+number(target)+' 组，对应原书'+positions[target-first]+'第 '+ordinal+' 号。';
  for (const btn of $('pages').children) btn.setAttribute('aria-pressed', +btn.value === first);
}
for (const sheet of sheets) {
  const btn = document.createElement('button');
  btn.value = sheet[1];
  btn.textContent = number(sheet[1])+'–'+number(sheet[1]+3);
  btn.onclick = () => showSheet(sheet);
  $('pages').append(btn);
}
$('source').onclick = () => {
  showSheet(sheets.find(([,first]) => current >= first && current < first+4) || sheets[3]);
  document.querySelector('dialog').showModal();
};

function paint() {
  $('swatches').replaceChildren(...inks.map(color => {
    const chip = document.createElement('button');
    chip.style.background = color.hex;
    chip.title = color.zh+' · 复制 '+color.hex;
    chip.setAttribute('aria-label',chip.title);
    chip.onclick = () => copy(color.hex,'已复制 '+color.hex);
    return chip;
  }));
  $('inks').replaceChildren(...inks.map(color => {
    const row = document.createElement('div');
    row.className = 'row';
    const name = document.createElement('button');
    name.className = 'name';
    name.innerHTML = '<strong>'+color.zh+'</strong><code>'+color.hex.toUpperCase()+'</code><small>'+color.name+'</small>';
    name.title = '复制 '+color.hex+' · CMYK '+color.cmyk.join(' / ');
    name.onclick = () => copy(color.hex, '已复制 '+color.hex);
    const related = document.createElement('button');
    related.className = 'related';
    related.textContent = '同色 '+color.combinations.length+' 组';
    related.setAttribute('aria-label','查看含'+color.zh+'的组合');
    related.onclick = () => {
      $('query').value = color.hex;
      size = 0;
      filter();
      notify(color.zh+' · '+results.length+' 组');
    };
    row.append(name, related);
    return row;
  }));
  draw();
}

function select(id) {
  current = id;
  $('number').textContent = 'Nº ' + number(id);
  $('index').textContent = '（ '+number(id)+' ）';
  $('source').textContent = sheets.some(([,start]) => id >= start && id < start+4) ? '对照原书' : '原书选页';
  inks = [...groups.get(id)];
  $('kind').textContent = ['双色配合','三色配合','四色配合'][inks.length-2];
  paint();
  const index = results.indexOf(id);
  $('prev').disabled = index <= 0;
  $('next').disabled = index < 0 || index === results.length - 1;
  const grid = $('grid');
  grid.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
  const chosen = grid.children[index];
  if (chosen) {
    chosen.setAttribute('aria-pressed','true');
    reveal();
  }
}

function reveal() {
  const grid = $('grid');
  const chosen = grid.querySelector('[aria-pressed=true]');
  if (!chosen) return;
  const top = chosen.getBoundingClientRect().top - grid.getBoundingClientRect().top;
  if (top < 3 || top + chosen.offsetHeight > grid.clientHeight) grid.scrollTop += top - 4;
}

function filter() {
  const word = $('query').value.trim().toLowerCase();
  document.querySelectorAll('nav button').forEach(btn => btn.setAttribute('aria-pressed', +btn.dataset.size === size));
  results = [...groups.keys()].filter(id => {
    const colors = groups.get(id);
    if (size && colors.length !== size) return false;
    if (/^\d{1,3}$/.test(word)) return id === +word;
    return colors.some(c => c.zh.includes(word) || c.name.toLowerCase().includes(word) || c.hex.includes(word));
  }).sort((a,b) => a-b);
  $('count').textContent = results.length + ' 组';
  $('empty').hidden = !!results.length;
  $('grid').replaceChildren(...results.map(id => {
    const button = document.createElement('button');
    button.innerHTML = '<span>' + groups.get(id).map(c => '<i style="background:' + c.hex + '"></i>').join('') + '</span>' + number(id);
    button.setAttribute('aria-pressed','false');
    button.title = groups.get(id).map(c => c.name).join(' · ');
    button.onclick = () => {
      select(id);
      if (art.getBoundingClientRect().top < 0) window.scrollTo(0,0);
    };
    return button;
  }));
  if (!results.length) {
    $('prev').disabled = $('next').disabled = true;
  } else select(results.includes(current) ? current : results[0]);
}

async function init() {
  const response = await fetch('vendor/dictionary-of-colour-combinations@1.0.2/colors.json');
  if (!response.ok) throw Error(response.status);
  for (const [index,color] of (await response.json()).entries()) {
    color.zh = names[index];
    for (const id of color.combinations) {
      if (!groups.has(id)) groups.set(id, []);
      groups.get(id).push(color);
    }
  }
  // 第三辑第 18 幅右上色票从左到右为苯绿、碧玉红、深靛蓝。
  const trio = groups.get(155);
  groups.set(155, [trio[1],trio[0],trio[2]]);
  loadPattern(patterns[0]);
  $('prev').onclick = () => select(results[results.indexOf(current)-1]);
  $('next').onclick = () => select(results[results.indexOf(current)+1]);
  $('rotate').onclick = () => { inks.push(inks.shift()); paint(); };
  let frame;
  $('level').oninput = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  };
  $('reset').onclick = () => { $('level').value = 48; select(current); };
  $('copy').onclick = () => {
    const css = inks.map((color,i) => '  --wada-' + (i+1) + ': ' + color.hex + ';').join('\n');
    copy(':root {\n' + css + '\n}', '已复制本组色值');
  };
  for (const btn of document.querySelectorAll('nav button')) btn.onclick = () => {
    size = +btn.dataset.size;
    filter();
  };
  $('query').oninput = filter;
  $('clear').onclick = () => { size = 0; $('query').value = ''; filter(); };
  filter();
  new ResizeObserver(reveal).observe($('grid'));
}

window.AtlasMaterialLoading.run(init());
