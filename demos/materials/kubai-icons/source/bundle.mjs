import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rolldown } from 'rolldown';

const dir = fileURLToPath(new URL('../vendor/kubai-icons@0.28.0/', import.meta.url));
const temp = mkdtempSync(join(tmpdir(), 'kubai-'));
const featured = 'folder mail calendar camera lock bell book heart cloud clock settings star music sun moon map shopping-bag gift trash home message-circle headphones rocket folder-check'.split(' ');

try {
  execFileSync('tar', ['-xf', 'kubai-icons-0.28.0.tgz', '-C', temp], { cwd: import.meta.dirname });
  const root = join(temp, 'package');
  copyFileSync(join(root, 'LICENSE'), join(dir, 'LICENSE'));
  const input = { api: join(root, 'dist/api.js') };
  const catalog = {};
  for (const style of ['layered', 'duotone', 'line']) {
    const base = style === 'layered' ? 'dist' : 'dist/' + style;
    const icons = JSON.parse(readFileSync(join(root, base, 'icons.json'), 'utf8'));
    const rank = name => featured.includes(name) ? featured.indexOf(name) : featured.length;
    icons.sort((a, b) => rank(a.name) - rank(b.name));
    catalog[style] = [];
    for (let i = 0; i < icons.length; i += 72) {
      const chunk = style + '-' + i / 72;
      const exports = icons.slice(i, i + 72).map(({ name, category, tags }, j) => {
        catalog[style].push({ name, category, tags, chunk, key: 'i' + j });
        return `export { default as i${j} } from './${base}/icons/${name}.js';`;
      });
      input[chunk] = join(root, chunk + '.js');
      writeFileSync(input[chunk], exports.join('\n'));
    }
  }
  const bundle = await rolldown({ input, preserveEntrySignatures: 'strict' });
  await bundle.write({ dir, minify: true, chunkFileNames: 'shared-[name].js' });
  await bundle.close();
  writeFileSync(join(dir, 'catalog.js'), 'export default ' + JSON.stringify(catalog) + ';\n');
} finally {
  rmSync(temp, { recursive: true, force: true });
}
