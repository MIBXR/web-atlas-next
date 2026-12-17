const $ = id => document.getElementById(id);
const art = document.querySelector('svg');
const groups = new Map();
const number = n => String(n).padStart(3,'0');
let current = 155, size = 0, results, inks, noticeTimer;

function announce(text) {
  clearTimeout(noticeTimer);
  $('notice').textContent = text;
  noticeTimer = setTimeout(() => $('notice').textContent = '', 1800);
}

async function copy(text, message) {
  try {
    await navigator.clipboard.writeText(text);
    announce(message);
  } catch {
    prompt('复制以下内容', text);
  }
}

function roles() {
  return { sun: inks[0].hex, sea: inks[1].hex, mountain: inks.at(-1).hex, sky: inks[3] ? inks[2].hex : '#f8f3df' };
}

function paint() {
  Object.entries(roles()).forEach(([role, value]) => art.style.setProperty('--' + role, value));
  $('inks').style.setProperty('--n', inks.length);
  $('inks').replaceChildren(...inks.map((color, i) => {
    const row = document.createElement('div');
    row.className = 'row';
    const role = ['日轮', inks.length === 2 ? '山海' : '近海', inks.length === 4 ? '天空' : '远山', '远山'][i];
    const chip = document.createElement('button');
    chip.className = 'chip';
    chip.style.backgroundColor = color.hex;
    chip.title = role + ' · 复制 ' + color.hex;
    chip.setAttribute('aria-label', chip.title);
    const name = document.createElement('button');
    name.className = 'name';
    name.innerHTML = '<strong>' + color.name + '</strong><small>' + color.hex + '<span>' + role + '</span></small>';
    name.title = '复制 ' + color.hex;
    name.onclick = chip.onclick = () => copy(color.hex, '已复制 ' + color.hex);
    const related = document.createElement('button');
    related.className = 'related';
    related.textContent = '同色 ' + color.combinations.length + ' 组';
    related.setAttribute('aria-label', '查看含 ' + color.name + ' 的组合');
    related.onclick = () => {
      $('query').value = color.hex;
      size = 0;
      filter();
      announce(color.name + ' · ' + results.length + ' 组');
    };
    row.append(chip, name, related);
    return row;
  }));
}

function water() {
  $('water').setAttribute('transform', 'translate(0 ' + (372 - $('level').value * 1.5) + ')');
}

function select(id) {
  current = id;
  $('number').textContent = 'Nº ' + number(id);
  inks = [...groups.get(id)];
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
    return colors.some(c => c.name.toLowerCase().includes(word) || c.hex.includes(word));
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
  for (const color of await response.json()) {
    for (const id of color.combinations) {
      if (!groups.has(id)) groups.set(id, []);
      groups.get(id).push(color);
    }
  }
  $('prev').onclick = () => select(results[results.indexOf(current)-1]);
  $('next').onclick = () => select(results[results.indexOf(current)+1]);
  $('rotate').onclick = () => { inks.push(inks.shift()); paint(); };
  $('level').oninput = water;
  $('reset').onclick = () => { $('level').value = 45; water(); select(current); };
  $('copy').onclick = () => {
    const css = Object.entries(roles()).map(([role,value]) => '  --' + role + ': ' + value + ';').join('\n');
    copy(':root {\n' + css + '\n}', '已复制四个用色角色');
  };
  for (const btn of document.querySelectorAll('nav button')) btn.onclick = () => {
    size = +btn.dataset.size;
    filter();
  };
  $('query').oninput = filter;
  $('clear').onclick = () => { size = 0; $('query').value = ''; filter(); };
  water();
  filter();
  new ResizeObserver(reveal).observe($('grid'));
}

init().catch(() => {
  $('notice').innerHTML = '<button onclick="location.reload()">色板加载失败，点击重试</button>';
});
