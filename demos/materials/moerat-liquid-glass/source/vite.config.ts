import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const local = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const upstreamPkgSrc = local('./upstream/packages/liquid-glass/src');
const themeBridge = local('./theme-bridge.ts');

/**
 * Keeps source/upstream/ byte-identical while adapting static asset URLs and theme sync
 * for offline Web Atlas hosting under any subpath.
 */
function atlasMoeratBridge(): Plugin {
  return {
    name: 'atlas-moerat-bridge',
    enforce: 'pre',
    resolveId(source, importer) {
      const normImporter = importer?.replace(/\\/g, '/') ?? '';
      if (
        normImporter.includes('/upstream/apps/site/src/') &&
        (source === './theme' || source === '../theme' || source === '../../theme')
      ) {
        return themeBridge;
      }
      return null;
    },
    transform(code, id) {
      const norm = id.replace(/\\/g, '/');
      if (!norm.includes('/upstream/apps/site/src/')) return null;

      let out = code;
      // Rewrite root-absolute media paths to relative paths under demo/
      out = out
        .replace(/url\(\s*\/photo-/g, 'url(./photo-')
        .replace(/url\(\s*\/examples\//g, 'url(./examples/')
        .replace(/(["'`])\/photo-/g, '$1demo/photo-')
        .replace(/(["'`])\/examples\//g, '$1demo/examples/');

      // Resolve the photo against the document before an external stylesheet consumes the variable.
      if (norm.endsWith('/upstream/apps/site/src/components/LibraryMain.tsx')) {
        out = out.replace(
          'url(${(PHOTO_BY_ID.get(id) ?? PHOTOS[0]!).src})',
          'url("${new URL((PHOTO_BY_ID.get(id) ?? PHOTOS[0]!).src, document.baseURI).href}")',
        );
      }

      return out === code ? null : out;
    },
  };
}

export default defineConfig({
  root: local('.'),
  base: './',
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: [
      { find: /^@moerat\/liquid-glass\/react$/, replacement: `${upstreamPkgSrc}/react/index.ts` },
      { find: /^@moerat\/liquid-glass$/, replacement: `${upstreamPkgSrc}/index.ts` },
    ],
  },
  plugins: [atlasMoeratBridge(), react()],
  build: {
    target: 'es2023',
    outDir: local('../demo'),
    emptyOutDir: false,
    cssCodeSplit: false,
    sourcemap: false,
    rollupOptions: {
      input: local('./main.tsx'),
      output: {
        format: 'es',
        entryFileNames: 'runtime.js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: (info) =>
          info.names?.some((n) => n.endsWith('.css')) ? 'runtime.css' : 'assets/[name]-[hash][extname]',
      },
    },
  },
});
