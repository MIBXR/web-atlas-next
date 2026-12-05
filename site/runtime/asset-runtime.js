/* Local-first immutable asset mirrors and media source recovery. */
(() => {
  'use strict';
  const boot = document.currentScript;
  const root = new URL('../../', boot?.src || location.href);
  if (location.pathname.startsWith(new URL('demos/', root).pathname) && !document.querySelector('link[href$="/demo-scrollbars.css"]')) {
    const scrollbars = document.createElement('link');
    scrollbars.rel = 'stylesheet';
    scrollbars.href = new URL('site/runtime/demo-scrollbars.css', root).href;
    document.head.prepend(scrollbars);
  }
  const registry = globalThis.AtlasAssetSources || { assets: {} };
  const modes = new Set(['local', 'github', 'auto']);
  const requested = new URL(location.href).searchParams.get('assets');
  let mode = modes.has(requested) ? requested : modes.has(globalThis.AtlasAssetMode) ? globalThis.AtlasAssetMode : 'auto';
  const sources = new Map(), reverse = new Map(), records = new WeakMap(), handled = new WeakSet();
  const localFailures = new Set(), mirrorFailures = new Set();
  const baseMirror = typeof registry.baseUrl === 'string' ? registry.baseUrl : '';
  const pinned = /^[0-9a-f]{40}$/i.test(registry.commit || '') && /^https:\/\/(?:raw|media)\.githubusercontent\.com\//.test(baseMirror) && baseMirror.includes('/' + registry.commit + '/');
  if (pinned) for (const [key, value] of Object.entries(registry.assets || {})) {
    const url = typeof value === 'string' ? value : value?.url;
    if (!key.startsWith('/') && !key.split('/').includes('..') && typeof url === 'string' && url.startsWith(baseMirror)) {
      sources.set(key, url); reverse.set(new URL(url).href, key);
    }
  }
  if (boot?.dataset.caseRuntime === 'true') document.documentElement.dataset.caseLoading = 'pending';
  function path(url, base = location.href) {
    try {
      const absolute = new URL(url, base);
      if (reverse.has(absolute.href)) return reverse.get(absolute.href);
      if (baseMirror && absolute.href.startsWith(baseMirror)) return decodeURIComponent(absolute.pathname.slice(new URL(baseMirror).pathname.length));
      if (absolute.origin === root.origin && absolute.pathname.startsWith(root.pathname)) return decodeURIComponent(absolute.pathname.slice(root.pathname.length));
    } catch {}
    return null;
  }
  function local(url, base = location.href) {
    const key = path(url, base);
    const absolute = new URL(url, base).href;
    return key && (sources.has(key) || baseMirror && absolute.startsWith(baseMirror)) ? new URL(key.split('/').map(encodeURIComponent).join('/'), root).href : absolute;
  }
  function mapped(url, base = location.href) { return sources.has(path(url, base)); }
  function resolve(url, base = location.href) {
    if (!url || /^(?:data:|blob:|#)/i.test(url)) return url;
    const key = path(url, base), mirror = sources.get(key);
    if (!mirror) return baseMirror && String(url).startsWith(baseMirror) ? local(url, base) : base === location.href ? url : new URL(url, base).href;
    if (mode === 'github' && !mirrorFailures.has(key) || mode === 'auto' && localFailures.has(key) && !mirrorFailures.has(key)) return mirror;
    return baseMirror && String(url).startsWith(baseMirror) || base !== location.href ? local(url, base) : url;
  }
  function alternate(url, base = location.href) {
    const key = path(url, base), mirror = sources.get(key);
    if (!mirror || mode === 'local') return null;
    const absolute = new URL(url, base).href;
    if (absolute === mirror) {
      mirrorFailures.add(key);
      return localFailures.has(key) ? null : local(url, base);
    }
    localFailures.add(key);
    return mirrorFailures.has(key) ? null : mirror;
  }
  const isMedia = el => el?.tagName === 'VIDEO' || el?.tagName === 'AUDIO';
  const isImage = el => el?.tagName === 'IMG';
  function record(el) {
    if (records.has(el)) return records.get(el);
    const state = { original: null, attrs: new Map(), originalAttrs: new Map(), attempted: new Set(), wantPlay: isMedia(el) && !el.paused, time: isMedia(el) ? el.currentTime || 0 : 0, generation: 0, revision: 0, pending: null, playback: null, playToken: 0 };
    records.set(el, state);
    el.addEventListener('error', onError, true);
    if (isMedia(el)) {
      el.addEventListener('play', () => { if (!el.paused) state.wantPlay = true; });
      el.addEventListener('pause', () => { if (el.paused && !state.pending && !el.error) state.wantPlay = false; });
      for (const type of ['timeupdate', 'seeking']) el.addEventListener(type, () => { if (Number.isFinite(el.currentTime)) state.time = el.currentTime; });
    }
    return state;
  }
  function snapshot(el, state) {
    return { time: Number.isFinite(el.currentTime) && el.currentTime > 0 ? el.currentTime : state.time, play: state.wantPlay || !el.paused && !el.ended };
  }
  function finishSwitch(state, error) {
    const pending = state.pending;
    if (!pending) return;
    state.pending = null;
    pending.metadata?.abort();
    if (error) pending.reject(error);
    else pending.resolve();
  }
  function changeOriginal(state, url, preservePlayback = false) {
    if (state.original === url) return;
    state.original = url;
    state.attempted.clear();
    if (preservePlayback) return;
    state.generation++;
    state.wantPlay = false;
    state.time = 0;
    state.playback = null;
    finishSwitch(state, new DOMException('', 'AbortError'));
  }
  function changeMedia(el, state, url, saved) {
    state.revision++;
    if (!state.pending) {
      let resolve, reject;
      const promise = new Promise((done, fail) => { resolve = done; reject = fail; });
      promise.catch(() => {});
      state.pending = { promise, resolve, reject };
    }
    state.pending.metadata?.abort();
    const metadata = state.pending.metadata = new AbortController();
    el.addEventListener('loadedmetadata', () => {
      if (saved.time > 0) try { el.currentTime = Number.isFinite(el.duration) ? Math.min(saved.time, Math.max(0, el.duration - .01)) : saved.time; } catch {}
      finishSwitch(state);
    }, { once: true, signal: metadata.signal });
    state.attrs.set('src', url);
    el.src = url;
    el.load();
    if (saved.play && !state.playback) {
      play(el).catch(error => {
        if (error.name !== 'AbortError') console.warn(error);
      });
    }
  }
  function onError(event) {
    if (handled.has(event)) return;
    handled.add(event);
    const el = event.target;
    if (!isImage(el) && !isMedia(el) && el?.tagName !== 'SOURCE') return;
    const owner = el.tagName === 'SOURCE' ? el.closest('video,audio') : el;
    if (!owner) return;
    const state = record(owner), current = owner.currentSrc || el.getAttribute('src') || owner.getAttribute('src');
    if (!current) return;
    if (!state.original) state.original = local(current);
    state.attempted.add(new URL(current, location.href).href);
    const next = alternate(current);
    if (!next || state.attempted.has(next)) {
      finishSwitch(state, owner.error || new Error('Asset unavailable'));
      return;
    }
    state.attempted.add(next);
    event.stopImmediatePropagation(); // Existing loaders see only final failure, never both attempts.
    if (isMedia(owner)) changeMedia(owner, state, next, snapshot(owner, state));
    else {
      // A failed picture candidate can differ from the img fallback; retain that selected asset.
      if (mapped(current)) state.original = local(current);
      const picture = owner.closest('picture');
      if (picture) for (const source of picture.querySelectorAll('source[srcset]')) { record(source).originalAttrs.set('srcset', source.getAttribute('srcset')); source.removeAttribute('srcset'); }
      if (owner.hasAttribute('srcset')) state.originalAttrs.set('srcset', owner.getAttribute('srcset'));
      owner.removeAttribute('srcset');
      state.attrs.set('src', next); owner.src = next;
    }
  }
  window.addEventListener('error', onError, true);
  function attach(el, url, base = location.href) {
    const state = record(el);
    if (url !== undefined) {
      const originalURL = local(url, base);
      const target = resolve(url, base);
      if (isMedia(el) && state.original === originalURL && el.getAttribute('src') !== target) {
        changeMedia(el, state, target, snapshot(el, state));
        return el;
      }
      changeOriginal(state, originalURL);
      state.attrs.set('src', target);
      if (el.getAttribute('src') !== target) el.src = target;
    }
    return el;
  }
  function play(el) {
    const state = record(el);
    const src = el.getAttribute('src') || el.currentSrc || el.querySelector('source[src]')?.getAttribute('src');
    if (!state.original && src) changeOriginal(state, local(src), true);
    const {generation, original} = state;
    const token = state.playToken;
    const current = () => generation === state.generation && original === state.original && token === state.playToken;
    state.wantPlay = true;
    if (state.playback) return state.playback;
    const playback = (async () => {
      for (;;) {
        if (state.pending) await state.pending.promise;
        if (!current()) throw new DOMException('', 'AbortError');
        if (!state.wantPlay) return;
        const revision = state.revision;
        try { await el.play(); }
        catch (error) {
          if (!current()) throw new DOMException('', 'AbortError');
          if (error.name === 'NotAllowedError') throw error;
          if (el.error && revision === state.revision) onError({ target: el, stopImmediatePropagation() {} });
          if (revision === state.revision) throw error;
        }
        if (!current()) throw new DOMException('', 'AbortError');
        if (revision === state.revision) return;
      }
    })().finally(() => { if (state.playback === playback) state.playback = null; });
    state.playback = playback;
    return playback;
  }
  function pause(el) {
    const state = record(el);
    state.playToken++;
    state.wantPlay = false;
    state.playback = null;
    el.pause();
  }
  async function load(url, loader, base = location.href, signal) {
    let candidate = resolve(url, base); const tried = new Set();
    while (candidate && !tried.has(new URL(candidate, base).href)) {
      tried.add(new URL(candidate, base).href);
      try {
        if (signal?.aborted) throw signal.reason;
        const value = await loader(candidate);
        if (signal?.aborted) throw signal.reason;
        return value;
      } catch (error) {
        if (signal?.aborted) throw signal.reason;
        const next = alternate(candidate, base);
        if (!next || tried.has(next)) throw error;
        candidate = next;
      }
    }
    throw new Error('Asset unavailable');
  }
  async function fetchAsset(url, options, base = location.href) {
    return load(url, async candidate => { const response = await fetch(candidate, options); if (!response.ok) throw new Error('Asset HTTP ' + response.status); return response; }, base, options?.signal);
  }
  function sourceSet(value) {
    if (!value || value.includes('data:')) return value;
    return value.split(',').map(part => { const [url, ...descriptor] = part.trim().split(/\s+/); return [resolve(url), ...descriptor].join(' '); }).join(', ');
  }
  function css(el) {
    const style = el.style;
    if (!style?.length || !el.getAttribute('style')?.includes('url(')) return;
    const state = record(el);
    const styles = state.styles ??= new Map();
    const urls = /url\(\s*(['"]?)(.*?)\1\s*\)/g;
    for (const property of Array.from(style)) {
      const value = style.getPropertyValue(property);
      const priority = style.getPropertyPriority(property);
      const previous = styles.get(property);
      if (previous?.current === value && previous.priority === priority) continue;
      styles.delete(property);
      if (!value.includes('url(')) continue;
      const setting = { original: value, current: value, priority };
      const apply = next => {
        if (next === setting.current) return;
        style.setProperty(property, next, priority);
        setting.current = style.getPropertyValue(property);
      };
      const mappedValue = value.replace(urls, (token, quote, url) => {
        if (!mapped(url)) return token;
        styles.set(property, setting);
        const intended = resolve(url), img = new Image();
        img.onload = () => {
          if (styles.get(property) !== setting || style.getPropertyValue(property) !== setting.current ||
              style.getPropertyPriority(property) !== priority) return;
          apply(setting.current.replace(urls, (original, q, candidate) => candidate === url || candidate === intended ? 'url("' + img.src + '")' : original));
        };
        attach(img, url);
        return 'url("' + intended + '")';
      });
      apply(mappedValue);
    }
  }
  function restoreStyles(el, state) {
    if (!state?.styles) return;
    for (const [property, {original, current, priority}] of state.styles) {
      if (el.style.getPropertyValue(property) === current && el.style.getPropertyPriority(property) === priority && current !== original) {
        el.style.setProperty(property, original, priority);
      }
    }
    state.styles.clear();
  }
  function prepare(scope = document) {
    const selector = 'img,video,audio,source,a[href],[style]';
    const elements = scope.matches?.(selector) ? [scope] : [];
    if (scope.querySelectorAll) elements.push(...scope.querySelectorAll(selector));
    for (const el of elements) {
      css(el);
      if (el.tagName === 'A' && mapped(el.href)) {
        const href = new URL(el.href);
        const target = new URL(resolve(href.href), el.baseURI);
        target.search = href.search;
        target.hash = href.hash;
        if (target.href !== href.href) el.href = target.href;
      }
      if (!['IMG', 'VIDEO', 'AUDIO', 'SOURCE'].includes(el.tagName)) continue;
      const state = record(el);
      for (const attribute of ['src', 'srcset', 'poster']) {
        const value = el.getAttribute(attribute); if (!value || state.attrs.get(attribute) === value) continue;
        if (attribute !== 'src') state.originalAttrs.set(attribute, value);
        const target = attribute === 'srcset' ? sourceSet(value) : resolve(value);
        if (attribute === 'src') {
          const original = local(value);
          const different = state.original !== null && state.original !== original;
          changeOriginal(state, original, state.original === null);
          if (el.tagName === 'SOURCE' && el.closest('video,audio')) {
            const owner = el.closest('video,audio'), parent = record(owner);
            if (!parent.original) changeOriginal(parent, original, true);
            if (target !== value && new URL(owner.getAttribute('src') || value, location.href).href !== new URL(target, location.href).href && (!owner.currentSrc || path(owner.currentSrc) === path(value))) changeMedia(owner, parent, target, snapshot(owner, parent));
          }
          if (isMedia(el) && new URL(target, location.href).href !== new URL(value, location.href).href) {
            changeMedia(el, state, target, different ? {time:0, play:false} : snapshot(el, state));
            continue;
          }
        }
        state.attrs.set(attribute, target);
        if (target !== value) el.setAttribute(attribute, target);
      }
    }
    return scope;
  }
  function setMode(next) {
    if (!modes.has(next)) throw new TypeError('Unknown asset mode');
    if (next === mode) return mode;
    mode = next; localFailures.clear(); mirrorFailures.clear();
    for (const el of document.querySelectorAll('img,video,audio,source,[style]')) {
      const state = records.get(el);
      for (const attribute of ['srcset', 'poster']) {
        state?.attrs.delete(attribute);
        if (state?.originalAttrs.has(attribute)) el.setAttribute(attribute, state.originalAttrs.get(attribute));
      }
      restoreStyles(el, state);
      if (!state?.original) continue;
      const target = resolve(state.original);
      state.attempted.clear();
      if (new URL(el.getAttribute('src') || target, location.href).href !== new URL(target, location.href).href) {
        if (isMedia(el)) changeMedia(el, state, target, snapshot(el, state));
        else { state.attrs.set('src', target); el.setAttribute('src', target); }
      }
    }
    prepare(document);
    document.dispatchEvent(new CustomEvent('atlas-assets-mode', { detail: { mode } }));
    return mode;
  }
  function retry(scope = document, force = false) {
    localFailures.clear(); mirrorFailures.clear();
    const elements = scope.matches?.('img,video,audio,source,[style]') ? [scope] : [];
    if (scope.querySelectorAll) elements.push(...scope.querySelectorAll('img,video,audio,source,[style]'));
    for (const el of elements) {
      const state = records.get(el); if (!state) continue;
      state.attempted.clear();
      if (el.hasAttribute('style')) { restoreStyles(el, state); css(el); }
      const needsRetry = isMedia(el)
        ? el.error || el.networkState === HTMLMediaElement.NETWORK_NO_SOURCE || (force && el.readyState < HTMLMediaElement.HAVE_CURRENT_DATA)
        : isImage(el) && (el.complete ? !el.naturalWidth : force);
      if (!needsRetry || !state.original) continue;
      const target = resolve(state.original);
      if (isMedia(el)) changeMedia(el, state, target, snapshot(el, state));
      else { state.attrs.set('src', target); el.src = target; }
    }
    return scope;
  }
  const api = { resolve, attach, play, pause, load, fetch: fetchAsset, prepare, mapped, path, setMode, retry, resetFailures: retry,
    original: el => records.get(el)?.original || el.getAttribute?.('src') || null,
    state: el => { const s = records.get(el); return s ? { original: s.original, current: el.currentSrc || el.getAttribute('src'), switching: Boolean(s.pending), wantPlay: s.wantPlay, time: s.time } : null; },
    get mode() { return mode; }, get size() { return sources.size; }, ready: Promise.resolve() };
  globalThis.AtlasAssets = Object.freeze(api);
  const observer = new MutationObserver(rows => {
    for (const row of rows) {
      if (row.type === 'attributes') prepare(row.target);
      else for (const node of row.addedNodes) if (node.nodeType === 1) prepare(node);
    }
  });
  observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['src', 'srcset', 'poster', 'style', 'href'] });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => prepare(document), { once: true });
  else prepare(document);
})();
