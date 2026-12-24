import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { ComponentDock } from './upstream/apps/site/src/components/ComponentDock';
import { LibraryMain } from './upstream/apps/site/src/components/LibraryMain';
import { LibraryRail } from './upstream/apps/site/src/components/LibraryRail';
import { defaultValuesOf, ENTRY_BY_ID, REGISTRY } from './upstream/apps/site/src/demos/registry';
import type { Values } from './upstream/apps/site/src/demos/registry';
import { EXAMPLE_BY_ID, EXAMPLES } from './upstream/apps/site/src/examples/registry';
import { prefersReducedMotion } from './upstream/apps/site/src/motion';
import { COMPONENT_IDS, EXAMPLE_IDS, PHOTO_BY_ID } from './upstream/apps/site/src/site';
import type { Backdrop, ComponentId, ExampleId, PhotoId, View } from './upstream/apps/site/src/site';

declare global {
  interface Window {
    AtlasEmbedDemo?: {
      hosted: boolean;
      connect: (opts: {
        param?: string;
        state?: { id: string; href: string };
        read?: () => { id: string; href: string };
        select?: (target: { id?: string } | string) => boolean;
      }) => {
        changed: () => void;
        report: (next: { id: string; href: string }) => void;
        dispose: () => void;
      };
    };
  }
}

const ExamplesMain = lazy(() =>
  import('./upstream/apps/site/src/examples/ExamplesMain').then((page) => ({
    default: page.ExamplesMain,
  })),
);

const BACKDROP_KEY = 'moerat-lg-backdrop';
const PHOTO_KEY = 'moerat-lg-photo';
const CONTENT_OUT_MS = 90;
const CONTENT_IN_MS = 240;

const ORDER = new Map<string, number>(
  [...REGISTRY, ...EXAMPLES].map((entry, index) => [entry.id, index]),
);
const orderOf = (view: View): number => ('id' in view ? (ORDER.get(view.id) ?? 0) : 0);

function readPhoto(): PhotoId {
  try {
    const raw = localStorage.getItem(PHOTO_KEY);
    if (raw && PHOTO_BY_ID.has(raw as PhotoId)) return raw as PhotoId;
  } catch {
    // storage unavailable
  }
  return 'dunes';
}

function readBackdrop(): Backdrop {
  try {
    const raw = localStorage.getItem(BACKDROP_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'photo') return raw;
  } catch {
    // storage unavailable
  }
  return 'photo';
}

function viewFromDemoId(raw: string | null | undefined): View {
  const id = (raw || '').trim();
  if (EXAMPLE_IDS.has(id)) return { kind: 'examples', id: id as ExampleId };
  if (COMPONENT_IDS.has(id)) return { kind: 'liquid-glass', id: id as ComponentId };
  return { kind: 'liquid-glass', id: 'overview' };
}

function demoIdOf(view: View): string {
  if (view.kind === 'examples') return view.id;
  if (view.kind === 'liquid-glass') return view.id;
  return 'overview';
}

function normalizeLibraryView(view: View): View {
  if (view.kind === 'examples' || view.kind === 'liquid-glass') return view;
  return { kind: 'liquid-glass', id: 'overview' };
}

function titleOf(view: View): string {
  if (view.kind === 'examples') {
    return `${EXAMPLE_BY_ID.get(view.id)?.name ?? 'Examples'} · Liquid Glass · moerat`;
  }
  if (view.kind === 'liquid-glass' && view.id !== 'overview') {
    const entry = ENTRY_BY_ID.get(view.id);
    return entry ? `${entry.name} · Liquid Glass · moerat` : 'Liquid Glass · moerat';
  }
  return 'Liquid Glass · moerat';
}

function sameView(a: View, b: View): boolean {
  if (a.kind !== b.kind) return false;
  return !('id' in a) || !('id' in b) || a.id === b.id;
}

function readInitialView(): View {
  const params = new URLSearchParams(window.location.search);
  return viewFromDemoId(params.get('demo'));
}

