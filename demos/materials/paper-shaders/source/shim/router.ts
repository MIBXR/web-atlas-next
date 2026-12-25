export const SHADER_IDS = [
  'paper-texture',
  'fluted-glass',
  'water',
  'image-dithering',
  'halftone-dots',
  'halftone-cmyk',
  'lens-distortion',
  'heatmap',
  'liquid-metal',
  'gem-smoke',
  'mesh-gradient',
  'static-mesh-gradient',
  'static-radial-gradient',
  'dithering',
  'grain-gradient',
  'dot-orbit',
  'dot-grid',
  'warp',
  'spiral',
  'swirl',
  'waves',
  'neuro-noise',
  'perlin-noise',
  'simplex-noise',
  'voronoi',
  'pulsing-border',
  'metaballs',
  'color-panels',
  'smoke-ring',
  'god-rays',
] as const;

export type ShaderId = (typeof SHADER_IDS)[number];

const SHADER_SET = new Set<string>(SHADER_IDS);

export function isShaderId(value: string | null | undefined): value is ShaderId {
  return Boolean(value && SHADER_SET.has(value));
}

export function routeToDemoId(pathname: string): string {
  const slug = pathname.replace(/^\/+|\/+$/g, '');
  return isShaderId(slug) ? slug : 'overview';
}

export function demoIdToRoute(demoId: string | null | undefined): string {
  return isShaderId(demoId) ? `/${demoId}` : '/';
}

export function routeToHref(pathname: string): string {
  const id = routeToDemoId(pathname);
  return id === 'overview' ? 'index.html' : `index.html?demo=${encodeURIComponent(id)}`;
}

export function readInitialRoute(): string {
  try {
    const param = new URLSearchParams(window.location.search).get('demo');
    return demoIdToRoute(param);
  } catch {
    return '/';
  }
}

type Listener = (pathname: string) => void;
const listeners = new Set<Listener>();
let currentPathname = readInitialRoute();
let previousPathname: string | null = null;
let reportHandler: ((pathname: string) => void) | null = null;

export function getPathname(): string {
  return currentPathname;
}

export function getPreviousRoute(): string | null {
  return previousPathname;
}

export function subscribeRoute(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setReportHandler(fn: ((pathname: string) => void) | null) {
  reportHandler = fn;
}

export function setRouteInternal(nextPath: string, { report = false, scrollTop = true } = {}): boolean {
  const normalized = nextPath === '/' ? '/' : demoIdToRoute(nextPath.replace(/^\/+/, ''));
  if (normalized !== '/' && !isShaderId(normalized.slice(1))) return false;
  if (normalized !== currentPathname) {
    previousPathname = currentPathname;
    currentPathname = normalized;
    for (const listener of listeners) {
      listener(currentPathname);
    }
    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }
  if (report && reportHandler) {
    reportHandler(currentPathname);
  }
  return true;
}

export function navigateTo(nextPath: string) {
  setRouteInternal(nextPath, { report: true, scrollTop: true });
}
