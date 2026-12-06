import { RouterProvider, createMemoryHistory, createRouter } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { PAGES } from './upstream/src/docs/content'
import { UI } from './upstream/src/site/ui'
import './upstream/src/styles.css'
import { routeTree } from './routeTree'

const VALID_SLUGS = new Set(PAGES.map((p) => p.slug))

function resolveInitialPath(): string {
  const params = new URLSearchParams(window.location.search)
  const raw = (params.get('demo') ?? 'docs').trim().toLowerCase()
  const lang = params.get('lang') === 'tr' ? '/tr' : ''
  if (raw === 'home' || raw === 'landing') return lang || '/'
  if (raw === '' || raw === 'docs' || raw === 'introduction') return `${lang}/docs`
  if (raw === 'changelog') return `${lang}/changelog`
  if (raw === 'sponsors') return `${lang}/sponsors`
  if (VALID_SLUGS.has(raw)) return `${lang}/docs/${raw}`
  return `${lang}/docs`
}

function demoIdFromPath(pathname: string): { demo: string; lang: 'en' | 'tr' } {
  const clean = pathname.replace(/\/+$/, '') || '/'
  const isTr = clean === '/tr' || clean.startsWith('/tr/')
  const rest = isTr ? clean.slice(3) || '/' : clean
  const lang = isTr ? 'tr' : 'en'
  if (rest === '/') return { demo: 'home', lang }
  if (rest === '/docs') return { demo: 'docs', lang }
  if (rest === '/changelog') return { demo: 'changelog', lang }
  if (rest === '/sponsors') return { demo: 'sponsors', lang }
  if (rest.startsWith('/docs/')) {
    const slug = rest.slice('/docs/'.length)
    if (VALID_SLUGS.has(slug)) return { demo: slug, lang }
  }
  return { demo: 'docs', lang }
}

function titleFromPath(pathname: string): string {
  const { demo, lang } = demoIdFromPath(pathname)
  if (demo === 'home') return lang === 'tr' ? 'Liquid Glass UI — React için cam bileşenleri' : 'Liquid Glass UI — glass components for React'
  if (demo === 'changelog') return `${UI[lang].changelog.title} — Liquid Glass UI`
  if (demo === 'sponsors') return `${UI[lang].sponsors.title} — Liquid Glass UI`
  const slug = demo === 'docs' ? 'introduction' : demo
  const page = PAGES.find((p) => p.slug === slug)
  return page ? `${page.title[lang]} — Liquid Glass UI` : 'Liquid Glass UI'
}

const initialPath = resolveInitialPath()

// Play the landing entrance only when opening directly on the landing page.
if (initialPath !== '/' && initialPath !== '/tr') {
  document.documentElement.setAttribute('data-entered', '')
}

const history = createMemoryHistory({ initialEntries: [initialPath] })

const router = createRouter({
  routeTree,
  history,
  scrollRestoration: false,
  defaultPreload: 'intent',
})

let lastPathname = initialPath

function syncAfterRoute(pathname: string, hash: string) {
  const { demo, lang } = demoIdFromPath(pathname)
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
  // Keep standalone URL query in sync so refresh preserves the current docs page.
  const hosted = Boolean(window.AtlasEmbedTheme?.hosted)
  if (!hosted && window.location.protocol !== 'about:') {
    try {
      const nextUrl = new URL(window.location.href)
      nextUrl.searchParams.set('demo', demo)
      if (lang === 'tr') nextUrl.searchParams.set('lang', 'tr')
      else nextUrl.searchParams.delete('lang')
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

syncAfterRoute(initialPath, '')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
