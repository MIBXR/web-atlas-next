/**
 * Allo Configure — Interactive Sticker Collage & Party Poster
 * Builds the dense draggable welcome sticker pile (.sp-pile) with staggered lift-off,
 * authentic scalloped starbursts, curved-text ring seals, tear-off poster flyer,
 * extruded bubble Allo. emblem, and the Marketing "Block Party" poster.
 */

// --- OKLCH P3 Gamut Color Maximizer (matches Allo's vivid sticker palette) ---
function inP3Gamut(L, C, H) {
  const rad = (H * Math.PI) / 180;
  const a = C * Math.cos(rad);
  const b = C * Math.sin(rad);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bl = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  const p3 = [
    0.8224621 * r + 0.177538 * g,
    0.0331941 * r + 0.9668058 * g,
    0.0170827 * r + 0.0723974 * g + 0.9105199 * bl,
  ];
  return p3.every(v => v >= -1e-4 && v <= 1 + 1e-4);
}

export function vividOklch(L, minC, H) {
  let lo = 0;
  let hi = 0.45;
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2;
    if (inP3Gamut(L, mid, H)) lo = mid;
    else hi = mid;
  }
  return `oklch(${L} ${Math.max(minC, lo * 0.98).toFixed(3)} ${H})`;
}

// --- SVG Geometry Builders ---
function starburstPoints(points = 18, outerR = 92, innerR = 79) {
  return Array.from({ length: points * 2 }, (_, idx) => {
    const angle = (Math.PI * idx) / points - Math.PI / 2;
    const rad = idx % 2 ? innerR : outerR;
    return `${(rad * Math.cos(angle)).toFixed(1)},${(rad * Math.sin(angle)).toFixed(1)}`;
  }).join(' ');
}

function starburstSVG(points = 18, innerR = 79, join = 9) {
  const pts = starburstPoints(points, 92, innerR);
  return `<svg class="st-bg" viewBox="-100 -100 200 200" aria-hidden="true" style="--join:${join}">
    <polygon class="st-edge" points="${pts}"/>
    <polygon points="${pts}" stroke-width="${join}"/>
  </svg>`;
}

function curvedRingSVG(id, r, text) {
  const len = Math.round(2 * Math.PI * r) - 2;
  return `<svg class="st-bg" viewBox="-100 -100 200 200" aria-hidden="true">
    <path id="${id}" d="M 0 ${r} A ${r} ${r} 0 1 1 0.1 ${r}" fill="none"/>
    <text><textPath href="#${id}" textLength="${len}" lengthAdjust="spacing">${text}</textPath></text>
  </svg>`;
}

function sparkleSVG() {
  return `<svg viewBox="-50 -50 100 100" aria-hidden="true">
    <path d="M0 -48 C 4 -14 14 -4 48 0 C 14 4 4 14 0 48 C -4 14 -14 4 -48 0 C -14 -4 -4 -14 0 -48 Z"/>
  </svg>`;
}

function glyphCharSVG(ch, widthEm) {
  return `<svg class="st-char" viewBox="0 0 ${widthEm * 100} 80" style="width:${widthEm}em" aria-hidden="true">
    <text x="${widthEm * 50}" y="76.37">${ch}</text>
  </svg>`;
}

// Extruded 3D Allo. bubble wordmark using locally hosted AlloVariable.woff2
function alloWordSVG() {
  const depths = [5, 4, 3, 2, 1, 0]
    .map(p => `<text x="280" y="152" transform="translate(${(p * 3.4).toFixed(1)} ${(p * 5.0).toFixed(1)})">Allo.</text>`)
    .join('');
  return `<svg viewBox="0 0 560 200" role="img" aria-label="Allo.">
    <g class="st-word-depth" aria-hidden="true">${depths}</g>
    <text class="st-word-outline" x="280" y="152">Allo.</text>
  </svg>`;
}

