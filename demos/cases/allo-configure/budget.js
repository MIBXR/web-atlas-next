/**
 * Allo Configure — Font Subset Budget & Manifest Model
 * Clean zero-framework implementation of Allo's glyph-count & master-cut KB model,
 * file manifest builder, CSS recipe generator, and compact URL state codec.
 */

export const FULL_WOFF2_KB = 952;
export const FULL_TTF_KB = 2458;

const AXIS_DEF = {
  wght: { min: 100, max: 900, stops: [100, 400, 900] },
  opsz: { min: 9, max: 32, stops: [14, 20, 32] },
  ROND: { min: 0, max: 100, stops: [0, 50, 100] },
};

const AXES = ['wght', 'ROND', 'opsz'];

export const WEIGHT_NAMES = [
  [100, 'Thin'],
  [200, 'ExtraLight'],
  [300, 'Light'],
  [400, 'Regular'],
  [500, 'Medium'],
  [600, 'SemiBold'],
  [700, 'Bold'],
  [800, 'ExtraBold'],
  [900, 'Black'],
];

export const WEIGHT_PANGRAMS = [
  'Sphinx of black quartz',
  'Pack my box with jugs',
  'Quick daft zebras jump',
  'My big sphinx of quartz',
  'Five boxing wizards',
  'Waltz, bad nymph',
  'Glib jocks quiz nymphs',
  'Bright vixens jump',
  'Quick wafting zephyrs',
];

export const ROUND_WORDS = [
  [16, 'Crisp'],
  [32, 'Neat'],
  [43, 'Warm'],
  [59, 'Friendly'],
  [79, 'Soft'],
  [100, 'Bubbly'],
];

export function roundnessWord(v) {
  const val = Math.max(0, Math.min(100, Math.round(v)));
  return (ROUND_WORDS.find(([max]) => val <= max) || ROUND_WORDS[3])[1];
}

export function weightBucket(w) {
  return Math.min(900, Math.max(100, Math.floor(w / 100) * 100));
}

export function weightSpan(bucket) {
  return [bucket, Math.min(900, bucket + 99)];
}

export function weightName(w) {
  const b = weightBucket(w);
  const found = WEIGHT_NAMES.find(([val]) => val === b);
  return found ? found[1] : 'Regular';
}

export function weightLabel(w) {
  const rounded = Math.round(w);
  const b = weightBucket(rounded);
  return rounded === b ? weightName(b) : `${weightName(b)} ${rounded}`;
}

export function roundTag(r) {
  return Math.round(r) === 50 ? 'Friendly' : `Round${Math.round(r)}`;
}

// Measured KB calibration rows from Allo v1.2.5 subsetting benchmarks:
// [woff2KB, ttfKB] per glyph count and master-cut multiplier (1, 2, 3, 9, 27).
const CALIBRATION_ROWS = [
  { glyphs: 102, cuts: { 1: [10.9, 24.5], 2: [26.4, 54.3], 3: [36.3, 67.6], 9: [85.7, 162.1], 27: [220.0, 446.2] }, oblique: [13.0, 21.8] },
  { glyphs: 278, cuts: { 1: [19.7, 52.8], 2: [46.3, 114.2], 3: [63.0, 141.1], 9: [146.1, 337.1], 27: [381.8, 953.1] }, oblique: [26.1, 49.0] },
  { glyphs: 430, cuts: { 1: [24.1, 65.3], 2: [55.9, 140.2], 3: [75.3, 172.4], 9: [173.4, 417.9], 27: [454.0, 1153.9] }, oblique: [33.1, 64.3] },
  { glyphs: 995, cuts: { 1: [53.8, 152.2], 2: [123.7, 318.2], 3: [165.8, 392.7], 9: [366.3, 922.5], 27: [901.5, 2341.5] }, oblique: [70.2, 145.9] },
];

const CUT_KEYS = [1, 2, 3, 9, 27];

