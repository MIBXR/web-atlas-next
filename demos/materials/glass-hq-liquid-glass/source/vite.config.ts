import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const local = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const upstreamPkgSrc = local('./upstream/packages/liquid-glass/src');

export default defineConfig({
  root: local('.'),
  base: './',
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: [
      { find: /^@glass-hq\/liquid-glass\/react$/, replacement: `${upstreamPkgSrc}/react/index.ts` },
      { find: /^@glass-hq\/liquid-glass\/styles\.css$/, replacement: `${upstreamPkgSrc}/scene/styles.css` },
      { find: /^@glass-hq\/liquid-glass$/, replacement: `${upstreamPkgSrc}/index.ts` },
    ],
  },
  plugins: [react()],
  build: {
    target: 'es2023',
    outDir: local('../demo'),
    emptyOutDir: false,
    cssCodeSplit: false,
    sourcemap: false,
    rollupOptions: {
      input: local('./src/main.tsx'),
      output: {
        format: 'es',
        entryFileNames: 'app.js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: (info) =>
          info.names?.some((n) => n.endsWith('.css')) ? 'app.css' : 'assets/[name]-[hash][extname]',
      },
    },
  },
});