const MARQUEE_LANGS = [
  '70+ languages', 'English', 'Français', 'Español', 'Português', 'Italiano',
  'Deutsch', 'Nederlands', 'Dansk', 'Norsk', 'Svenska', 'Suomi', 'Íslenska',
  'Polski', 'Čeština', 'Slovenčina', 'Magyar', 'Română', 'Hrvatski', 'Türkçe',
  'Eesti', 'Latviešu', 'Lietuvių', 'Māori', 'Tiếng Việt', 'Русский', 'Українська',
  'Български', 'Српски', 'Català', 'Euskara', 'Galego', 'Gaeilge', 'Cymraeg',
];

function buildStickerCatalog(prefix) {
  const c = vividOklch;
  const ring = (id, title, ringText, hue, sizeEm) => ({
    shape: 'ringed',
    g: c(0.88, 0.1, hue),
    k: c(0.36, 0.15, hue),
    e: c(0.96, 0.04, hue),
    body: `${curvedRingSVG(`${prefix}-${id}`, 78, ringText)}<b class="h" style="font-weight:800;font-variation-settings:'ROND' 50;font-size:${sizeEm}em">${title}</b>`,
  });

  const weightLetters = [100, 200, 300, 400, 500, 600, 700, 800, 900]
    .map(w => `<i style="font-weight:${w};font-variation-settings:'ROND' 50">a</i>`).join('');
  const roundLetters = [0, 25, 50, 75, 100]
    .map((r, i) => `<i style="font-weight:800;font-variation-settings:'ROND' ${r}">${'Round'[i]}</i>`).join('');
  const symbolIcons = ['★', '♥', '✕', '⌕', '⌘', '→']
    .map((ch, i) => `<i style="animation-delay:${(i * 0.14).toFixed(2)}s;color:${c(0.82, 0.15, [100, 5, 190, 320, 148, 55][i])}">${ch}</i>`).join('');
  const langItems = [...MARQUEE_LANGS, ...MARQUEE_LANGS]
    .map(name => `<b class="m" style="font-weight:700;font-variation-settings:'ROND' 50">${name}</b>`).join('');
  const flyerTabs = Array.from({ length: 7 }, (_, i) => (
    `<i${i === 2 || i === 5 ? ' class="gone"' : ''}>Make →</i>`
  )).join('');

  return {
    word: {
      g: 'color(display-p3 1 0.4745 0.7882)',
      k: 'color(display-p3 1 0.0627 0.0941)',
      body: alloWordSVG(),
    },
    weight: {
      g: c(0.87, 0.09, 290),
      k: c(0.4, 0.2, 285),
      body: `<p><span>Weight</span><span>100–900</span></p><b>${weightLetters}</b>`,
    },
    round: {
      g: c(0.7, 0.17, 245),
      k: c(0.26, 0.11, 265),
      e: c(0.9, 0.07, 230),
      body: `<b>${roundLetters}</b><p><span>Roundness</span><span>0–100</span></p>`,
    },
    free: {
      g: c(0.62, 0.17, 148),
      k: c(0.94, 0.16, 105),
      e: c(0.94, 0.16, 105),
      body: `${starburstSVG(18, 79, 9)}<span><i>Price</i><b style="font-weight:900;font-variation-settings:'ROND' 100;font-variant-numeric:tabular-nums">$0.00</b><i>Free</i></span>`,
    },
    seal: {
      g: c(0.74, 0.17, 55),
      k: c(0.3, 0.1, 40),
      e: c(0.94, 0.07, 75),
      body: `${curvedRingSVG(`${prefix}-ofl`, 74, 'OPEN SOURCE · SIL OPEN FONT LICENSE · ')}<svg class="st-bg" viewBox="-100 -100 200 200" aria-hidden="true"><circle r="56"/></svg><b style="font-weight:900;font-variation-settings:'ROND' 50">OFL</b>`,
    },
    receipt: {
      shape: 'receipt',
      g: c(0.9, 0.06, 300),
      k: c(0.42, 0.2, 295),
      body: `<div class="rows tn">
        <p class="line"><span>Tabular</span><b>41.10</b></p>
        <p class="line"><span>Nums</span><b>3.29</b></p>
        <p class="line"><span>Total</span><b>44.39</b></p>
      </div>`,
    },
    optical: {
      g: c(0.88, 0.1, 160),
      k: c(0.4, 0.12, 165),
      body: `<p>Optical size 9–32</p><b><i>Aa</i><i>Aa</i><i>Aa</i></b>`,
    },
    glyphs: {
      g: c(0.72, 0.19, 10),
      k: c(0.32, 0.13, 15),
      e: c(0.92, 0.06, 10),
      body: `<b style="font-weight:900;font-variation-settings:'ROND' 100">1023</b><p><span>glyphs</span><span>702 characters</span></p>`,
    },
    accents: {
      g: c(0.9, 0.12, 190),
      k: c(0.45, 0.1, 205),
      body: `<b style="font-weight:700;font-variation-settings:'ROND' 50">é ß ø ñ ç ž å þ</b>`,
    },
    sets: {
      g: c(0.4, 0.16, 268),
      k: c(0.86, 0.1, 230),
      body: `<p>Stylistic sets</p><div>
        <b><span>a</span><span style="font-feature-settings:'ss01' 1">a</span><i>ss01</i></b>
        <b><span>l</span><span style="font-feature-settings:'ss02' 1">l</span><i>ss02</i></b>
        <b><span>4</span><span style="font-feature-settings:'ss03' 1">4</span><i>ss03</i></b>
      </div>`,
    },
    langs: {
      shape: 'tag',
      g: c(0.94, 0.13, 105),
      k: c(0.42, 0.13, 150),
      body: `<div class="roll"><div>${langItems}</div></div>`,
    },
    symbols: {
      g: c(0.28, 0.07, 285),
      k: c(0.82, 0.13, 290),
      body: `<b>${symbolIcons}</b>`,
    },
    arrows: {
      shape: 'half',
      g: c(0.88, 0.2, 125),
      k: c(0.4, 0.13, 145),
      e: c(0.4, 0.13, 145),
      body: `<b class="m" style="font-weight:700;font-variation-settings:'ROND' 50"><span style="font-feature-settings:'clig' 0">-&gt; =&gt;</span> <span class="go">· → ⇒</span></b>`,
    },
    nought: {
      shape: 'pill',
      g: c(0.7, 0.2, 150),
      k: c(0.26, 0.1, 155),
      e: c(0.9, 0.1, 150),
      body: `<b class="m" style="font-weight:700;font-variation-settings:'ROND' 50"><span style="font-feature-settings:'zero' 1">0</span> or O?</b>`,
    },
    frac: {
      shape: 'tile',
      g: c(0.75, 0.13, 185),
      k: c(0.3, 0.08, 200),
      e: c(0.92, 0.06, 185),
      body: `<b class="h" style="font-weight:700;font-size:5em"><span style="font-feature-settings:'frac' 1">3/4</span></b><p class="cap">Fractions</p>`,
    },
    small: {
      shape: 'tile',
      g: c(0.7, 0.17, 245),
      k: c(0.26, 0.11, 265),
      e: c(0.9, 0.07, 230),
      body: `<b class="h" style="font-weight:700;font-size:3em">E=mc<span style="font-feature-settings:'sups' 1">2</span></b>`,
    },
    caps: {
      shape: 'pill',
      g: c(0.93, 0.13, 100),
      k: c(0.45, 0.12, 60),
      body: `<b class="m" style="font-weight:700;font-variation-settings:'ROND' 50">A–Z · a–z</b>`,
    },
    axes: {
      shape: 'tag',
      g: c(0.8, 0.14, 60),
      k: c(0.38, 0.12, 45),
      body: `<div class="rows left">
        <p class="line"><span>wght</span><b>100–900</b></p>
        <p class="line"><span>ROND</span><b>0–100</b></p>
        <p class="line"><span>opsz</span><b>9–32</b></p>
      </div>`,
    },
    keys: {
      shape: 'key',
      g: c(0.96, 0.04, 80),
      k: c(0.52, 0.2, 35),
      body: `<b class="m" style="font-weight:600;font-variation-settings:'ROND' 50">⌘ K</b>`,
    },
    heart: {
      k: c(0.7, 0.21, 8),
      e: c(0.92, 0.06, 8),
      body: glyphCharSVG('♥', 0.9834),
    },
    star: {
      k: c(0.9, 0.17, 100),
      e: c(0.7, 0.18, 55),
      body: glyphCharSVG('★', 0.996),
    },
    spark1: { k: c(0.75, 0.15, 320), body: sparkleSVG() },
    spark2: { k: c(0.75, 0.17, 50), body: sparkleSVG() },
    poster: {
      k: '#f21429',
      e: '#fff9e6',
      body: `<div class="fl" style="--fp:#ffed47">
        <div class="fl-top"><span>Make a</span><b>Poster</b><b>Poster</b><b>Poster</b></div>
        <div class="fl-tabs">${flyerTabs}</div>
      </div>`,
    },
    bonjour: ring('bonjour', 'Bonjour', 'WESTERN EUROPE · 95 GLYPHS · ', 330, 2),
    xinchao: ring('xinchao', 'Xin chào', 'VIỆT NAM · 118 GLYPHS · TIẾNG VIỆT · ', 60, 1.6),
    czesc: ring('czesc', 'Cześć', 'CENTRAL & EASTERN EUROPE · 144 · ', 200, 2.1),
    quotes: {
      shape: 'bubble',
      g: c(0.7, 0.2, 345),
      k: c(0.97, 0.03, 345),
      body: `<b class="m" style="font-weight:700;font-variation-settings:'ROND' 50">“Quotes” — …</b>`,
    },
    money: {
      shape: 'pill',
      g: c(0.84, 0.17, 145),
      k: c(0.28, 0.08, 155),
      e: c(0.95, 0.06, 145),
      body: `<b class="m" style="font-weight:800;font-variation-settings:'ROND' 50">€ ₫ ₹ ₿</b>`,
    },
    black: {
      shape: 'pill',
      g: c(0.3, 0.1, 20),
      k: c(0.8, 0.15, 20),
      body: `<b class="m" style="font-weight:900;font-variation-settings:'ROND' 50">Black 900</b>`,
    },
    sharp: {
      shape: 'tag',
      g: c(0.62, 0.2, 255),
      k: c(0.96, 0.03, 255),
      body: `<b class="h" style="font-weight:800;font-variation-settings:'ROND' 0">Sharp</b>`,
    },
    friendly: {
      shape: 'tag',
      g: c(0.68, 0.22, 40),
      k: c(0.97, 0.05, 80),
      e: c(0.97, 0.05, 80),
      body: `<b class="h" style="font-weight:800;font-variation-settings:'ROND' 50">Friendly</b>`,
    },
  };
}