export function App() {
  const [shownView, setShownView] = useState<View>(readInitialView);
  const [targetView, setTargetView] = useState<View>(shownView);
  const [contentPhase, setContentPhase] = useState<'idle' | 'out' | 'in'>('idle');
  const [contentDir, setContentDir] = useState<1 | -1>(1);
  const [backdrop, setBackdropState] = useState<Backdrop>(readBackdrop);
  const [photo, setPhotoState] = useState<PhotoId>(readPhoto);
  const [playground, setPlayground] = useState<Partial<Record<ComponentId, Values>>>({});
  const swapTimer = useRef<number | null>(null);
  const demoBridgeRef = useRef<ReturnType<NonNullable<typeof window.AtlasEmbedDemo>['connect']> | null>(null);
  const targetRef = useRef<View>(targetView);
  targetRef.current = targetView;

  useEffect(() => {
    document.documentElement.classList.add('calm-seen');
  }, []);

  useEffect(() => {
    document.title = titleOf(targetView);
  }, [targetView]);

  useEffect(() => {
    return () => {
      if (swapTimer.current !== null) window.clearTimeout(swapTimer.current);
    };
  }, []);

  const commitTransition = useCallback(
    (rawNext: View) => {
      const next = normalizeLibraryView(rawNext);
      if (sameView(next, targetRef.current)) return;

      if (swapTimer.current !== null) {
        window.clearTimeout(swapTimer.current);
        swapTimer.current = null;
      }

      const prevOrder = orderOf(targetRef.current);
      setTargetView(next);
      targetRef.current = next;

      if (prefersReducedMotion()) {
        setShownView(next);
        setContentPhase('idle');
        window.scrollTo(0, 0);
        return;
      }

      setContentDir(orderOf(next) >= prevOrder ? 1 : -1);
      setContentPhase('out');
      swapTimer.current = window.setTimeout(() => {
        setShownView(next);
        window.scrollTo(0, 0);
        setContentPhase('in');
        swapTimer.current = window.setTimeout(() => {
          setContentPhase('idle');
          swapTimer.current = null;
        }, CONTENT_IN_MS + 20);
      }, CONTENT_OUT_MS);
    },
    [],
  );

  // Sync with site/runtime/embed-demo.js (embedded & standalone)
  useEffect(() => {
    const onPopState = () => {
      commitTransition(readInitialView());
    };
    window.addEventListener('popstate', onPopState);

    if (window.AtlasEmbedDemo) {
      const initialId = demoIdOf(targetRef.current);
      const conn = window.AtlasEmbedDemo.connect({
        param: 'demo',
        state: { id: initialId, href: `index.html?demo=${encodeURIComponent(initialId)}` },
        read: () => {
          const curId = demoIdOf(targetRef.current);
          return { id: curId, href: `index.html?demo=${encodeURIComponent(curId)}` };
        },
        select: (target) => {
          const id = typeof target === 'string' ? target : target?.id;
          if (!id || (!COMPONENT_IDS.has(id) && !EXAMPLE_IDS.has(id))) return false;
          commitTransition(viewFromDemoId(id));
          return true;
        },
      });
      demoBridgeRef.current = conn;
      return () => {
        window.removeEventListener('popstate', onPopState);
        conn.dispose();
        demoBridgeRef.current = null;
      };
    }

    return () => {
      window.removeEventListener('popstate', onPopState);
    };
  }, [commitTransition]);

  const navigate = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, rawNext: View) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      event.preventDefault();
      const next = normalizeLibraryView(rawNext);
      commitTransition(next);
      const nextId = demoIdOf(next);
      const href = `index.html?demo=${encodeURIComponent(nextId)}`;
      if (demoBridgeRef.current) {
        demoBridgeRef.current.report({ id: nextId, href });
      } else {
        window.history.replaceState(null, '', `?demo=${encodeURIComponent(nextId)}`);
      }
    },
    [commitTransition],
  );

  const setBackdrop = useCallback((next: Backdrop) => {
    setBackdropState(next);
    try {
      localStorage.setItem(BACKDROP_KEY, next);
    } catch {
      // storage unavailable
    }
  }, []);

  const setPhoto = useCallback((next: PhotoId) => {
    setPhotoState(next);
    try {
      localStorage.setItem(PHOTO_KEY, next);
    } catch {
      // storage unavailable
    }
  }, []);

  const currentEntry =
    shownView.kind === 'liquid-glass'
      ? (ENTRY_BY_ID.get(shownView.id) ?? ENTRY_BY_ID.get('overview')!)
      : null;

  const currentExample =
    shownView.kind === 'examples' ? (EXAMPLE_BY_ID.get(shownView.id) ?? EXAMPLES[0]!) : null;

  const currentValues = currentEntry
    ? (playground[currentEntry.id] ?? defaultValuesOf(currentEntry))
    : null;

  const changePlayground = useCallback(
    (key: string, value: string) => {
      if (!currentEntry) return;
      setPlayground((prev) => {
        const base = prev[currentEntry.id] ?? defaultValuesOf(currentEntry);
        if (base[key] === value) return prev;
        const next = { ...base, [key]: value };
        if (key === 'strength' && value === 'strong' && !base.color) next.color = '#007aff';
        if (key === 'color' && !value) next.strength = 'regular';
        return { ...prev, [currentEntry.id]: next };
      });
    },
    [currentEntry],
  );

  return (
    <div className="site">
      <LibraryRail current={targetView} onNavigate={navigate} />
      <div className="lib-main-slot">
        {currentExample && (
          <Suspense fallback={null}>
            <ExamplesMain
              example={currentExample}
              onNavigate={navigate}
              contentPhase={contentPhase}
              contentDir={contentDir}
            />
          </Suspense>
        )}
        {currentEntry && currentValues && (
          <LibraryMain
            entry={currentEntry}
            values={currentValues}
            onChangeValue={changePlayground}
            backdrop={backdrop}
            onBackdrop={setBackdrop}
            photo={photo}
            onPhoto={setPhoto}
            onNavigate={navigate}
            contentPhase={contentPhase}
            contentDir={contentDir}
          />
        )}
      </div>
      <ComponentDock current={targetView} onNavigate={navigate} />
    </div>
  );
}
