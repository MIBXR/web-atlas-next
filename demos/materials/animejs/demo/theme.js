(() => {
  if (window.AtlasEmbedTheme) return;
  const key = 'atlas-workbench-theme';
  const preference = matchMedia('(prefers-color-scheme: dark)');
  function apply() {
    let choice = 'system';
    try { choice = localStorage.getItem(key) || 'system'; } catch {}
    const theme = choice === 'light' || choice === 'dark' ? choice : (preference.matches ? 'dark' : 'light');
    document.documentElement.dataset.atlasTheme = theme;
    document.documentElement.style.colorScheme = theme;
  }
  preference.addEventListener('change', apply);
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply();
  });
  apply();
})();