// Exact desktop & mobile coordinate layouts matching /configure
const DESKTOP_SPOTS = {
  star: { x: 2, y: 2, rot: -12, s: 1.15, z: 2 },
  weight: { x: 42, y: -1, rot: 5, s: 1.1, z: 3 },
  keys: { x: 82, y: -3, rot: 9, s: 1.15, z: 6 },
  czesc: { x: 103, y: 4, rot: 10, s: 1.05, z: 4 },
  sharp: { x: 22, y: 10, rot: 7, s: 1.15, z: 5 },
  poster: { x: 70, y: 13, rot: 8, s: 1.55, z: 7 },
  accents: { x: 44, y: 11, rot: -6, s: 0.95, z: 6 },
  round: { x: 4, y: 20, rot: -8, s: 1.2, z: 6 },
  quotes: { x: 41, y: 22, rot: -7, s: 1.15, z: 8 },
  friendly: { x: 101, y: 22, rot: -9, s: 1.05, z: 8 },
  seal: { x: 97, y: 37, rot: 12, s: 1.25, z: 7 },
  free: { x: 2, y: 37, rot: -12, s: 1.35, z: 9 },
  langs: { x: 36, y: 35, rot: 7, s: 1.1, z: 7 },
  black: { x: 72, y: 33, rot: -5, s: 1.2, z: 9 },
  word: { x: 55, y: 51, rot: -6, s: 1.6, z: 16 },
  heart: { x: 96, y: 52, rot: 14, s: 1.25, z: 9 },
  sets: { x: 11, y: 57, rot: 6, s: 1.15, z: 10 },
  frac: { x: 100, y: 67, rot: -9, s: 1.1, z: 12 },
  symbols: { x: 67, y: 66, rot: 7, s: 1.1, z: 13 },
  nought: { x: 37, y: 69, rot: -9, s: 1.1, z: 14 },
  xinchao: { x: 55, y: 76, rot: -8, s: 1.05, z: 11 },
  glyphs: { x: 6, y: 76, rot: -9, s: 1.3, z: 12 },
  receipt: { x: 82, y: 81, rot: 6, s: 1.2, z: 12 },
  money: { x: 32, y: 82, rot: 8, s: 1.1, z: 15 },
  optical: { x: 41, y: 94, rot: -4, s: 1.25, z: 13 },
  arrows: { x: 104, y: 91, rot: -6, s: 1, z: 15 },
  small: { x: 63, y: 96, rot: 9, s: 1, z: 16 },
  axes: { x: 4, y: 96, rot: 8, s: 1.15, z: 14 },
  bonjour: { x: 83, y: 101, rot: 8, s: 1.1, z: 14 },
  caps: { x: 30, y: 104, rot: -5, s: 1, z: 15 },
  spark1: { x: 60, y: 6, rot: 0, s: 0.85, z: 15 },
  spark2: { x: 25, y: 47, rot: 20, s: 0.8, z: 17 },
};

