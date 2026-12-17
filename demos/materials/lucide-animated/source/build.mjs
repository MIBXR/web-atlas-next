import { readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { minify } from 'rolldown/utils';
import * as lucide from 'lucide-react';

const root = fileURLToPath(new URL('../', import.meta.url)).replaceAll('\\', '/');
const site = fileURLToPath(new URL('../../../../site/', import.meta.url)).replaceAll('\\', '/');
const base = 'vendor/lucide-animated@c7324af/icons/';
const included = new Set(await readdir(root + base));
const upstream = await readFile(root + 'source/upstream/index.ts', 'utf8');
const imports = [];
const rows = [];
for (const [, name, icon, keywords] of upstream.matchAll(/name: "([\w-]+)",\s+icon: (\w+),\s+keywords: (\[[^\]]*\])/g)) {
  if (!included.has(name + '.tsx')) continue;
  imports.push(`import { ${icon} } from "${root + base + name}.tsx";`);
  const counterpart = icon.replace(/CCW|CW/g, s => s === 'CW' ? 'Cw' : 'Ccw');
  const still = lucide[counterpart] ? 'Static' + icon : 'null';
  if (lucide[counterpart]) imports.push(`import { ${counterpart} as ${still} } from "lucide-react";`);
  rows.push(`{ name: "${name}", icon: ${icon}, still: ${still}, keywords: ${keywords}, file: "${base + name}.tsx" }`);
}
const result = await build({
  root, configFile: false, logLevel: 'error',
  resolve: { alias: [
    { find: '@/lib/utils', replacement: root + 'source/classes.js' },
    { find: '@', replacement: site },
  ] },
  plugins: [{
    name: 'animated-icons',
    resolveId(id) { if (id === 'catalog') return root + 'source/catalog.js'; },
    load(id) {
      if (id === root + 'source/catalog.js') return imports.join('\n') + '\nexport default [' + rows.join(',') + '];';
    }
  }],
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    target: 'es2022', write: false, minify: 'oxc',
    lib: { entry: root + 'source/app.jsx', formats: ['es'] },
    license: { fileName: 'licenses.md' }
  }
});
const arc = await readFile(site + 'registry/ARC-UI-LICENSE', 'utf8');
for (const file of (Array.isArray(result) ? result[0] : result).output) {
  if (file.type === 'chunk') await writeFile(root + 'demo/app.js', (await minify('app.js', file.code)).code.replace(/^[ \t]+$/gm, '').trim() + '\n');
  else if (file.fileName.endsWith('.css')) await writeFile(root + 'demo/controls.css', String(file.source).trim() + '\n');
  else if (file.fileName === 'licenses.md') await writeFile(root + 'licenses/dependencies.txt', (arc + '\n' + file.source).replace(/[ \t]+(?=\r?$)/gm, '').replaceAll('\r\n', '\n').trimEnd() + '\n');
}
