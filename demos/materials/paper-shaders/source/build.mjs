import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const demoRoot = path.resolve(__dirname, '..');
const upstream = path.join(__dirname, 'upstream');
const docsSrc = path.join(upstream, 'docs', 'src');

// 1. Build standalone zero-dependency @paper-design/shaders ESM runtime
await build({
  entryPoints: [path.join(upstream, 'packages/shaders/src/index.ts')],
  outfile: path.join(demoRoot, 'vendor/@paper-design/shaders@0.0.84/index.js'),
  bundle: true,
  minify: true,
  format: 'esm',
  target: 'es2022',
});

// 2. Build standalone @paper-design/shaders-react ESM runtime (react & core external)
await build({
  entryPoints: [path.join(upstream, 'packages/shaders-react/src/index.ts')],
  outfile: path.join(demoRoot, 'vendor/@paper-design/shaders-react@0.0.84/index.js'),
  bundle: true,
  minify: true,
  format: 'esm',
  jsx: 'automatic',
  target: 'es2022',
  external: ['react', 'react-dom', 'react/jsx-runtime', '@paper-design/shaders'],
});

// 3. Build official Paper Shaders interactive docs SPA
const paperDocsPlugin = {
  name: 'paper-shaders-docs-adapter',
  setup(buildApi) {
    // Map static image imports (../../public/shaders/*.webp) to relative StaticImageData objects
    buildApi.onResolve({ filter: /public\/shaders\/[^/]+\.(?:webp|png|jpe?g)$/i }, (args) => {
      const fileName = path.basename(args.path);
      return {
        path: fileName,
        namespace: 'paper-static-shader-thumb',
      };
    });

    buildApi.onLoad({ filter: /.*/, namespace: 'paper-static-shader-thumb' }, (args) => ({
      contents: `export default { src: ${JSON.stringify(`assets/shaders/${args.path}`)} };`,
      loader: 'js',
    }));

    // Rewrite root-relative /images/... and /flowers.webp literals inside upstream docs/src
    // to call globalThis.__paperAsset(...) so sub-path hosting & asset-runtime.js work cleanly.
    const docsSrcNorm = docsSrc.split(path.sep).join('/');
    buildApi.onLoad({ filter: /\.(?:ts|tsx)$/ }, async (args) => {
      const normalized = args.path.split(path.sep).join('/');
      if (!normalized.startsWith(docsSrcNorm + '/')) return null;

      let source = await readFile(args.path, 'utf8');
      const hasAssetRef = /['"`]\/(?:images\/|flowers\.webp|logo-placeholder\.webp)/.test(source);
      if (!hasAssetRef) return null;

      // Single or double-quoted static strings (single pass so double quotes are never matched twice)
      source = source.replace(
        /'(\/(?:images\/[^']+|flowers\.webp|logo-placeholder\.webp))'|"(\/(?:images\/[^"]+|flowers\.webp|logo-placeholder\.webp))"/g,
        (_, singlePath, doublePath) => `globalThis.__paperAsset(${JSON.stringify(singlePath ?? doublePath)})`
      );
      // Template literals: `/images/image-filters/${name}` or `/images/logos/${name}`
      source = source.replace(/`(\/images\/[^`]+)`/g, 'globalThis.__paperAsset(`$1`)');

      return {
        contents: source,
        loader: args.path.endsWith('.tsx') ? 'tsx' : 'ts',
      };
    });
  },
};

await build({
  entryPoints: [path.join(__dirname, 'shim/main.tsx')],
  outfile: path.join(demoRoot, 'vendor/paper-shaders-docs@0.0.84/app.js'),
  bundle: true,
  minify: true,
  format: 'esm',
  jsx: 'automatic',
  target: 'es2022',
  define: {
    'process.env.NODE_ENV': '"production"',
  },
  alias: {
    '@paper-design/shaders': path.join(upstream, 'packages/shaders/src/index.ts'),
    '@paper-design/shaders-react': path.join(upstream, 'packages/shaders-react/src/index.ts'),
    '@': docsSrc,
    'next/link': path.join(__dirname, 'shim/next-link.tsx'),
    'next/image': path.join(__dirname, 'shim/next-image.tsx'),
    'next/navigation': path.join(__dirname, 'shim/next-navigation.ts'),
  },
  plugins: [paperDocsPlugin],
});

// 4. Build Tailwind v4 CSS from official docs/src/index.css + Atlas adapter rules
const tailwindBin = path.join(
  __dirname,
  'node_modules/.bin',
  process.platform === 'win32' ? 'tailwindcss.cmd' : 'tailwindcss'
);
const outCss = path.join(demoRoot, 'demo/app.css');
execFileSync(
  process.platform === 'win32' ? 'cmd.exe' : tailwindBin,
  process.platform === 'win32'
    ? ['/c', tailwindBin, '-i', path.join(__dirname, 'app-input.css'), '-o', outCss, '--minify']
    : ['-i', path.join(__dirname, 'app-input.css'), '-o', outCss, '--minify'],
  { cwd: __dirname, stdio: 'inherit' }
);

// Strip the remote https://paper.design/matter.woff2 @font-face rule from compiled CSS
// while keeping our local ../fonts/matter.woff2 @font-face rule intact.
let cssText = await readFile(outCss, 'utf8');
cssText = cssText.replace(/@font-face\{[^}]*https:\/\/paper\.design\/matter\.woff2[^}]*\}/g, '');
// Normalize line endings to LF
cssText = cssText.replace(/\r\n/g, '\n');
await writeFile(outCss, cssText, 'utf8');

// 5. Copy third-party runtime dependency licenses into runtime licenses/
const licensePackages = [
  ['clsx', 'license'],
  ['react', 'LICENSE'],
  ['react-dom', 'LICENSE'],
  ['scheduler', 'LICENSE'],
  ['culori', 'LICENSE'],
];
for (const [pkg, file] of licensePackages) {
  const destDir = path.join(demoRoot, 'licenses', pkg);
  await mkdir(destDir, { recursive: true });
  await copyFile(path.join(__dirname, 'node_modules', pkg, file), path.join(destDir, 'LICENSE'));
}

console.log('Built paper-shaders vendor packages, docs SPA, CSS, and licenses.');
