export function syncTheme() {
  if (window.parent === window) return;
  let host;
  try { host = window.parent.document.documentElement; } catch (error) {
    if (error.name !== 'SecurityError') throw error;
    return;
  }
  const apply = () => { document.documentElement.dataset.theme = host.dataset.theme ?? 'light'; };
  apply();
  new MutationObserver(apply).observe(host, { attributes: true, attributeFilter: ['data-theme'] });
}
