export type Theme = 'light' | 'dark';

declare global {
  interface Window {
    AtlasEmbedTheme?: {
      theme: Theme;
      hosted: boolean;
      setManual: (theme: Theme) => Theme;
      subscribe: (fn: (theme: Theme) => void) => () => void;
    };
  }
}

const root = document.documentElement;

export function readTheme(): Theme {
  if (window.AtlasEmbedTheme) return window.AtlasEmbedTheme.theme;
  return root.dataset.theme === 'dark' ? 'dark' : 'light';
}

export function subscribeTheme(onChange: () => void): () => void {
  const unsub = window.AtlasEmbedTheme?.subscribe(() => onChange());
  const observer = new MutationObserver(onChange);
  observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  return () => {
    unsub?.();
    observer.disconnect();
  };
}

function tintBrowser() {
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', getComputedStyle(root).getPropertyValue('--paper').trim());
}

export function toggleTheme() {
  const next: Theme = readTheme() === 'dark' ? 'light' : 'dark';
  const apply = () => {
    if (window.AtlasEmbedTheme) {
      window.AtlasEmbedTheme.setManual(next);
    } else {
      root.dataset.theme = next;
      root.style.colorScheme = next;
    }
    tintBrowser();
  };
  if (!document.startViewTransition) {
    apply();
    return;
  }
  document.startViewTransition(apply).ready.catch(() => {});
}

export function startTheme() {
  tintBrowser();
  window.AtlasEmbedTheme?.subscribe(() => tintBrowser());
}
