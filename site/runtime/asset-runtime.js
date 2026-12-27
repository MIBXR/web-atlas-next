/* Unified immutable asset mirror runtime with synchronous interception, CORS protection, and dual-source fallback. */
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
  const baseMirrorPathname = pinned ? new URL(baseMirror).pathname : '';
  if (pinned) for (const key of Object.keys(registry.assets || {})) {
    if (!key.startsWith('/') && !key.split('/').includes('..')) {
      const url = baseMirror + key.split('/').map(encodeURIComponent).join('/');
      sources.set(key, url); reverse.set(new URL(url).href, key);
    }
  }
  if (boot?.dataset.caseRuntime === 'true') document.documentElement.dataset.caseLoading = 'pending';

  const nativeFetch = globalThis.fetch.bind(globalThis);
  const nativeSetAttribute = Element.prototype.setAttribute;
  const nativeStyleSetProperty = typeof CSSStyleDeclaration !== 'undefined' ? CSSStyleDeclaration.prototype.setProperty : null;
  const nativeImgSrc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  const nativeImgSrcset = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'srcset');
  const nativeMediaSrc = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'src');
  const nativeSourceSrc = Object.getOwnPropertyDescriptor(HTMLSourceElement.prototype, 'src');
  const nativeVideoPoster = Object.getOwnPropertyDescriptor(HTMLVideoElement.prototype, 'poster');
  const nativeInnerHTML = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');

  const skipScheme = /^(?:data:|blob:|#|mailto:|tel:|javascript:)/i;

  function suffix(url, base = location.href) {
    try { const parsed = new URL(url, base); return parsed.search + parsed.hash; } catch { return ''; }
  }
  function path(url, base = location.href) {
    if (typeof url !== 'string' || !url || skipScheme.test(url)) return null;
    try {
      const absolute = new URL(url, base);
      const bare = absolute.origin + absolute.pathname;
      if (reverse.has(bare)) return reverse.get(bare);
      if (pinned && absolute.href.startsWith(baseMirror)) return decodeURIComponent(absolute.pathname.slice(baseMirrorPathname.length));
      if (absolute.origin === root.origin && absolute.pathname.startsWith(root.pathname)) return decodeURIComponent(absolute.pathname.slice(root.pathname.length));
    } catch {}
    return null;
  }
  function isMirrorUrl(url) {
    if (!pinned || location.protocol === 'file:' || typeof url !== 'string' || !url.startsWith(baseMirror)) return false;
    try { return new URL(url).origin !== location.origin; } catch { return false; }
  }
  // Drop only our own CORS setting when a player switches away from the mirror.
  const mirroredMedia = new WeakSet();
  function ensureMirrorCors(el, target, isSrcset = false) {
    if (el?.localName === 'source') {
      const parent = el.parentElement;
      if (isSrcset) el = parent?.localName === 'picture' && parent.querySelector('img');
      else {
        if (!parent?.matches('video:not([src]),audio:not([src])') || !isMirrorUrl(target)) return;
        el = parent;
      }
    }
    if (!el || el.namespaceURI !== 'http://www.w3.org/1999/xhtml') return;
    const media = el.localName === 'video' || el.localName === 'audio';
    if (!media && el.localName !== 'img') return;
    const needsCors = isSrcset
      ? typeof target === 'string' && !target.includes('data:') && target.split(',').some(part => isMirrorUrl(part.trim().split(/\s+/)[0]))
      : isMirrorUrl(target);
    if (media && !needsCors && mirroredMedia.delete(el)) {
      if (el.getAttribute('crossorigin') === 'anonymous') el.removeAttribute('crossorigin');
    }
    if (!needsCors || el.hasAttribute('crossorigin')) return;
    el.crossOrigin = 'anonymous';
    if (media) mirroredMedia.add(el);
    return true;
  }
  function setNativeAttr(el, attribute, value) {
    if (attribute === 'src' || attribute === 'srcset') ensureMirrorCors(el, value, attribute === 'srcset');
    nativeSetAttribute.call(el, attribute, value);
  }
  function setNativeSrc(el, value) {
    ensureMirrorCors(el, value);
    if (el instanceof HTMLImageElement && nativeImgSrc?.set) nativeImgSrc.set.call(el, value);
    else if (el instanceof HTMLMediaElement && nativeMediaSrc?.set) nativeMediaSrc.set.call(el, value);
    else if (el instanceof HTMLSourceElement && nativeSourceSrc?.set) nativeSourceSrc.set.call(el, value);
    else nativeSetAttribute.call(el, 'src', value);
  }
  function local(url, base = location.href) {
    const key = path(url, base);
    try {
      const parsed = new URL(url, base);
      return key && sources.has(key)
        ? new URL(key.split('/').map(encodeURIComponent).join('/'), root).href + parsed.search + parsed.hash
        : parsed.href;
    } catch {
      return url;
    }
  }
  function mapped(url, base = location.href) { return sources.has(path(url, base)); }
  function resolve(url, base = location.href) {
    if (typeof url !== 'string' || !url || skipScheme.test(url)) return url;
    const key = path(url, base), mirror = sources.get(key);
    if (!mirror) {
      if (base === location.href) return url;
      try { return new URL(url, base).href; } catch { return url; }
    }
    if (mode === 'github' && !mirrorFailures.has(key) || mode === 'auto' && localFailures.has(key) && !mirrorFailures.has(key)) {
      return mirror + suffix(url, base);
    }
    return baseMirror && url.startsWith(baseMirror) || base !== location.href ? local(url, base) : url;
  }
  function alternate(url, base = location.href) {
    const key = path(url, base), mirror = sources.get(key);
    if (!mirror || mode === 'local') return null;
    let parsed;
    try { parsed = new URL(url, base); } catch { return null; }
    const bare = parsed.origin + parsed.pathname;
    if (bare === mirror) {
      mirrorFailures.add(key);
      return localFailures.has(key) ? null : local(url, base);
    }
    localFailures.add(key);
    return mirrorFailures.has(key) ? null : mirror + parsed.search + parsed.hash;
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
      let done, fail;
      const promise = new Promise((ok, err) => { done = ok; fail = err; });
      promise.catch(() => {});
      state.pending = { promise, resolve: done, reject: fail };
    }
    state.pending.metadata?.abort();
    const metadata = state.pending.metadata = new AbortController();
    el.addEventListener('loadedmetadata', () => {
      if (saved.time > 0) try { el.currentTime = Number.isFinite(el.duration) ? Math.min(saved.time, Math.max(0, el.duration - .01)) : saved.time; } catch {}
      finishSwitch(state);
    }, { once: true, signal: metadata.signal });
    state.attrs.set('src', url);
    setNativeSrc(el, url);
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
      state.attrs.set('src', next);
      setNativeSrc(owner, next);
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
      if (el.getAttribute('src') !== target) setNativeSrc(el, target);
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
  function buildFetchArgs(input, options, candidate) {
    if (input instanceof Request) {
      return candidate === input.url ? [input, options] : [new Request(candidate, input), options];
    }
    return [candidate, options];
  }
  async function fetchAsset(input, options, base = location.href) {
    const isReq = input instanceof Request;
    const raw = isReq ? input.url : input instanceof URL ? input.href : String(input);
    const signal = options?.signal ?? (isReq ? input.signal : undefined);
    return load(raw, async candidate => {
      const [target, init] = buildFetchArgs(input, options, candidate);
      const response = await nativeFetch(target, init);
      if (!response.ok) throw new Error('Asset HTTP ' + response.status);
      return response;
    }, base, signal);
  }
  async function interceptedFetch(input, options) {
    const isReq = input instanceof Request;
    const raw = isReq ? input.url : input instanceof URL ? input.href : String(input);
    if (!mapped(raw)) return nativeFetch(input, options);
    const method = (options?.method || (isReq ? input.method : 'GET')).toUpperCase();
    if (method !== 'GET' && method !== 'HEAD') {
      const [target, init] = buildFetchArgs(input, options, resolve(raw));
      return nativeFetch(target, init);
    }
    const signal = options?.signal ?? (isReq ? input.signal : undefined);
    let candidate = resolve(raw);
    const tried = new Set();
    let lastResponse = null;
    while (candidate && !tried.has(new URL(candidate, location.href).href)) {
      tried.add(new URL(candidate, location.href).href);
      try {
        if (signal?.aborted) throw signal.reason;
        const [target, init] = buildFetchArgs(input, options, candidate);
        const response = await nativeFetch(target, init);
        if (signal?.aborted) throw signal.reason;
        if (response.ok) return response;
        lastResponse = response;
        const next = alternate(candidate);
        if (!next || tried.has(next)) return response;
        candidate = next;
      } catch (error) {
        if (signal?.aborted) throw signal.reason;
        const next = alternate(candidate);
        if (!next || tried.has(next)) {
          if (lastResponse) return lastResponse;
          throw error;
        }
        candidate = next;
      }
    }
    return lastResponse ?? nativeFetch(input, options);
  }
  globalThis.fetch = interceptedFetch;

  const elemBase = el => {
    try { return el?.ownerDocument?.baseURI || document.baseURI; } catch { return document.baseURI; }
  };
  function sourceSet(value, base = document.baseURI) {
    if (!value || value.includes('data:')) return value;
    return value.split(',').map(part => { const [url, ...descriptor] = part.trim().split(/\s+/); return [resolve(url, base), ...descriptor].join(' '); }).join(', ');
  }
  function rewriteStyleUrls(value, base = document.baseURI) {
    if (typeof value !== 'string' || !/url\s*\(/i.test(value)) return value;
    return value.replace(/url\s*\(\s*(['"]?)(.*?)\1\s*\)/gi, (token, quote, url) => {
      const trimmed = url.trim();
      const next = resolve(trimmed, base);
      return next === trimmed ? token : `url("${next}")`;
    });
  }

  // Synchronous prototype interception: resolve and attach CORS before native network fetch begins.
  for (const [prototype, attribute, descriptor] of [
    [HTMLImageElement.prototype, 'src', nativeImgSrc],
    [HTMLImageElement.prototype, 'srcset', nativeImgSrcset],
    [HTMLMediaElement.prototype, 'src', nativeMediaSrc],
    [HTMLSourceElement.prototype, 'src', nativeSourceSrc],
    [HTMLVideoElement.prototype, 'poster', nativeVideoPoster],
  ]) {
    if (!descriptor?.set) continue;
    Object.defineProperty(prototype, attribute, {
      ...descriptor,
      set(value) {
        const raw = value == null ? '' : String(value);
        const base = elemBase(this);
        const target = attribute === 'srcset' ? sourceSet(raw, base) : resolve(raw, base);
        if (attribute === 'src' || attribute === 'srcset') ensureMirrorCors(this, target, attribute === 'srcset');
        if (raw) {
          const state = record(this);
          if (attribute === 'src') {
            const orig = local(raw, base);
            if (state.original !== orig) changeOriginal(state, orig, state.original === null);
          } else if (!state.originalAttrs.has(attribute)) {
            state.originalAttrs.set(attribute, raw);
          }
          state.attrs.set(attribute, target);
        }
        descriptor.set.call(this, target);
      },
    });
  }
  // Audio(url) starts fetching inside the native constructor, before the src setter can run.
  if (sources.size && typeof Audio === 'function') {
    globalThis.Audio = new Proxy(Audio, {
      construct(Target, args, NewTarget) {
        if (!args.length || !mapped(String(args[0]), document.baseURI)) return Reflect.construct(Target, args, NewTarget);
        const audio = Reflect.construct(Target, [], NewTarget);
        audio.src = args[0];
        return audio;
      },
    });
  }
  Element.prototype.setAttribute = function (name, value) {
    const raw = String(value);
    const base = elemBase(this);
    if (/^(?:img|video|audio|source)$/i.test(this.localName) && /^(?:src|srcset|poster)$/i.test(name)) {
      const attr = name.toLowerCase();
      const target = attr === 'srcset' ? sourceSet(raw, base) : resolve(raw, base);
      if (attr === 'src' || attr === 'srcset') ensureMirrorCors(this, target, attr === 'srcset');
      if (raw) {
        const state = record(this);
        if (attr === 'src') {
          const orig = local(raw, base);
          if (state.original !== orig) changeOriginal(state, orig, state.original === null);
        } else if (!state.originalAttrs.has(attr)) {
          state.originalAttrs.set(attr, raw);
        }
        state.attrs.set(attr, target);
      }
      return nativeSetAttribute.call(this, name, target);
    }
    if (['a', 'image', 'feImage'].includes(this.localName) && /^href$/i.test(name)) {
      return nativeSetAttribute.call(this, name, resolve(raw, base));
    }
    if (/^style$/i.test(name) && /url\s*\(/i.test(raw)) {
      return nativeSetAttribute.call(this, name, rewriteStyleUrls(raw, base));
    }
    return nativeSetAttribute.call(this, name, value);
  };
  const STYLE_TARGETS_KEY = Symbol.for('atlas.assetRuntime.styleTargets');
  function sameOriginRoot(win) {
    let cur = win;
    while (cur && cur.parent && cur.parent !== cur) {
      try {
        void cur.parent.document;
        cur = cur.parent;
      } catch {
        break;
      }
    }
    return cur;
  }
  function getSharedStyleTargets() {
    try {
      const rootWin = sameOriginRoot(globalThis);
      let existing = rootWin?.[STYLE_TARGETS_KEY];
      if (typeof existing?.get === 'function' && typeof existing?.set === 'function') return existing;
      if (rootWin?.opener) {
        try {
          void rootWin.opener.document;
          const openerRoot = sameOriginRoot(rootWin.opener);
          const openerMap = openerRoot?.[STYLE_TARGETS_KEY];
          if (typeof openerMap?.get === 'function' && typeof openerMap?.set === 'function') existing = openerMap;
        } catch {}
      }
      const map = existing || new WeakMap();
      if (rootWin) Object.defineProperty(rootWin, STYLE_TARGETS_KEY, { value: map, configurable: true });
      return map;
    } catch {
      return new WeakMap();
    }
  }
  const styleProxies = new WeakMap();
  const styleTargets = getSharedStyleTargets();
  const styleEntry = value => (value && (typeof value === 'object' || typeof value === 'function') ? styleTargets.get(value) : undefined);
  const unwrapStyle = value => {
    const entry = styleEntry(value);
    return entry ? entry.target : value;
  };
  const styleBase = value => {
    try { return styleEntry(value)?.element?.ownerDocument?.baseURI || document.baseURI; } catch { return document.baseURI; }
  };
  const wrappedStyleProtos = new Set();
  for (const seed of [
    document.documentElement?.style && Object.getPrototypeOf(document.documentElement.style),
    globalThis.CSSStyleProperties?.prototype,
    globalThis.CSSStyleDeclaration?.prototype,
  ]) {
    for (let proto = seed; proto && proto !== Object.prototype; proto = Object.getPrototypeOf(proto)) {
      if (wrappedStyleProtos.has(proto)) continue;
      wrappedStyleProtos.add(proto);
      for (const key of Reflect.ownKeys(proto)) {
        if (key === 'constructor') continue;
        const desc = Object.getOwnPropertyDescriptor(proto, key);
        if (!desc || !desc.configurable) continue;
        if (typeof desc.value === 'function') {
          const orig = desc.value;
          const wrapped = key === 'setProperty'
            ? function (...args) {
                if (typeof args[1] === 'string' && /url\s*\(/i.test(args[1])) {
                  args[1] = rewriteStyleUrls(args[1], styleBase(this));
                }
                return orig.apply(unwrapStyle(this), args);
              }
            : function (...args) {
                return orig.apply(unwrapStyle(this), args);
              };
          Object.defineProperty(proto, key, { ...desc, value: wrapped });
        } else if (desc.get || desc.set) {
          const origGet = desc.get;
          const origSet = desc.set;
          Object.defineProperty(proto, key, {
            ...desc,
            ...(origGet ? {
              get() {
                return origGet.call(unwrapStyle(this));
              },
            } : {}),
            ...(origSet ? {
              set(value) {
                const next = typeof value === 'string' && /url\s*\(/i.test(value) ? rewriteStyleUrls(value, styleBase(this)) : value;
                origSet.call(unwrapStyle(this), next);
              },
            } : {}),
          });
        }
      }
    }
  }
  const nativeStyleDescriptors = new Map();
  const styleProxyHandler = {
    get(target, prop) {
      return target[prop];
    },
    set(target, prop, value) {
      if (typeof prop === 'string' && typeof value === 'string' && /url\s*\(/i.test(value)) {
        value = rewriteStyleUrls(value, styleBase(target));
      }
      target[prop] = value;
      return true;
    },
  };
  for (const Ctor of [globalThis.HTMLElement, globalThis.SVGElement, globalThis.MathMLElement]) {
    const proto = Ctor?.prototype;
    if (!proto) continue;
    const desc = Object.getOwnPropertyDescriptor(proto, 'style');
    if (!desc?.get || desc.configurable === false) continue;
    nativeStyleDescriptors.set(Ctor, desc);
    Object.defineProperty(proto, 'style', {
      ...desc,
      get() {
        const nativeStyle = desc.get.call(this);
        if (!nativeStyle || typeof nativeStyle !== 'object') return nativeStyle;
        let proxy = styleProxies.get(nativeStyle);
        if (!proxy) {
          proxy = new Proxy(nativeStyle, styleProxyHandler);
          styleProxies.set(nativeStyle, proxy);
          const entry = { target: nativeStyle, element: this };
          styleTargets.set(proxy, entry);
          styleTargets.set(nativeStyle, entry);
        }
        return proxy;
      },
      ...(desc.set ? {
        set(value) {
          const next = typeof value === 'string' && /url\s*\(/i.test(value) ? rewriteStyleUrls(value, elemBase(this)) : value;
          desc.set.call(this, next);
        },
      } : {}),
    });
  }
  function rawStyle(el) {
    for (const [Ctor, desc] of nativeStyleDescriptors) {
      if (el instanceof Ctor) return desc.get.call(el);
    }
    return el.style;
  }
  if (typeof FontFace === 'function') {
    globalThis.FontFace = new Proxy(FontFace, {
      construct(Target, args, NewTarget) {
        if (typeof args[1] === 'string') args[1] = rewriteStyleUrls(args[1]);
        return Reflect.construct(Target, args, NewTarget);
      },
    });
  }
  if (nativeInnerHTML?.set && nativeInnerHTML?.get) {
    Object.defineProperty(Element.prototype, 'innerHTML', {
      ...nativeInnerHTML,
      set(value) {
        if (sources.size && this?.namespaceURI === 'http://www.w3.org/1999/xhtml' && typeof value === 'string' && /(?:<(?:img|video|audio|source|image|feImage)\b|url\s*\()/i.test(value)) {
          const base = elemBase(this);
          const tpl = document.createElement('template');
          nativeInnerHTML.set.call(tpl, value);
          let changed = false;
          for (const el of tpl.content.querySelectorAll('img,video,audio,source,image,feImage,[style]')) {
            if (el.localName === 'image' || el.localName === 'feImage') {
              const raw = el.getAttribute('href');
              if (raw && mapped(raw, base)) {
                nativeSetAttribute.call(el, 'href', resolve(raw, base));
                changed = true;
              }
            }
            if (/^(?:img|video|audio|source)$/i.test(el.localName)) {
              for (const attr of ['src', 'srcset', 'poster']) {
                const raw = el.getAttribute(attr);
                if (!raw) continue;
                const next = attr === 'srcset' ? sourceSet(raw, base) : resolve(raw, base);
                if (attr !== 'poster' && ensureMirrorCors(el, next, attr === 'srcset')) changed = true;
                if (next !== raw) {
                  nativeSetAttribute.call(el, attr, next);
                  changed = true;
                }
              }
            }
            const style = el.getAttribute('style');
            if (/url\s*\(/i.test(style)) {
              const next = rewriteStyleUrls(style, base);
              if (next !== style) {
                nativeSetAttribute.call(el, 'style', next);
                changed = true;
              }
            }
          }
          if (changed) value = nativeInnerHTML.get.call(tpl);
        }
        nativeInnerHTML.set.call(this, value);
      },
    });
  }

  function css(el) {
    const style = rawStyle(el);
    if (!style?.length || !/url\s*\(/i.test(el.getAttribute('style'))) return;
    const state = record(el);
    const styles = state.styles ??= new Map();
    const urls = /url\s*\(\s*(['"]?)(.*?)\1\s*\)/gi;
    for (const property of Array.from(style)) {
      const value = style.getPropertyValue(property);
      const priority = style.getPropertyPriority(property);
      const previous = styles.get(property);
      if (previous?.current === value && previous.priority === priority) continue;
      styles.delete(property);
      if (!/url\s*\(/i.test(value)) continue;
      const setting = { original: value, current: value, priority };
      const apply = next => {
        if (next === setting.current) return;
        (nativeStyleSetProperty || style.setProperty).call(style, property, next, priority);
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
    const style = rawStyle(el);
    for (const [property, {original, current, priority}] of state.styles) {
      if (style.getPropertyValue(property) === current && style.getPropertyPriority(property) === priority && current !== original) {
        (nativeStyleSetProperty || style.setProperty).call(style, property, original, priority);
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
      if (el.tagName === 'A' && el.hasAttribute('href') && mapped(el.href)) {
        const current = el.getAttribute('href');
        const target = resolve(current, el.baseURI);
        if (target !== current) nativeSetAttribute.call(el, 'href', target);
      }
      if (!['IMG', 'VIDEO', 'AUDIO', 'SOURCE'].includes(el.tagName)) continue;
      const state = record(el);
      for (const attribute of ['src', 'srcset', 'poster']) {
        const value = el.getAttribute(attribute);
        if (!value) continue;
        if (state.attrs.get(attribute) === value) {
          if (el.localName === 'source') ensureMirrorCors(el, value, attribute === 'srcset');
          continue;
        }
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
        if (target !== value) setNativeAttr(el, attribute, target);
        else if (attribute === 'src' || attribute === 'srcset') ensureMirrorCors(el, target, attribute === 'srcset');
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
        if (state?.originalAttrs.has(attribute)) setNativeAttr(el, attribute, state.originalAttrs.get(attribute));
      }
      restoreStyles(el, state);
      if (!state?.original) continue;
      const target = resolve(state.original);
      state.attempted.clear();
      if (new URL(el.getAttribute('src') || target, location.href).href !== new URL(target, location.href).href) {
        if (isMedia(el)) changeMedia(el, state, target, snapshot(el, state));
        else { state.attrs.set('src', target); setNativeAttr(el, 'src', target); }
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
      else { state.attrs.set('src', target); setNativeSrc(el, target); }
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
