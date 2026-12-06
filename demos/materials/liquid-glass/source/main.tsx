import { RouterProvider, createMemoryHistory, createRouter } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { PAGES } from './upstream/src/docs/content'
import { UI } from './upstream/src/site/ui'
import './upstream/src/styles.css'
import { routeTree } from './routeTree'

type AtlasDemoState = { id: string | null; href: string; title?: string }
type AtlasDemoTarget = { id: string | null; href: string; entrypoint: string; query?: Record<string, string>; hash?: string }
type AtlasDemoConn = { changed: () => void; report: (next: string | AtlasDemoState) => void; dispose: () => void }

declare global {
  interface Window {
    AtlasEmbedDemo?: {
      readonly hosted: boolean
      connect: (options: {
        read?: () => AtlasDemoState
        syncStandaloneUrl?: boolean
        syncEmbeddedUrl?: boolean
        select?: (target: AtlasDemoTarget, ctx: { signal: AbortSignal; reqId: number }) => boolean | void | Promise<boolean | void>
      }) => AtlasDemoConn
    }
  }
}

const VALID_SLUGS = new Set(PAGES.map((p) => p.slug))

function resolvePathForDemo(rawDemo: string | null | undefined, lang: 'en' | 'tr'): string | null {
  const raw = (rawDemo ?? 'docs').trim().toLowerCase()
  const prefix = lang === 'tr' ? '/tr' : ''
  if (raw === 'home' || raw === 'landing') return prefix || '/'
  if (raw === '' || raw === 'docs' || raw === 'introduction') return `${prefix}/docs`
  if (raw === 'changelog') return `${prefix}/changelog`
  if (raw === 'sponsors') return `${prefix}/sponsors`
  if (raw === '404') return `${prefix}/404`
  if (VALID_SLUGS.has(raw)) return `${prefix}/docs/${raw}`
  return null
}

function resolveInitialPath(): string {
  const params = new URLSearchParams(window.location.search)
  const lang: 'en' | 'tr' = params.get('lang') === 'tr' ? 'tr' : 'en'
  const raw = params.get('demo') ?? 'docs'
  return resolvePathForDemo(raw, lang) ?? `${lang === 'tr' ? '/tr' : ''}/docs`
}

function routeInfoFromPath(pathname: string): { demo: string; registered: boolean; lang: 'en' | 'tr' } {
  const clean = pathname.replace(/\/+$/, '') || '/'
  const isTr = clean === '/tr' || clean.startsWith('/tr/')
  const rest = isTr ? clean.slice(3) || '/' : clean
  const lang: 'en' | 'tr' = isTr ? 'tr' : 'en'
  if (rest === '/') return { demo: 'home', registered: true, lang }
  if (rest === '/docs') return { demo: 'docs', registered: true, lang }
  if (rest === '/changelog') return { demo: 'changelog', registered: true, lang }
  if (rest === '/sponsors') return { demo: 'sponsors', registered: false, lang }
  if (rest.startsWith('/docs/')) {
    const slug = rest.slice('/docs/'.length)
    if (VALID_SLUGS.has(slug)) return { demo: slug, registered: true, lang }
  }
  return { demo: '404', registered: false, lang }
}

function titleFromPath(pathname: string): string {
  const { demo, lang } = routeInfoFromPath(pathname)
  if (demo === 'home') return lang === 'tr' ? 'Liquid Glass UI — React için cam bileşenleri' : 'Liquid Glass UI — glass components for React'
  if (demo === 'changelog') return `${UI[lang].changelog.title} — Liquid Glass UI`
  if (demo === 'sponsors') return `${UI[lang].sponsors.title} — Liquid Glass UI`
  if (demo === '404') return '404 — Liquid Glass UI'
  const slug = demo === 'docs' ? 'introduction' : demo
  const page = PAGES.find((p) => p.slug === slug)
  return page ? `${page.title[lang]} — Liquid Glass UI` : 'Liquid Glass UI'
}

