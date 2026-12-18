import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const defaultRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const encode = value => Buffer.from(JSON.stringify(value, null, 2) + '\n', 'utf8');
const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const materialTypes = ['component-library', 'icon-library', 'color-palette', 'image', 'sound', 'font', 'poster', 'agent-skill', 'prompt-kit'];
const summaryFields = ['id', 'title', 'type', 'category', 'summary', 'tags', 'useCases', 'avoid', 'constraints'];
const isLicense = relative => /\/(?:LICENSE[^/]*|OFL[^/]*|[^/]*-(?:LICENSE|OFL)\.txt|reacticle-MIT-declaration\.txt|dependencies\.txt)$/i.test(relative);

function repositoryFile(root, relative, mustExist = true) {
  if (typeof relative !== 'string' || !relative || /[\\\0<>:"|?*]/.test(relative) || path.posix.isAbsolute(relative) || path.win32.isAbsolute(relative) || relative.split('/').some(part => !part || part === '.' || part === '..' || /[. ]$/.test(part) || /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(part))) throw new Error(`Unsafe material path: ${relative}`);
  let current = path.resolve(root);
  if (fs.lstatSync(current).isSymbolicLink()) throw new Error(`Symlink is forbidden: ${current}`);
  for (const part of relative.split('/')) {
    current = path.join(current, part);
    const info = fs.lstatSync(current, { throwIfNoEntry: false });
    if (info?.isSymbolicLink()) throw new Error(`Symlink is forbidden: ${relative}`);
    if (!info && mustExist) throw new Error(`Missing material file: ${relative}`);
  }
  return current;
}

function readFile(root, relative) {
  const absolute = repositoryFile(root, relative);
  if (!fs.lstatSync(absolute).isFile()) throw new Error(`Expected regular material file: ${relative}`);
  return fs.readFileSync(absolute);
}

function text(value, label) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`Missing material text: ${label}`);
}

function textArray(value, label) {
  if (!Array.isArray(value)) throw new Error(`Expected material array: ${label}`);
  value.forEach((item, index) => text(item, `${label}/${index}`));
  if (new Set(value).size !== value.length) throw new Error(`Duplicate material value: ${label}`);
}

function walkFiles(root, relative) {
  return fs.readdirSync(repositoryFile(root, relative)).sort().flatMap(name => {
    const child = `${relative}/${name}`;
    const stat = fs.lstatSync(repositoryFile(root, child));
    if (stat.isDirectory()) return walkFiles(root, child);
    if (!stat.isFile()) throw new Error(`Unsupported material file: ${child}`);
    return [child];
  });
}