export const CHARSETS = [
  { id: 'latin', name: 'Basic Latin', glyphs: 113, range: 'U+0000-007F', required: true },
  { id: 'western', name: 'Western European', glyphs: 95, range: 'U+00A0-00FF' },
  { id: 'european', name: 'Central & Eastern', glyphs: 144, range: 'U+0100-017F, U+0192, U+0218-021B, U+0237, U+1E24-1E25, U+1E36-1E37, U+1E80-1E85, U+1E9E' },
  { id: 'vietnamese', name: 'Vietnamese', glyphs: 118, range: 'U+00C0-00C3, U+00C8-00CA, U+00CC-00CD, U+00D2-00D5, U+00D9-00DA, U+00DD, U+00E0-00E3, U+00E8-00EA, U+00EC-00ED, U+00F2-00F5, U+00F9-00FA, U+00FD, U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01B0, U+0300-036F, U+1EA0-1EF9' },
  { id: 'cyrillic', name: 'Cyrillic', glyphs: 131, range: 'U+0400-045F, U+0490-0491' },
  { id: 'maori', name: 'Te reo Māori', glyphs: 11, range: 'U+0100-0101, U+0112-0113, U+012A-012B, U+014C-014D, U+016A-016B, U+0304' },
  { id: 'punctuation', name: 'Typographic punctuation', glyphs: 32, range: 'U+02BC, U+02C4-02C5, U+02DD, U+02EE, U+2000-206F' },
  { id: 'math', name: 'Math & fractions', glyphs: 38, range: 'U+02E2, U+1D43-1D58, U+2070-209F, U+2100-218F, U+2200-22FF' },
  { id: 'currency', name: 'Currency', glyphs: 25, range: 'U+058F, U+060B, U+09F3, U+0E3F, U+17DB, U+20A0-20CF' },
  { id: 'arrows', name: 'Arrows', glyphs: 19, range: 'U+2190-21FF' },
  { id: 'symbols', name: 'Interface symbols', glyphs: 31, range: 'U+2300-27BF' },
];

export const FEATURES = [
  { id: 'liga', tag: 'liga', name: 'Ligatures', glyphs: 14, css: '"liga" 1', onByDefault: true },
  { id: 'case', tag: 'case', name: 'Case-sensitive forms', glyphs: 41, css: '"case" 1' },
  { id: 'calt', tag: 'calt', name: 'Raised brackets', glyphs: 0, css: '"calt" 1', requires: { features: ['case'] }, onByDefault: true },
  { id: 'clig', tag: 'clig', name: 'Typed arrows', glyphs: 0, css: '"clig" 1', requires: { charsets: ['arrows'] }, onByDefault: true },
  { id: 'tnum', tag: 'tnum', name: 'Tabular figures', glyphs: 16, css: '"tnum" 1' },
  { id: 'frac', tag: 'frac', name: 'Fractions', glyphs: 21, css: '"frac" 1' },
  { id: 'ss01', tag: 'ss01', name: 'Single-story a', glyphs: 22, css: '"ss01" 1' },
  { id: 'ss02', tag: 'ss02', name: 'Distinct I, l, 1, 0', glyphs: 21, css: '"ss02" 1' },
  { id: 'ss03', tag: 'ss03', name: 'Open 4, 6, 9', glyphs: 3, css: '"ss03" 1' },
  { id: 'ss04', tag: 'ss04', name: 'Broken-bar $ ¢', glyphs: 2, css: '"ss04" 1' },
  { id: 'ss05', tag: 'ss05', name: 'Round dots', glyphs: 122, css: '"ss05" 1' },
];

export const LETTER_OPTIONS = [
  { id: 'ss01', name: 'Single-story a', sample: 'a' },
  { id: 'ss02', name: 'Distinct I, l, 1, 0', sample: 'Il10' },
  { id: 'ss03', name: 'Open 4, 6, 9', sample: '469' },
  { id: 'ss04', name: 'Broken-bar $ ¢', sample: '$¢' },
  { id: 'ss05', name: 'Round dots', sample: 'ij!?' },
];