function buildDemoState(pathname: string, hash: string): AtlasDemoState {
  const { demo, registered, lang } = routeInfoFromPath(pathname)
  const params = new URLSearchParams()
  params.set('demo', demo)
  if (lang === 'tr') params.set('lang', 'tr')
  const cleanHash = hash ? (hash.startsWith('#') ? hash : `#${hash}`) : ''
  const title = registered ? titleFromPath(pathname) : (demo === 'sponsors' ? UI[lang].sponsors.title : '404')
  return {
    id: registered ? demo : null,
    href: `index.html?${params.toString()}${cleanHash}`,
    title,
  }
}

const initialPath = resolveInitialPath()
const initialHash = window.location.hash || ''

// Play the landing entrance only when opening directly on the landing page.
if (initialPath !== '/' && initialPath !== '/tr') {
  document.documentElement.setAttribute('data-entered', '')
}

const history = createMemoryHistory({ initialEntries: [initialPath + initialHash] })

const router = createRouter({
  routeTree,
  history,
  scrollRestoration: false,
  defaultPreload: 'intent',
})

let lastPathname = initialPath
let currentLang: 'en' | 'tr' = routeInfoFromPath(initialPath).lang
let demoConn: AtlasDemoConn | null = null

function syncAfterRoute(pathname: string, hash: string) {
  const { demo, lang } = routeInfoFromPath(pathname)
  currentLang = lang
  document.documentElement.lang = lang
  document.title = titleFromPath(pathname)
  if (pathname !== lastPathname) {
    lastPathname = pathname
    if (hash) {
      const target = document.getElementById(hash.replace(/^#/, ''))
      if (target) target.scrollIntoView()
      else window.scrollTo(0, 0)
    } else {
      window.scrollTo(0, 0)
    }
  }
  if (demoConn) {
    demoConn.changed()
    return
  }
  // Fallback when embed-demo.js is absent: keep standalone URL query in sync.
  const hosted = Boolean(window.AtlasEmbedTheme?.hosted)
  if (!hosted && window.location.protocol !== 'about:') {
    try {
      const nextUrl = new URL(window.location.href)
      nextUrl.searchParams.set('demo', demo)
      if (lang === 'tr') nextUrl.searchParams.set('lang', 'tr')
      else nextUrl.searchParams.delete('lang')
      if (hash) nextUrl.hash = hash
      else nextUrl.hash = ''
      if (nextUrl.href !== window.location.href) {
        window.history.replaceState(null, '', nextUrl.href)
      }
    } catch {}
  }
}

router.subscribe('onResolved', ({ toLocation }) => {
  syncAfterRoute(toLocation.pathname, toLocation.hash)
})

// Support in-page anchor links (#how-it-works, #content, etc.) inside memory history.
document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const link = (event.target as Element | null)?.closest('a[href^="#"]')
  if (!link) return
  const id = link.getAttribute('href')?.slice(1)
  if (!id) return
  const target = document.getElementById(id)
  if (!target) return
  event.preventDefault()
  target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
})

syncAfterRoute(initialPath, initialHash)

demoConn = window.AtlasEmbedDemo?.connect({
  read: () => buildDemoState(router.state.location.pathname, router.state.location.hash),
  syncEmbeddedUrl: false,
  syncStandaloneUrl: true,
  async select(target) {
    const requestedLang = target.query?.lang === 'tr' ? 'tr' : target.query?.lang === 'en' ? 'en' : currentLang
    const targetPath = resolvePathForDemo(target.query?.demo ?? target.id, requestedLang)
    if (!targetPath) return false
    if (targetPath !== '/' && targetPath !== '/tr') {
      document.documentElement.setAttribute('data-entered', '')
    }
    const nextHash = target.hash ? target.hash.replace(/^#/, '') : ''
    const curHash = (router.state.location.hash || '').replace(/^#/, '')
    if (router.state.location.pathname === targetPath && curHash === nextHash) {
      return true
    }
    await router.navigate({
      to: targetPath as any,
      hash: nextHash || undefined,
      replace: true,
    })
    return true
  },
}) ?? null

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
