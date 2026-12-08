/* The media cache contains complete responses from the fixed-commit manifest. */
try { importScripts('data/asset-sources.js'); } catch { /* Media caching is optional. */ }
const manifest = globalThis.AtlasAssetSources;
const assets = manifest?.baseUrl && manifest.assets || {};
const mirrorURL = key => manifest.baseUrl + key.split('/').map(encodeURIComponent).join('/');
const prefix = 'design-atlas-media-';
const version = manifest?.commit || 'dev';
const cacheName = prefix + 'v2-' + version;
const limit = 256 * 1024 * 1024;
const fileLimit = 16 * 1024 * 1024;
const video = /\.(mp4|webm|m4v|mov|m3u8)(\?|$)/i;
const entry = /\.(?:html?|m?js)$/i;
const allowed = new Map(Object.entries(assets).map(([key, bytes]) => [mirrorURL(key), bytes]));
const workerRoot = new URL('.', self.location.href);
const clientModes = new Map();
const pendingWrites = new Map();
let writing = Promise.resolve();
let generation = 0;

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const name of await caches.keys()) {
    if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
  }
  await self.clients.claim();
})()));

function mirrorOf(url) {
  if (allowed.has(url.href)) return url.href;
  if (url.origin === workerRoot.origin && url.pathname.startsWith(workerRoot.pathname)) {
    try {
      const key = decodeURIComponent(url.pathname.slice(workerRoot.pathname.length));
      if (Object.hasOwn(assets, key)) return mirrorURL(key);
    }
    catch { return undefined; }
  }
}

function cacheable(url) {
  const bytes = allowed.get(url);
  return manifest?.commit && bytes > 0 && bytes <= fileLimit && !video.test(url) && !entry.test(new URL(url).pathname);
}

function mutate(job) {
  const operation = writing.then(job);
  writing = operation.catch(() => {});
  return operation;
}

async function complete(response, expected) {
  const reader = response.body?.getReader();
  if (!reader) return false;
  let bytes = 0;
  try {
    while (bytes <= expected) {
      const {done, value} = await reader.read();
      if (done) return bytes === expected;
      bytes += value.byteLength;
    }
    return false;
  } finally {
    void reader.cancel().catch(() => {});
  }
}

function readable(response) {
  return response.status === 200 && response.type !== 'opaque' && !response.headers.has('Content-Range');
}

async function save(url, response, requestedGeneration, replace = false) {
  if (requestedGeneration !== generation || (!replace && pendingWrites.get(url) === requestedGeneration)) {
    void response.body?.cancel().catch(() => {});
    return;
  }
  pendingWrites.set(url, requestedGeneration);
  try {
    if (!await complete(response.clone(), allowed.get(url))) return;
    await mutate(async () => {
      if (requestedGeneration !== generation) return;
      const cache = await caches.open(cacheName);
      if (!replace && await cache.match(url)) return;
      if (requestedGeneration !== generation) return;
      await cache.put(url, response);
      const keys = await cache.keys();
      let total = keys.reduce((sum, key) => sum + (allowed.get(key.url) || 0), 0);
      for (const key of keys) {
        if (total <= limit) break;
        await cache.delete(key);
        total -= allowed.get(key.url) || 0;
      }
    });
  } catch {
    // Storage availability does not affect delivery.
  } finally {
    if (pendingWrites.get(url) === requestedGeneration) pendingWrites.delete(url);
    if (!response.bodyUsed) void response.body?.cancel().catch(() => {});
  }
}

function fetchMirror(request, url) {
  const headers = new Headers();
  for (const name of ['Range', 'If-Range']) {
    if (request.headers.has(name)) headers.set(name, request.headers.get(name));
  }
  return fetch(url, {
    mode:'cors', credentials:'omit', headers, cache:request.cache, signal:request.signal
  });
}