export const LANG_OPTIONS = [
  { id: 'western', name: 'Western European', hello: 'Grüß dich' },
  { id: 'european', name: 'Central & Eastern', hello: 'Cześć' },
  { id: 'vietnamese', name: 'Vietnamese', hello: 'Chào bạn' },
  { id: 'cyrillic', name: 'Cyrillic', hello: 'Привет' },
  { id: 'maori', name: 'Te reo Māori', hello: 'Tēnā koe' },
];

export const EXTRA_OPTIONS = [
  { id: 'quotes', name: 'Punctuation', sample: '“ ” — …', sets: ['punctuation'] },
  { id: 'liga', name: 'Ligatures', sample: 'ff tt ft', on: '"liga" 1', feats: ['liga'] },
  { id: 'brackets', name: 'Brackets', sample: '[OK]', on: '"calt" 1, "case" 1', feats: ['calt', 'case'] },
  { id: 'currency', name: 'Currency', sample: '€ ₫ ₹ ₿', sets: ['currency'] },
  { id: 'arrows', name: 'Arrows', sample: '→ ↗ ↩', on: '"clig" 1', sets: ['arrows'], feats: ['clig'] },
  { id: 'icons', name: 'Icons', sample: '⌫ ⌕ ❯', sets: ['symbols'] },
  { id: 'math', name: 'Math & fractions', sample: '¾ ≠ ∞ √', on: '"frac" 1', sets: ['math'], feats: ['frac'] },
  { id: 'tnum', name: 'Tabular', sample: '10:45', on: '"tnum" 1', feats: ['tnum'] },
];

