import { useSyncExternalStore } from 'react'

import { BAR } from './upstream/src/site/head-script'

export type Theme = 'light' | 'dark'

type AtlasThemeApi = {
  readonly theme: Theme
  readonly hosted: boolean
  readonly source: string
  setManual: (next: Theme) => Theme
  subscribe: (fn: (theme: Theme) => void) => () => void
}

declare global {
  interface Window {
    AtlasEmbedTheme?: AtlasThemeApi
  }
}

const listeners = new Set<() => void>()
const read = (): Theme => (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light')

function syncMeta(t: Theme) {
  for (const m of document.querySelectorAll('meta[name="theme-color"]')) m.setAttribute('content', BAR[t])
}

function snapTransitions() {
  const swap = new ResizeObserver(() => {
    swap.disconnect()
    for (const a of document.getAnimations()) if (a instanceof CSSTransition) a.finish()
  })
  swap.observe(document.documentElement)
}

if (typeof window !== 'undefined') {
  syncMeta(read())
  window.AtlasEmbedTheme?.subscribe((next) => {
    syncMeta(next)
    listeners.forEach((l) => l())
    snapTransitions()
  })
}

export function useTheme(): [Theme, (t: Theme) => void] {
  const theme = useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    read,
    () => 'light' as Theme,
  )
  return [theme, setTheme]
}

const TURN = {
  look: 'band' as const,
  gather: 620,
  hold: 1,
  strike: 1,
  snap: 440,
  release: 220,
  run: 2700,
  tight: 28,
  curve: 0.12,
  alpha: 1.1,
  brightness: 1.15,
  dim: 1.15,
  swell: 0.15,
  tones: 0,
  soft: 1.2,
  dusk: 0.09,
}

const PALETTE = {
  dark: { a: [0.6845, 0.4668, 0.5485], b: [0.3523, 0.3275, 0.4449], c: [0.5, 0.5, 0.5], d: [0.8777, 0.2144, 0.525] },
  light: { a: [0.2145, 0.5587, 0.8347], b: [0.258, 0.2285, 0.173], c: [0.5, 0.5, 0.5], d: [0.3511, 0.9302, 0.6401] },
}

const sweep = () => import('@/components/liquid-glass/glass-sweep')
export const warmTheme = () => void sweep().catch(() => {})

export function turnTheme(t: Theme, control: Element) {
  sweep().then(
    ({ sweepFrom, sweepPage }) => {
      const { at, keep, above } = sweepFrom(control, 'center')
      const played = sweepPage({ at, keep, above, from: 'top', colors: null, tune: { ...TURN, palette: PALETTE[t] }, work: Promise.resolve(), change: () => setTheme(t) })
      if (!played) setTheme(t)
    },
    () => setTheme(t),
  )
}

export function setTheme(t: Theme) {
  if (window.AtlasEmbedTheme) {
    window.AtlasEmbedTheme.setManual(t)
  } else {
    document.documentElement.setAttribute('data-theme', t)
    document.documentElement.style.colorScheme = t
    syncMeta(t)
    listeners.forEach((l) => l())
    snapTransitions()
  }
}
