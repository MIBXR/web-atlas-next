import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import ts from 'typescript';
import {minifySync as minifyScriptSync} from 'rolldown/experimental';
import {transform as transformStyleSync} from 'lightningcss';
import {loadMaterials} from './build-materials.mjs';
import {ASSET_THRESHOLD, buildAssetSources, contentPaths, isPublishedOmittedPath, isSourceArchivePath, pureSnapshotPrefixes, serializeAssetSources} from './build-asset-sources.mjs';
import {assertRepositoryLineEndings} from './check-line-endings.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.resolve(root, 'dist');
const localOrigin = 'https://design-atlas.invalid';
const repositoryPath = (directory, filename) => path.relative(directory, filename).split(path.sep).join('/');

function localReference(value, documentPath) {
  const trimmed = value.trim().replace(/&amp;/g, '&');
  if (!trimmed || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(trimmed)) return null;
  try {
    const url = new URL(trimmed, localOrigin + '/' + documentPath);
    if (url.origin !== localOrigin) return null;
    return {canonical:decodeURIComponent(url.pathname.slice(1)), suffix:url.search + url.hash};
  } catch { return null; }
}

function stripMissingSourceMap(text, filename) {
  const pattern = filename.endsWith('.css')
    ? /^[\t ]*\/\*#[\t ]*sourceMappingURL=(\S+?)[\t ]*\*\/[\t ]*$/gm
    : /(?:^|\n)[\t ]*\/\/#[\t ]*sourceMappingURL=(\S+)\s*$/;
  return text.replace(pattern, (directive, value) => {
    const target = localReference(value, filename)?.canonical;
    return target && /\.map$/i.test(target) && !fs.existsSync(path.join(output, target)) ? '\n' : directive;
  });
}

export function rewriteAssetURL(value, documentPath, sources) {
  const reference = localReference(value, documentPath);
  if (!reference) return value;
  if (Object.hasOwn(sources.assets, reference.canonical) || (sources.baseUrl && sources.archived?.(reference.canonical))) {
    return sources.baseUrl + reference.canonical.split('/').map(encodeURIComponent).join('/') + reference.suffix;
  }
  return sources.vendor?.(reference, documentPath) ?? value;
}