export function loadMaterials({ root = defaultRoot } = {}) {
  const directory = repositoryFile(root, 'entries/materials', false);
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory).filter(name => name.endsWith('.json')).sort().map(name => {
    const material = JSON.parse(readFile(root, `entries/materials/${name}`));
    if (!idPattern.test(material.id) || name !== `${material.id}.json`) throw new Error(`Material filename/id mismatch: ${name}`);
    for (const key of ['title', 'type', 'category', 'summary']) text(material[key], `${material.id}.${key}`);
    for (const key of ['prompt', 'research']) if (material[key] !== undefined) text(material[key], `${material.id}.${key}`);
    for (const key of ['tags', 'sourceFiles']) textArray(material[key], `${material.id}.${key}`);
    for (const key of ['useCases', 'avoid', 'constraints']) if (material[key] !== undefined) textArray(material[key], `${material.id}.${key}`);
    if (material.useCases?.length === 0 || material.constraints?.length === 0 || !material.sourceFiles.length) throw new Error(`Empty material guidance or sources: ${material.id}`);
    if (!materialTypes.includes(material.type)) throw new Error(`Unknown material type: ${material.id}/${material.type}`);
    for (const key of ['url', 'verifiedAt']) text(material.upstream?.[key], `${material.id}.upstream.${key}`);
    for (const key of ['repository', 'version', 'commit']) if (material.upstream[key] !== undefined) text(material.upstream[key], `${material.id}.upstream.${key}`);
    if (!/^https?:\/\//.test(material.upstream.url) || !/^\d{4}-\d{2}-\d{2}$/.test(material.upstream.verifiedAt) || material.upstream.commit !== undefined && !/^[a-f0-9]{40}$/.test(material.upstream.commit)) throw new Error(`Invalid material snapshot: ${material.id}`);
    for (const key of ['name', 'scope']) text(material.license?.[key], `${material.id}.license.${key}`);
    for (const key of ['url', 'notes']) if (material.license[key] !== undefined) text(material.license[key], `${material.id}.license.${key}`);
    if (!Array.isArray(material.sources) || !material.sources.length) throw new Error(`Missing material provenance: ${material.id}`);
    for (const source of material.sources) {
      for (const key of ['title', 'url', 'note']) text(source[key], `${material.id}.sources.${key}`);
      if (!/^https?:\/\//.test(source.url)) throw new Error(`Invalid material source URL: ${material.id}`);
    }
    const contentPath = `demos/materials/${material.id}`;
    if (material.snapshotPath !== undefined) {
      if (material.snapshotPath !== contentPath + '/') throw new Error(`Unexpected material snapshot path: ${material.id}`);
      text(material.snapshotEntry, `${material.id}.snapshotEntry`);
      readFile(root, material.snapshotPath + material.snapshotEntry);
    }
    if (material.type === 'agent-skill') {
      if (material.snapshotEntry !== 'SKILL.md') throw new Error(`Expected SKILL.md entry: ${material.id}`);
      textArray(material.workflow, `${material.id}.workflow`);
      if (!material.workflow.length || material.workflow.some(step => !/[\u3400-\u9fff]/.test(step))) throw new Error(`Expected Chinese skill workflow: ${material.id}`);
      if (!Array.isArray(material.relatedEntries)) throw new Error(`Expected skill related entries: ${material.id}`);
      for (const related of material.relatedEntries) {
        const directory = {case:'entries/cases', material:'entries/materials', pattern:'entries/patterns'}[related.kind];
        if (!['case', 'material', 'pattern'].includes(related.kind) || !idPattern.test(related.id)) throw new Error(`Invalid skill related entry: ${material.id}`);
        text(related.note, `${material.id}.relatedEntries.note`);
        if (JSON.parse(readFile(root, `${directory}/${related.id}.json`)).id !== related.id) throw new Error(`Unknown skill related entry: ${material.id}/${related.id}`);
      }
    }
    if (material.galleryFit !== undefined && !['cover', 'contain'].includes(material.galleryFit)) throw new Error(`Invalid material gallery fit: ${material.id}`);
    if (material.gallery !== undefined) {
      if (!Array.isArray(material.gallery)) throw new Error(`Expected material gallery: ${material.id}`);
      for (const picture of material.gallery) {
        if (!material.galleryRatio) for (const key of ['width', 'height']) {
          if (!Number.isInteger(picture[key]) || picture[key] <= 0) throw new Error(`Missing material image dimension: ${material.id}/${picture.path}/${key}`);
        }
        if (!['work', 'style', 'theme'].includes(picture.kind)) throw new Error(`Invalid material gallery kind: ${material.id}`);
        text(picture.caption, `${material.id}.gallery.caption`);
        readFile(root, picture.path);
        if (picture.replicaPage !== undefined) readFile(root, picture.replicaPage.split('?')[0]);
        if (picture.compare !== undefined) {
          text(picture.compare.piece, `${material.id}.gallery.compare.piece`);
          readFile(root, picture.compare.original);
          if (picture.compare.sound !== undefined && typeof picture.compare.sound !== 'boolean') throw new Error(`Invalid material comparison sound: ${material.id}`);
        }
      }
    }
    if (!material.snapshotPath) {
      if (!material.demo?.startsWith(contentPath + '/')) throw new Error(`Unexpected material demo path: ${material.id}`);
      if (!Array.isArray(material.demos) || !material.demos.length) throw new Error(`Missing interactive material demos: ${material.id}`);
      if (new Set(material.demos.map(demo => demo.id)).size !== material.demos.length) throw new Error(`Duplicate material demo: ${material.id}`);
    }
    for (const demo of material.demos || []) {
      for (const key of ['id', 'title', 'summary', 'entrypoint']) text(demo[key], `${material.id}.demos.${key}`);
      repositoryFile(root, demo.entrypoint.split(/[?#]/)[0]);
      if (demo.parameters !== undefined) {
        if (!Array.isArray(demo.parameters)) throw new Error(`Expected material parameters: ${material.id}/${demo.id}`);
        for (const parameter of demo.parameters) for (const key of ['name', 'value', 'note']) text(parameter[key], `${material.id}/${demo.id}.${key}`);
      }
    }
    for (const relative of [material.demo, material.preview, material.research, ...material.sourceFiles].filter(relative => relative !== undefined)) repositoryFile(root, relative);
    return material;
  }).sort((a, b) => a.order - b.order);
}

export function embedRuntimeFiles(source) {
  const usesPosterShell = source.includes('site/runtime/poster-shell.js');
  const files = usesPosterShell || source.includes('site/runtime/embed-loading.css')
    ? ['site/runtime/embed-loading.js', 'site/runtime/embed-loading.css', 'site/runtime/case-loading.css']
    : [];
  const usesMaterialLoading = source.includes('site/runtime/material-loading.js');
  if (usesMaterialLoading) files.push('site/runtime/material-loading.js');
  if (source.includes('site/runtime/case-loading.css')) files.push('site/runtime/case-loading.css');
  if (usesMaterialLoading || source.includes('site/runtime/embed-loading.js')) files.push('site/runtime/embed-loading.js');
  if (usesPosterShell) files.push('site/runtime/poster-shell.js', 'site/runtime/poster-shell.css');
  if (usesPosterShell || source.includes('site/runtime/embed-theme.js')) files.push('site/runtime/embed-theme.js');
  if (source.includes('site/runtime/embed-demo.js')) files.push('site/runtime/embed-demo.js');
  if (source.includes('site/runtime/material-feedback.js')) files.push('site/runtime/material-feedback.js');
  if (source.includes('site/runtime/material-shell.css')) {
    files.push('site/runtime/material-shell.css', 'site/runtime/material-shell.js', 'site/runtime/material-shell-LICENSE.txt');
  }
  return files;
}

export function buildMaterials({ root = defaultRoot, materials, write = true } = {}) {
  materials ??= loadMaterials({ root });
  const outputs = new Map();
  const bundles = [];
  const records = materials.map(material => {
    const contentFiles = walkFiles(root, `demos/materials/${material.id}`);
    const promptPath = material.prompt ? `prompts/materials/${material.id}.md` : undefined;
    const documentPaths = [material.research, promptPath, ...contentFiles.filter(relative => relative.endsWith('.md') || isLicense(relative))].filter(Boolean);
    const documents = [...new Set(documentPaths)].map(relative => {
      const bytes = readFile(root, relative);
      new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      return { path: relative, role: relative === material.research ? 'research' : relative === promptPath ? 'prompt' : isLicense(relative) ? 'license' : relative.includes('/source/') ? 'process' : relative.endsWith('/fidelity.md') ? 'fidelity' : 'context', content: bytes.toString('utf8') };
    });
    const runtimeSources = new Set([
      ...(material.demo ? [material.demo.split(/[?#]/)[0]] : []),
      ...(material.demos || []).map(demo => demo.entrypoint.split(/[?#]/)[0]),
      ...contentFiles.filter(relative => /\.(?:html|m?js)$/i.test(relative)),
    ]);
    const runtimeFiles = [...runtimeSources].flatMap(relative => embedRuntimeFiles(readFile(root, relative)));
    const paths = new Set([`entries/materials/${material.id}.json`, material.preview, ...(material.demo ? ['site/runtime/demo-scrollbars.css'] : []), ...runtimeFiles, ...documentPaths, ...contentFiles, ...(material.gallery || []).map(picture => picture.path)]);
    const files = [...paths].sort().map(relative => {
      const role = relative === material.preview ? 'preview' : isLicense(relative) ? 'license' : relative.includes('/source/') ? 'process' : material.sourceFiles.includes(relative) ? 'source' : relative.includes('/fonts/') ? 'font' : relative.includes('/vendor/') && !documentPaths.includes(relative) ? 'vendor' : documentPaths.includes(relative) || relative === `entries/materials/${material.id}.json` || /\.(?:md|txt|json)$/i.test(relative) ? 'context' : /\.(?:html|js|mjs|css|svg)$/i.test(relative) ? 'source' : 'asset';
      return { path: relative, role };
    });
    for (const relative of material.sourceFiles) if (!files.some(file => file.path === relative)) throw new Error(`Material source is outside its source manifest: ${material.id}/${relative}`);
    for (const demo of material.demos || []) if (!files.some(file => file.path === demo.entrypoint.split(/[?#]/)[0] && file.role === 'source')) throw new Error(`Material demo is outside its source manifest: ${material.id}/${demo.id}`);
    const bundle = { schemaVersion: 1, id: material.id, material, documents, files, sourceFiles: material.sourceFiles };
    const relative = `agent/materials/${material.id}.json`;
    const bytes = encode(bundle);
    outputs.set(relative, bytes);
    bundles.push(bundle);
    return { ...Object.fromEntries(summaryFields.map(key => [key, material[key]])), paths: { bundle: relative, demo: material.demo, snapshot: material.type === 'image' ? undefined : material.snapshotPath, snapshotEntry: material.type === 'image' ? undefined : material.snapshotEntry, entry: `entries/materials/${material.id}.json`, preview: material.preview } };
  });
  const catalog = { schemaVersion: 1, repository: 'https://github.com/MIBXR/web-atlas-next', materialCount: records.length, materials: records };
  outputs.set('agent/materials/index.json', encode(catalog));
  if (write) {
    fs.mkdirSync(repositoryFile(root, 'agent/materials', false), { recursive: true });
    for (const [relative, bytes] of outputs) fs.writeFileSync(repositoryFile(root, relative, false), bytes);
    for (const name of fs.readdirSync(repositoryFile(root, 'agent/materials'))) if (name.endsWith('.json') && !outputs.has(`agent/materials/${name}`)) fs.unlinkSync(repositoryFile(root, `agent/materials/${name}`));
  }
  return { catalog, bundles, outputs };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { console.log(`Built ${buildMaterials().catalog.materialCount} source-backed materials.`); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