const MOBILE_SPOTS = {
  star: { x: 2, y: 8, rot: -12, s: 1.3, z: 2 },
  weight: { x: 34, y: 6, rot: 6, s: 1.2, z: 4 },
  poster: { x: 80, y: 18, rot: 8, s: 1.6, z: 5 },
  free: { x: 4, y: 48, rot: -12, s: 1.5, z: 9 },
  word: { x: 46, y: 50, rot: -6, s: 1.9, z: 14 },
  heart: { x: 97, y: 62, rot: 14, s: 1.3, z: 9 },
  glyphs: { x: 12, y: 92, rot: -9, s: 1.3, z: 11 },
  black: { x: 46, y: 96, rot: -4, s: 1.4, z: 12 },
  quotes: { x: 62, y: 4, rot: -4, s: 1.2, z: 4 },
  sharp: { x: 100, y: 38, rot: 9, s: 1.2, z: 4 },
  seal: { x: 80, y: 94, rot: 8, s: 1.4, z: 10 },
  spark1: { x: 60, y: 22, rot: 0, s: 0.9, z: 15 },
};

let topStickerZ = 30;

function attachDraggable(wrapperEl, onSound) {
  let dx = 0;
  let dy = 0;
  let startX = 0;
  let startY = 0;
  let held = false;

  wrapperEl.addEventListener('pointerdown', ev => {
    if (ev.button) return;
    held = true;
    startX = ev.clientX;
    startY = ev.clientY;
    wrapperEl.setPointerCapture(ev.pointerId);
    wrapperEl.style.zIndex = String(++topStickerZ);
    wrapperEl.classList.add('up');
    if (onSound) onSound('pop');
  });

  wrapperEl.addEventListener('pointermove', ev => {
    if (!held) return;
    wrapperEl.style.setProperty('--dx', `${dx + ev.clientX - startX}px`);
    wrapperEl.style.setProperty('--dy', `${dy + ev.clientY - startY}px`);
  });

  const finish = ev => {
    if (!held) return;
    dx += ev.clientX - startX;
    dy += ev.clientY - startY;
    held = false;
    wrapperEl.classList.remove('up');
    if (onSound) onSound('drop');
  };

  wrapperEl.addEventListener('pointerup', finish);
  wrapperEl.addEventListener('pointercancel', () => {
    held = false;
    wrapperEl.style.setProperty('--dx', `${dx}px`);
    wrapperEl.style.setProperty('--dy', `${dy}px`);
    wrapperEl.classList.remove('up');
  });
}

