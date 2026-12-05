(() => {
  'use strict';
  const base = new URL('../../', document.currentScript.src);
  let serviceWorker;
  if (window.isSecureContext) {
    try { serviceWorker = navigator.serviceWorker; } catch { /* This document cannot register a worker. */ }
  }
  const video = /\.(mp4|webm|m4v|mov|m3u8)(\?|$)/i;
  const unavailable = {available:false, files:0, bytes:0};
  let registration;
  const target = () => serviceWorker?.controller || registration?.active;
  const activate = serviceWorker && Promise.resolve().then(async () => {
    registration = await serviceWorker.register(new URL('asset-cache-worker.js', base), {scope:base.pathname, updateViaCache:'none'});
    if (!target()) await serviceWorker.ready;
  }).catch(() => {});
  let readyTimer;
  const ready = !activate || target() ? Promise.resolve(Boolean(target())) : Promise.race([
    activate,
    new Promise(resolve => { readyTimer = setTimeout(resolve, 1500); })
  ]).then(() => Boolean(target())).finally(() => clearTimeout(readyTimer));
  async function request(type, data = {}, reply = true) {
    await ready;
    const worker = target();
    if (!worker) return unavailable;
    const message = {type, ...data};
    try {
      if (!reply) {
        worker.postMessage(message);
        return;
      }
      return await new Promise(resolve => {
        const channel = new MessageChannel();
        const finish = result => { clearTimeout(timeout); channel.port1.close(); resolve(result); };
        const timeout = setTimeout(() => finish(unavailable), 8000);
        channel.port1.onmessage = event => finish(event.data);
        try { worker.postMessage(message, [channel.port2]); }
        catch { channel.port2.close(); finish(unavailable); }
      });
    } catch { return unavailable; }
  }
  function shareMode() {
    const mode = window.AtlasAssets?.mode;
    if (mode) return request('atlas-cache-mode', {mode}, false);
  }
  window.AtlasAssetCache = Object.freeze({
    ready, shareMode,
    status:() => request('atlas-cache-status'),
    clear:() => request('atlas-cache-clear'),
    evict:urls => request('atlas-cache-evict', {urls}),
    remember:urls => {
      const eligible = urls.filter(url => !video.test(url));
      return eligible.length ? request('atlas-cache-remember', {urls:eligible}, false) : Promise.resolve();
    }
  });
  ready.then(shareMode);
  serviceWorker?.addEventListener('controllerchange', shareMode);
  document.addEventListener('atlas-assets-mode', shareMode);
})();
