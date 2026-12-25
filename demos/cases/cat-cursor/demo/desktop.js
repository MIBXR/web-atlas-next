// Interactive macOS Finder desktop prop: draggable meow.txt icon, inline rename,
// duplicate, compress (.zip), alias, Move to Trash + Undo, 7 color tags, nested context menu,
// TextEdit viewer, and Get Info dialog.

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

const TAG_COLORS = {
  Red: '#ff5147',
  Orange: '#ff9f0a',
  Yellow: '#ffd012',
  Green: '#32d058',
  Blue: '#2f8cff',
  Purple: '#bf5af2',
  Gray: '#98989d',
};

const DOC_OUTLINE = 'M13 3.5h25.5L53 18v40.5a2 2 0 0 1-2 2H13a2 2 0 0 1-2-2v-53a2 2 0 0 1 2-2z';
const TXT_LINES = '<path d="M18 25h28M18 30h24M18 35h27M18 40h16" stroke="#c9c9ce" stroke-width="1.6" stroke-linecap="round"/>';
const ZIP_TEETH = '<path d="M31 4v32" stroke="#a9a9ae" stroke-width="4" stroke-dasharray="2.4 2.4"/><rect x="28" y="35" width="6" height="9" rx="1.6" fill="#a9a9ae"/>';
const ALIAS_BADGE = '<rect x="6" y="46" width="16" height="16" rx="3" fill="#fff" stroke="rgba(0,0,0,.25)" stroke-width=".7"/><path d="M10 58.500c0-5 2.500-7 7-7M14 48.700l3.500 2.800-3.500 2.800" fill="none" stroke="#111" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/>';

const escHtml = s => s.replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);

const fileIconSvg = file => `<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="${DOC_OUTLINE}" fill="#fdfdfd" stroke="rgba(0,0,0,.2)" stroke-width=".7"/>
  ${file.kind === 'zip' ? ZIP_TEETH : TXT_LINES}
  <path d="M38.500 3.500V16a2 2 0 0 0 2 2H53z" fill="#e9e9ec" stroke="rgba(0,0,0,.18)" stroke-width=".7" stroke-linejoin="round"/>
  <text x="32" y="54.500" text-anchor="middle" font-size="9.500" font-weight="600" fill="#8c8c91">${file.kind === 'zip' ? 'ZIP' : 'TXT'}</text>
  ${file.kind === 'alias' ? ALIAS_BADGE : ''}
</svg>`;

const fileBodyText = file => (
  file.kind === 'zip'
    ? 'meow.txt\n(squeezed, but still a cat)'
    : 'meow\nmeow meow\nmeow meow meow\n\nTo do\n1. Nap\n2. Catch the yarn\n3. Nap again'
);