export function rewriteCSS(text, documentPath, sources) {
  const rewrittenCSS = text.replace(/url\(\s*(?:(["'])((?:\\.|(?!\1)[\s\S])*?)\1|([^"')]*))\s*\)/gi, (whole, quote, quoted, bare) => {
    const value = quote ? quoted : bare.trim();
    const rewritten = rewriteAssetURL(value, documentPath, sources);
    return rewritten === value ? whole : `url(${quote || '"'}${rewritten}${quote || '"'})`;
  });
  return sources.vendor ? rewrittenCSS.replace(/(@import\s+)(["'])(.*?)\2/gi, (_, prefix, quote, value) =>
    prefix + quote + rewriteAssetURL(value, documentPath, sources) + quote) : rewrittenCSS;
}

// URL/descriptor boundaries preserve data URLs, which can contain commas.
export function rewriteSrcset(text, documentPath, sources) {
  let position = 0;
  let last = 0;
  let result = '';
  while (position < text.length) {
    while (position < text.length && /[\s,]/.test(text[position])) position++;
    const start = position;
    while (position < text.length && !/\s/.test(text[position])) position++;
    let end = position;
    while (end > start && text[end - 1] === ',') end--;
    if (end > start) {
      result += text.slice(last, start) + rewriteAssetURL(text.slice(start, end), documentPath, sources);
      last = end;
    }
    if (end < position) continue;
    let parentheses = 0;
    while (position < text.length) {
      const character = text[position++];
      if (character === '(') parentheses++;
      if (character === ')') parentheses = Math.max(0, parentheses - 1);
      if (character === ',' && !parentheses) break;
    }
  }
  return result + text.slice(last);
}

function rewriteTag(tag, documentPath, sources, following = '') {
  let mirroredMedia = false;
  const isMedia = /^<(?:img|video|audio)\b/i.test(tag);
  let result = tag.replace(/(\b(?:srcset|src|poster|href|style)\s*=\s*)(?:"([^"]*)"|'([^']*)'|([^\s"'`=<>]+))/gi, (whole, prefix, double, single, bare) => {
    const quote = double !== undefined ? '"' : single !== undefined ? "'" : '';
    const value = double ?? single ?? bare;
    const decoded = value.replace(/&(?:amp|quot|apos|lt|gt|#x[\da-f]+|#\d+);/gi, entity => {
      const named = {'&amp;':'&', '&quot;':'"', '&apos;':"'", '&lt;':'<', '&gt;':'>'};
      if (named[entity.toLowerCase()]) return named[entity.toLowerCase()];
      const code = entity[2].toLowerCase() === 'x' ? parseInt(entity.slice(3, -1), 16) : parseInt(entity.slice(2, -1), 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity;
    });
    const attribute = prefix.trim().split(/\s*=/)[0].toLowerCase();
    const rewritten = attribute === 'style' ? rewriteCSS(decoded, documentPath, sources) : attribute === 'srcset' ? rewriteSrcset(decoded, documentPath, sources) : rewriteAssetURL(decoded, documentPath, sources);
    if (isMedia && sources.baseUrl && (
      attribute === 'src' && rewritten.startsWith(sources.baseUrl) ||
      attribute === 'srcset' && rewritten.split(',').some(part => part.trimStart().startsWith(sources.baseUrl))
    )) mirroredMedia = true;
    if (decoded === rewritten) return whole;
    const delimiter = quote || '"';
    const escaped = rewritten.replace(/&/g, '&amp;').replace(delimiter === '"' ? /"/g : /'/g, delimiter === '"' ? '&quot;' : '&#39;');
    return prefix + delimiter + escaped + delimiter;
  });
  if (following && !/\ssrc\s*=/i.test(tag)) {
    const children = following.match(/^(?:\s*<source\b[^>]*>)+/i)?.[0] ?? '';
    mirroredMedia = [...children.matchAll(/\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)]
      .some(([, double, single, bare]) => sources.baseUrl && rewriteAssetURL(double ?? single ?? bare, documentPath, sources).startsWith(sources.baseUrl));
  }
  if (mirroredMedia && !/\bcrossorigin\b/i.test(result)) {
    result = result.replace(/\s*\/?>$/, end => ' crossorigin="anonymous"' + end);
  }
  return result;
}

export function rewriteHTML(text, documentPath, sources) {
  return text.replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script\s*>|<style\b[^>]*>[\s\S]*?<\/style\s*>|<(?:[^>"']|"[^"]*"|'[^']*')+>/gi, (token, offset) => {
    if (token.startsWith('<!--')) return token;
    if (/^<script\b/i.test(token)) return token.replace(/(^<script\b[^>]*>)([\s\S]*)(<\/script\s*>$)/i, (_, open, script, close) => {
      if (sources.vendor && script.trim()) {
        if (/\btype\s*=\s*["']?importmap\b/i.test(open)) {
          script = script.replace(/(:\s*)"((?:\\.|[^"\\])*)"/g, (whole, prefix, encoded) => {
            const value = JSON.parse(`"${encoded}"`);
            const rewritten = rewriteAssetURL(value, documentPath, sources);
            return rewritten === value ? whole : prefix + JSON.stringify(rewritten);
          });
        } else if (!/\btype\s*=/i.test(open) || /\btype\s*=\s*["']?(?:module|(?:text|application)\/javascript)\b/i.test(open)) {
          script = rewriteVendorScript(script, documentPath, sources);
        }
      }
      return rewriteTag(open, documentPath, sources) + script + close;
    });
    if (/^<style\b/i.test(token)) return token.replace(/(^<style\b[^>]*>)([\s\S]*)(<\/style\s*>$)/i, (_, open, css, close) => rewriteTag(open, documentPath, sources) + rewriteCSS(css, documentPath, sources) + close);
    const following = /^<(?:video|audio)\b/i.test(token) ? text.slice(offset + token.length) : '';
    return rewriteTag(token, documentPath, sources, following);
  });
}

function rewriteVendorScript(text, documentPath, sources) {
  const script = ts.createSourceFile(documentPath, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const edits = [];
  function visit(node) {
    if (ts.isStringLiteralLike(node)) {
      const parent = node.parent;
      const moduleSpecifier = (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent)) && parent.moduleSpecifier === node;
      const moduleImport = ts.isCallExpression(parent) && parent.expression.kind === ts.SyntaxKind.ImportKeyword && parent.arguments[0] === node;
      const moduleUrl = ts.isNewExpression(parent) && parent.expression.getText(script) === 'URL' &&
        parent.arguments?.[0] === node && parent.arguments[1]?.getText(script) === 'import.meta.url';
      if (moduleSpecifier || moduleImport || moduleUrl) {
        const rewritten = rewriteAssetURL(node.text, documentPath, sources);
        if (rewritten !== node.text) edits.push({start:node.getStart(script), end:node.end, text:JSON.stringify(rewritten)});
      } else {
        sources.ambiguous?.(node.text);
      }
    } else if (sources.dynamic && (ts.isCallExpression(node) || ts.isNewExpression(node))) {
      const loader = node.expression.getText(script);
      const [argument, value] = node.arguments ?? [];
      if (/(?:^|\.)(?:import|importScripts|require|fetch|URL|Worker|SharedWorker)$/.test(loader) && argument && !ts.isStringLiteralLike(argument)) sources.dynamic();
      if (/\.setAttribute$/.test(loader) && argument && ts.isStringLiteralLike(argument) && /^(?:src|href)$/i.test(argument.text) && value && !ts.isStringLiteralLike(value)) sources.dynamic();
    } else if (sources.dynamic && ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
        /\.(?:src|href)$/.test(node.left.getText(script)) && !ts.isStringLiteralLike(node.right)) {
      sources.dynamic();
    }
    ts.forEachChild(node, visit);
  }
  visit(script);
  for (const edit of edits.reverse()) text = text.slice(0, edit.start) + edit.text + text.slice(edit.end);
  return text;
}

function* filesBelow(directory) {
  for (const item of fs.readdirSync(directory, {withFileTypes:true})) {
    const filename = path.join(directory, item.name);
    if (item.isDirectory()) yield* filesBelow(filename);
    else if (item.isFile()) yield filename;
  }
}

function shareVendorFiles() {
  const files = [...filesBelow(path.join(output, 'demos'))].filter(file => /\.(?:html|m?js|css)$/i.test(file));
  const groups = new Map();
  for (const file of files) {
    const canonical = repositoryPath(output, file);
    if (!/\/vendor\/.+\.(?:m?js|css)$/i.test(canonical) || fs.statSync(file).size < 51200) continue;
    const bytes = fs.readFileSync(file);
    const hash = createHash('sha256').update(bytes).digest('hex');
    const group = groups.get(hash) ?? [];
    group.push(canonical);
    groups.set(hash, group);
  }
  for (const [hash, group] of groups) {
    if (group.length < 2) { groups.delete(hash); continue; }
    const text = fs.readFileSync(path.join(output, group[0]), 'utf8');
    const relativeCSS = [...text.matchAll(/(?:url\(\s*|@import\s+)(?:"([^"]+)"|'([^']+)'|([^'"\s)]+))/gi)]
      .some(([, double, single, bare]) => !/^(?:[a-z][a-z\d+.-]*:|\/|#)/i.test(double ?? single ?? bare));
    if (relativeCSS || /\b(?:from|import(?:Scripts)?|require)\s*(?:\/\*[\s\S]*?\*\/\s*)*(?:\(\s*)?["'`]\.\.?\/|\bimport\.meta\.url\b/i.test(text)) groups.delete(hash);
  }
  if (groups.size === 0) return;

  const candidates = new Set([...groups.values()].flat());
  const owner = canonical => canonical.split('/').slice(0, 3).join('/');
  const referenced = new Set();
  const preserve = new Set();
  const dynamicEntries = new Set();
  const rewrite = (text, canonical, sources) => canonical.endsWith('.html') ? rewriteHTML(text, canonical, sources) :
    canonical.endsWith('.css') ? rewriteCSS(text, canonical, sources) : rewriteVendorScript(text, canonical, sources);
  const inspected = [];
  for (const file of files) {
    const canonical = repositoryPath(output, file);
    const entry = owner(canonical);
    const text = fs.readFileSync(file, 'utf8');
    let hasVendorReference = false;
    rewrite(text, canonical, {
      assets:{},
      dynamic: () => dynamicEntries.add(entry),
      ambiguous: value => {
        for (const base of [canonical, entry + '/index.html']) {
          const target = localReference(value, base)?.canonical;
          if (candidates.has(target)) preserve.add(target);
        }
      },
      vendor: ({canonical: target}) => {
        if (!candidates.has(target)) return;
        if (entry !== owner(target)) preserve.add(target);
        else { referenced.add(target); hasVendorReference = true; }
      },
    });
    if (hasVendorReference) inspected.push({file, canonical, text});
  }

  const shared = new Map();
  for (const [hash, group] of groups) {
    const copies = group.filter(file => referenced.has(file) && !preserve.has(file) && !dynamicEntries.has(owner(file)));
    if (copies.length < 2) continue;
    const target = `site/vendor-shared/${hash.slice(0, 8)}-${path.posix.basename(copies[0])}`;
    fs.mkdirSync(path.join(output, path.posix.dirname(target)), {recursive:true});
    fs.copyFileSync(path.join(output, copies[0]), path.join(output, target));
    for (const file of copies) shared.set(file, target);
  }
  const sources = {assets:{}, vendor: ({canonical, suffix}, documentPath) => {
    const target = shared.get(canonical);
    if (target) return path.posix.relative(path.posix.dirname(documentPath), target) + suffix;
  }};
  for (const {file, canonical, text} of inspected) {
    const rewritten = rewrite(text, canonical, sources);
    if (rewritten !== text) fs.writeFileSync(file, rewritten.replace(/\r\n/g, '\n'), 'utf8');
  }
  for (const file of shared.keys()) fs.unlinkSync(path.join(output, file));
}

function injectAssets(text, documentPath, assetsMode) {
  const directory = path.posix.dirname(documentPath);
  const relative = name => path.posix.relative(directory === '.' ? '' : directory, name) || name;
  if (!/<head\b[^>]*>/i.test(text)) throw new Error('Asset runtime requires a head element: ' + documentPath);
  const mode = `<script data-atlas-assets>window.AtlasAssetMode=${JSON.stringify(assetsMode === 'github' ? 'github' : 'auto')};</script>`;
  const runtime = /<script\b[^>]*\bsrc\s*=\s*["'][^"']*asset-runtime\.js["']/i.exec(text);
  if (runtime) return text.slice(0, runtime.index) + mode + text.slice(runtime.index);
  const setup = `${mode}<script src="${relative('data/asset-sources.js')}"></script><script src="${relative('site/runtime/asset-runtime.js')}"></script>`;
  // Resolve the library theme before asset loading can delay the first paint.
  const head = /<head\b[^>]*>[\s\S]*?<\/head\s*>/i.exec(text)?.[0] || '';
  const themeBoot = /<script src="[^"]*\/theme\.js"><\/script>/i.exec(head);
  const metadata = /<meta\b[^>]*\bcharset\s*=[^>]*>(?:\s*<meta\b[^>]*\bname\s*=\s*["']?viewport\b[^>]*>)?/i.exec(head);
  const anchor = themeBoot && (!metadata || themeBoot.index > metadata.index) ? themeBoot : metadata;
  if (anchor) return text.replace(anchor[0], match => match + setup);
  return text.replace(/<head\b[^>]*>/i, head => head + setup);
}

// Import maps match serialized URLs, including the spelling of redirected package paths.
function expandImportMapPaths(html) {
  const localPath = /^(?:\.\.?\/|\/(?!\/))/;
  const spell = (value, at) => value.replace(/^[^?#]*/, path => path.replace(/@|%40/g, at));
  return html.replace(/(<script\b[^>]*\btype\s*=\s*["']importmap["'][^>]*>)([\s\S]*?)(<\/script\s*>)/gi, (tag, open, json, close) => {
    const map = JSON.parse(json);
    let changed = false;
    for (const imports of [map.imports, ...Object.values(map.scopes ?? {})]) {
      for (const [key, target] of Object.entries(imports ?? {})) {
        if (!localPath.test(key)) continue;
        for (const at of ['@', '%40']) {
          const alias = spell(key, at);
          if (Object.hasOwn(imports, alias)) continue;
          imports[alias] = localPath.test(target) ? spell(target, at) : target;
          changed = true;
        }
      }
    }
    return changed ? open + JSON.stringify(map).replaceAll('<', '\\u003c') + close : tag;
  });
}

function normalizeEncodedAt() {
  const extensions = new Set(['.html', '.htm', '.js', '.mjs', '.css', '.json']);
  function visit(directory) {
    for (const item of fs.readdirSync(directory, {withFileTypes:true})) {
      const filename = path.join(directory, item.name);
      if (item.isDirectory()) visit(filename);
      else if (extensions.has(path.extname(item.name).toLowerCase())) {
        const original = fs.readFileSync(filename, 'utf8');
        const documentPath = path.relative(output, filename).split(path.sep).join('/');
        const text = original.replace(/[^\s"'`()<>]+/g, fragment => {
          if (!/%40/i.test(fragment)) return fragment;
          const reference = localReference(fragment, documentPath);
          return reference && fs.existsSync(path.join(output, reference.canonical)) ? fragment.replace(/%40/gi, '@') : fragment;
        });
        if (text !== original) fs.writeFileSync(filename, text, 'utf8');
      }
    }
  }
  for (const directory of ['demos', 'previews']) visit(path.join(output, directory));
}

function compactJSON(target, canonical, commit) {
  let data;
  try { data = JSON.parse(fs.readFileSync(target, 'utf8')); }
  catch (error) { if (error instanceof SyntaxError) return; throw error; }
  if (/^agent\/patterns\/(?!index\.json$)[^/]+\.json$/.test(canonical)) {
    const cases = data.sourceCases.map(({id}) => `demos/cases/${id}/`);
    const sourceFiles = new Set(data.pattern.sourceFiles);
    data.files = data.files.filter(({path, role}) =>
      !cases.some(prefix => path.startsWith(prefix)) || sourceFiles.has(path) || ['source', 'context', 'license'].includes(role));
  }
  if (commit && canonical === 'agent/catalog.json') data.source = catalogSource(commit);
  fs.writeFileSync(target, JSON.stringify(data), 'utf8');
}

const catalogSource = commit => ({repository:'MIBXR/web-atlas-next', commit, baseUrl:`https://raw.githubusercontent.com/MIBXR/web-atlas-next/${commit}/`});

const isMinifiableDemoAsset = canonical => canonical.startsWith('demos/') || canonical.startsWith('site/vendor-shared/');

function minifyPublishedJS(text, canonical) {
  try {
    const result = minifyScriptSync(canonical, text, {compress:true, mangle:true});
    if (result?.code && !result.errors?.length && Buffer.byteLength(result.code, 'utf8') < Buffer.byteLength(text, 'utf8')) {
      return result.code;
    }
  } catch {
    // Keep original bytes if a vendor script uses non-standard syntax.
  }
  return text;
}

function minifyPublishedCSS(text, canonical) {
  try {
    const {code} = transformStyleSync({filename:canonical, code:Buffer.from(text, 'utf8'), minify:true});
    const minified = Buffer.from(code).toString('utf8');
    if (minified && Buffer.byteLength(minified, 'utf8') < Buffer.byteLength(text, 'utf8')) {
      return minified;
    }
  } catch {
    // Keep original bytes if a stylesheet uses non-standard syntax.
  }
  return text;
}

export function prepareStatic(assetsMode = 'local', commit) {
  assertRepositoryLineEndings(root);
  if (!['local', 'github'].includes(assetsMode)) throw new Error('Asset mode must be local or github.');
  if (commit !== undefined && !/^[a-f\d]{40}$/i.test(commit)) throw new Error('Supply --commit <40-digit hex>.');
  const sources = assetsMode === 'github' ? buildAssetSources(root, commit) : {assets:{}};
  if (assetsMode === 'github') {
    // Uncommitted media must travel with the preview because a pinned GitHub URL cannot serve those bytes.
    const changes = execFileSync('git', ['status', '--porcelain=v1', '-z', '--untracked-files=all', '--no-renames', '--', ...contentPaths], {cwd:root, encoding:'utf8'});
    for (const record of changes.split('\0')) {
      if (record) delete sources.assets[record.slice(3)];
    }
  }
  const snapshotPaths = loadMaterials({root}).filter(material => material.snapshotPath).map(material => material.snapshotPath);
  const pureSnapshots = pureSnapshotPrefixes(root);
  if (assetsMode === 'github') {
    sources.archived = canonical => isSourceArchivePath(canonical, pureSnapshots);
  }
  for (const relative of contentPaths) {
    const filter = assetsMode === 'github' ? filename => {
      const canonical = repositoryPath(root, filename);
      return !sources.assets[canonical] && !isPublishedOmittedPath(canonical, pureSnapshots, {includeRuntimeParents:true});
    } : undefined;
    fs.cpSync(path.join(root, relative), path.join(output, relative), {recursive:true, filter});
  }
  normalizeEncodedAt();
  const omitted = Object.values(sources.assets);
  const omittedBytes = omitted.reduce((sum, bytes) => sum + bytes, 0);
  fs.mkdirSync(path.join(output, 'data'), {recursive:true});
  if (assetsMode === 'github') {
    fs.writeFileSync(path.join(output, 'data/asset-sources.js'), serializeAssetSources(sources), 'utf8');
    shareVendorFiles();
  } else {
    fs.copyFileSync(path.join(root, 'data/asset-sources.js'), path.join(output, 'data/asset-sources.js'));
  }
  let rewrittenDocuments = 0;
  let minifiedSavedBytes = 0;
  function finalize(directory) {
    for (const item of fs.readdirSync(directory, {withFileTypes:true})) {
      const target = path.join(directory, item.name);
      if (item.isDirectory()) finalize(target);
      else if (item.isFile()) {
        const canonical = repositoryPath(output, target);
        if (assetsMode === 'github' && item.name.endsWith('.json')) {
          compactJSON(target, canonical, commit);
          continue;
        }
        if (/\.m?js$/i.test(item.name)) {
          const original = fs.readFileSync(target, 'utf8');
          let text = stripMissingSourceMap(original, canonical);
          if (assetsMode === 'github' && isMinifiableDemoAsset(canonical)) {
            const before = Buffer.byteLength(text, 'utf8');
            text = minifyPublishedJS(text, canonical);
            minifiedSavedBytes += before - Buffer.byteLength(text, 'utf8');
          }
          if (text !== original) fs.writeFileSync(target, text, 'utf8');
          continue;
        }
        if (snapshotPaths.some(prefix => canonical.startsWith(prefix)) && !/\.(?:html|css)$/.test(item.name)) continue;
        if (item.name.endsWith('.html') || item.name.endsWith('.css')) {
          const original = fs.readFileSync(target, 'utf8');
          let text = item.name.endsWith('.css') ? stripMissingSourceMap(original, canonical) : original;
          if (assetsMode === 'github') text = item.name.endsWith('.html') ? rewriteHTML(text, canonical, sources) : rewriteCSS(text, canonical, sources);
          if (assetsMode === 'github' && item.name.endsWith('.css') && isMinifiableDemoAsset(canonical)) {
            const before = Buffer.byteLength(text, 'utf8');
            text = minifyPublishedCSS(text, canonical);
            minifiedSavedBytes += before - Buffer.byteLength(text, 'utf8');
          }
          if (item.name.endsWith('.html') && /<head\b[^>]*>/i.test(text)) {
            text = injectAssets(expandImportMapPaths(text), canonical, assetsMode);
          }
          if (text !== original) { fs.writeFileSync(target, text, 'utf8'); rewrittenDocuments++; }
        } else if (item.name.endsWith('.md')) {
          const bytes = fs.readFileSync(target);
          if (!bytes.subarray(0, 3).equals(Buffer.from([0xef, 0xbb, 0xbf]))) fs.writeFileSync(target, Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), bytes]));
        }
      }
    }
  }
  finalize(output);
  if (commit && assetsMode === 'local') {
    const catalogPath = path.join(output, 'agent/catalog.json');
    const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
    catalog.source = catalogSource(commit);
    fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2) + '\n', 'utf8');
  }
  function size(directory) {
    return fs.readdirSync(directory, {withFileTypes:true}).reduce((total, item) => {
      const target = path.join(directory, item.name);
      return total + (item.isDirectory() ? size(target) : fs.statSync(target).size);
    }, 0);
  }
  const totalBytes = size(output);
  if (assetsMode === 'github') {
    assertDistPublishContract(output, pureSnapshots, commit, totalBytes);
  }
  console.log(`Prepared dist (${assetsMode} assets): ${totalBytes} bytes (${(totalBytes / 1000000).toFixed(3)} MB).`);
  console.log(`Omitted ${omitted.length} media assets (${omittedBytes} bytes); minified JS/CSS saved ${minifiedSavedBytes} bytes (${(minifiedSavedBytes / 1000000).toFixed(3)} MB); rewrote ${rewrittenDocuments} HTML/CSS documents.`);
  return {assetsMode, totalBytes, omittedAssets:omitted.length, omittedBytes, minifiedSavedBytes, rewrittenDocuments};
}

function collectDistReferenceViolations(distDir, sourceRoot, assetMap = {}) {
  const violations = [];
  const distFiles = new Set();
  const distDirs = new Set();
  const walkDist = directory => {
    for (const item of fs.readdirSync(directory, {withFileTypes:true})) {
      const target = path.join(directory, item.name);
      if (item.isDirectory()) {
        distDirs.add(repositoryPath(distDir, target));
        walkDist(target);
      } else if (item.isFile()) {
        distFiles.add(repositoryPath(distDir, target));
      }
    }
  };
  walkDist(distDir);

  const existsInDist = (canonical, isDirPrefix = false) => {
    const clean = canonical.replace(/\/$/, '');
    if (!clean) return true;
    if (isDirPrefix) return distDirs.has(clean);
    return distFiles.has(clean) || distFiles.has(clean + '/index.html');
  };
  const existsInSource = canonical => {
    const clean = canonical.replace(/\/$/, '');
    return Boolean(clean) && fs.existsSync(path.join(sourceRoot, clean));
  };
  const checkLocalTarget = (from, raw, baseDoc, {allowOffloaded = false, kind = 'ref'} = {}) => {
    if (!raw || raw.includes('${') || raw.includes('{{')) return;
    const reference = localReference(raw, baseDoc);
    if (!reference?.canonical) return;
    const canonical = reference.canonical;
    const isDirPrefix = canonical.endsWith('/') || raw.split(/[?#]/)[0].endsWith('/');
    if (existsInDist(canonical, isDirPrefix)) return;
    if (allowOffloaded && Object.hasOwn(assetMap, canonical)) return;
    if (existsInSource(canonical)) {
      violations.push(`dist reference closure [${kind}]: ${from} references "${raw}" -> ${canonical}, which is missing from dist/`);
    }
  };
  const checkCSSRefs = (from, css, baseDoc) => {
    const cleaned = css.replace(/\/\*[\s\S]*?\*\//g, '');
    for (const match of cleaned.matchAll(/url\(\s*(?:(["'])((?:\\.|(?!\1)[\s\S])*?)\1|([^"')]*))\s*\)/gi)) {
      const value = match[1] ? match[2] : match[3].trim();
      checkLocalTarget(from, value, baseDoc, {kind:'css-url'});
    }
    for (const match of cleaned.matchAll(/@import\s+(?:url\(\s*)?(?:(["'])([^"']+)\1)/gi)) {
      checkLocalTarget(from, match[2], baseDoc, {kind:'css-import'});
    }
  };
  const htmlBaseFor = (rel, html) => {
    if (/^demos\/materials\/taste-skill\/assets\/ui\/[^/]+\/fragment\.html$/.test(rel) && !/<(?:!doctype|html)\b/i.test(html)) {
      return 'demos/materials/taste-skill/index.html';
    }
    if (/^demos\/materials\/taste-skill\/assets\/components\/[^/]+\/component\.html$/.test(rel) && !/<(?:!doctype|html)\b/i.test(html)) {
      return 'demos/materials/taste-skill/assets/components/index.html';
    }
    return rel;
  };
  const checkHTMLRefs = (rel, html) => {
    const baseDoc = htmlBaseFor(rel, html);
    const cleaned = html.replace(/<!--[\s\S]*?-->/g, '');
    for (const match of cleaned.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi)) {
      checkCSSRefs(rel, match[1], baseDoc);
    }
    for (const match of cleaned.matchAll(/<script\b[^>]*\btype\s*=\s*["']importmap["'][^>]*>([\s\S]*?)<\/script\s*>/gi)) {
      try {
        const map = JSON.parse(match[1]);
        for (const imports of [map.imports, ...Object.values(map.scopes ?? {})]) {
          for (const target of Object.values(imports ?? {})) {
            if (typeof target === 'string' && /^(?:\.\.?\/|\/(?!\/))/.test(target)) {
              checkLocalTarget(rel, target, baseDoc, {kind:'importmap'});
            }
          }
        }
      } catch { /* Invalid JSON would already fail earlier steps. */ }
    }
    const isFragment = baseDoc !== rel;
    const withoutScripts = cleaned.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, m => (m.match(/^<script\b[^>]*>/i)?.[0] || '') + '</script>');
    for (const tag of withoutScripts.matchAll(/<(?:script|img|link|source|video|audio|iframe|a|image|feImage)\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi)) {
      for (const attr of tag[0].matchAll(/\b(src|href|poster|srcset|style)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'`=<>]+))/gi)) {
        const name = attr[1].toLowerCase();
        const value = (attr[2] ?? attr[3] ?? attr[4] ?? '').trim();
        if (!value) continue;
        if (name === 'style') {
          checkCSSRefs(rel, value, baseDoc);
        } else if (name === 'srcset') {
          if (value.includes('data:')) continue;
          for (const part of value.split(',')) {
            const candidate = part.trim().split(/\s+/)[0];
            if (candidate) checkLocalTarget(rel, candidate, baseDoc, {allowOffloaded:isFragment, kind:'html-srcset'});
          }
        } else {
          checkLocalTarget(rel, value, baseDoc, {allowOffloaded:isFragment, kind:`html-${name}`});
        }
      }
    }
  };
  const checkJSRefs = (rel, text) => {
    if (!/\b(?:import|export|URL)\b/.test(text)) return;
    const script = ts.createSourceFile(rel, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    const visit = node => {
      if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteralLike(node.moduleSpecifier)) {
        const spec = node.moduleSpecifier.text;
        if (/^(?:\.\.?\/|\/(?!\/))/.test(spec)) checkLocalTarget(rel, spec, rel, {kind:'js-module'});
      } else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword && node.arguments[0] && ts.isStringLiteralLike(node.arguments[0])) {
        const spec = node.arguments[0].text;
        if (/^(?:\.\.?\/|\/(?!\/))/.test(spec)) checkLocalTarget(rel, spec, rel, {kind:'js-dynamic-import'});
      } else if (ts.isNewExpression(node) && node.expression.getText(script) === 'URL' &&
          node.arguments?.[0] && ts.isStringLiteralLike(node.arguments[0]) && node.arguments[1]?.getText(script) === 'import.meta.url') {
        const spec = node.arguments[0].text;
        if (/^(?:\.\.?\/|\/(?!\/))/.test(spec)) checkLocalTarget(rel, spec, rel, {allowOffloaded:true, kind:'js-meta-url'});
      }
      ts.forEachChild(node, visit);
    };
    visit(script);
  };

  let checkedFiles = 0;
  for (const rel of distFiles) {
    if (!rel.startsWith('demos/') && !rel.startsWith('site/vendor-shared/')) continue;
    const lower = rel.toLowerCase();
    const abs = path.join(distDir, rel);
    if (lower.endsWith('.html') || lower.endsWith('.htm')) {
      checkedFiles++;
      checkHTMLRefs(rel, fs.readFileSync(abs, 'utf8'));
    } else if (lower.endsWith('.css')) {
      checkedFiles++;
      checkCSSRefs(rel, fs.readFileSync(abs, 'utf8'), rel);
    } else if (lower.endsWith('.js') || lower.endsWith('.mjs')) {
      checkedFiles++;
      checkJSRefs(rel, fs.readFileSync(abs, 'utf8'));
    }
  }
  return {checkedFiles, violations};
}

export function assertDistPublishContract(distDir, pureSnapshots, expectedCommit, totalBytes, sourceRoot = root) {
  const violations = [];
  const expectedRepo = 'MIBXR/web-atlas-next';
  const expectedBaseUrl = expectedCommit ? `https://raw.githubusercontent.com/${expectedRepo}/${expectedCommit}/` : '';
  const distDemosDir = path.join(distDir, 'demos');
  if (fs.existsSync(distDemosDir)) {
    const checkDemos = directory => {
      for (const item of fs.readdirSync(directory, {withFileTypes:true})) {
        const target = path.join(directory, item.name);
        const rel = repositoryPath(distDir, target);
        if (item.isDirectory()) {
          if (rel.split('/').includes('source')) {
            violations.push(`dist/demos contains forbidden source/ directory: ${rel}`);
            continue;
          }
          checkDemos(target);
        } else if (item.isFile()) {
          if (rel.split('/').includes('source')) {
            violations.push(`dist/demos contains forbidden source/ file: ${rel}`);
          }
          if (pureSnapshots.some(prefix => rel.startsWith(prefix))) {
            violations.push(`dist/demos contains forbidden pure-snapshot file: ${rel}`);
          }
          if (isPublishedOmittedPath(rel, pureSnapshots)) {
            violations.push(`dist/demos contains forbidden omitted publish file: ${rel}`);
          }
        }
      }
    };
    checkDemos(distDemosDir);
  }
  for (const prefix of pureSnapshots) {
    const dir = path.join(distDir, prefix.slice(0, -1));
    if (fs.existsSync(dir)) violations.push(`dist/ contains forbidden pure-snapshot directory: ${prefix}`);
  }
  if (fs.existsSync(path.join(distDir, 'entries'))) violations.push('dist/entries/ must not exist in published output');
  if (fs.existsSync(path.join(distDir, 'scripts'))) violations.push('dist/scripts/ must not exist in published output');
  const distDataDir = path.join(distDir, 'data');
  const dataEntries = fs.existsSync(distDataDir) ? fs.readdirSync(distDataDir).sort() : [];
  if (dataEntries.length !== 1 || dataEntries[0] !== 'asset-sources.js') {
    violations.push(`dist/data/ must contain only ["asset-sources.js"], found ${JSON.stringify(dataEntries)}`);
  }
  const distAgentDir = path.join(distDir, 'agent');
  const agentEntries = fs.existsSync(distAgentDir) ? fs.readdirSync(distAgentDir).sort() : [];
  if (agentEntries.length !== 1 || agentEntries[0] !== 'catalog.json') {
    violations.push(`dist/agent/ must contain only ["catalog.json"], found ${JSON.stringify(agentEntries)}`);
  }
  const catalogPath = path.join(distDir, 'agent/catalog.json');
  const assetSourcesPath = path.join(distDir, 'data/asset-sources.js');
  if (!fs.existsSync(catalogPath)) violations.push('dist/agent/catalog.json is missing');
  if (!fs.existsSync(assetSourcesPath)) violations.push('dist/data/asset-sources.js is missing');
  let verifiedAssetCount = 0;
  let assetMap = {};
  if (fs.existsSync(catalogPath) && fs.existsSync(assetSourcesPath)) {
    const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
    const assetMatch = fs.readFileSync(assetSourcesPath, 'utf8').match(/(?:globalThis|window|self)\.AtlasAssetSources\s*=\s*(\{[\s\S]*\})\s*;\s*$/);
    const assetData = assetMatch ? JSON.parse(assetMatch[1]) : null;
    if (assetData?.assets && typeof assetData.assets === 'object' && !Array.isArray(assetData.assets)) {
      assetMap = assetData.assets;
    }
    const catalogCommit = catalog?.source?.commit;
    const catalogBaseUrl = catalog?.source?.baseUrl;
    const catalogRepo = catalog?.source?.repository;
    const assetCommit = assetData?.commit;
    const assetBaseUrl = assetData?.baseUrl;
    if (!expectedCommit || !/^[0-9a-f]{40}$/i.test(expectedCommit) || catalogCommit !== expectedCommit || assetCommit !== expectedCommit) {
      violations.push(`commit mismatch: --commit=${expectedCommit}, catalog=${catalogCommit}, asset-sources=${assetCommit}`);
    }
    if (catalogRepo !== expectedRepo) {
      violations.push(`catalog repository mismatch: expected=${expectedRepo}, got=${catalogRepo}`);
    }
    if (catalogBaseUrl !== expectedBaseUrl || assetBaseUrl !== expectedBaseUrl) {
      violations.push(`baseUrl mismatch: expected=${expectedBaseUrl}, catalog=${catalogBaseUrl}, asset-sources=${assetBaseUrl}`);
    }
    if (!assetData?.assets || typeof assetData.assets !== 'object' || Array.isArray(assetData.assets)) {
      violations.push('Missing or invalid assets map');
    } else if (Object.values(assetData.assets).some(bytes => !Number.isSafeInteger(bytes) || bytes < ASSET_THRESHOLD)) {
      violations.push(`Mapped media sizes must be integers at least ${ASSET_THRESHOLD / 1024} KiB`);
    }
    if (expectedCommit && /^[0-9a-f]{40}$/i.test(expectedCommit)) {
      let commitExists = false;
      try {
        execFileSync('git', ['cat-file', '-e', `${expectedCommit}^{commit}`], {cwd: sourceRoot, stdio: 'ignore'});
        commitExists = true;
      } catch {
        violations.push(`commit ${expectedCommit} does not exist in Git repository`);
      }
      if (commitExists && assetData?.assets && typeof assetData.assets === 'object') {
        const treeRaw = execFileSync('git', ['ls-tree', '-r', '--name-only', '-z', expectedCommit], {
          cwd: sourceRoot,
          encoding: 'utf8',
          maxBuffer: 64 * 1024 * 1024,
        });
        const commitTree = new Set(treeRaw.split('\0').filter(Boolean));
        const assetKeys = Object.keys(assetData.assets);
        verifiedAssetCount = assetKeys.length;
        const missing = assetKeys.filter(key => !commitTree.has(key));
        if (missing.length) {
          const sample = missing.slice(0, 10).join(', ') + (missing.length > 10 ? ` (+${missing.length - 10} more)` : '');
          violations.push(`${missing.length} offloaded asset(s) missing from commit ${expectedCommit}: ${sample}`);
        }
      }
    }
  }
  const closure = collectDistReferenceViolations(distDir, sourceRoot, assetMap);
  violations.push(...closure.violations);
  if (violations.length) {
    throw new Error(`dist-publish-contract FAILED (${violations.length} violations):\n- ${violations.join('\n- ')}`);
  }
  if (totalBytes > 200000000) console.warn(`Warning: dist exceeds 200 MB: ${totalBytes} bytes.`);
  console.log(`dist-publish-contract PASS (0 source/, 0 pure-snapshot, minimal dist/data & dist/agent, ${closure.checkedFiles} dist HTML/CSS/JS reference-closed, commit ${expectedCommit}, ${verifiedAssetCount} assets verified in Git tree).`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  let assetsMode = 'local', commit;
  while (args.length) {
    const arg = args.shift();
    if (/^--assets=(?:local|github)$/.test(arg)) assetsMode = arg.split('=')[1];
    else if (arg === '--commit' && args.length) commit = args.shift();
    else throw new Error('Usage: node scripts/build-static.mjs --assets=local|github [--commit <40-digit hex>]');
  }
  prepareStatic(assetsMode, commit);
}