export function hasMultipleWeights(cfg) {
  return cfg.variable || cfg.weights.length > 1;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function interpGlyphs(glyphs, getter) {
  let idx = CALIBRATION_ROWS.findIndex(r => r.glyphs >= glyphs);
  idx = idx < 0 ? CALIBRATION_ROWS.length - 1 : Math.max(1, idx);
  const lo = CALIBRATION_ROWS[idx - 1];
  const hi = CALIBRATION_ROWS[idx];
  const t = (glyphs - lo.glyphs) / (hi.glyphs - lo.glyphs);
  return lerp(getter(lo), getter(hi), t);
}

function estimateCutKB(glyphs, cuts, format = 'woff2') {
  const col = format === 'woff2' ? 0 : 1;
  const scale = format === 'woff' ? 0.55 : 1;
  let idx = CUT_KEYS.findIndex(k => k >= cuts);
  idx = idx < 0 ? CUT_KEYS.length - 1 : Math.max(1, idx);
  const loCut = CUT_KEYS[idx - 1];
  const hiCut = CUT_KEYS[idx];
  const logT = (Math.log(cuts) - Math.log(loCut)) / (Math.log(hiCut) - Math.log(loCut));
  return scale * interpGlyphs(glyphs, row => (
    cuts === 1 ? row.cuts[1][col] : lerp(row.cuts[loCut][col], row.cuts[hiCut][col], logT)
  ));
}

function estimateObliqueKB(glyphs, format = 'woff2') {
  const col = format === 'woff2' ? 0 : 1;
  return interpGlyphs(glyphs, row => row.oblique[col]);
}

function axisCutCount(axisName, range) {
  const minV = axisName === 'opsz' ? Math.max(14, range.min) : range.min;
  const maxV = axisName === 'opsz' ? Math.max(14, range.max) : range.max;
  if (minV === maxV) return 1;
  return 2 + AXIS_DEF[axisName].stops.filter(s => s > minV && s < maxV).length;
}

function overlapGlyphAdjust(charsets) {
  const hasEuro = charsets.includes('european');
  const hasViet = charsets.includes('vietnamese');
  const vietExtra = hasViet ? (charsets.includes('western') ? 0 : 32) + (hasEuro ? 0 : 8) : 0;
  const maoriOverlap = charsets.includes('maori') ? (hasEuro ? 10 : 0) + (hasViet ? 1 : 0) : 0;
  return vietExtra - maoriOverlap;
}

export function countSpecGlyphs(spec) {
  let total = overlapGlyphAdjust(spec.charsets);
  for (const cs of CHARSETS) {
    if (cs.required || spec.charsets.includes(cs.id)) total += cs.glyphs;
  }
  for (const ft of FEATURES) {
    if (spec.features.includes(ft.id)) total += ft.glyphs;
  }
  return total;
}

function normalizeSpec(raw) {
  const charsetSet = new Set(['latin', ...raw.charsets]);
  const featureSet = new Set(raw.features);
  for (const fid of [...featureSet]) {
    const req = FEATURES.find(f => f.id === fid)?.requires;
    if (req?.charsets) req.charsets.forEach(c => charsetSet.add(c));
    if (req?.features) req.features.forEach(f => featureSet.add(f));
  }
  const axes = {};
  for (const a of AXES) {
    const def = AXIS_DEF[a];
    const r = raw.axes[a];
    axes[a] = {
      min: Math.max(def.min, Math.min(r.min, r.max)),
      max: Math.min(def.max, Math.max(r.min, r.max)),
    };
  }
  const instances = [];
  for (const inst of raw.instances) {
    if (!instances.some(o => o.wght === inst.wght && o.opsz === inst.opsz && o.ROND === inst.ROND)) {
      instances.push(inst);
    }
  }
  instances.sort((a, b) => a.ROND - b.ROND || a.opsz - b.opsz || a.wght - b.wght);
  let formats = raw.formats.filter((f, i, arr) => arr.indexOf(f) === i);
  if (raw.kind === 'variable') formats = formats.filter(f => f !== 'otf');
  if (!formats.length) formats = ['woff2'];

  return {
    ...raw,
    axes,
    instances,
    defaults: (raw.defaults || []).filter((f, i, arr) => arr.indexOf(f) === i),
    charsets: CHARSETS.map(c => c.id).filter(id => charsetSet.has(id)),
    features: FEATURES.map(f => f.id).filter(id => featureSet.has(id)),
    formats: ['woff2', 'woff', 'ttf', 'otf'].filter(f => formats.includes(f)),
  };
}

export function buildSpec(cfg) {
  const sortedWeights = [...cfg.weights].sort((a, b) => a - b);
  const rondRange = { min: cfg.rond, max: cfg.rond };
  const opszRange = cfg.size === 'both'
    ? { min: 9, max: 32 }
    : cfg.size === 'display'
      ? { min: 32, max: 32 }
      : { min: 14, max: 14 };
  const wghtRange = cfg.variable
    ? { min: 100, max: 900 }
    : { min: sortedWeights[0] ?? 400, max: sortedWeights[sortedWeights.length - 1] ?? 400 };
  const chosenExtras = EXTRA_OPTIONS.filter(e => cfg.extras.includes(e.id));

  const base = {
    axes: { wght: wghtRange, ROND: rondRange, opsz: opszRange },
    charsets: [...cfg.langs, ...chosenExtras.flatMap(e => e.sets || [])],
    features: chosenExtras.flatMap(e => e.feats || []),
    defaults: cfg.alts,
    obliques: cfg.obliques,
    formats: cfg.formats,
  };

  const wList = cfg.variable ? WEIGHT_NAMES.map(([w]) => w) : sortedWeights;
  if (!wList.length) {
    return normalizeSpec({ kind: 'static', instances: [], ...base });
  }

  const useVariable = (hasMultipleWeights(cfg) && cfg.files)
    ? cfg.files === 'one'
    : (cfg.variable || cfg.size === 'both');

  if (useVariable) {
    return normalizeSpec({ kind: 'variable', instances: [], ...base });
  }

  const sizes = cfg.size === 'both' ? [14, 32] : [opszRange.min];
  const instances = wList.flatMap(w => sizes.map(o => ({ wght: w, ROND: rondRange.min, opsz: o })));
  return normalizeSpec({ kind: 'static', instances, ...base });
}

function fileStem(spec, inst) {
  const sizeTag = o => (o === 14 ? 'Text' : o === 32 ? 'Display' : `${+o.toFixed(1)}pt`);
  if (inst) {
    if (inst.opsz === 32) {
      return ['AlloDisplay', weightLabel(inst.wght), roundTag(inst.ROND)].join('-').replace(/ /g, '');
    }
    return ['Allo', weightLabel(inst.wght), roundTag(inst.ROND), ...(inst.opsz === 14 ? [] : [sizeTag(inst.opsz)])]
      .join('-').replace(/ /g, '');
  }
  const { wght, ROND, opsz } = spec.axes;
  return [
    'AlloVariable',
    ...(wght.min === wght.max ? [weightLabel(wght.min)] : wght.min === 100 && wght.max === 900 ? [] : [`${wght.min}to${wght.max}`]),
    ...(ROND.min === ROND.max ? [roundTag(ROND.min)] : []),
    ...(opsz.min === opsz.max ? [sizeTag(opsz.min)] : []),
  ].join('-').replace(/ /g, '');
}

function obliqueWeights(spec) {
  if (spec.kind === 'static') {
    return [...new Set(spec.instances.map(i => Math.round(i.wght / 100) * 100))].sort((a, b) => a - b);
  }
  return WEIGHT_NAMES.map(([w]) => w).filter(w => w >= spec.axes.wght.min && w <= spec.axes.wght.max);
}

export function estimateBuild(specInput) {
  const spec = normalizeSpec(specInput);
  const glyphs = countSpecGlyphs(spec);
  const files = [];
  let masters = 0;

  for (const fmt of spec.formats) {
    if (spec.kind === 'variable') {
      masters = AXES.reduce((acc, a) => acc * axisCutCount(a, spec.axes[a]), 1);
      files.push({
        name: `${fileStem(spec)}.${fmt}`,
        format: fmt,
        role: 'variable',
        kb: estimateCutKB(glyphs, masters, fmt),
      });
    } else {
      masters = spec.instances.length;
      for (const inst of spec.instances) {
        files.push({
          name: `${fileStem(spec, inst)}.${fmt}`,
          format: fmt,
          role: 'static',
          kb: estimateCutKB(glyphs, 1, fmt),
        });
      }
    }
    if (spec.obliques) {
      for (const w of obliqueWeights(spec)) {
        files.push({
          name: `Allo-${weightLabel(w)}Oblique.${fmt === 'ttf' ? 'otf' : fmt}`,
          format: fmt,
          role: 'oblique',
          kb: estimateObliqueKB(glyphs, fmt),
        });
      }
    }
  }

  const totalKB = files.reduce((sum, f) => sum + f.kb, 0);
  return { spec, glyphs, masters, files, totalKB };
}

export function totalKBFor(cfg) {
  return estimateBuild(buildSpec(cfg)).totalKB;
}

export function fullBaselineKB(cfg) {
  return (cfg.formats.includes('woff2') ? FULL_WOFF2_KB : 0) +
    (cfg.formats.some(f => f !== 'woff2') ? FULL_TTF_KB : 0);
}

export function formatKB(kb) {
  return kb >= 1000 ? `${(kb / 1000).toFixed(2)} MB` : `${Math.round(kb)} KB`;
}

export function groupManifestFiles(files) {
  const hasDisplay = files.some(f => f.name.startsWith('AlloDisplay-'));
  if (!files.some(f => f.role === 'variable') && !hasDisplay) return files;
  return ['woff2', 'ttf', 'otf'].flatMap(ext => {
    const group = files.filter(f => f.name.endsWith(`.${ext}`));
    const obliques = group.filter(f => f.role === 'oblique');
    const regulars = group.filter(f => f.role !== 'oblique');
    if (!obliques.length) return regulars;
    return [
      ...regulars,
      {
        name: `Obliques${hasDisplay ? ' (Text only)' : ''}, ${obliques.length} .${ext} file${obliques.length > 1 ? 's' : ''}`,
        kb: obliques.reduce((s, f) => s + f.kb, 0),
        role: 'oblique-group',
      },
    ];
  });
}

export function generateRecipeCSS(cfg) {
  const spec = buildSpec(cfg);
  const { totalKB, files } = estimateBuild(spec);
  const unicodeRanges = CHARSETS.filter(c => spec.charsets.includes(c.id)).map(c => c.range).join(', ');
  const blocks = [
    `/* Allo Custom Subset Recipe · Estimated ${formatKB(totalKB)} (${files.length} font file${files.length === 1 ? '' : 's'}) */`,
    `/* Roundness: ROND ${Math.round(cfg.rond)} (${roundnessWord(cfg.rond)}) | Optical size: ${cfg.size || 'text'} */`,
  ];

  if (spec.kind === 'variable') {
    const w = spec.axes.wght;
    blocks.push(`@font-face {\n  font-family: "Allo";\n  src: url("./fonts/${fileStem(spec)}.woff2") format("woff2");\n  font-weight: ${w.min === w.max ? w.min : `${w.min} ${w.max}`};\n  font-display: swap;\n  unicode-range: ${unicodeRanges};\n}`);
  } else {
    for (const inst of spec.instances) {
      const fam = inst.opsz === 32 ? 'Allo Display' : 'Allo';
      blocks.push(`@font-face {\n  font-family: "${fam}";\n  src: url("./fonts/${fileStem(spec, inst)}.woff2") format("woff2");\n  font-weight: ${inst.wght};\n  font-display: swap;\n  unicode-range: ${unicodeRanges};\n}`);
    }
  }

  if (spec.obliques) {
    for (const w of obliqueWeights(spec)) {
      blocks.push(`@font-face {\n  font-family: "Allo";\n  src: url("./fonts/Allo-${weightLabel(w)}Oblique.woff2") format("woff2");\n  font-weight: ${w};\n  font-style: italic;\n  font-display: swap;\n}`);
    }
  }

  const feats = [
    ...cfg.alts.map(a => `"${a}" 1`),
    ...spec.features
      .map(id => FEATURES.find(f => f.id === id))
      .filter(f => f && !f.onByDefault)
      .map(f => f.css),
  ];

  const bodyRules = [
    '  font-family: "Allo", system-ui, sans-serif;',
    `  font-variation-settings: "ROND" ${Math.round(cfg.rond)}${cfg.size === 'display' ? ', "opsz" 32' : cfg.size === 'text' ? ', "opsz" 14' : ''};`,
  ];
  if (cfg.size === 'both') bodyRules.push('  font-optical-sizing: auto;');
  if (feats.length) bodyRules.push(`  font-feature-settings: ${feats.join(', ')};`);
  blocks.push(`body {\n${bodyRules.join('\n')}\n}`);

  return blocks.join('\n\n') + '\n';
}

export function encodeConfigHash(cfg, seed, ink) {
  const compact = {
    r: Math.round(cfg.rond),
    w: cfg.variable ? 'all' : cfg.weights,
    s: cfg.size,
    f: cfg.files,
    a: cfg.alts,
    o: cfg.obliques ? 1 : 0,
    l: cfg.langs,
    e: cfg.extras,
    m: cfg.formats,
    sd: seed,
    k: ink,
  };
  return btoa(JSON.stringify(compact)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeConfigHash(token) {
  try {
    const padded = token.replace(/-/g, '+').replace(/_/g, '/');
    const d = JSON.parse(atob(padded));
    const weights = d.w === 'all' ? [400, 700] : (Array.isArray(d.w) ? d.w.map(Number).filter(n => n >= 100 && n <= 900) : [400, 700]);
    return {
      cfg: {
        rond: typeof d.r === 'number' ? Math.max(0, Math.min(100, Math.round(d.r))) : 50,
        weights,
        variable: d.w === 'all',
        size: ['display', 'text', 'both'].includes(d.s) ? d.s : 'text',
        files: ['one', 'each'].includes(d.f) ? d.f : null,
        alts: Array.isArray(d.a) ? d.a : [],
        obliques: Boolean(d.o),
        langs: Array.isArray(d.l) ? d.l : [],
        extras: Array.isArray(d.e) ? d.e : [],
        formats: Array.isArray(d.m) && d.m.length ? d.m : ['woff2'],
      },
      seed: typeof d.sd === 'number' ? d.sd : null,
      ink: typeof d.k === 'string' ? d.k : null,
    };
  } catch {
    return null;
  }
}