async function remote(event, url, bypass, networkOnly, requestedGeneration) {
  const request = event.request;
  if (!networkOnly && !bypass) {
    try {
      const cached = await caches.match(url, {cacheName});
      if (cached) return cached;
    } catch { /* The network remains available without cache storage. */ }
  }
  const direct = request.url === url;
  let response;
  try {
    response = direct && (networkOnly || request.mode !== 'no-cors')
      ? await fetch(request)
      : await fetchMirror(request, url);
  } catch (error) {
    if (direct && request.mode === 'no-cors' && !networkOnly) {
      return fetch(request);
    }
    throw error;
  }
  if (!networkOnly && readable(response)) event.waitUntil(save(url, response.clone(), requestedGeneration, bypass));
  return response;
}

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.cache === 'no-store' || request.method !== 'GET' || request.mode === 'navigate' || request.destination === 'script' || entry.test(url.pathname)) return;
  const mirror = mirrorOf(url);
  if (!mirror) return;
  const networkOnly = request.headers.has('Range') || video.test(request.url) || !cacheable(mirror);
  if (mirror === request.url && networkOnly) return;
  const bypass = request.cache === 'reload' || request.headers.has('x-atlas-bypass');
  const requestedGeneration = generation;
  event.respondWith((async () => {
    if (mirror !== request.url) {
      const client = event.clientId ? await self.clients.get(event.clientId) : null;
      const forcedLocal = request.mode === 'same-origin' || clientModes.get(event.clientId) === 'local' ||
        client && new URL(client.url).searchParams.get('assets') === 'local';
      try {
        const response = await fetch(request);
        if (response.ok || response.status === 416 || forcedLocal) return response;
      } catch (error) { if (forcedLocal) throw error; }
    }
    return remote(event, mirror, bypass, networkOnly, requestedGeneration);
  })());
});

async function status() {
  const keys = await (await caches.open(cacheName)).keys();
  return {available:true, files:keys.length, bytes:keys.reduce((sum, key) => sum + (allowed.get(key.url) || 0), 0), limit};
}

self.addEventListener('message', event => {
  const data = event.data;
  if (data?.type === 'atlas-cache-mode') {
    const id = event.source?.id;
    if (id && ['auto','github','local'].includes(data.mode)) {
      if (data.mode === 'local') clientModes.set(id, 'local');
      else clientModes.delete(id);
      if (clientModes.size > 128) {
        const candidates = [...clientModes.keys()];
        event.waitUntil(self.clients.matchAll({includeUncontrolled:true}).then(clients => {
          const active = new Set(clients.map(client => client.id));
          for (const key of candidates) if (!active.has(key)) clientModes.delete(key);
        }));
      }
    }
    return;
  }
  if (data?.type === 'atlas-cache-remember') {
    if (data.range || new Headers(data.headers).has('Range') || !Array.isArray(data.urls)) return;
    const requestedGeneration = generation;
    const urls = [...new Set(data.urls)].filter(cacheable);
    event.waitUntil((async () => {
      for (const url of urls) {
        if (requestedGeneration !== generation) return;
        if (pendingWrites.get(url) === requestedGeneration || await caches.match(url, {cacheName})) continue;
        if (requestedGeneration !== generation) return;
        try {
          const response = await fetch(url, {mode:'cors', credentials:'omit'});
          if (readable(response)) await save(url, response, requestedGeneration);
          else void response.body?.cancel().catch(() => {});
        } catch { /* Cache warming is optional. */ }
      }
    })().catch(() => {}));
    return;
  }
  const clear = data?.type === 'atlas-cache-clear';
  const evict = data?.type === 'atlas-cache-evict';
  if (!clear && !evict && data?.type !== 'atlas-cache-status') return;
  const reply = result => event.ports[0]?.postMessage(result);
  if (clear || evict) generation++;
  event.waitUntil(mutate(async () => {
    if (clear) await caches.delete(cacheName);
    if (evict && Array.isArray(data.urls)) {
      const cache = await caches.open(cacheName);
      for (const value of new Set(data.urls)) {
        let url;
        try { url = mirrorOf(new URL(value, event.source?.url || workerRoot)); } catch { continue; }
        if (url) await cache.delete(url);
      }
    }
    reply(await status());
  }).catch(() => reply({available:false, files:0, bytes:0, limit})));
});
