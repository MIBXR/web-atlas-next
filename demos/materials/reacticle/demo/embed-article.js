(() => {
  const api = window.AtlasEmbedDemo;
  if (!api) return;
  const match = /\/demo\/([^/]+)(?:\/index\.html|\/)?$/.exec(location.pathname);
  const id = match?.[1] ?? null;
  api.connect({
    read: () => ({ id, href: 'index.html' + location.search + location.hash, title: document.title }),
    syncEmbeddedUrl: false,
    syncStandaloneUrl: false,
  });
})();
