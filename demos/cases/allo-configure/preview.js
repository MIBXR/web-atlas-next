/**
 * Allo Configure — Live Right-Stage Preview Controllers
 * Implements:
 *  - App (WalletBalance inside iPhone frame with scrubbing SVG area chart & rolling currency)
 *  - Marketing (Block Party variable fill poster + draggable party stickers)
 *  - Text (Multi-weight pangram rows & editorial specimen)
 *  - Letters / Languages / Extras (Tokenized .ct sentences with hover .hot & staggered pop)
 *  - Done Receipt Poster (button.ep + .rp-census glyph grid + translucent ink bill + Code-128C barcode)
 */

import {
  WEIGHT_NAMES,
  WEIGHT_PANGRAMS,
  LETTER_OPTIONS,
  LANG_OPTIONS,
  EXTRA_OPTIONS,
  weightBucket,
  weightName,
  weightLabel,
  roundnessWord,
  formatKB,
  buildSpec,
  estimateBuild,
} from './budget.js';
import { createMarketingPoster } from './stickers.js';

const REDUCED_MOTION = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// ============================================================================
// 1. APP PREVIEW — WalletBalance (Interactive Scrubbing Chart + Currency Roll)
// ============================================================================
const WALLET_SERIES = {
  '1D': [15236.2, 15263, 15245.19, 15302.25, 15290.09, 15349.16, 15382.38, 15362.65, 15439.55, 15511.56, 15496, 15551.49, 15600.45],
  '1W': [15748.23, 15800.4, 15862.12, 15823.15, 15771.21, 15693.02, 15717.66, 15649.83, 15632.84, 15672.4, 15581.88, 15612.65, 15600.45],
  '1M': [14306.95, 14360.3, 14288.92, 14494.99, 14458.07, 14662.4, 14796.42, 14732.89, 15012.17, 14957.62, 15239.49, 15455.3, 15600.45],
  '1Y': [10334.74, 10743.35, 10502.56, 11349.48, 11884.41, 11567.35, 12724.25, 13243.85, 12877.16, 14211.98, 14993.98, 14667.47, 15600.45],
};
const WALLET_RANGES = ['1D', '1W', '1M', '1Y'];
const WALLET_CURRENCIES = [
  { code: 'USD', sym: '$', rate: 1 },
  { code: 'GBP', sym: '£', rate: 0.79 },
  { code: 'EUR', sym: '€', rate: 0.92 },
];
const WALLET_TXS = [
  { mark: 'C', who: 'Café Zoë', sub: 'Coffee, 8:42', amt: 4.5, got: false },
  { mark: 'S', who: 'Señor Taco', sub: 'Food, 12:15', amt: 18.2, got: false },
  { mark: 'M', who: 'Marta Iles', sub: 'Paid you, 17:03', amt: 1200, got: true },
  { mark: 'G', who: 'Göteborg Home', sub: 'Yesterday, 14:30', amt: 349, got: false },
];

const CHART_W = 304;
const CHART_H = 56;
const CHART_PAD = 4;

const fmtMoney = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function normalizeY(vals) {
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  return vals.map(v => CHART_PAD + (1 - (v - min) / (max - min || 1)) * (CHART_H - CHART_PAD * 2));
}

const chartX = (i, len) => CHART_PAD + (i / (len - 1)) * (CHART_W - CHART_PAD * 2);

