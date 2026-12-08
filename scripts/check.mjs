import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {assertRepositoryLineEndings} from './check-line-endings.mjs';
import {demoSourcePath, isSourceArchivePath, pureSnapshotPrefixes} from './build-asset-sources.mjs';
import {buildAgent} from './build-agent.mjs';
import {computeStaticBuildOutputs} from './build.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
assertRepositoryLineEndings(root);

const failures = [];
const fail = (gate, detail) => failures.push(`[${gate}] ${detail}`);
const toPosix = p => p.split(path.sep).join('/');
const repoRel = abs => toPosix(path.relative(root, abs));

function walkFiles(dir, {skipDirs = new Set(['.git', 'node_modules', 'dist'])} = {}, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const item of fs.readdirSync(dir, {withFileTypes: true})) {
    if (skipDirs.has(item.name)) continue;
    const full = path.join(dir, item.name);
    if (item.isDirectory()) walkFiles(full, {skipDirs}, acc);
    else if (item.isFile()) acc.push(full);
  }
  return acc;
}

const loadKind = kind => fs.readdirSync(path.join(root, 'entries', kind))
  .filter(name => name.endsWith('.json'))
  .sort()
  .map(name => ({...JSON.parse(fs.readFileSync(path.join(root, 'entries', kind, name), 'utf8')), _file: `entries/${kind}/${name}`}));

const cases = loadKind('cases');
const patterns = loadKind('patterns');
const materials = loadKind('materials');
const byKind = {
  case: new Map(cases.map(item => [item.id, item])),
  pattern: new Map(patterns.map(item => [item.id, item])),
  material: new Map(materials.map(item => [item.id, item])),
};
const pureSnapshots = pureSnapshotPrefixes(root);
const isLicenseHtml = rel => /(?:^|\/)(?:CC-BY[^/]*|LICENSE[^/]*)\.html$/i.test(rel);

// --- Baseline Git hygiene (line endings, ignored tracked files, >50 MiB file-size guard) ---
const gitFiles = (...args) => execFileSync('git', ['ls-files', '-z', ...args], {cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024}).split('\0').filter(Boolean);
for (const record of gitFiles('--eol')) {
  const separator = record.indexOf('\t'), metadata = record.slice(0, separator), file = record.slice(separator + 1);
  if (!/\battr\/-text\b/.test(metadata) && /\b(?:i|w)\/crlf\b/.test(metadata)) {
    fail('line-endings', `${file}: expected LF; ${metadata.trim().replace(/\s+/g, ' ')}`);
  }
}
for (const file of gitFiles('-ci', '--exclude-standard')) {
  fail('ignored-file', `${file}: tracked file matches ignore rules`);
}
const endfield = 'original site video, kept byte-for-byte';
const oversizeAllowed = new Map([
  ['demos/cases/endfield-industrial/assets/20260710-b37e139e9494bd716410c7fa8a7f39ca.mp4', endfield],
  ['demos/cases/endfield-industrial/assets/20260901-a92f49a53810d0a162584a10daa9de39.mp4', endfield],
  ['demos/cases/endfield-industrial/assets/video-01.1e0eb1.mp4', endfield],
  ['demos/cases/endfield-industrial/assets/video-02.9ab299.mp4', endfield],
  ['demos/cases/endfield-industrial/assets/video-03.422a72.mp4', endfield],
  ['demos/cases/endfield-industrial/assets/video-enter.88cbb6.mp4', endfield],
]);
const oversizeNotes = [];
for (const file of new Set(gitFiles('--cached', '--others', '--exclude-standard'))) {
  const stat = fs.statSync(path.join(root, file), {throwIfNoEntry: false});
  if (!stat?.isFile() || stat.size <= 52428800) continue;
  const message = `file size: ${file}: ${stat.size} bytes exceeds 50 MiB (52428800 bytes)`;
  if (oversizeAllowed.has(file)) oversizeNotes.push(`${message} (allowed: ${oversizeAllowed.get(file)})`);
  else fail('file-size', `${file}: ${stat.size} bytes exceeds 50 MiB (52428800 bytes)`);
}
if (oversizeNotes.length) console.warn(oversizeNotes.join('\n'));

const gateCounts = {};
const trackGate = (name, fn) => {
  const before = failures.length;
  const detail = fn();
  gateCounts[name] = {failed: failures.length - before, detail};
};