function renderStickerField(spots, catalog, { edge = 0.66, scalePositions = true, staggerLift = false, onSound } = {}) {
  const field = document.createElement('div');
  field.className = 'st-field';

  Object.entries(spots).forEach(([name, spot], idx) => {
    const look = catalog[name];
    if (!look) return;
    const x = scalePositions ? 50 + (spot.x - 50) * 0.86 : spot.x;
    const y = scalePositions ? 50 + (spot.y - 50) * 0.86 : spot.y;

    const at = document.createElement('div');
    at.className = `st-at${name === 'word' ? ' st-at-word' : ''}`;
    at.style.left = `${x}%`;
    at.style.top = `${y}%`;
    at.style.zIndex = String(spot.z || 1);

    if (staggerLift) {
      const topNorm = Math.max(0, y / 100);
      at.style.setProperty('--wait', `${Math.round(topNorm * 300 + ((idx * 53) % 90))}ms`);
      at.style.setProperty('--turn', `${(idx % 2 ? 1 : -1) * (14 + ((idx * 29) % 40))}deg`);
      at.style.setProperty('--drift', `${((idx * 41) % 17) - 8}cqw`);
    }

    const st = document.createElement('div');
    st.className = `st st-${name}${look.shape ? ` sv sv-${look.shape}` : ''}${look.e ? ' st-cut' : ''}`;
    st.style.setProperty('--g', look.g ?? 'transparent');
    st.style.setProperty('--k', look.k ?? '#111');
    if (look.e) {
      st.style.setProperty('--e', look.e);
      st.style.setProperty('--ee', (edge / (2.3 * (spot.s || 1))).toFixed(4));
    }
    st.style.setProperty('--rot', `${spot.rot}deg`);
    st.style.setProperty('--s', String(spot.s || 1));
    st.style.setProperty('--dur', `${(5 + ((idx * 1.37) % 4)).toFixed(2)}s`);
    st.style.setProperty('--delay', `${(-((idx * 2.3) % 7)).toFixed(2)}s`);
    st.style.setProperty('--sway', `${(1 + ((idx * 0.7) % 1.6)).toFixed(2)}deg`);
    st.style.setProperty('--bob', `${(0.1 + ((idx * 0.13) % 0.2)).toFixed(2)}em`);

    const inner = document.createElement('div');
    inner.className = 'st-in';
    inner.innerHTML = look.body;
    st.appendChild(inner);
    at.appendChild(st);
    attachDraggable(at, onSound);
    field.appendChild(at);
  });

  return field;
}

