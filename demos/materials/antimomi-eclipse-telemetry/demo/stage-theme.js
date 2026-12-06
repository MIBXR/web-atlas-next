export function syncTheme() {
  if (window.AtlasEmbedTheme) {
    document.documentElement.dataset.theme = window.AtlasEmbedTheme.theme;
    return window.AtlasEmbedTheme.subscribe(theme => {
      document.documentElement.dataset.theme = theme;
    });
  }
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const apply = () => { document.documentElement.dataset.theme = systemDark.matches ? 'dark' : 'light'; };
  apply();
  systemDark.addEventListener('change', apply);
  return () => systemDark.removeEventListener('change', apply);
}
