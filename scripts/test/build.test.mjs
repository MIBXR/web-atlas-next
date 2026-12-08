import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildAssetSources, contentPaths } from '../build-asset-sources.mjs';
import { buildMaterials, defaultRoot, embedRuntimeFiles } from '../build-materials.mjs';

test('a standalone material loader includes its runtime dependency', () => {
  assert.deepEqual(embedRuntimeFiles('site/runtime/material-loading.js'), [
    'site/runtime/material-loading.js', 'site/runtime/embed-loading.js',
  ]);
});

function bundle(id) {
  const material = JSON.parse(fs.readFileSync(path.join(defaultRoot, 'entries/materials', id + '.json')));
  const { bundles } = buildMaterials({ materials: [material], write: false });
  return bundles[0];
}

test('0010-vigil bundles the embed loader referenced by its JavaScript', () => {
  const { files } = bundle('0010-vigil');
  assert.ok(files.some(file => file.path === 'site/runtime/embed-loading.js'));
});

test('a skill bundle keeps the gallery reference without packaging another material’s HTML', () => {
  const { files, material } = bundle('beautiful-article');
  const page = material.gallery.find(p => p.replicaPage?.startsWith('demos/materials/reacticle/')).replicaPage.split('?')[0];
  assert.ok(files.some(file => file.path === material.snapshotPath + material.snapshotEntry));
  assert.ok(!files.some(file => file.path === page));
});

test('the media map includes files starting at 32 KiB and stores numeric byte counts', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-assets-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const relative of contentPaths) {
    if (relative.endsWith('.js')) fs.writeFileSync(path.join(root, relative), '');
    else fs.mkdirSync(path.join(root, relative), { recursive: true });
  }
  for (const bytes of [32767, 32768, 32769]) {
    fs.writeFileSync(path.join(root, 'previews', bytes + '.png'), Buffer.alloc(bytes));
  }
  const commit = 'a'.repeat(40);
  assert.deepEqual(buildAssetSources(root, commit), {
    commit, baseUrl: 'https://raw.githubusercontent.com/MIBXR/web-atlas-next/' + commit + '/',
    assets: { 'previews/32768.png': 32768, 'previews/32769.png': 32769 },
  });
});