export function createDesktop({ container, getLayout, isReady, isTouch }) {
  const files = [];
  const trash = [];
  let winEl = null;
  let menus = [];
  let closing = false;
  let subTimer = 0;

  function placeFile(file) {
    const lay = getLayout();
    file.el.style.setProperty('--k', lay.k);
    file.el.style.left = `${lay.x + file.x * lay.w}px`;
    file.el.style.top = `${lay.y + file.y * lay.h}px`;
  }

  function moveFile(file, px, py) {
    const lay = getLayout();
    file.x = clamp((px - lay.x) / lay.w, 0, 1);
    file.y = lay.h ? clamp((py - lay.y) / lay.h, 0, 1) : 0;
    placeFile(file);
  }

  function renderFile(file) {
    file.el.querySelector('.pic').innerHTML = fileIconSvg(file);
    file.el.querySelector('.name').innerHTML = (file.tag ? `<u style="background:${TAG_COLORS[file.tag]}"></u>` : '') + escHtml(file.name);
    file.el.setAttribute('aria-label', file.name);
  }

  function findSlot(file) {
    const lay = getLayout();
    const colW = 96 * lay.k, rowH = 104 * lay.k;
    for (let col = 0; col < 9; col++) {
      for (let row = 0; row * rowH <= lay.h + 1; row++) {
        const x = lay.x + lay.w - 10 * lay.k - col * colW;
        const y = lay.y + 6 * lay.k + row * rowH;
        if (x < lay.x) break;
        const free = files.every(other => other === file || Math.abs(parseFloat(other.el.style.left) - x) > colW * 0.7 || Math.abs(parseFloat(other.el.style.top) - y) > rowH * 0.7);
        if (free) { moveFile(file, x, Math.min(y, lay.y + lay.h)); return; }
      }
    }
    file.x = Math.random();
    file.y = Math.random();
    placeFile(file);
  }

  const uniqueName = raw => {
    const [, stem, ext] = /^(.*?)(\.[^.]*)?$/.exec(raw);
    let cand = raw, n = 2;
    while (files.some(f => f.name === cand)) cand = `${stem} ${n++}${ext || ''}`;
    return cand;
  };
  const copyName = raw => {
    const [, stem, ext] = /^(.*?)(\.[^.]*)?$/.exec(raw);
    return uniqueName(stem.replace(/ copy( \d+)?$/, '') + ' copy' + (ext || ''));
  };

  function selectFile(target) {
    for (const f of files) f.el.classList.toggle('sel', f === target);
  }

  function addFile(name, kind) {
    const el = document.createElement('div');
    const file = { el, name, kind, tag: '', x: 1, y: 0 };
    el.className = 'file';
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-haspopup', 'menu');
    el.innerHTML = '<span class="pic"></span><span class="name"></span>';
    el.file = file;
    el.addEventListener('contextmenu', ev => {
      ev.preventDefault();
      if (!ev.target.closest('input')) openMenu(file, ev.clientX, ev.clientY);
    });
    el.addEventListener('keydown', ev => {
      if (ev.target !== el || (ev.key !== 'Enter' && ev.key !== ' ')) return;
      ev.preventDefault();
      const r = el.getBoundingClientRect();
      openMenu(file, r.left + r.width / 2, r.top + r.height / 2, true);
    });
    container.append(el);
    renderFile(file);
    files.push(file);
    findSlot(file);
    return file;
  }

  function spawnCopy(name, kind) {
    if (files.length < 12) selectFile(addFile(name, kind));
  }

  function restoreTrashed(preferTxt) {
    const idx = preferTxt ? trash.findIndex(f => f.kind === 'txt') : trash.length - 1;
    const file = trash.splice(Math.max(0, idx), 1)[0];
    if (!file) return;
    files.push(file);
    placeFile(file);
    file.el.offsetWidth;
    file.el.classList.remove('gone', 'sel');
  }

  function moveToTrash(file) {
    file.el.classList.add('gone');
    files.splice(files.indexOf(file), 1);
    trash.push(file);
    if (!files.length) setTimeout(() => { if (!files.length) restoreTrashed(true); }, 4000);
  }

  function startRename(file) {
    const label = file.el.querySelector('.name');
    const input = document.createElement('input');
    input.type = 'text';
    input.value = file.name;
    input.spellcheck = false;
    input.autocomplete = 'off';
    input.setAttribute('aria-label', 'File name');
    label.style.display = 'none';
    file.el.append(input);
    input.focus();
    const dot = file.name.lastIndexOf('.');
    input.setSelectionRange(0, dot > 0 ? dot : file.name.length);
    let done = false;
    const finish = commit => {
      if (done) return;
      done = true;
      const val = input.value.trim();
      if (commit && val && val !== file.name) file.name = uniqueName(val);
      input.remove();
      label.style.display = '';
      renderFile(file);
    };
    input.addEventListener('keydown', ev => {
      ev.stopPropagation();
      if (ev.key === 'Enter') finish(true);
      else if (ev.key === 'Escape') finish(false);
    });
    input.addEventListener('blur', () => finish(true));
  }

  function closeWindow() {
    if (winEl) winEl.remove();
    winEl = null;
  }

  function openWindow(title, bodyHtml, width, height) {
    closeWindow();
    winEl = document.createElement('section');
    winEl.className = 'mw';
    winEl.setAttribute('role', 'dialog');
    winEl.setAttribute('aria-label', title);
    winEl.innerHTML = `<header><button type="button" aria-label="Close"></button><i></i><i></i><b>${escHtml(title)}</b></header>${bodyHtml}`;
    const lay = getLayout();
    const w = Math.min(width, lay.stageW - 24);
    winEl.style.width = `${w}px`;
    if (height) winEl.style.height = `${height}px`;
    document.body.append(winEl);
    winEl.style.left = `${lay.stageX + (lay.stageW - w) / 2}px`;
    winEl.style.top = `${Math.max(lay.y + 4, (lay.y + lay.bottom - winEl.offsetHeight) / 2)}px`;
    winEl.querySelector('button').onclick = closeWindow;
  }

  const openDocument = file => openWindow(file.name, `<div class="txt">${fileBodyText(file)}</div>`, 340, 220);

  function openInfo(file) {
    const kindLabel = { txt: 'Plain Text Document', zip: 'ZIP archive', alias: 'Alias' }[file.kind];
    const bytes = file.kind === 'zip' ? 214 : fileBodyText(file).length;
    const dateStr = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    openWindow(
      `${file.name} Info`,
      `<dl><dt>Kind:</dt><dd>${kindLabel}</dd><dt>Size:</dt><dd>${bytes} bytes (4 KB on disk)</dd><dt>Where:</dt><dd>Macintosh HD · Users · cat · Desktop</dd><dt>Created:</dt><dd>${dateStr}</dd><dt>Tags:</dt><dd>${file.tag || 'None'}</dd></dl>`,
      290,
    );
  }

  const buildMenuItems = file => [
    ['Open', () => openDocument(file)],
    ['Open With', [['TextEdit (default)', () => openDocument(file)], '-', ['App Store…'], ['Other…']]],
    '-',
    ['Move to Trash', () => moveToTrash(file)],
    '-',
    ['Get Info', () => openInfo(file)],
    ['Rename', () => startRename(file)],
    [`Compress “${file.name}”`, () => spawnCopy(uniqueName(file.name.replace(/\.zip$/, '') + '.zip'), 'zip')],
    ['Duplicate', () => spawnCopy(copyName(file.name), file.kind)],
    ['Make Alias', () => spawnCopy(uniqueName(file.name + ' alias'), 'alias')],
    ['Quick Look', () => openDocument(file)],
    '-',
    ['Copy'],
    ['Share…'],
    '-',
    { tags: file },
    ['Tags…'],
    '-',
    ['Quick Actions', [['Customize…']]],
    ['Services', [['New TextEdit Window Containing Selection', () => openDocument(file)]]],
  ];

  function closeMenus(fromDepth) {
    clearTimeout(subTimer);
    for (const m of menus.splice(fromDepth || 0)) m.remove();
    if (!fromDepth) closing = false;
  }

  function flashAndRun(action, itemEl) {
    if (closing) return;
    closing = true;
    clearTimeout(subTimer);
    const openSet = menus;
    itemEl.classList.remove('on');
    setTimeout(() => itemEl.classList.add('on'), 60);
    setTimeout(() => {
      if (menus !== openSet && menus.length) return;
      for (const m of openSet) m.classList.add('out');
      menus = [];
      closing = false;
      if (action) action();
      setTimeout(() => { for (const m of openSet) m.remove(); }, 220);
    }, 130);
  }

  function mountMenu(items, x, y, flipX) {
    const el = document.createElement('div');
    const depth = menus.length;
    el.className = 'mm';
    el.setAttribute('role', 'menu');
    el.tabIndex = -1;
    const highlight = node => {
      for (const prev of el.querySelectorAll('.on')) if (prev !== node) prev.classList.remove('on');
      if (node) node.classList.add('on');
    };

    for (const entry of items) {
      if (entry === '-') { el.append(document.createElement('hr')); continue; }
      const row = document.createElement('div');
      if (entry.tags) {
        row.className = 'tags';
        for (const name in TAG_COLORS) {
          const dot = document.createElement('b');
          dot.style.backgroundColor = TAG_COLORS[name];
          dot.setAttribute('role', 'menuitemradio');
          dot.setAttribute('aria-label', `${name} tag`);
          dot.setAttribute('aria-checked', String(entry.tags.tag === name));
          if (entry.tags.tag === name) dot.className = 'has';
          dot.onpointerenter = () => highlight(dot);
          dot.onclick = () => flashAndRun(() => {
            entry.tags.tag = entry.tags.tag === name ? '' : name;
            renderFile(entry.tags);
          }, dot);
          row.append(dot);
        }
        row.onpointerenter = () => { highlight(null); closeMenus(depth + 1); };
        el.append(row);
        continue;
      }
      const [label, handler] = entry;
      const hasSub = Array.isArray(handler);
      row.setAttribute('role', 'menuitem');
      row.textContent = label;
      if (hasSub) {
        row.setAttribute('aria-haspopup', 'menu');
        row.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 6 9"><path d="M1.200 1l3.600 3.500L1.200 8"/></svg>');
      }
      const openSub = () => {
        if (menus[depth + 1] && menus[depth + 1].from === row) return;
        closeMenus(depth + 1);
        const r = row.getBoundingClientRect();
        mountMenu(handler, r.right + 1, r.top - 5, r.left - 1).from = row;
      };
      row.onpointerenter = () => {
        if (closing) return;
        highlight(row);
        clearTimeout(subTimer);
        if (hasSub) subTimer = setTimeout(openSub, 120);
        else closeMenus(depth + 1);
      };
      row.onclick = () => (hasSub ? openSub() : flashAndRun(handler, row));
      row.act = row.onclick;
      el.append(row);
    }

    el.onpointerleave = () => { if (!closing && !menus[depth + 1]) highlight(null); };
    for (const ev of ['pointerdown', 'pointerup']) {
      el.addEventListener(ev, e => { if (e.button === 2) e.preventDefault(); });
    }
    document.body.append(el);
    menus.push(el);

    const w = el.offsetWidth, h = el.offsetHeight;
    const lay = getLayout();
    const box = lay.post && lay.squareSize >= h + 8 ? [lay.stageX, lay.stageY, lay.stageX + lay.squareSize, lay.stageY + lay.squareSize] : [0, 0, innerWidth, innerHeight];
    if (x + w > box[2] - 4) x = flipX != null ? flipX - w : x - w;
    x = clamp(x, box[0] + 4, Math.max(box[0] + 4, box[2] - w - 4));
    y = clamp(y, box[1] + 4, Math.max(box[1] + 4, box[3] - h - 4));
    el.style.left = `${Math.round(x)}px`;
    el.style.top = `${Math.round(y)}px`;
    el.light = highlight;
    return el;
  }

  function openMenu(file, x, y, keyboard) {
    if (!isReady()) return;
    closeMenus();
    selectFile(file);
    const menu = mountMenu(buildMenuItems(file), x + 1, y + 1);
    menu.owner = file;
    if (keyboard) menu.light(menu.querySelector('[role=menuitem]'));
  }

  addEventListener('keydown', ev => {
    const inPlay = document.documentElement.classList.contains('play');
    if ((ev.metaKey || ev.ctrlKey) && ev.key === 'z' && trash.length && inPlay && !ev.target.closest('input')) {
      ev.preventDefault();
      restoreTrashed(false);
      return;
    }
    if (!menus.length) {
      if (ev.key === 'Escape') closeWindow();
      return;
    }
    const top = menus[menus.length - 1];
    const items = [...top.querySelectorAll('[role=menuitem]')];
    const idx = items.findIndex(el => el.classList.contains('on'));
    const cur = items[idx];
    if (ev.key === 'Escape') {
      const owner = menus[0].owner;
      closeMenus();
      owner.el.focus({ preventScroll: true });
    } else if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      top.light(items[(idx + (ev.key === 'ArrowDown' ? 1 : idx < 0 ? 0 : -1) + items.length) % items.length]);
    } else if (ev.key === 'ArrowRight' && cur && cur.getAttribute('aria-haspopup')) {
      cur.act();
      const sub = menus[menus.length - 1];
      if (sub !== top) sub.light(sub.querySelector('[role=menuitem]'));
    } else if (ev.key === 'ArrowLeft' && menus.length > 1) {
      closeMenus(menus.length - 1);
    } else if ((ev.key === 'Enter' || ev.key === ' ') && cur) {
      cur.act();
    } else {
      return;
    }
    ev.preventDefault();
    ev.stopPropagation();
  }, true);

  addEventListener('pointerdown', ev => {
    if (ev.target.closest && ev.target.closest('.mm, .mw')) return;
    const hit = ev.target.closest && ev.target.closest('.file');
    if (menus.length) closeMenus();
    selectFile(hit ? hit.file : null);
  }, true);

  return {
    add: addFile,
    move: moveFile,
    open: openMenu,
    put() { for (const f of files) placeFile(f); },
    leave() { closeMenus(); closeWindow(); selectFile(null); },
    get any() { return files.length; },
    get busy() { return !!(menus.length || winEl); },
    on: pt => !!pt && !isTouch() && menus.some(m => {
      const r = m.getBoundingClientRect();
      return pt.x > r.left && pt.x < r.right && pt.y > r.top && pt.y < r.bottom;
    }),
  };
}
