import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const local = (p: string) => fileURLToPath(new URL(p, import.meta.url))
const upstreamSrc = local('./upstream/src')
const themeBridge = local('./theme-bridge.ts')
const markdownHelper = local('./markdown.ts')

/**
 * Keeps source/upstream/ byte-identical while adapting five site-chrome details
 * for offline Web Atlas hosting:
 * 1. Syncs theme state with site/runtime/embed-theme.js (preserving the WebGL sweep turn).
 * 2. Avoids live api.github.com star fetches during offline browsing (keeps captured 1.2K count).
 * 3. Serves Copy Page / Markdown buttons from in-memory Markdown instead of /docs/*.md fetches.
 * 4. Opens external llms.txt links in a new tab so they never replace the demo iframe.
 * 5. Omits the top "Save Children" ticker band (GazaBand) per task scope and zeroes --band.
 */
function atlasLiquidGlassBridge(): Plugin {
  return {
    name: 'atlas-liquid-glass-bridge',
    enforce: 'pre',
    resolveId(source, importer) {
      if ((source === './theme' || source === '#/site/theme') && importer?.replace(/\\/g, '/').includes('/upstream/src/site/')) {
        return themeBridge
      }
      return null
    },
    transform(code, id) {
      const norm = id.replace(/\\/g, '/')
      if (norm.endsWith('/upstream/src/routes/{-$locale}/route.tsx')) {
        return code.replace('{home && <GazaBand locale={locale} />}', '{null}')
      }
      if (norm.endsWith('/upstream/src/styles.css')) {
        return code.replace('--band: 2.25rem;', '--band: 0px;')
      }
      if (norm.endsWith('/upstream/src/site/header.tsx')) {
        let out = code.replace(
          /function loadStars\(\): Promise<number \| null> \{[\s\S]*?\n\}/,
          'function loadStars(): Promise<number | null> {\n  return Promise.resolve(1195)\n}',
        )
        out = out.replace(
          /<a href=\{`\$\{SITE_ORIGIN\}\/llms\.txt`\}/g,
          '<a href={`${SITE_ORIGIN}/llms.txt`} target="_blank" rel="noreferrer"',
        )
        return out
      }
      if (norm.endsWith('/upstream/src/site/doc-page.tsx')) {
        let out = `import { openMarkdownInTab, renderPageMarkdown } from ${JSON.stringify(markdownHelper)}\n` + code
        out = out.replace(
          'const text = fetch(markdownPath(page, locale)).then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))',
          'const text = Promise.resolve(renderPageMarkdown(page, locale))',
        )
        out = out.replace(
          '<a href={markdownPath(page, locale)}>',
          '<a href={`${SITE_ORIGIN}${markdownPath(page, locale)}`} target="_blank" rel="noreferrer" onClick={(e) => { e.preventDefault(); openMarkdownInTab(renderPageMarkdown(page, locale)) }}>',
        )
        out = out.replace(
          /<a href=\{`\$\{SITE_ORIGIN\}\/llms\.txt`\}/g,
          '<a href={`${SITE_ORIGIN}/llms.txt`} target="_blank" rel="noreferrer"',
        )
        return out
      }
      if (norm.endsWith('/upstream/src/site/changelog.tsx')) {
        let out = `import { openMarkdownInTab, renderChangelogMarkdown } from ${JSON.stringify(markdownHelper)}\n` + code
        out = out.replace(
          "import { localizedPath, type Locale } from './i18n'",
          "import { SITE_ORIGIN, localizedPath, type Locale } from './i18n'",
        )
        out = out.replace(
          '<a href={`${localizedPath(\'/changelog\', locale)}.md`}>',
          '<a href={`${SITE_ORIGIN}${localizedPath(\'/changelog\', locale)}.md`} target="_blank" rel="noreferrer" onClick={(e) => { e.preventDefault(); openMarkdownInTab(renderChangelogMarkdown(locale)) }}>',
        )
        return out
      }
      if (norm.endsWith('/upstream/src/site/chrome.tsx')) {
        return code.replace(
          /<a href=\{`\$\{SITE_ORIGIN\}\/llms\.txt`\}/g,
          '<a href={`${SITE_ORIGIN}/llms.txt`} target="_blank" rel="noreferrer"',
        )
      }
      return null
    },
  }
}

export default defineConfig({
  base: './',
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  resolve: {
    alias: [
      { find: /^@\//, replacement: `${upstreamSrc}/` },
      { find: /^#\//, replacement: `${upstreamSrc}/` },
    ],
  },
  plugins: [atlasLiquidGlassBridge(), react(), tailwindcss()],
  build: {
    outDir: '../vendor/liquid-glass@3.1.4',
    emptyOutDir: true,
    cssCodeSplit: false,
    license: { fileName: 'dependencies.md' },
    rollupOptions: {
      input: local('./main.tsx'),
      output: {
        format: 'es',
        entryFileNames: 'runtime.js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: (info) => (info.names?.some((n) => n.endsWith('.css')) ? 'runtime.css' : 'assets/[name]-[hash][extname]'),
      },
    },
  },
})