export function mountWelcomePile(container, { narrow = false, onSound } = {}) {
  const catalog = buildStickerCatalog(narrow ? 'cfg-m' : 'cfg-d');
  const spots = narrow ? MOBILE_SPOTS : DESKTOP_SPOTS;
  container.innerHTML = '';
  container.appendChild(renderStickerField(spots, catalog, {
    edge: 0.66,
    scalePositions: true,
    staggerLift: true,
    onSound,
  }));
}

// --- Marketing "Block Party" Poster Preview (.pp) ---
const PARTY_LINES = [
  'BLOCK',
  'PARTY',
  'ON MILL STREET',
  'SATURDAY',
  'THE SIXTH',
  'EVERYONE IS INVITED',
];

function buildPartyStickers() {
  const ink = '#15110d';
  const c = (L, H) => (L === 1 ? '#fff' : vividOklch(L, 0.12, H));
  return {
    a: {
      shape: 'burst',
      g: c(0.86, 140),
      k: ink,
      body: `${starburstSVG(14, 70, 6)}<span class="mid"><b class="h" style="font-size:2.1em">Soup<br>Truck</b><p class="cap">from noon</p></span>`,
    },
    b: {
      shape: 'oval',
      g: c(0.94, 105),
      k: ink,
      body: `<b class="h" style="font-size:2.1em">Pie<br>contest</b><p class="cap">judges wanted</p>`,
    },
    e: {
      shape: 'ringed',
      g: c(0.66, 345),
      k: '#fff',
      body: `${curvedRingSVG('party-ring', 76, 'EVERYONE IS INVITED - BRING A CHAIR - ')}<b class="h">Sat<br>6th</b>`,
    },
    f: { shape: 'pill', g: c(0.8, 60), k: ink, body: `<b class="m">Free!</b>` },
    g: { shape: 'ticket', g: c(0.8, 225), k: ink, body: `<b class="h">2P–10P</b><p class="cap">rain or shine</p>` },
    h: { shape: 'bubble', g: c(0.86, 140), k: ink, body: `<b class="m">Got any ice?</b>` },
    i: { shape: 'tag', g: c(0.66, 345), k: '#fff', body: `<b class="m">Dogs, yes</b>` },
    j: { shape: 'lean', g: c(0.94, 105), k: ink, body: `<b class="m">Mill Street</b>` },
    star: { k: vividOklch(0.9, 0.17, 100), e: vividOklch(0.7, 0.18, 55), body: glyphCharSVG('★', 0.996) },
    heart: { k: vividOklch(0.7, 0.21, 8), e: vividOklch(0.92, 0.06, 8), body: glyphCharSVG('♥', 0.9834) },
  };
}