// --- Gate 1: no-runtime-source-ref ---
trackGate('no-runtime-source-ref', () => {
  let entryRefsChecked = 0;
  let runtimeFilesScanned = 0;
  const checkEntryRuntimePath = (fromFile, field, raw) => {
    if (!raw || typeof raw !== 'string') return;
    entryRefsChecked++;
    const clean = raw.split(/[?#]/)[0];
    if (isSourceArchivePath(clean, pureSnapshots)) {
      fail('no-runtime-source-ref', `${fromFile} (${field}): runtime path points into archived source/snapshot: ${raw}`);
    }
  };
  for (const item of [...cases, ...patterns, ...materials]) {
    checkEntryRuntimePath(item._file, 'demo', item.demo);
    checkEntryRuntimePath(item._file, 'preview', item.preview);
    checkEntryRuntimePath(item._file, 'referencePreview', item.referencePreview);
    for (const demo of item.demos || []) checkEntryRuntimePath(item._file, `demos[${demo.id}].entrypoint`, demo.entrypoint);
    for (const src of item.sources || []) checkEntryRuntimePath(item._file, 'sources[].focus.entrypoint', src.focus?.entrypoint);
    for (const g of item.gallery || []) {
      checkEntryRuntimePath(item._file, 'gallery[].path', g.path);
      checkEntryRuntimePath(item._file, 'gallery[].replicaPage', g.replicaPage);
    }
  }
  const refRegex = /(["'`])\s*((?:source\/|[^"'`\r\n]*?(?:\/source\/|demos\/materials\/[^"'`\r\n/]+\/))[^"'`\r\n]*)\1|\burl\(\s*((?:source\/|[^"')\r\n]*?(?:\/source\/|demos\/materials\/[^"')\r\n/]+\/))[^"')\r\n]*)\s*\)/gi;
  for (const abs of walkFiles(path.join(root, 'demos'))) {
    const rel = repoRel(abs);
    if (isSourceArchivePath(rel, pureSnapshots)) continue;
    if (rel.endsWith('/assets-manifest.json') || isLicenseHtml(rel)) continue;
    if (!/\.(?:html?|css|m?js|json)$/i.test(rel)) continue;
    runtimeFilesScanned++;
    let text = fs.readFileSync(abs, 'utf8');
    if (/\.(?:m?js|css)$/i.test(rel)) {
      text = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\])\/\/[^\n]*/g, '$1');
    } else if (/\.html?$/i.test(rel)) {
      text = text.replace(/<!--[\s\S]*?-->/g, '');
    }
    const dir = path.dirname(abs);
    for (const match of text.matchAll(refRegex)) {
      const raw = (match[2] ?? match[3] ?? '').trim();
      if (!raw || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(raw) || raw.includes('${') || raw.includes('{{')) continue;
      const clean = raw.split(/[?#]/)[0];
      let decoded;
      try { decoded = decodeURIComponent(clean); } catch { decoded = clean; }
      const resolvedAbs = decoded.startsWith('/') ? path.join(root, decoded.slice(1)) : path.resolve(dir, decoded);
      const targetRel = repoRel(resolvedAbs);
      if (targetRel.startsWith('..')) continue;
      if (isSourceArchivePath(targetRel, pureSnapshots)) {
        fail('no-runtime-source-ref', `${rel}: runtime reference points to archived path ${raw} -> ${targetRel}`);
      }
    }
  }
  return `${entryRefsChecked} entry refs, ${runtimeFilesScanned} runtime files`;
});

// --- Gate 2: no-license-only-in-source ---
trackGate('no-license-only-in-source', () => {
  let licenseDocs = 0;
  const legalPathRe = /(?:^|\/)(?:licen[cs]es?|ofl|credits|attribution|copying|notice|third[-_]party|cc-by|cc0)(?:[._/-]|$)|[-_](?:licen[cs]e|ofl|credits|attribution|notice)(?:[._/-]|$)/i;
  const legalTextRe = /(?:许可原文|署名原文|权利说明|MIT\s*许可|Apache[^\s]*许可|OFL\s*许可|CC\s*BY)/i;
  for (const abs of walkFiles(path.join(root, 'demos'))) {
    const rel = repoRel(abs);
    if (!/^demos\/(?:cases|patterns|materials)\/[^/]+\/LICENSES\.md$/.test(rel)) continue;
    if (pureSnapshots.some(prefix => rel.startsWith(prefix))) continue;
    licenseDocs++;
    const body = fs.readFileSync(abs, 'utf8').replace(/^```[\s\S]*?^```/gm, '').replace(/`[^`\n]+`/g, '');
    const dir = path.dirname(abs);
    for (const match of body.matchAll(/\[([^\]]*)\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g)) {
      const label = match[1].trim();
      const raw = match[2].trim();
      if (!raw || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(raw)) continue;
      const clean = raw.split(/[?#]/)[0];
      if (!clean) continue;
      let decoded;
      try { decoded = decodeURIComponent(clean); } catch { decoded = clean; }
      const targetRel = repoRel(decoded.startsWith('/') ? path.join(root, decoded.slice(1)) : path.resolve(dir, decoded));
      if (!demoSourcePath.test(targetRel)) continue;
      if (legalPathRe.test(targetRel) || legalTextRe.test(label)) {
        fail('no-license-only-in-source', `${rel}: legal license/attribution link [${label}](${raw}) points into source/ (${targetRel})`);
      }
    }
  }
  return `${licenseDocs} LICENSES.md files`;
});

// --- Gate 3: demo-tree-hygiene ---
trackGate('demo-tree-hygiene', () => {
  let dirsChecked = 0;
  let vendorDirsChecked = 0;
  const versionedPkgRe = /^[^@/\s][^/\s]*@[^\s/]+$/;
  const visitHygiene = directory => {
    for (const item of fs.readdirSync(directory, {withFileTypes: true})) {
      const full = path.join(directory, item.name);
      const rel = repoRel(full);
      if (isSourceArchivePath(rel, pureSnapshots, {includeRuntimeParents: true})) continue;
      if (item.isDirectory()) {
        dirsChecked++;
        if (item.name === 'node_modules') {
          fail('demo-tree-hygiene', `${rel}: forbidden node_modules/ directory`);
          continue;
        }
        if (item.name === 'out') {
          fail('demo-tree-hygiene', `${rel}: forbidden runtime out/ directory`);
        }
        if (path.basename(directory) === 'vendor') {
          if (item.name.startsWith('@')) {
            const scopedChildren = fs.readdirSync(full, {withFileTypes: true}).filter(c => c.isDirectory());
            if (!scopedChildren.length) fail('demo-tree-hygiene', `${rel}: empty scoped vendor directory`);
            for (const child of scopedChildren) {
              vendorDirsChecked++;
              if (!versionedPkgRe.test(child.name)) {
                fail('demo-tree-hygiene', `${rel}/${child.name}: scoped vendor package must match @scope/<pkg>@<ver>`);
              }
            }
          } else {
            vendorDirsChecked++;
            if (!versionedPkgRe.test(item.name)) {
              fail('demo-tree-hygiene', `${rel}: vendor directory must match <pkg>@<ver>`);
            }
          }
        }
        visitHygiene(full);
      } else if (item.isFile()) {
        if (item.name.endsWith('.map')) fail('demo-tree-hygiene', `${rel}: forbidden source map (.map)`);
        if (item.name === '.gitignore' || item.name === '.gitattributes') fail('demo-tree-hygiene', `${rel}: forbidden sub-directory dotfile`);
      }
    }
  };
  visitHygiene(path.join(root, 'demos'));
  return `${dirsChecked} runtime dirs, ${vendorDirsChecked} vendor packages`;
});

// --- Gate 4: entry-and-orphan-parity ---
trackGate('entry-and-orphan-parity', () => {
  const kinds = [['cases', cases], ['patterns', patterns], ['materials', materials]];
  for (const [kind, items] of kinds) {
    const seen = new Map();
    const ids = new Set(items.map(item => item.id));
    for (const item of items) {
      if (!Number.isInteger(item.order) || item.order < 1) {
        fail('entry-and-orphan-parity', `${item._file}: order must be a positive integer (got ${item.order})`);
      } else if (seen.has(item.order)) {
        fail('entry-and-orphan-parity', `${item._file}: duplicate order ${item.order} (already used by ${seen.get(item.order)})`);
      } else {
        seen.set(item.order, item.id);
      }
    }
    const demoDir = path.join(root, 'demos', kind);
    if (fs.existsSync(demoDir)) {
      for (const name of fs.readdirSync(demoDir)) {
        if (!ids.has(name)) fail('entry-and-orphan-parity', `demos/${kind}/${name}: orphan directory with no entry in entries/${kind}/`);
      }
    }
    const prevDir = path.join(root, 'previews', kind);
    if (fs.existsSync(prevDir)) {
      for (const name of fs.readdirSync(prevDir)) {
        const base = name.replace(/\.(?:png|jpe?g|webp|avif|gif|svg)$/i, '');
        const stem = base.replace(/-(?:mobile|portrait|reference|ref|desktop|light|dark)$/i, '');
        if (!ids.has(name) && !ids.has(base) && !ids.has(stem)) {
          fail('entry-and-orphan-parity', `previews/${kind}/${name}: orphan preview with no entry in entries/${kind}/`);
        }
      }
    }
    const docDir = path.join(root, 'docs', kind);
    if (fs.existsSync(docDir)) {
      for (const name of fs.readdirSync(docDir)) {
        if (name === 'README.md') continue;
        const base = name.replace(/\.md$/i, '');
        if (!ids.has(base)) fail('entry-and-orphan-parity', `docs/${kind}/${name}: orphan document with no entry in entries/${kind}/`);
      }
    }
  }
  for (const entry of cases) {
    for (const key of ['demo', 'research', 'preview', 'referencePreview', 'fidelity', 'assetManifest']) {
      if (entry[key] && !fs.existsSync(path.join(root, entry[key]))) {
        fail('entry-and-orphan-parity', `${entry._file}: missing ${key} -> ${entry[key]}`);
      }
    }
    if (entry.defaultViewport !== undefined && !['fit', 'wide', 'mobile'].includes(entry.defaultViewport)) {
      fail('entry-and-orphan-parity', `${entry._file}: defaultViewport must be fit, wide, or mobile (got ${entry.defaultViewport})`);
    }
    if (entry.patternIds !== undefined) {
      for (const id of entry.patternIds) {
        const pattern = byKind.pattern.get(id);
        if (!pattern) fail('entry-and-orphan-parity', `${entry._file}: patternIds references unknown pattern ${id}`);
        else if (!pattern.sources.some(source => source.caseId === entry.id)) {
          fail('entry-and-orphan-parity', `${entry._file}: patternIds ${id} has no sources[].caseId backlink`);
        }
      }
      for (const pattern of patterns) {
        if (pattern.sources.some(source => source.caseId === entry.id) && !entry.patternIds.includes(pattern.id)) {
          fail('entry-and-orphan-parity', `${entry._file}: patternIds is missing source pattern ${pattern.id}`);
        }
      }
    }
  }
  for (const pattern of patterns) {
    for (const source of pattern.sources || []) {
      if (!byKind.case.has(source.caseId)) {
        fail('entry-and-orphan-parity', `${pattern._file}: sources[].caseId references unknown case ${source.caseId}`);
      }
    }
    for (const field of ['pairsWellWith', 'conflicts']) {
      for (const id of pattern.composition?.[field] || []) {
        if (!byKind.pattern.has(id)) fail('entry-and-orphan-parity', `${pattern._file}: composition.${field} references unknown pattern ${id}`);
      }
    }
  }
  for (const material of materials) {
    for (const key of ['demo', 'research', 'preview']) {
      if (material[key] && !fs.existsSync(path.join(root, material[key]))) {
        fail('entry-and-orphan-parity', `${material._file}: missing ${key} -> ${material[key]}`);
      }
    }
    if (material.snapshotPath && !fs.existsSync(path.join(root, material.snapshotPath))) {
      fail('entry-and-orphan-parity', `${material._file}: missing snapshotPath -> ${material.snapshotPath}`);
    }
    for (const rel of material.relatedEntries || []) {
      if (!byKind[rel.kind]?.has(rel.id)) {
        fail('entry-and-orphan-parity', `${material._file}: relatedEntries references missing ${rel.kind} ${rel.id}`);
      }
    }
  }
  return `${cases.length} cases, ${patterns.length} patterns, ${materials.length} materials`;
});

// --- Gate 5: html-css-and-markdown-links ---
trackGate('html-css-and-markdown-links', () => {
  let htmlFilesChecked = 0;
  let mdFilesChecked = 0;
  let mdLinksChecked = 0;
  const local = ref => ref && !/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(ref) && !ref.includes('${') && !ref.includes('{{') && !/^__[A-Z0-9_]+__$/.test(ref);
  const resolveAsset = (dir, ref) => ref.startsWith('/') ? path.join(root, ref.slice(1)) : path.resolve(dir, ref);

  function checkCSS(label, css, dir) {
    const cleaned = css.replace(/\/\*[\s\S]*?\*\//g, '');
    for (const match of cleaned.matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/g)) {
      let ref;
      try { ref = decodeURIComponent(match[1]); } catch { ref = match[1]; }
      if (!local(ref)) continue;
      const clean = ref.split(/[?#]/)[0];
      if (clean && !fs.existsSync(resolveAsset(dir, clean))) fail('html-css-and-markdown-links', `${label}: missing stylesheet asset ${ref}`);
    }
  }
  function checkHTML(label, html, dir, {allowTemplatePlaceholders = false} = {}) {
    htmlFilesChecked++;
    const cleaned = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, m => (m.match(/^<script\b[^>]*>/i)?.[0] || '') + '</script>');
    for (const tag of cleaned.matchAll(/<(?:script|img|link|source|video|audio|iframe)\b[^>]*>/gi)) {
      for (const match of tag[0].matchAll(/\b(?:src|href|poster|data-src)=(["'])([^"']*)\1/gi)) {
        let ref;
        try { ref = decodeURIComponent(match[2]); } catch { ref = match[2]; }
        if (!local(ref) || (allowTemplatePlaceholders && /\[[^\]]+\]/.test(ref))) continue;
        const clean = ref.split(/[?#]/)[0];
        if (!clean) continue;
        const file = clean === '/app/main.tsx' ? path.join(root, 'site/app/main.tsx') : resolveAsset(dir, clean);
        if (!fs.existsSync(file)) fail('html-css-and-markdown-links', `${label}: missing local asset ${ref}`);
        else if (/^<link\b/i.test(tag[0]) && file.endsWith('.css')) checkCSS(label, fs.readFileSync(file, 'utf8'), path.dirname(file));
      }
      const srcset = tag[0].match(/\bsrcset=(["'])([^"']*)\1/i)?.[2];
      if (srcset && !srcset.startsWith('data:')) {
        for (const [, raw] of srcset.matchAll(/(?:^|,)\s*(\S*[^\s,])(?:\s+[^,]*)?(?=,|$)/g)) {
          if (!local(raw) || (allowTemplatePlaceholders && /\[[^\]]+\]/.test(raw))) continue;
          const clean = raw.split(/[?#]/)[0];
          if (clean && !fs.existsSync(resolveAsset(dir, clean))) fail('html-css-and-markdown-links', `${label}: missing srcset asset ${raw}`);
        }
      }
    }
    for (const style of cleaned.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi)) checkCSS(label, style[1], dir);
    for (const style of cleaned.matchAll(/\bstyle=(["'])([^"']*)\1/gi)) checkCSS(label, style[2], dir);
  }
  function visitHtml(directory, styles = false) {
    if (!fs.existsSync(directory)) return;
    const relDir = repoRel(directory);
    if (isSourceArchivePath(relDir, pureSnapshots, {includeRuntimeParents: true})) return;
    for (const item of fs.readdirSync(directory, {withFileTypes: true})) {
      const file = path.join(directory, item.name);
      const rel = repoRel(file);
      if (isSourceArchivePath(rel, pureSnapshots, {includeRuntimeParents: item.isDirectory()})) continue;
      if (item.isDirectory()) {
        visitHtml(file, styles);
      } else {
        if (item.name.endsWith('.html') && !isLicenseHtml(rel)) {
          const html = fs.readFileSync(file, 'utf8');
          if (rel === 'demos/materials/taste-skill/assets/starter.html') {
            checkHTML(rel, html, path.join(root, 'demos/materials/taste-skill'), {allowTemplatePlaceholders: true});
          } else if (/^demos\/materials\/taste-skill\/assets\/ui\/[^/]+\/fragment\.html$/.test(rel) && !/<(?:!doctype|html)\b/i.test(html)) {
            checkHTML(rel, html, path.join(root, 'demos/materials/taste-skill'));
          } else if (/^demos\/materials\/taste-skill\/assets\/components\/[^/]+\/component\.html$/.test(rel) && !/<(?:!doctype|html)\b/i.test(html)) {
            checkHTML(rel, html, path.join(root, 'demos/materials/taste-skill/assets/components'));
          } else {
            checkHTML(rel, html, directory);
          }
        } else if (styles && item.name.endsWith('.css')) checkCSS(rel, fs.readFileSync(file, 'utf8'), directory);
      }
    }
  }
  checkHTML('site/index.html', fs.readFileSync(path.join(root, 'site/index.html'), 'utf8'), path.join(root, 'site/public'));
  for (const [dir, styles] of [
    ['demos/cases', false],
    ['demos/patterns', false],
    ['demos/materials', false],
    ['site/public', true],
    ['site/runtime', true],
    ['site/icons', true],
    ['scripts/templates', true],
  ]) {
    visitHtml(path.join(root, dir), styles);
  }

  // Markdown links & online reachability (aligned with site/core/markdown.ts & build-static.mjs)
  const isOnlineReachable = p => {
    if (/^(README|CONTRIBUTING|AGENTS)\.md$/.test(p)) return true;
    if (/^entries\/(?:cases|patterns|materials)\/[^/]+\.json$/.test(p)) return true;
    if (/^(?:site\/(?:app|core|ui|lib|tools|registry|vite)|scripts)(?:\/|$)|^entries\/labels\.json$/.test(p)) return true;
    if (isSourceArchivePath(p, pureSnapshots)) return true;
    if (/^(?:demos|previews|docs|prompts|agent|site\/runtime|site\/icons)\//.test(p) || p === 'asset-cache-worker.js') return true;
    return false;
  };
  const mdFiles = [
    ...['README.md', 'CONTRIBUTING.md', 'AGENTS.md'].map(name => path.join(root, name)),
    ...walkFiles(path.join(root, 'docs')).filter(f => f.endsWith('.md')),
    ...walkFiles(path.join(root, 'prompts')).filter(f => f.endsWith('.md')),
    ...walkFiles(path.join(root, 'demos')).filter(f => /^demos\/(?:cases|patterns|materials)\/[^/]+\/(?:fidelity|LICENSES)\.md$/.test(repoRel(f))),
  ];
  for (const abs of mdFiles) {
    mdFilesChecked++;
    const rel = repoRel(abs);
    const body = fs.readFileSync(abs, 'utf8').replace(/^```[\s\S]*?^```/gm, '').replace(/`[^`\n]+`/g, '');
    const dir = path.dirname(abs);
    for (const match of body.matchAll(/(!?)\[[^\]]*\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g)) {
      const raw = match[2].trim();
      if (!raw || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(raw)) continue;
      const clean = raw.split(/[?#]/)[0];
      if (!clean) continue;
      mdLinksChecked++;
      let decoded;
      try { decoded = decodeURIComponent(clean); } catch { decoded = clean; }
      const targetAbs = decoded.startsWith('/') ? path.join(root, decoded.slice(1)) : path.resolve(dir, decoded);
      const targetRel = repoRel(targetAbs);
      if (targetRel === '..' || targetRel.startsWith('../') || path.isAbsolute(targetRel)) {
        fail('html-css-and-markdown-links', `${rel}: relative link escapes repo: ${raw}`);
      } else if (!fs.existsSync(targetAbs)) {
        fail('html-css-and-markdown-links', `${rel}: broken Markdown link ${raw} -> ${targetRel}`);
      } else if (dir !== root && !isOnlineReachable(targetRel)) {
        fail('html-css-and-markdown-links', `${rel}: Markdown link ${raw} -> ${targetRel} is unreachable in published dist/`);
      }
    }
  }
  return `${htmlFilesChecked} HTML files, ${mdFilesChecked} Markdown files (${mdLinksChecked} relative links)`;
});

// --- Gate 6: no-stale-generated-artifacts ---
trackGate('no-stale-generated-artifacts', () => {
  const {outputs: staticOutputs} = computeStaticBuildOutputs(root);
  const {outputs: agentOutputs} = buildAgent({root, write: false});
  let filesChecked = 0;
  for (const [relative, expected] of staticOutputs) {
    filesChecked++;
    const target = path.join(root, relative);
    if (!fs.existsSync(target)) {
      fail('no-stale-generated-artifacts', `${relative}: missing generated file (run npm run build)`);
      continue;
    }
    const actual = fs.readFileSync(target, 'utf8');
    if (actual !== expected) fail('no-stale-generated-artifacts', `${relative}: out of date with entries/ (run npm run build)`);
  }
  for (const [relative, expectedBuf] of agentOutputs) {
    filesChecked++;
    const target = path.join(root, relative);
    if (!fs.existsSync(target)) {
      fail('no-stale-generated-artifacts', `${relative}: missing generated Agent bundle (run npm run build)`);
      continue;
    }
    if (!fs.readFileSync(target).equals(expectedBuf)) {
      fail('no-stale-generated-artifacts', `${relative}: stale Agent bundle (run npm run build)`);
    }
  }
  for (const abs of walkFiles(path.join(root, 'data'))) {
    const rel = repoRel(abs);
    if (!staticOutputs.has(rel) && rel !== 'data/asset-sources.js') fail('no-stale-generated-artifacts', `${rel}: stale extra file in data/ (run npm run build)`);
  }
  for (const abs of walkFiles(path.join(root, 'prompts'))) {
    const rel = repoRel(abs);
    if (!staticOutputs.has(rel)) fail('no-stale-generated-artifacts', `${rel}: stale extra file in prompts/ (run npm run build)`);
  }
  for (const abs of walkFiles(path.join(root, 'agent'))) {
    const rel = repoRel(abs);
    if (!agentOutputs.has(rel)) fail('no-stale-generated-artifacts', `${rel}: stale extra file in agent/ (run npm run build)`);
  }
  return `${filesChecked} generated files synchronized`;
});

// --- Gate 7: no-monkey-patch-or-whitelist ---
trackGate('no-monkey-patch-or-whitelist', () => {
  const forbidden = ['runtimeSourceFiles', 'directMediaScripts', 'localCharacterImages', 'patchCharacterImages'];
  const targets = ['scripts/build-static.mjs', 'scripts/build-asset-sources.mjs', 'site/runtime/asset-runtime.js'];
  for (const rel of targets) {
    const full = path.join(root, rel);
    if (!fs.existsSync(full)) continue;
    const text = fs.readFileSync(full, 'utf8');
    for (const token of forbidden) {
      if (new RegExp(`\\b${token}\\b`).test(text)) {
        fail('no-monkey-patch-or-whitelist', `${rel}: forbidden legacy escape-hatch identifier "${token}"`);
      }
    }
  }
  return `${targets.length} build/runtime scripts clean`;
});

// --- Gate 9: repro-script-inputs ---
trackGate('repro-script-inputs', () => {
  let scriptsChecked = 0;
  let fidelityChecked = 0;
  for (const abs of walkFiles(path.join(root, 'demos'))) {
    const rel = repoRel(abs);
    if (/^demos\/(?:cases|patterns|materials)\/[^/]+\/fidelity\.md$/.test(rel)) {
      fidelityChecked++;
      const body = fs.readFileSync(abs, 'utf8').replace(/^```[\s\S]*?^```/gm, '').replace(/`[^`\n]+`/g, '');
      const dir = path.dirname(abs);
      for (const match of body.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g)) {
        const raw = match[1].trim();
        if (!raw || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(raw)) continue;
        const clean = raw.split(/[?#]/)[0];
        if (!clean) continue;
        let decoded;
        try { decoded = decodeURIComponent(clean); } catch { decoded = clean; }
        const targetAbs = decoded.startsWith('/') ? path.join(root, decoded.slice(1)) : path.resolve(dir, decoded);
        if (!fs.existsSync(targetAbs)) fail('repro-script-inputs', `${rel}: missing referenced local file ${raw}`);
      }
      continue;
    }
    if (!rel.includes('/source/') || !/(?:^|\/)audio\.py$/.test(rel)) continue;
    scriptsChecked++;
    const text = fs.readFileSync(abs, 'utf8');
    const dir = path.dirname(abs);
    for (const line of text.split(/\r?\n/)) {
      if (/\b(?:dump|write|export)\b|["']w[b+]?["']/.test(line)) continue;
      for (const match of line.matchAll(/["']([^"'\n]*out\/[^"'\n]+\.json)["']/g)) {
        const ref = match[1].replace(/^\{[^}]+\}\//, '');
        if (!fs.existsSync(path.join(dir, ref))) {
          fail('repro-script-inputs', `${rel}: missing repro script input ${ref}`);
        }
      }
    }
  }
  return `${fidelityChecked} fidelity.md, ${scriptsChecked} audio.py scripts`;
});

if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else {
  const totalEntries = cases.length + patterns.length + materials.length;
  const summary = Object.entries(gateCounts).map(([name, info]) => `  - ${name}: PASS (${info.detail})`).join('\n');
  console.log(`PASS: ${totalEntries} entries (${cases.length} cases, ${patterns.length} patterns, ${materials.length} materials); line endings, ignored files, file sizes, and all 8 static gates pass (Gate 8 dist-publish-contract runs in build:site):\n${summary}`);
}