// Fritsch-Carlson monotone cubic Hermite spline path
function buildMonotonePath(ys) {
  const n = ys.length;
  const xs = ys.map((_, i) => chartX(i, n));
  const h = xs.map((x, i) => (i < n - 1 ? xs[i + 1] - x : 0));
  const m = ys.map((y, i) => (i < n - 1 ? (ys[i + 1] - y) / h[i] : 0));
  const tangents = ys.map((_, i) => {
    if (i === 0) return m[0];
    if (i === n - 1) return m[n - 2];
    if (m[i - 1] * m[i] <= 0) return 0;
    const w1 = 2 * h[i] + h[i - 1];
    const w2 = h[i] + 2 * h[i - 1];
    return (w1 + w2) / (w1 / m[i - 1] + w2 / m[i]);
  });
  let d = `M${xs[0].toFixed(2)},${ys[0].toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const step = h[i] / 3;
    d += ` C${(xs[i] + step).toFixed(2)},${(ys[i] + tangents[i] * step).toFixed(2)} ${(xs[i + 1] - step).toFixed(2)},${(ys[i + 1] - tangents[i + 1] * step).toFixed(2)} ${xs[i + 1].toFixed(2)},${ys[i + 1].toFixed(2)}`;
  }
  return d;
}

const RANGE_MS = { '1D': 864e5, '1W': 7 * 864e5, '1M': 30 * 864e5, '1Y': 365 * 864e5 };
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatScrubTime(range, idx, len, nowMs) {
  if (idx === len - 1) return 'Now';
  const dt = new Date(nowMs - ((len - 1 - idx) * RANGE_MS[range]) / (len - 1));
  const hr = `${dt.getHours() % 12 || 12}\u00A0${dt.getHours() < 12 ? 'AM' : 'PM'}`;
  if (range === '1D') return hr;
  if (range === '1W') return `${DAYS[dt.getDay()]} ${hr}`;
  if (range === '1M') return `${dt.getDate()} ${MONTHS[dt.getMonth()]}`;
  return `${MONTHS[dt.getMonth()]} ${dt.getFullYear()}`;
}

function buildFlagSVG(code) {
  const border = '<rect x="0.25" y="0.25" width="15.5" height="11.5" rx="1.75" fill="none" stroke="currentColor" stroke-opacity="0.16" stroke-width="0.5"/>';
  if (code === 'USD') {
    const stripes = [0, 2, 4, 6].map(i => `<rect y="${((i * 12) / 7).toFixed(2)}" width="16" height="${(12 / 7).toFixed(2)}" fill="#c8102e"/>`).join('');
    return `<svg class="wbal-flag" width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><rect width="16" height="12" fill="#fff"/>${stripes}<rect width="7" height="${((12 / 7) * 4).toFixed(2)}" fill="#0a3161"/>${border}</svg>`;
  }
  if (code === 'GBP') {
    return `<svg class="wbal-flag" width="16" height="12" viewBox="0 0 16 12" aria-hidden="true">
      <rect width="16" height="12" fill="#012169"/>
      <path d="M0,0 L16,12 M16,0 L0,12" stroke="#fff" stroke-width="2.4"/>
      <path d="M0,0 L16,12 M16,0 L0,12" stroke="#c8102e" stroke-width="0.8"/>
      <path d="M8,0 V12 M0,6 H16" stroke="#fff" stroke-width="4"/>
      <path d="M8,0 V12 M0,6 H16" stroke="#c8102e" stroke-width="2.4"/>
      ${border}</svg>`;
  }
  const stars = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    const cx = 8 + Math.sin(a) * 3.6;
    const cy = 6 - Math.cos(a) * 3.6;
    const pts = Array.from({ length: 10 }, (__, j) => {
      const r = j % 2 ? 0.36 : 0.85;
      const b = (j / 10) * Math.PI * 2;
      return `${(cx + Math.sin(b) * r).toFixed(2)},${(cy - Math.cos(b) * r).toFixed(2)}`;
    }).join(' ');
    return `<polygon points="${pts}" fill="#ffcc00"/>`;
  }).join('');
  return `<svg class="wbal-flag" width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><rect width="16" height="12" fill="#003399"/>${stars}${border}</svg>`;
}

export function createWalletApp({ mode = 'light', onSound } = {}) {
  let range = '1D';
  let currIdx = 0;
  let rollCount = 0;
  let scrubIdx = null;
  let currentYs = normalizeY(WALLET_SERIES[range]);
  let animRaf = 0;
  const anchorTime = Date.now();
  const gradId = `wbal-g-${Math.random().toString(36).slice(2, 7)}`;
  const clipId = `wbal-c-${Math.random().toString(36).slice(2, 7)}`;

  const root = document.createElement('div');
  root.className = 'pv pv-app';
  root.innerHTML = `
    <div class="ph">
      <div class="ph-in">
        <i class="ph-island" aria-hidden="true"></i>
        <div class="kit kit-wall kit-scope" data-theme="${mode}">
          <article class="k-card wallet-balance wbal-up">
            <div class="wbal-balance">
              <div class="wbal-head">
                <p class="wbal-label">Balance</p>
                <button type="button" class="k-chip wbal-acct" aria-label="Switch currency">
                  <span class="wbal-roll" aria-hidden="true">
                    ${WALLET_CURRENCIES.map(c => `<span class="wbal-face wbal-sizer">${buildFlagSVG(c.code)}${c.code}</span>`).join('')}
                    <span class="wbal-face wbal-live">${buildFlagSVG('USD')}USD</span>
                  </span>
                </button>
              </div>
              <p class="wbal-amount">
                <span class="wbal-int">$15,600</span><span class="wbal-small">.45</span>
              </p>
              <div class="wbal-line">
                <p class="k-num wbal-delta" aria-live="polite"><span class="wbal-delta-txt">+$364.25 (+2.4%)</span> <span class="wbal-delta-arr" aria-hidden="true">↗</span></p>
                <p class="k-num wbal-readout" aria-hidden="true"></p>
              </div>
            </div>
            <div class="wbal-chart">
              <svg width="${CHART_W}" height="${CHART_H}" viewBox="0 0 ${CHART_W} ${CHART_H}" aria-label="Balance history chart">
                <defs>
                  <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stop-color="currentColor" stop-opacity="0.16"/>
                    <stop offset="1" stop-color="currentColor" stop-opacity="0"/>
                  </linearGradient>
                  <clipPath id="${clipId}"><rect class="wbal-clip-rect" x="-8" y="-8" width="${CHART_W + 8}" height="${CHART_H + 16}"/></clipPath>
                </defs>
                <rect class="wbal-hit" width="${CHART_W}" height="${CHART_H}" fill="transparent"/>
                <path class="wbal-area" fill="url(#${gradId})"/>
                <path class="wbal-rest" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path class="wbal-active" clip-path="url(#${clipId})" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <line class="wbal-guide" x1="0" x2="0" y1="-4" y2="${CHART_H + 4}"/>
                <circle class="wbal-dot" cx="0" cy="0" r="4" fill="currentColor" stroke="var(--k-surface)" stroke-width="2"/>
              </svg>
              <div class="k-seg wbal-seg" role="group" aria-label="Range" style="--wbal-i:0">
                <span class="wbal-pill" aria-hidden="true"></span>
                ${WALLET_RANGES.map((r, i) => `<button type="button" class="k-num" data-wr="${r}" aria-pressed="${i === 0}">${r}</button>`).join('')}
              </div>
            </div>
            <div class="wbal-actions">
              <button type="button" class="wbal-act"><span class="k-icon k-lg" aria-hidden="true">↑</span><span class="wbal-act-label">Send</span></button>
              <button type="button" class="wbal-act"><span class="k-icon k-lg" aria-hidden="true">↓</span><span class="wbal-act-label">Receive</span></button>
              <button type="button" class="wbal-act"><span class="k-icon k-lg" aria-hidden="true">↔</span><span class="wbal-act-label">Swap</span></button>
            </div>
          </article>
          <ul class="ph-list"></ul>
        </div>
      </div>
    </div>
  `;

  const phEl = root.querySelector('.ph');
  const phInEl = root.querySelector('.ph-in');
  const kitEl = root.querySelector('.kit');
  const cardEl = root.querySelector('.wallet-balance');
  const acctBtn = root.querySelector('.wbal-acct');
  const rollEl = root.querySelector('.wbal-roll');
  const intEl = root.querySelector('.wbal-int');
  const decEl = root.querySelector('.wbal-small');
  const lineEl = root.querySelector('.wbal-line');
  const deltaTxtEl = root.querySelector('.wbal-delta-txt');
  const deltaArrEl = root.querySelector('.wbal-delta-arr');
  const readoutEl = root.querySelector('.wbal-readout');
  const svgEl = root.querySelector('.wbal-chart svg');
  const clipRectEl = root.querySelector('.wbal-clip-rect');
  const areaPathEl = root.querySelector('.wbal-area');
  const restPathEl = root.querySelector('.wbal-rest');
  const activePathEl = root.querySelector('.wbal-active');
  const guideEl = root.querySelector('.wbal-guide');
  const dotEl = root.querySelector('.wbal-dot');
  const segEl = root.querySelector('.wbal-seg');
  const txListEl = root.querySelector('.ph-list');

  function updateScale() {
    if (!phEl.offsetWidth) return;
    phInEl.style.zoom = String(phEl.offsetWidth / 354);
  }
  const ro = new ResizeObserver(updateScale);
  ro.observe(phEl);
  requestAnimationFrame(updateScale);

  function renderChartGeometry(ys) {
    const len = ys.length;
    const endX = chartX(len - 1, len);
    const activeIdx = scrubIdx === null ? len - 1 : scrubIdx;
    const cx = chartX(activeIdx, len);
    const cy = ys[activeIdx];
    const d = buildMonotonePath(ys);

    areaPathEl.setAttribute('d', `${d} L${endX.toFixed(2)},${CHART_H} L${CHART_PAD},${CHART_H} Z`);
    restPathEl.setAttribute('d', d);
    activePathEl.setAttribute('d', d);
    clipRectEl.setAttribute('width', String(cx + 8));
    guideEl.setAttribute('x1', cx.toFixed(2));
    guideEl.setAttribute('x2', cx.toFixed(2));
    dotEl.setAttribute('cx', cx.toFixed(2));
    dotEl.setAttribute('cy', cy.toFixed(2));
  }

  function renderValues() {
    const curr = WALLET_CURRENCIES[currIdx];
    const series = WALLET_SERIES[range];
    const first = series[0] * curr.rate;
    const last = series[series.length - 1] * curr.rate;
    const diff = last - first;
    const up = diff >= 0;
    const sign = up ? '+' : '−';
    const pct = ((Math.abs(diff) / first) * 100).toFixed(1);

    cardEl.classList.toggle('wbal-up', up);
    cardEl.classList.toggle('wbal-down', !up);

    const displayVal = (scrubIdx === null ? 15600.45 : series[scrubIdx]) * curr.rate;
    const [whole, frac] = fmtMoney(displayVal).split('.');
    intEl.textContent = `${curr.sym}${whole}`;
    decEl.textContent = `.${frac}`;

    deltaTxtEl.textContent = `${sign}${curr.sym}${fmtMoney(Math.abs(diff))} (${sign}${pct}%)`;
    deltaArrEl.textContent = up ? '↗' : '↘';

    const scrubbing = scrubIdx !== null;
    lineEl.classList.toggle('wbal-scrubbing', scrubbing);
    svgEl.classList.toggle('wbal-scrubbing', scrubbing);
    if (scrubbing) {
      readoutEl.textContent = `${curr.sym}${fmtMoney(series[scrubIdx] * curr.rate)} · ${formatScrubTime(range, scrubIdx, series.length, anchorTime)}`;
    }

    txListEl.innerHTML = WALLET_TXS.map(tx => {
      const converted = fmtMoney(tx.amt * curr.rate);
      const amtText = `${tx.got ? '+' : ''}${curr.sym}${converted}`;
      return `<li>
        <span class="ph-mark">${tx.mark}</span>
        <span class="ph-who"><b>${tx.who}</b><small>${tx.sub}</small></span>
        <span class="ph-amt${tx.got ? ' got' : ''}">${amtText}</span>
      </li>`;
    }).join('');
  }

  function animateToRange(nextRange) {
    range = nextRange;
    scrubIdx = null;
    segEl.style.setProperty('--wbal-i', String(WALLET_RANGES.indexOf(range)));
    segEl.querySelectorAll('button').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.wr === range));
    });
    renderValues();

    const targetYs = normalizeY(WALLET_SERIES[range]);
    cancelAnimationFrame(animRaf);
    if (REDUCED_MOTION()) {
      currentYs = targetYs;
      renderChartGeometry(currentYs);
      return;
    }
    const startYs = [...currentYs];
    const startTime = performance.now();
    const tick = now => {
      const t = Math.min(1, (now - startTime) / 600);
      const ease = 1 - Math.pow(1 - t, 4);
      currentYs = targetYs.map((ty, i) => startYs[i] + (ty - startYs[i]) * ease);
      renderChartGeometry(currentYs);
      if (t < 1) animRaf = requestAnimationFrame(tick);
    };
    animRaf = requestAnimationFrame(tick);
  }

  acctBtn.addEventListener('click', () => {
    const prevCurr = WALLET_CURRENCIES[currIdx];
    currIdx = (currIdx + 1) % WALLET_CURRENCIES.length;
    const nextCurr = WALLET_CURRENCIES[currIdx];
    rollCount++;

    rollEl.querySelectorAll('.wbal-live, .wbal-out, .wbal-in').forEach(el => el.remove());
    const outFace = document.createElement('span');
    outFace.className = 'wbal-face wbal-out';
    outFace.innerHTML = `${buildFlagSVG(prevCurr.code)}${prevCurr.code}`;
    const inFace = document.createElement('span');
    inFace.className = 'wbal-face wbal-live wbal-in';
    inFace.innerHTML = `${buildFlagSVG(nextCurr.code)}${nextCurr.code}`;
    rollEl.append(outFace, inFace);
    setTimeout(() => outFace.remove(), 340);

    acctBtn.setAttribute('aria-label', `Currency: ${nextCurr.code}, switch to ${WALLET_CURRENCIES[(currIdx + 1) % 3].code}`);
    renderValues();
    if (onSound) onSound('switch');
  });

  segEl.addEventListener('click', ev => {
    const btn = ev.target.closest('button[data-wr]');
    if (!btn || btn.dataset.wr === range) return;
    animateToRange(btn.dataset.wr);
    if (onSound) onSound('switch');
  });

  root.querySelector('.wbal-actions').addEventListener('click', ev => {
    if (ev.target.closest('.wbal-act') && onSound) onSound('pop');
  });

  const handleScrub = ev => {
    const rect = svgEl.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) * CHART_W;
    const len = currentYs.length;
    const nextIdx = Math.max(0, Math.min(len - 1, Math.round(((x - CHART_PAD) / (CHART_W - CHART_PAD * 2)) * (len - 1))));
    if (nextIdx !== scrubIdx) {
      scrubIdx = nextIdx;
      renderChartGeometry(currentYs);
      renderValues();
    }
  };

  svgEl.addEventListener('pointerdown', ev => {
    svgEl.setPointerCapture(ev.pointerId);
    handleScrub(ev);
  });
  svgEl.addEventListener('pointermove', handleScrub);
  svgEl.addEventListener('pointerleave', () => {
    if (scrubIdx !== null) {
      scrubIdx = null;
      renderChartGeometry(currentYs);
      renderValues();
    }
  });
  svgEl.addEventListener('pointerup', () => {
    if (scrubIdx !== null) {
      scrubIdx = null;
      renderChartGeometry(currentYs);
      renderValues();
    }
  });

  renderValues();
  renderChartGeometry(currentYs);

  return {
    el: root,
    setMode(nextMode) {
      kitEl.dataset.theme = nextMode;
    },
    destroy() {
      cancelAnimationFrame(animRaf);
      ro.disconnect();
    },
  };
}

// ============================================================================
// 2. LETTERS / LANGUAGES / EXTRAS — Character-Level Highlight & Pop (.ct)
// ============================================================================
const SENTENCES = {
  letters: [
    'A banana pancake',
    'Illinois, 10 O’Clock',
    '4 June 1969',
    '$5 coffee, 99¢ refill',
    'Hi! Isn’t it Jiří’s?',
  ],
  languages: [
    'See you there',
    'Schöne Grüße aus Köln',
    'À bientôt, ça ira',
    'Już idę, będę za chwilę',
    'Hẹn gặp bạn ở quán nhé',
    'Увидимся в кафе',
    'Kia ora, āēīōū ĀĒĪŌŪ',
  ],
  extras: [
    '{quotes:“}So o{liga:ff}beat{quotes:”} {quotes:—} a li{liga:tt}le',
    '{brackets:[OK]} {icons:⌫ }{icons:⌕ }{icons:❯ }Next {arrows:->}',
    '{currency:€}4.50 or {currency:₫}49 or {currency:₹}120',
    '{math:1/2} + {math:3/4} {math:≠} {math:∞}',
    '{tnum:11:11.71}',
    '{tnum:08:40.96}',
    '{obliques:I said maybe, not yes}',
  ],
};

const OPT_COLOR_INDEX = {
  ss01: 0, ss02: 2, ss03: 10, ss04: 5, ss05: 7, obliques: 9,
  western: 2, european: 10, vietnamese: 0, cyrillic: 4, maori: 8,
  quotes: 0, liga: 2, brackets: 10, currency: 9, arrows: 11, icons: 3, math: 8, tnum: 6,
};

const OPT_FEAT_MAP = {
  ss01: '"ss01" 1',
  ss02: '"ss02" 1',
  ss03: '"ss03" 1',
  ss04: '"ss04" 1',
  ss05: '"ss05" 1',
  liga: '"liga" 1',
  brackets: '"calt" 1, "case" 1',
  arrows: '"clig" 1',
  math: '"frac" 1',
  tnum: '"tnum" 1',
};

const FALLBACK_OPTS = new Set(['western', 'european', 'vietnamese', 'cyrillic', 'maori', 'quotes', 'currency', 'math']);

function codepointCharset(cp) {
  if (cp <= 127) return 'latin';
  if (cp >= 160 && cp <= 255) return 'western';
  if ('āēīōūĀĒĪŌŪ'.includes(String.fromCodePoint(cp))) return 'maori';
  if ((cp >= 256 && cp <= 383) || (cp >= 536 && cp <= 539) || cp === 402 || cp === 567 || cp === 7838 || (cp >= 7680 && cp <= 7839)) return 'european';
  if (cp === 416 || cp === 417 || cp === 431 || cp === 432 || (cp >= 7840 && cp <= 7929) || (cp >= 768 && cp <= 879)) return 'vietnamese';
  if ((cp >= 1024 && cp <= 1119) || cp === 1168 || cp === 1169) return 'cyrillic';
  if ((cp >= 8192 && cp <= 8303) || (cp >= 688 && cp <= 767)) return 'punctuation';
  return null;
}

function tokenizeSentence(sceneId, line) {
  if (sceneId === 'extras') {
    return line.split(/(\{[^}]*\})/).filter(Boolean).flatMap(part => {
      if (!part.startsWith('{')) return [{ text: part, opt: null }];
      const sep = part.indexOf(':');
      const opt = part.slice(1, sep);
      const val = part.slice(sep + 1, -1);
      if (opt === 'tnum') return [...val].map(ch => ({ text: ch, opt }));
      return [{ text: val, opt }];
    });
  }

  const tokens = [];
  const isDotsLine = line === 'Hi! Isn’t it Jiří’s?';
  const hasViet = /[ạảấầẩẫậắằẳẵặẹẻẽếềểễệịọỏốồổỗộớờởỡợụủứừửữựơư]/.test(line);

  for (const ch of line) {
    let opt = null;
    if (sceneId === 'letters') {
      if (isDotsLine) {
        opt = 'ij!?.,:;’'.includes(ch) ? 'ss05' : null;
      } else if (ch === 'a') opt = 'ss01';
      else if ('Il10O'.includes(ch)) opt = 'ss02';
      else if ('469'.includes(ch)) opt = 'ss03';
      else if ('$¢'.includes(ch)) opt = 'ss04';
    } else {
      const cs = codepointCharset(ch.codePointAt(0));
      if (cs && cs !== 'latin' && cs !== 'punctuation') {
        if (cs === 'maori') opt = 'maori|european';
        else if (hasViet && cs !== 'vietnamese') opt = `vietnamese|${cs}`;
        else opt = cs;
      }
    }
    const prev = tokens[tokens.length - 1];
    if (!opt && prev && !prev.opt) prev.text += ch;
    else tokens.push({ text: ch, opt });
  }
  return tokens;
}

export function createCharacterPreview(sceneId) {
  const wrap = document.createElement('div');
  wrap.className = 'pv pv-text';

  const ct = document.createElement('div');
  ct.className = `ct ct-${sceneId}`;
  wrap.appendChild(ct);

  const items = [];
  const timers = [];

  for (const line of SENTENCES[sceneId]) {
    const p = document.createElement('p');
    const tokens = tokenizeSentence(sceneId, line);
    const hasObl = tokens.some(t => t.opt === 'obliques');
    if (hasObl) p.className = 'text';

    for (const tok of tokens) {
      if (!tok.opt) {
        const sp = document.createElement('span');
        sp.textContent = tok.text;
        p.appendChild(sp);
      } else {
        const em = document.createElement('em');
        em.textContent = tok.text;
        em.dataset.opt = tok.opt;
        const primaryOpt = tok.opt.split('|')[0];
        em.style.setProperty('--hc', `var(--c${OPT_COLOR_INDEX[primaryOpt] ?? 2})`);
        p.appendChild(em);
        items.push({ el: em, opt: tok.opt, on: null, animCount: 0 });
      }
    }
    ct.appendChild(p);
  }

  function applyState(cfg, { weight, feats, hotOpt, animate = true }) {
    const baseFeats = sceneId === 'letters'
      ? (EXTRA_OPTIONS.filter(e => e.on && cfg.extras.includes(e.id) && !/frac|tnum/.test(e.on)).map(e => e.on).join(', ') || 'normal')
      : sceneId === 'extras'
        ? ['"liga" 0, "calt" 0, "clig" 0, "case" 0', ...cfg.alts.map(a => `"${a}" 1`)].join(', ')
        : feats;

    ct.style.fontWeight = String(weight);
    ct.style.fontFeatureSettings = baseFeats;
    if (sceneId === 'letters') {
      ct.style.fontVariationSettings = `"ROND" ${cfg.rond}, "opsz" 32`;
    } else {
      ct.style.fontVariationSettings = `"ROND" ${cfg.rond}`;
    }

    const activeSet = new Set([
      ...cfg.alts,
      ...cfg.langs,
      ...cfg.extras,
      ...(cfg.obliques ? ['obliques'] : []),
    ]);

    const addFeat = f => (baseFeats === 'normal' ? f : `${baseFeats}, ${f}`);
    const changedOn = [];
    const changedOff = [];

    items.forEach(item => {
      const opts = item.opt.split('|');
      const isOn = opts.some(o => activeSet.has(o));
      const isHot = Boolean(hotOpt && opts.includes(hotOpt));
      item.el.classList.toggle('hot', isHot);

      const colorKey = isHot ? hotOpt : opts[0];
      item.el.style.setProperty('--hc', `var(--c${OPT_COLOR_INDEX[colorKey] ?? 2})`);

      if (item.on === null) {
        item.on = isOn;
        paintToken(item, isOn, cfg, addFeat, false);
      } else if (item.on !== isOn) {
        item.on = isOn;
        (isOn ? changedOn : changedOff).push(item);
      } else {
        paintToken(item, isOn, cfg, addFeat, false);
      }
    });

    if (changedOn.length || changedOff.length) {
      timers.forEach(clearTimeout);
      timers.length = 0;
      const runBatch = batch => {
        batch.forEach((item, idx) => {
          const exec = () => paintToken(item, item.on, cfg, addFeat, animate && !REDUCED_MOTION());
          if (!animate || REDUCED_MOTION() || idx === 0) exec();
          else timers.push(setTimeout(exec, idx * 48));
        });
      };
      runBatch(changedOn);
      runBatch(changedOff.reverse());
    }
  }

  function paintToken(item, isOn, cfg, addFeat, pop) {
    const primary = item.opt.split('|')[0];
    const el = item.el;
    el.classList.toggle('away', primary === 'icons' && !isOn);

    if (primary === 'obliques') {
      el.style.fontFamily = isOn ? '"Allo Oblique Weights", "Allo", sans-serif' : '';
      el.style.fontStyle = isOn ? 'italic' : '';
      el.style.fontVariationSettings = isOn ? 'normal' : '';
      el.style.fontFeatureSettings = cfg.alts.length ? addFeat(cfg.alts.map(a => OPT_FEAT_MAP[a]).join(', ')) : '';
    } else if (FALLBACK_OPTS.has(primary)) {
      el.style.fontFamily = isOn ? '' : 'system-ui, -apple-system, sans-serif';
      el.style.fontFeatureSettings = OPT_FEAT_MAP[primary] && isOn ? addFeat(OPT_FEAT_MAP[primary]) : '';
    } else if (OPT_FEAT_MAP[primary]) {
      el.style.fontFeatureSettings = isOn ? addFeat(OPT_FEAT_MAP[primary]) : '';
    }

    if (pop) {
      item.animCount++;
      el.classList.remove('f1', 'f2');
      void el.offsetWidth;
      el.classList.add(item.animCount % 2 ? 'f1' : 'f2');
    }
  }

  return {
    el: wrap,
    update: applyState,
    setHot(hotOpt) {
      for (const item of items) {
        const opts = item.opt.split('|');
        const isHot = Boolean(hotOpt && opts.includes(hotOpt));
        item.el.classList.toggle('hot', isHot);
        const colorKey = isHot ? hotOpt : opts[0];
        item.el.style.setProperty('--hc', `var(--c${OPT_COLOR_INDEX[colorKey] ?? 2})`);
      }
    },
    destroy() {
      timers.forEach(clearTimeout);
    },
  };
}

// ============================================================================
// 3. TEXT PREVIEW (Weights Pangrams / Editorial Specimen)
// ============================================================================
export function createTextPreview() {
  const wrap = document.createElement('div');
  wrap.className = 'pv pv-text';

  return {
    el: wrap,
    update({ weights, showRows }) {
      if (showRows && weights.length) {
        wrap.innerHTML = `<div class="tx-rows${weights.length > 5 ? ' many' : ''}">
          ${weights.map(w => {
            const idx = Math.max(0, Math.min(8, Math.round(weightBucket(w) / 100) - 1));
            return `<p><small>${weightName(w)} ${w}</small><span style="font-weight:${w}">${WEIGHT_PANGRAMS[idx]}</span></p>`;
          }).join('')}
        </div>`;
      } else {
        wrap.innerHTML = `<div class="tx">
          <h3>Sphinx of black quartz, judge my vow</h3>
          <p>Good news travels in round letters. It stops at the café, reads the paper twice, and still gets home before the rain does.</p>
        </div>`;
      }
    },
  };
}

// ============================================================================
// 4. STEP 8 RECEIPT POSTER (Glyph Census Grid + Translucent Ink Bill + Barcode)
// ============================================================================
export const RECEIPT_PALETTES = [
  { id: 'bone', name: 'Bone', paper: '#eceae4', ink: '#131312', spot: '#ff5a1f' },
  { id: 'cobalt', name: 'Cobalt', paper: '#1f2bea', ink: '#f4f1e8', spot: '#ff6a14' },
  { id: 'marine', name: 'Marine', paper: '#ffe14d', ink: '#0a2fd6', spot: '#ff5a1f' },
  { id: 'pulse', name: 'Pulse', paper: '#ff2fb3', ink: '#ffffff', spot: '#ff7a00' },
  { id: 'mint', name: 'Mint', paper: '#c4efd4', ink: '#0c3a2c', spot: '#ff6fb0' },
  { id: 'signal', name: 'Signal', paper: '#fb2b1d', ink: '#0d0a09', spot: '#ff8a7f' },
  { id: 'tangerine', name: 'Tangerine', paper: '#ff6a14', ink: '#151515', spot: '#ffc9a8' },
  { id: 'oxblood', name: 'Oxblood', paper: '#37090f', ink: '#ffc2b3', spot: '#c81e32' },
  { id: 'acid', name: 'Acid', paper: '#d9ff3d', ink: '#10120a', spot: '#a8cc1a' },
  { id: 'carbon', name: 'Carbon', paper: '#121211', ink: '#eeece6', spot: '#6d6c67' },
  { id: 'ozone', name: 'Ozone', paper: '#b6cdd6', ink: '#0e1416', spot: '#f4f7f8' },
  { id: 'sulphur', name: 'Sulphur', paper: '#bcbcb6', ink: '#111110', spot: '#fff200' },
  { id: 'marmalade', name: 'Marmalade', paper: '#ff8a00', ink: '#1b1464', spot: '#ff3d7f' },
  { id: 'sunburn', name: 'Sunburn', paper: '#ffc9a6', ink: '#2a0bd9', spot: '#ff1f4e' },
  { id: 'sherbet', name: 'Sherbet', paper: '#bdf500', ink: '#ff17c9', spot: '#ff8a00' },
];

// Character sets for the authentic background glyph census grid
const CENSUS_SETS = {
  latin: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!?&%@#$*+-=/:;.,()[]{}<>^~',
  western: 'ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿ¡¢£¤¥§©«®°±²³µ¶·¹»¿×÷',
  european: 'ĀāĂăĄąĆćĈĉĊċČčĎďĐđĒēĔĕĖėĘęĚěĜĝĞğĠġĢģĤĥĦħĨĩĪīĬĭĮįİıĲĳĴĵĶķĹĺĻļĽľŁłŃńŅņŇňŊŋŌōŎŏŐőŒœŔŕŖŗŘřŚśŜŝŞşŠšŢţŤťŨũŪūŬŭŮůŰűŲųŴŵŶŷŸŹźŻżŽžȘșȚț',
  vietnamese: 'ĂăĐđĨĩŨũƠơƯưẠạẢảẤấẦầẨẩẪẫẬậẮắẰằẲẳẴẵẶặẸẹẺẻẼẽẾếỀềỂểỄễỆệỈỉỊịỌọỎỏỐốỒồỔổỖỗỘộỚớỜờỞởỠỡỢợỤụỦủỨứỪừỬửỮữỰựỲỳỴỵỶỷỸỹ',
  cyrillic: 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдежзийклмнопрстуфхцчшщъыьэюяЁёЄєІіЇїЈјЉљЊњЋћЎўЏџҐґ',
  maori: 'ĀāĒēĪīŌōŪū',
  punctuation: '–—‘’‚“”„†‡•…‰′″‹›',
  math: '½⅓⅔¼¾⅛⅜⅝⅞⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉℃№™∂∆∏∑−√∞∫≈≠≤≥',
  currency: '€₫₹₺₽₿£¥¢₡₣₤₥₦₧₨₩₪₭₮₱₲₴₵₸',
  arrows: '←↑→↓↔↕↖↗↘↙↩↪↺↻⇥⇤',
  symbols: '⌘⌥⇧⌃⌫⏎✓✕★♥⚠⌕❯○●□■△▲',
};

// Code 128B/C bar width patterns (107 entries)
const CODE128 = '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(' ');

function encodeBarcode128C(digits12) {
  const pairs = digits12.match(/\d\d/g).map(Number);
  const checksum = (105 + pairs.reduce((acc, v, i) => acc + v * (i + 1), 0)) % 103;
  return [105, ...pairs, checksum, 106].flatMap(code =>
    [...CODE128[code]].flatMap((w, i) => Array(Number(w)).fill(i % 2 === 0))
  );
}

// Color math for receipt poster contrast & complementary stage ground
function hexToRgb(hex) {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
}

function rgbToHex(rgb) {
  return '#' + rgb.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
}

function relLum(hex) {
  const [r, g, b] = hexToRgb(hex).map(v => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA, hexB) {
  const [hi, lo] = [relLum(hexA), relLum(hexB)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}

function hexToOklch(hex) {
  const [r, g, b] = hexToRgb(hex).map(v => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L, C: Math.hypot(A, B), H: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}

function stageGroundForPalette(pal) {
  const p = hexToOklch(pal.paper);
  const dom = p.C > 0.04 ? p : [pal.ink, pal.spot].map(hexToOklch).sort((a, b) => b.C - a.C)[0];
  const L = p.L < 0.3 ? p.L + 0.13 : Math.max(0.24, p.L * 0.6);
  let [C, H] = dom.C < 0.04 ? [0.012, 70] : [Math.min(0.065, dom.C * 0.35), (dom.H + 180) % 360];
  if (C > 0.02 && H > 50 && H < 125) {
    H = 32;
    C = Math.max(C, 0.07);
  }
  return `oklch(${L.toFixed(3)} ${C.toFixed(3)} ${H.toFixed(1)})`;
}

function pickBillColors(pal) {
  const candidates = [pal.spot, pal.ink].map(ground => {
    const type = [pal.paper, pal.ink, '#0d0d0d', '#ffffff']
      .filter(c => c !== ground)
      .sort((a, b) => contrastRatio(b, ground) - contrastRatio(a, ground))[0];
    return { ground, type, read: contrastRatio(type, ground), off: contrastRatio(ground, pal.paper) };
  });
  return candidates.find(c => c.read > 4.5 && c.off > 1.35) ||
    candidates.sort((a, b) => b.read * Math.min(2, b.off) - a.read * Math.min(2, a.off))[0];
}

function computeVeilOpacity(pal, billGround) {
  const isLight = relLum(pal.paper) > 0.4;
  const gRgb = hexToRgb(billGround);
  const blend = base => base.map((v, i) => (isLight ? (v * gRgb[i]) / 255 : 255 - ((255 - v) * (255 - gRgb[i])) / 255));
  const lerpRgb = (a, t) => a.map((v, i) => v + (gRgb[i] - v) * t);
  const inkBlended = blend(hexToRgb(pal.ink));
  const paperBlended = blend(hexToRgb(pal.paper));
  let lo = 0.3;
  let hi = 0.97;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    if (contrastRatio(rgbToHex(lerpRgb(inkBlended, mid)), rgbToHex(lerpRgb(paperBlended, mid))) > 1.3) lo = mid;
    else hi = mid;
  }
  return hi;
}

function hashFloat(seed, idx) {
  let x = (seed ^ (idx * 2654435761)) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 2246822519);
  x = Math.imul(x ^ (x >>> 13), 3266489917);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

export function createReceiptPoster({ onCycleColor }) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'ep';
  btn.innerHTML = `<span class="ep-in"><div class="cp-frame"><div class="cp rp">
    <div class="rp-census" aria-hidden="true"></div>
    <div class="rp-bill">
      <i class="rp-ink"></i>
      <i class="rp-veil"></i>
      <div class="rp-type"></div>
    </div>
  </div></div></span>`;

  const frameEl = btn.querySelector('.cp-frame');
  const cpEl = btn.querySelector('.cp.rp');
  const censusEl = btn.querySelector('.rp-census');
  const billEl = btn.querySelector('.rp-bill');
  const inkLayerEl = btn.querySelector('.rp-ink');
  const veilLayerEl = btn.querySelector('.rp-veil');
  const typeEl = btn.querySelector('.rp-type');

  const updateScale = () => {
    if (!frameEl.clientWidth) return;
    cpEl.style.transform = `scale(${(frameEl.clientWidth / 1000).toFixed(4)})`;
  };
  const ro = new ResizeObserver(updateScale);
  ro.observe(frameEl);

  btn.addEventListener('click', () => {
    if (onCycleColor) onCycleColor();
  });

  function update({ cfg, seed, palette, createdAt }) {
    const spec = buildSpec(cfg);
    const est = estimateBuild(spec);
    const pal = palette || RECEIPT_PALETTES[0];
    const billColors = pickBillColors(pal);
    const isLightPaper = relLum(pal.paper) > 0.4;
    const isLightType = relLum(billColors.type) > relLum(billColors.ground);

    btn.style.background = stageGroundForPalette(pal);
    btn.setAttribute('aria-label', `Your poster, in ${pal.name}. Click for another color.`);

    cpEl.style.setProperty('--p', pal.paper);
    cpEl.style.setProperty('--k', pal.ink);
    cpEl.style.setProperty('--s', pal.spot);
    cpEl.style.setProperty('--rg', billColors.ground);
    cpEl.style.setProperty('--rt', billColors.type);
    cpEl.style.setProperty('--r', String(cfg.rond / 100));
    cpEl.style.fontFeatureSettings = cfg.alts.map(a => `"${a}" 1`).join(', ') || 'normal';
    cpEl.style.fontVariationSettings = `"ROND" ${cfg.rond}, "opsz" ${cfg.size === 'text' ? 14 : 32}`;

    inkLayerEl.dataset.on = isLightPaper ? 'light' : 'dark';
    veilLayerEl.style.opacity = computeVeilOpacity(pal, billColors.ground).toFixed(3);

    // Build character census matching active charsets
    const chars = [];
    const seen = new Set();
    for (const csId of spec.charsets) {
      const str = CENSUS_SETS[csId] || '';
      for (const ch of str) {
        if (!seen.has(ch)) {
          seen.add(ch);
          chars.push(ch);
        }
      }
    }
    const charCount = Math.max(1, chars.length);

    // Pick balanced grid column count for 1000x1250 aspect ratio
    let cols = 10;
    let bestScore = Infinity;
    for (let c = 4; c <= 36; c++) {
      const r = Math.ceil(charCount / c);
      const cellRatio = (1000 / c) / (1250 / r);
      const score = Math.abs(Math.log(cellRatio)) + ((r * c - charCount) / c) * 0.5;
      if (score < bestScore) {
        bestScore = score;
        cols = c;
      }
    }
    const rows = Math.ceil(charCount / cols);
    const activeWeights = cfg.variable || spec.kind === 'variable'
      ? WEIGHT_NAMES.map(([w]) => w).filter(w => w >= spec.axes.wght.min && w <= spec.axes.wght.max)
      : (cfg.weights.length ? [...cfg.weights].sort((a, b) => a - b) : [400]);

    const phase = hashFloat(seed, 1) * 6;
    const freq = 2 + hashFloat(seed, 2) * 4;
    const cellFontSize = Math.min(1000 / cols, 1250 / rows) * 0.66;

    // Approximate bill bounding box in 1000x1250 coordinates (bottom-right, 660w, ~720h)
    const billLeft = 1000 - 44 - 660;
    const billRight = 1000 - 44;
    const billTop = 1250 - 44 - 720;
    const billBottom = 1250 - 44;

    censusEl.style.gridTemplate = `repeat(${rows}, 1fr) / repeat(${cols}, 1fr)`;
    censusEl.style.fontSize = `${cellFontSize.toFixed(1)}px`;
    censusEl.innerHTML = chars.map((ch, idx) => {
      const u = (idx % cols) / cols;
      const v = Math.floor(idx / cols) / rows;
      const x = 14 + u * 972;
      const y = 14 + v * 1222;
      const behindBill = x > billLeft && x + 972 / cols < billRight && y > billTop && y + 1222 / rows < billBottom;
      const gone = behindBill && hashFloat(seed, idx + 100) < 0.5;
      const wave = 0.5 + 0.5 * Math.sin(u * freq + v * freq * 1.4 + phase);
      const w = activeWeights[Math.min(activeWeights.length - 1, Math.floor(wave * activeWeights.length))];
      return `<span${gone ? ' class="gone"' : ''} style="font-weight:${w}">${ch === '<' ? '&lt;' : ch === '&' ? '&amp;' : ch}</span>`;
    }).join('');

    // Build receipt rows
    const serial = ((seed * 2654435761) >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(-6);
    const sortedW = [...cfg.weights].sort((a, b) => a - b);
    const weightRows = (cfg.variable || sortedW.length > 5)
      ? [['Weights', cfg.variable ? '100–900, all of them' : sortedW.map(weightLabel).join(', ')]]
      : sortedW.map(w => [weightName(w), String(w), w]);

    const sizeText = cfg.size === 'both' ? 'Display and Text' : cfg.size === 'display' ? 'Display' : 'Text';
    const speaksText = ['English', ...LANG_OPTIONS.filter(l => cfg.langs.includes(l.id)).map(l => l.name)].join(', ');
    const withList = [
      ...LETTER_OPTIONS.filter(a => cfg.alts.includes(a.id)).map(a => a.name),
      ...(cfg.obliques ? ['Obliques'] : []),
      ...EXTRA_OPTIONS.filter(e => cfg.extras.includes(e.id)).map(e => e.name),
    ];
    const withText = withList.length ? withList.join(', ') : 'Nothing extra';

    const dt = new Date(createdAt || Date.now());
    const pad2 = n => String(n).padStart(2, '0');
    const digits12 = `${dt.getFullYear()}${pad2(dt.getMonth() + 1)}${pad2(dt.getDate())}${pad2(dt.getHours())}${pad2(dt.getMinutes())}`;
    const padBars = Array(isLightType ? 6 : 0).fill(false);
    const bits = [...padBars, ...encodeBarcode128C(digits12), ...padBars];
    const barPath = bits.map((bit, i) => (bit !== isLightType ? `M${i} 0h1v1h-1z` : '')).join('');
    const heaviestW = activeWeights[activeWeights.length - 1] || 700;

    const rowsHtml = [
      ['Roundness', `${cfg.rond}, ${roundnessWord(cfg.rond)}`],
      ...weightRows,
      ['Size', sizeText],
      ['Speaks', speaksText],
      ['With', withText],
      ['Characters', String(charCount)],
    ].map(([k, val, w]) => (
      `<p><span${w ? ` style="font-weight:${w}"` : ''}>${k}</span><span>${val}</span></p>`
    )).join('');

    typeEl.innerHTML = `
      <p class="head"><b>Allo</b><span>No. ${serial}</span></p>
      ${rowsHtml}
      <p class="total"><span>Total</span><b style="font-weight:${heaviestW}">${formatKB(est.totalKB)}</b></p>
      <svg class="bars" viewBox="0 0 ${bits.length} 1" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true">
        <path d="${barPath}" fill="currentColor"/>
      </svg>
    `;

    requestAnimationFrame(updateScale);
  }

  return {
    el: btn,
    update,
    destroy() {
      ro.disconnect();
    },
  };
}