const PARTY_SPOTS = {
  a: { x: 21, y: 14, rot: -10, s: 2.1, z: 6 },
  b: { x: 82, y: 24, rot: 8, s: 1.75, z: 4 },
  f: { x: 50, y: 41, rot: -8, s: 1.9, z: 8 },
  e: { x: 80, y: 55, rot: -8, s: 2.0, z: 6 },
  g: { x: 22, y: 64, rot: -7, s: 1.9, z: 6 },
  h: { x: 70, y: 78, rot: 6, s: 1.8, z: 7 },
  star: { x: 13, y: 41, rot: 12, s: 1.2, z: 4 },
  i: { x: 86, y: 98, rot: -6, s: 1.8, z: 8 },
  j: { x: 22, y: 98, rot: 5, s: 1.8, z: 8 },
  heart: { x: 53, y: 98, rot: -12, s: 1.4, z: 6 },
};

export function createMarketingPoster({ onSound } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'pv pv-marketing';

  const poster = document.createElement('div');
  poster.className = 'pp';
  wrap.appendChild(poster);

  const fill = document.createElement('div');
  fill.className = 'fill';
  fill.setAttribute('aria-hidden', 'true');

  const measure = document.createElement('div');
  measure.className = 'measure';
  const spans = PARTY_LINES.map(line => {
    const sp = document.createElement('span');
    sp.textContent = line;
    measure.appendChild(sp);
    return sp;
  });
  fill.appendChild(measure);

  const linesBox = document.createElement('div');
  linesBox.className = 'fill-lines';
  fill.appendChild(linesBox);
  poster.appendChild(fill);

  const pileWrap = document.createElement('div');
  pileWrap.className = 'pile';
  pileWrap.appendChild(renderStickerField(PARTY_SPOTS, buildPartyStickers(), {
    edge: 0.66,
    scalePositions: true,
    staggerLift: false,
    onSound,
  }));
  poster.appendChild(pileWrap);

  const fitLines = () => {
    const width = fill.clientWidth;
    const height = fill.clientHeight;
    if (!width || !height) return;
    const scale = width / 580;
    const gap = 9 * scale;
    const frag = document.createDocumentFragment();
    let y = 0;
    for (let i = 0; y < height && i < 24; i++) {
      const idx = i % PARTY_LINES.length;
      const measuredW = spans[idx].offsetWidth || 300;
      const fs = width / (measuredW / 100);
      const p = document.createElement('p');
      p.textContent = PARTY_LINES[idx];
      p.style.fontSize = `${fs.toFixed(2)}px`;
      p.style.marginBottom = `${gap.toFixed(2)}px`;
      frag.appendChild(p);
      y += fs * 0.731 + gap;
    }
    linesBox.innerHTML = '';
    linesBox.appendChild(frag);
  };

  const ro = new ResizeObserver(fitLines);
  ro.observe(fill);
  spans.forEach(s => ro.observe(s));
  requestAnimationFrame(fitLines);

  return {
    el: wrap,
    refit: fitLines,
    destroy: () => ro.disconnect(),
  };
}
