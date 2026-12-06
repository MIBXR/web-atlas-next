(() => {
  const $ = s => document.querySelector(s);
  const hosted = window.frameElement?.hasAttribute('data-atlas-host') || window.frameElement?.hasAttribute('data-atlas-shell-host');
  const material = window.AtlasMaterialLoading;
  const publisher = hosted && !material ? import(new URL('../../../../site/runtime/embed-loading.js', document.currentScript.src)) : null;
  const publish = state => publisher?.then(({ publishLoadState }) => publishLoadState({ mode: 'host', ...state }));
  if (publisher) {
    window.__atlasLoadPending = true;
    document.documentElement.dataset.atlasLoadUi = 'host';
    publish({ phase: 'pending' });
  }
  show(window.PIECE_HTML);

  function show(pieceHTML) {
    const piece = $('.vigil .piece'), text = $('.vigil-text'), PAD = 28, stacked = matchMedia('(max-width: 900px)');
    const loading = document.createElement('div');
    const loadingLabel = '正在渲染画面…';
    loading.setAttribute('role', 'status');
    loading.textContent = loadingLabel;
    Object.assign(loading.style, { position: 'absolute', inset: 0, zIndex: 1, display: 'grid', placeItems: 'center', fontSize: '12px', pointerEvents: 'none' });
    piece.append(loading);
    const probe = document.createElement('div'); probe.className = 'vh-probe'; probe.setAttribute('aria-hidden', 'true'); document.body.append(probe);
    const vh = () => probe.getBoundingClientRect().height || innerHeight;   // (see .vh-probe)
    let shape = null, waiting = [], demoConn = null;
    // What the frame shows: its seed and traits (as the piece reports them), a pinned hour (null: the viewer's clock), and the
    // place in the notes' example family, if any ({ id, n, i, shift, keep }, shift moving the messenger's clock). pick: the trait
    // whose button the viewer clicked last ('Trait:Value'), until another piece takes over; beforeFam: the seed shown before
    // a family opened; msg: whether a family shows its messenger (the switch in the notes).
    const st = { seed: null, traits: null, hour: null, fam: null, timing: null, booting: true, pick: null, beforeFam: null, msg: true };
    let saves = null, savesOf = null;                  // the video and live piece buttons (see "save still"), and the seed they last stood by
    let searchId = 0;
    // A family is drawn by a live piece of its own, the strip (see below): every piece of it side by side in one canvas, under
    // the row, which only scrolls. row: on (the whole family; off, one piece), its panels (empty boxes for the row to snap to),
    // its geometry, whether it is moving; thumbs: stills of a new family's pieces ({ url, light }).
    const row = { on: false, fam: null, panels: [], thumbs: [], shape: null, aw: 0, step: 0, xc: 0, top: 0, ah: 0, moving: false, drag: null, dragged: false, single: null, endT: 0, aim: null };
    let sf = null, sfNext = null;                      // the strip on screen, and one opening to take its place
    let frame = document.createElement('iframe');
    frame.title = 'Vigil 实时点彩作品';
    frame.style.visibility = 'hidden';
    piece.append(frame);
    // (the piece's stage takes no pans, touch-action: none, so a swipe that began on it never scrolled the page; here it
    // lets them through to the page: a tap still drops a stone, a swipe scrolls and cancels it, and no double-tap zoom)
    const withParams = q => pieceHTML.replace('<head>', `<head><script>window.__vigilParams = "${q}";<\/script><style>html #stage { touch-action: manipulation; }</style>`);
    const swapFrame = html => {
      const next = document.createElement('iframe');
      next.title = 'Vigil 实时点彩作品';
      next.style.visibility = 'hidden';
      if (html !== null) next.srcdoc = html;
      frame.replaceWith(next);
      frame = next;
    };
    const boot = q => {                                // the lone piece (a family's strip stays on screen until it is ready)
      shape = null; st.booting = true; searchId++;     // shown once it has reported its shape, so it never jumps
      loading.textContent = loadingLabel;
      loading.hidden = Boolean(sf);
      swapFrame(withParams(q));
    };
    const query = new URLSearchParams(location.search);
    const initialSeed = (query.get('seed') || '').toLowerCase();
    const seed = /^[abcdefghjkmnpqrstuvwxyz2-9]{10}$/.test(initialSeed) ? initialSeed : null;
    const familyView = query.get('demo') === 'family';
    const hour = query.get('hour');
    if (hour && Number.isFinite(+hour) && +hour >= 0 && +hour < 24) st.hour = +hour;
    if (!familyView) {
      const initial = new URLSearchParams({ embed: 1 });
      if (seed) initial.set('seed', seed);
      if (st.hour !== null) initial.set('hour', st.hour);
      boot(initial.toString());
    }
    const ready = () => st.booting ? new Promise(r => waiting.push(r)) : Promise.resolve();
    // A seed or an hour (or the light handed back to the clock) changes in place through the piece's own hooks (the frames
    // share this page's origin); leaving a family reopens the lone piece with its settings in the address.
    const lab = () => { if (st.booting) return null; try { return frame.contentWindow.__lab || null; } catch { return null; } };   // (not the page being replaced)
    const stripLab = () => { try { return sf && sf.contentWindow.__lab || null; } catch { return null; } };
    const reopen = () => {
      const q = new URLSearchParams({ embed: 1 });
      if (st.seed) q.set('seed', st.seed);
      if (st.hour !== null) q.set('hour', st.hour);
      boot(q.toString());
    };
    const openSeed = seed => {
      if (seed === st.seed && !st.fam) return;
      st.seed = seed;
      if (!st.fam && lab()) lab().load(seed); else { if (st.fam) { st.fam = null; hideRow(); } reopen(); }   // (out of a family: see leaveFamily)
    };
    const setHour = h => {
      st.hour = h;
      const L = st.fam ? stripLab() : lab();
      if (L) { L.setHour(h); mark(); } else if (!st.fam) reopen();   // (a strip still opening takes it once it reports)
      develop();                                       // (a new family's thumbnails follow the light)
    };

    // ---- traits: each button is one trait value ('Folds:Rings'); lines and bokashi combine with the others of their trait
    const spec = key => { const i = key.indexOf(':'); return { k: key.slice(0, i), v: key.slice(i + 1) }; };
    const keyOf = el => `${el.dataset.trait}:${el.dataset.value}`;
    const has = (t, key) => { const { k, v } = spec(key); return String((t || {})[k] ?? '').split(/ \+ | · /).includes(v); };
    // A random seed that has the trait: random codes through the piece's traitsOf, about 0.15 ms each (so some 140 tries,
    // 20 ms, for the rarest trait), 8 ms at a time so the piece keeps drawing.
    const ABC = 'abcdefghjkmnpqrstuvwxyz23456789';
    const randomCode = () => Array.from(crypto.getRandomValues(new Uint32Array(10)), v => ABC[v % 31]).join('');
    const find = async (L, key, id) => {
      for (const t0 = performance.now(); performance.now() - t0 < 4000; await new Promise(r => setTimeout(r))) {
        if (id !== searchId) return undefined;         // a newer click, or a new piece, took over
        for (const t1 = performance.now(); performance.now() - t1 < 8;) {
          const code = randomCode();
          if (code !== st.seed && has(L.traitsOf(code), key)) return code;
        }
      }
      return null;
    };
    const say = (el, msg) => {                         // a short line under the buttons when no seed tried had the trait
      for (const p of text.querySelectorAll('.vnote')) p.remove();
      if (!msg) return;
      const p = document.createElement('p');
      p.className = 'vnote'; p.setAttribute('role', 'status'); p.textContent = msg;
      el.closest('.chips, .pals').after(p);
    };
    // A button shows a piece that has its trait, one trait at a time, and stays outlined while that piece is on screen: the
    // first click on it opens its example from the notes, and every click after that a random seed that has the trait.
    const seen = new Set();                            // (the buttons whose example has been shown)
    const choose = async el => {
      const key = keyOf(el);
      if (st.fam) await leaveFamily();
      await ready();
      const L = lab(), id = ++searchId;
      if (!L || !L.traitsOf) { if (el.dataset.seed) openSeed(el.dataset.seed); return; }   // (a piece without its hooks: the example)
      const ex = el.dataset.seed;
      let seed = !seen.has(key) && ex && ex !== st.seed && has(L.traitsOf(ex), key) ? ex : null;
      seen.add(key);
      if (!seed) {
        const busy = setTimeout(() => el.setAttribute('aria-busy', 'true'), 150);   // (most searches end well before)
        seed = await find(L, key, id);
        clearTimeout(busy); el.removeAttribute('aria-busy');
        if (seed === undefined) return;
        if (!seed) { say(el, '这次没有找到符合条件的种子，点击可再次寻找。'); return; }
      }
      st.pick = key; openSeed(seed); say(el, ''); mark();
    };

    // ---- families: an example family's thumbnail, or "new family", opens the family as a row around one of its pieces;
    // a trait's button leaves the family
    // The messenger keeps one clock for the whole family: brought in at the left edge of the first piece when the family opens
    // (whichever piece was clicked), or of the piece on screen when it is switched on, it then goes its own way round,
    // whichever piece is on screen. Where it is: p seconds into its round, in piece floor(p / cross), where
    // p = (clock + shift + its offset) mod the loop (the piece's own arithmetic).
    const shiftTo = p => {                             // the clock shift that puts it p seconds into its round now
      const T = st.timing; if (!T) return null;
      return ((p - Date.now() / 1000 - T.phase) % T.loop + T.loop) % T.loop;
    };
    const entering = i => st.timing && shiftTo(i * st.timing.cross + 0.5);
    const roundAt = () => {                            // how far into its round it is now
      const T = st.timing; if (!T || !st.fam) return null;
      return ((Date.now() / 1000 + (st.fam.shift || 0) + T.phase) % T.loop + T.loop) % T.loop;
    };
    const seedOf = (fam, i) => i ? `${fam}-${i + 1}` : fam;   // a later piece's seed, as the examples name them
    const famSeed = (F, i) => F.codes ? F.codes[i] : seedOf(F.id, i);   // (a minted family's pieces have seeds of their own: codes)
    const grown = () => st.fam && !st.fam.codes ? st.fam.n : famSize;   // (a minted family keeps its size: the count sets the next new one's)
    let famSize = 5;                                   // the size of the next new family (2 to 20, a wallet's limit)
    // a family opens as a row around one of its pieces: its strip opens out of sight, and takes the place of what was on
    // screen (a lone piece, or another family) in one go once it has drawn
    const openFamily = (id, n, i, made, codes) => {
      if (!st.fam) st.beforeFam = st.seed;
      st.timing = null; st.pick = null;                // (its messenger keeps its own timetable, learnt once it opens)
      st.fam = { id, n, i, shift: null, keep: null, made, codes: codes || null }; st.seed = famSeed(st.fam, i);
      clearThumbs();                                   // (the last family's thumbnails are not this one's)
      row.on = true; openStrip(); mark();
    };
    const openSibling = b => { const F = b.closest('[data-family]').dataset; toPiece(F.family, +F.fn, +b.dataset.fi, false); };
    const toPiece = (id, n, i, made, codes) => {
      if (st.fam && st.fam.id === id && i < st.fam.n && String(st.fam.codes || '') === String(codes || '')) {
        if (st.fam.i === i && !row.moving) return;     // (the piece already open: unlike the other buttons, a second click leaves it be)
        if (!row.step) { focus(i); return; }           // (its strip still opening)
        if (!row.on) showRow();
        glide(i);                                      // another piece of the open family: the row moves to it
        return;
      }
      openFamily(id, n, i, made, codes);
    };
    // leaving, the lone piece reopens; the family stays on screen (still, its row put away) until it is ready (see the messages below)
    const leaveFamily = () => {
      st.fam = null; st.seed = st.beforeFam; hideRow(); reopen();
      return ready();
    };
    // a family grows or shrinks by its last pieces (the others stay as they are); the piece on screen reopens, since the
    // messenger's round depends on the size. The messenger stays where it is (keep: how far into its round, and when), or,
    // if its piece was taken away, comes back in at the first.
    const resize = d => {
      const n = Math.min(20, Math.max(2, grown() + d));
      famSize = n;
      if (st.fam && !st.fam.codes && st.fam.n !== n) {
        const p = st.msg && st.fam.shift !== null ? roundAt() : null;
        st.fam.keep = p === null ? null : { p, t: Date.now() / 1000 };
        st.fam.n = n; st.fam.shift = null;
        if (st.fam.i >= n) { st.fam.i = n - 1; st.seed = seedOf(st.fam.id, st.fam.i); }
        while (row.thumbs.length > n) { const t = row.thumbs.pop(); if (t) URL.revokeObjectURL(t.url); }
        const L = stripLab();
        if (L && !sfNext) { L.strip.size(n); L.strip.focus(st.fam.i); buildRow(); fit(); }   // (it tells the messenger's new round)
        else openStrip();                              // (still opening, with the old size)
        develop();
      }
      mark();
    };
    const liveFrames = () => sf ? [sf] : [];
    const tell = f => {                                // (directly where it can, so it holds from the strip's next frame)
      const o = st.fam.shift === null ? { vigilMsg: st.msg } : { vigilShift: st.fam.shift, vigilMsg: st.msg };
      let L = null; try { L = f.contentWindow.__lab; } catch { }
      if (L && L.family) L.family(o); else f.contentWindow.postMessage(o, '*');
    };
    // the messenger's clock, once the piece on screen has told its timetable: kept where it was, or brought in at the start
    const setClock = () => {
      const K = st.fam.keep, T = st.timing; st.fam.keep = null;
      const p = K && K.p + Date.now() / 1000 - K.t;
      st.fam.shift = K && p < T.loop ? shiftTo(p) : entering(0);
      liveFrames().forEach(tell);
    };
    // the switch: on, the messenger comes in at the left edge of the piece on screen; off, it fades from every piece. With no
    // family open, it opens the first example family, the messenger coming in.
    const switchMessenger = () => {
      if (!st.fam) { st.msg = true; openSibling(text.querySelector('[data-fi="0"]')); return; }
      st.msg = !st.msg; st.fam.keep = null;
      if (st.msg && st.timing) st.fam.shift = entering(st.fam.i);
      liveFrames().forEach(tell);
      mark();
    };

    // ---- the strip: one live piece drawing the whole family (the piece's ?strip=1), in a frame across the row's span, under the
    // row. It is told where each piece shows (view) and which one is in the middle (focus), and reports that one's traits.
    const stripBox = () => {                           // (the row's span, as tall as the slot)
      const S = rowSpan(); return { left: `${S.X0}px`, top: '0px', width: `${S.X1 - S.X0}px`, height: `${piece.clientHeight}px` };
    };
    const openStrip = () => {
      if (sfNext) sfNext.remove();
      const f = sfNext = document.createElement('iframe');
      f.className = 'fam'; f.title = 'Vigil 家族连画'; f.style.visibility = 'hidden';
      Object.assign(f.style, stripBox());
      const q = new URLSearchParams({ embed: 1, strip: 1, seed: st.fam.id, family: st.fam.id, fi: st.fam.i, fn: st.fam.n });
      if (st.fam.codes) q.set('seeds', st.fam.codes.join(','));   // (a minted family: each piece's own seed, in order)
      if (st.hour !== null) q.set('hour', st.hour);
      if (!st.msg) q.set('msg', 0);
      f.hour = st.hour; f.srcdoc = withParams(q.toString());
      piece.insertBefore(f, strip);
      st.booting = true; searchId++;
    };
    const takeStrip = () => {                          // the new strip has reported: it takes the place of what was on screen
      if (sf) sf.remove();
      sf = sfNext; sfNext = null;
      if (frame.srcdoc) swapFrame(null);               // (the lone piece is let go, its renderer with it, without pushing history)
      frame.style.visibility = 'hidden';
      clearRow(); buildRow();
      if (row.on) { strip.hidden = false; steps.hidden = false; }
      sf.style.visibility = '';
    };
    const dropStrip = () => {                          // the family is left: its strip goes once the lone piece is ready
      for (const f of [sf, sfNext]) if (f) f.remove();
      sf = sfNext = null;
      hideRow(); clearRow(); clearThumbs();
    };
    const clearThumbs = () => { for (const t of row.thumbs) if (t) URL.revokeObjectURL(t.url); row.thumbs = []; };
    const focus = i => {                               // another piece in the middle: only the strip is told
      st.fam.i = i; st.seed = famSeed(st.fam, i);
      stripLab()?.strip.focus(i);
      mark();
    };
    // where each piece shows: in the row, every one in view, the farther from the middle the fainter; alone, the one piece
    const view = () => {
      const L = stripLab(); if (!L || !st.fam || !row.aw) return;
      const items = [];
      if (row.on && row.step) {
        const pos = strip.scrollLeft / row.step, W = strip.clientWidth;
        row.panels.forEach((p, i) => {
          const x = row.xc + i * row.step - strip.scrollLeft;
          if (x + row.aw <= 0 || x >= W) return;
          const d = Math.abs(i - pos);
          items.push({ i, x, a: 1 - 0.1 * Math.min(d, 1) - 0.1 * Math.min(Math.max(d - 1, 0), 1) });
        });
      } else items.push({ i: st.fam.i, x: row.xc, a: 1 });
      L.strip.view({ top: row.top, w: row.aw, items });
    };

    // ---- the row: a sideways scroller over the strip that snaps to a piece. Where it comes to rest, that piece is in the
    // middle. Clicking a piece beside the middle brings it there; the one in the middle, on its own.
    const strip = document.createElement('div'), track = document.createElement('div');
    strip.className = 'row'; strip.hidden = true; strip.tabIndex = 0; track.className = 'track';
    strip.setAttribute('aria-label', '家族连画。横向滚动、拖动或按方向键切换，按回车查看单幅。');
    strip.append(track); piece.append(strip);
    const chevron = d => `<svg width="9" height="16" viewBox="0 0 9 16" aria-hidden="true"><path d="${d}"/></svg>`;
    const steps = document.createElement('div');
    steps.className = 'steps'; steps.hidden = true;
    steps.innerHTML = `<button type="button" data-step="-1" aria-label="上一幅">${chevron('M8 1 1 8l7 7')}</button>`
      + `<button type="button" data-step="1" aria-label="下一幅">${chevron('M1 1l7 7-7 7')}</button>`;
    piece.append(steps);
    const smooth = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    const clearRow = () => {
      for (const p of row.panels) p.el.remove();
      row.panels = []; row.fam = null; row.shape = null; row.aw = 0;
      row.step = 0;                                    // (scrolling means nothing until it is laid out again: emptied, it snaps back to the start)
    };
    const buildRow = () => {
      const n = st.fam.n;
      row.fam = st.fam.id;
      while (row.panels.length > n) row.panels.pop().el.remove();
      while (row.panels.length < n) { const el = document.createElement('div'); el.className = 'panel'; track.append(el); row.panels.push({ el }); }
    };
    const showRow = () => {
      row.on = true; strip.hidden = false; steps.hidden = false;
      fit(); mark();
    };
    const hideRow = () => {
      row.on = false; row.moving = false; row.single = null; row.aim = null; strip.hidden = true; steps.hidden = true; strip.classList.remove('dragging');
      fit();                                           // (the piece goes back where it stands alone)
    };
    // where the row lies, in the piece's coordinates: from the window's left edge to well short of the text (stacked: the
    // window's width; full screen: the screen), its ends fading out
    const isFull = () => piece.classList.contains('full') || document.fullscreenElement === piece;
    const rowSpan = () => {
      const pr = piece.getBoundingClientRect();
      if (isFull()) return { X0: 0, X1: pr.width, fl: 48, fr: 48 };
      if (stacked.matches) return { X0: -pr.left, X1: document.documentElement.clientWidth - pr.left, fl: 16, fr: 16 };
      const gap = parseFloat(getComputedStyle(piece.parentElement).columnGap) || 40;
      return { X0: -pr.left, X1: text.getBoundingClientRect().left - pr.left - Math.max(28, Math.round(gap * 0.6)), fl: 40, fr: 56, gap };
    };
    // the family where the lone piece would draw its artwork inside its frame (its own arithmetic, a 28px margin around it):
    // the strip across the row's span, and in a row each panel there, one step apart
    const layFamily = (SW, SH, w, h, left, top, H) => {
      let cw = w - 2 * PAD, ch = cw * H; if (ch > h - 2 * PAD) { ch = h - 2 * PAD; cw = ch / H; }
      cw = Math.floor(cw); ch = Math.floor(ch);
      const cl = left + Math.floor((w - cw) / 2), ct = top + Math.floor((h - ch) / 2);
      const S = rowSpan(), { X0, fl, fr } = S, X1 = Math.max(cl + cw, S.X1);
      const gap = Math.round(Math.min(16, Math.max(6, cw * 0.03)));
      row.aw = cw; row.step = cw + gap; row.xc = cl - X0; row.top = ct; row.ah = ch;
      const size = `${X1 - X0}x${SH}`;
      Object.assign(sf.style, { left: `${X0}px`, top: '0px', width: `${X1 - X0}px`, height: `${SH}px` });
      sf.style.setProperty('--fl', `${fl}px`); sf.style.setProperty('--fr', `${fr}px`); sf.classList.toggle('inrow', row.on);
      if (sf.dataset.size !== size) { sf.dataset.size = size; sf.contentWindow.postMessage('vigil:layout', '*'); }   // (no resize event reaches a hidden page)
      if (row.on) {
        Object.assign(strip.style, { left: `${X0}px`, width: `${X1 - X0}px`, height: `${SH}px`, scrollPaddingLeft: `${row.xc}px` });
        track.style.width = `${(row.panels.length - 1) * row.step + X1 - X0}px`;
        row.panels.forEach((p, i) => Object.assign(p.el.style, { left: `${row.xc + i * row.step}px`, top: `${ct}px`, width: `${cw}px`, height: `${ch}px` }));
        const sx = Math.max(52, Math.round(cw * 0.23));   // (the arrows a little apart, under the piece's middle)
        Object.assign(steps.style, { left: `${cl + Math.round(cw / 2) - sx - 22}px`, top: `${ct + ch + 8}px`, width: `${2 * sx + 44}px` });
        if (!row.moving) strip.scrollLeft = st.fam.i * row.step;
      }
      view();
    };
    const startMove = () => { row.moving = true; view(); };
    const endMove = () => {
      if (!row.on || !row.moving || row.drag) return;
      const j = Math.min(row.panels.length - 1, Math.max(0, Math.round(strip.scrollLeft / row.step)));
      if (Math.abs(strip.scrollLeft - j * row.step) > 2) { strip.scrollTo({ left: j * row.step, behavior: smooth() }); return; }
      row.moving = false; row.aim = null; strip.classList.remove('dragging');
      if (j !== st.fam.i) focus(j);                    // (the messenger goes on where it is)
      view();
      if (row.single === j) { row.single = null; hideRow(); mark(); }
      markSteps();
    };
    const glide = i => {
      if (Math.abs(strip.scrollLeft - i * row.step) < 1) { if (row.single === i) { row.moving = true; endMove(); } return; }
      strip.scrollTo({ left: i * row.step, behavior: smooth() });
    };
    strip.addEventListener('scroll', () => {
      if (!row.on || !row.step) return;
      if (!row.moving && Math.abs(strip.scrollLeft - st.fam.i * row.step) < 1) return;   // (a new layout putting it back in place)
      if (!row.moving) startMove(); else view();       // (the strip draws it on its next frame)
      clearTimeout(row.endT); row.endT = setTimeout(endMove, 'onscrollend' in strip ? 600 : 160);   // (a fallback where scrollend is missing)
    }, { passive: true });
    strip.addEventListener('scrollend', () => { clearTimeout(row.endT); endMove(); });
    // the mouse drags the row (trackpads and touch scroll it natively); let go, it glides on to the piece it was heading for
    strip.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || !row.step) return;
      row.drag = { id: e.pointerId, x: e.clientX, left: strip.scrollLeft, lx: strip.scrollLeft, lt: e.timeStamp, v: 0, moved: false };
    });
    strip.addEventListener('pointermove', e => {
      const D = row.drag; if (!D || e.pointerId !== D.id) return;
      const dx = e.clientX - D.x;
      if (!D.moved) { if (Math.abs(dx) < 5) return; D.moved = true; strip.setPointerCapture(D.id); strip.classList.add('dragging'); }
      strip.scrollLeft = D.left - dx;
      const dt = e.timeStamp - D.lt;
      if (dt > 0) { D.v = 0.7 * D.v + 0.3 * (strip.scrollLeft - D.lx) / dt; D.lx = strip.scrollLeft; D.lt = e.timeStamp; }
    });
    const letGo = e => {
      const D = row.drag; if (!D || e.pointerId !== D.id) return;
      row.drag = null;
      if (!D.moved) return;
      row.dragged = true; setTimeout(() => { row.dragged = false; });   // (the click that ends a drag opens nothing)
      const from = Math.round(D.left / row.step), to = Math.round((strip.scrollLeft + D.v * 180) / row.step);
      const j = Math.min(row.panels.length - 1, Math.max(0, Math.min(from + 3, Math.max(from - 3, to))));
      if (Math.abs(strip.scrollLeft - j * row.step) < 1) endMove(); else strip.scrollTo({ left: j * row.step, behavior: smooth() });
    };
    strip.addEventListener('pointerup', letGo);
    strip.addEventListener('pointercancel', letGo);
    // a click on a piece beside the middle brings it to the middle, as the arrows do; one on the piece in the middle shows it
    // on its own. Found by position, since the pieces are drawn by the strip under the row.
    strip.addEventListener('click', e => {
      if (row.dragged || !row.step) return;
      const r = strip.getBoundingClientRect(), x = e.clientX - r.left + strip.scrollLeft - row.xc, y = e.clientY - r.top;
      const i = Math.floor(x / row.step);
      if (i < 0 || i >= row.panels.length || x - i * row.step > row.aw || y < row.top || y > row.top + row.ah) return;
      if (i === (row.aim ?? st.fam.i) && !row.moving) showOne(i); else goTo(i);
    });
    strip.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showOne(Math.round(strip.scrollLeft / row.step)); } });
    const showOne = i => {
      if (i === st.fam.i && !row.moving) { hideRow(); mark(); return; }
      row.single = i; glide(i);
    };
    // the arrows move one piece along (counted from where the row is heading, so quick clicks go on further); at either end
    // of the family the arrow that leads nowhere fades, but keeps its focus
    const markSteps = () => {
      if (!st.fam) return;
      const at = row.aim ?? st.fam.i;
      for (const b of steps.children) b.setAttribute('aria-disabled', +b.dataset.step < 0 ? at <= 0 : at >= row.panels.length - 1);
    };
    const goTo = j => { row.aim = j; row.single = null; markSteps(); glide(j); };
    steps.addEventListener('click', e => {
      const b = e.target.closest('[data-step]');
      if (!b || !row.on || !row.step) return;
      const at = row.aim ?? Math.round(strip.scrollLeft / row.step);
      const j = Math.min(row.panels.length - 1, Math.max(0, at + +b.dataset.step));
      if (j !== at) goTo(j);
    });
    // Out of view (scrolled past, stacked), the piece on screen is paused: it costs nothing until it shows again.
    let pieceSeen = true, renderCheck = 0, renderActive = true, phase = 'pending';
    const showing = () => st.fam ? stripLab() : lab();
    const cancelRenderCheck = () => { cancelAnimationFrame(renderCheck); renderCheck = 0; };
    const pauseOffscreen = () => !pieceSeen && (!publisher || phase !== 'pending');
    const reveal = () => {
      if (renderCheck || !renderActive || phase === 'failed') return;
      const L = showing();
      if (!L?.R) return;
      if (L.R.ok === false) {
        const label = '当前浏览器不支持 WebGL2，无法渲染展厅画面';
        loading.textContent = label;
        loading.hidden = false;
        phase = 'failed';
        pieceObserver.disconnect();
        if (material) material.fail(label, { retryable: false });
        else publish({ phase, label, retryable: false });
        return;
      }
      if (pauseOffscreen() || loading.hidden) return;
      if (st.fam ? L.stripView : L.fps) {
        loading.hidden = true;
        if (phase === 'pending') {
          phase = 'ready';
          L.pause?.(pauseOffscreen());
          publish({ phase, progress: 1 });
        }
      }
      else renderCheck = requestAnimationFrame(() => { renderCheck = 0; reveal(); });
    };
    const pieceObserver = new IntersectionObserver(([e]) => {
      pieceSeen = e.isIntersecting;
      if (pauseOffscreen()) cancelRenderCheck();
      showing()?.pause?.(pauseOffscreen());
      reveal();
    });
    pieceObserver.observe(piece);
    addEventListener('pagehide', () => { renderActive = false; cancelRenderCheck(); pieceObserver.disconnect(); });
    addEventListener('pageshow', e => {
      if (!e.persisted || phase === 'failed') return;
      renderActive = true;
      pieceObserver.observe(piece);
    });

    // A new family's thumbnails: stills of its pieces from its strip, one at a time with a breath between them (so the strip
    // keeps drawing), each as wide as two of its thumbnail's pixels; redone for a new light.
    let developing = false;
    const develop = async () => {
      if (developing) return;
      developing = true;
      try {
        while (st.fam && st.fam.made) {
          const L = stripLab(), fam = st.fam.id, light = String(st.hour); if (!L || sfNext) break;
          let k = row.thumbs.findIndex(t => !t || t.light !== light);   // (the first missing, or from another light)
          if (k < 0) k = row.thumbs.length;
          if (k >= st.fam.n) break;
          const H = shape || 1, w = Math.round(Math.min(170, 200 / H) * Math.min(devicePixelRatio || 1, 2));
          let url = null; try { url = URL.createObjectURL(await L.strip.still(k, w)); } catch { }
          if (!st.fam || st.fam.id !== fam || String(st.hour) !== light || stripLab() !== L || k >= st.fam.n) { if (url) URL.revokeObjectURL(url); continue; }
          if (row.thumbs[k]) URL.revokeObjectURL(row.thumbs[k].url);
          row.thumbs[k] = { url, light }; preview();
          await new Promise(r => setTimeout(r, 30));
        }
      } finally { developing = false; }
    };

    // a new family on display, under its button: its pieces as thumbnails (the row's stills; clicked, like an example's),
    // under a line in the examples' manner, e.g. "five pieces · rings, turning at the fifth · 9:16"
    const preview = () => {
      const box = text.querySelector('.famview'); if (!box) return;
      const F = box.querySelector('.family');
      box.hidden = !(st.fam && st.fam.made);
      if (box.hidden) { if (F.firstChild) { F.replaceChildren(); F.dataset.family = ''; } return; }   // (its stills are let go)
      const n = st.fam.n, H = row.shape || shape || 1;
      if (F.dataset.family !== st.fam.id) { F.replaceChildren(); F.dataset.family = st.fam.id; }
      F.dataset.fn = n; F.style.setProperty('--n', n); F.style.setProperty('--w', `${Math.min(170, Math.round(200 / H))}px`);
      while (F.children.length > n) F.lastChild.remove();
      while (F.children.length < n) {
        const i = F.children.length, b = document.createElement('button');
        b.type = 'button'; b.className = 'sib'; b.dataset.fi = i; b.dataset.seed = seedOf(st.fam.id, i); b.setAttribute('aria-label', `新家族第 ${i + 1} 幅`);
        const ph = document.createElement('span'), pn = document.createElement('span'), num = document.createElement('span');
        ph.className = 'ph'; pn.className = 'pn'; num.textContent = i + 1; pn.append(num); b.append(ph, pn); F.append(b);
      }
      [...F.children].forEach((b, i) => {
        const url = row.thumbs[i] && row.thumbs[i].url, pic = b.firstChild;
        if (url && pic.src !== url) { const img = new Image(); img.alt = ''; img.src = url; pic.replaceWith(img); }
        else if (!url) pic.style.aspectRatio = `1 / ${H}`;
      });
      const t = st.traits, own = t && st.reported && (st.reported === st.fam.id || st.reported.startsWith(`${st.fam.id}-`));
      if (own) {                                       // (the traits of one of its pieces: they share their kind of bands and format)
        const turns = t.Folds === 'Rings' && n >= 5 ? '，第 ' + [5, 10, 15].filter(i => i <= n).join('、') + ' 幅转向' : '';
        box.querySelector('.glabel').textContent = `${n} 幅 · ${t.Folds}${turns} · ${t.Format}`;
      }
    };

    // the notes mark in red whatever the piece on screen has, outline the button clicked last, and list all the piece's traits
    const mark = () => {
      preview();
      if (savesOf !== st.seed) { savesOf = st.seed; saves?.reset(); }   // (another piece on show: a video being recorded of the last one is dropped)
      const t = st.traits || {};
      for (const el of text.querySelectorAll('[data-trait]')) {
        const on = has(t, keyOf(el));
        el.classList.toggle('on', on); el.classList.toggle('pick', on && st.pick === keyOf(el));
        el.setAttribute('aria-pressed', on);
      }
      for (const el of text.querySelectorAll('[data-hour]')) {
        const on = el.dataset.hour === 'now' ? st.hour === null : +el.dataset.hour === st.hour;
        el.classList.toggle('on', on); el.classList.toggle('pick', on && el.dataset.hour !== 'now'); el.setAttribute('aria-pressed', on);
      }
      for (const el of text.querySelectorAll('[data-fi]')) {
        const on = !!st.fam && !st.fam.codes && el.closest('[data-family]').dataset.family === st.fam.id && +el.dataset.fi === st.fam.i;
        el.classList.toggle('on', on); el.classList.toggle('pick', on); el.setAttribute('aria-pressed', on);
      }
      const n = grown(), made = text.querySelector('[data-vigil="family"]');
      if (made) {
        made.classList.toggle('pick', !!st.fam && !!st.fam.made); made.setAttribute('aria-pressed', !!st.fam && !!st.fam.made);
        text.querySelector('.count output').textContent = `${n} 幅`;
        text.querySelector('.count [data-vigil="fewer"]').disabled = n <= 2; text.querySelector('.count [data-vigil="more"]').disabled = n >= 20;
      }
      const rb = $('[data-vigil="row"]');
      if (rb) { rb.hidden = !st.fam; rb.textContent = row.on ? '单幅画面' : '完整家族'; }
      const mb = text.querySelector('[data-vigil="messenger"]'), mOn = !!st.fam && st.msg;   // (on only while a family shows it)
      if (mb) { mb.setAttribute('aria-checked', mOn); mb.querySelector('.n').textContent = mOn ? '开' : '关'; }
      markSteps();
      $('[data-v="seed"]').textContent = st.seed || '';
      $('[data-v="traits"]').replaceChildren(...Object.entries(t).flatMap(([k, v]) => {
        const dt = document.createElement('dt'), dd = document.createElement('dd');
        dt.textContent = vigilTraitLabels[k] || k; dd.textContent = v; return [dt, dd];
      }));
      demoConn?.changed();
    };
    const fit = () => {
      let SW, SH;                                      // the slot, the piece's margin included
      const box = piece.parentElement.clientWidth, VH = vh();
      if (stacked.matches) {                           // stacked under the text: the slot follows the piece
        SW = box + 2 * PAD; SH = Math.min(VH * 0.76, 900);
        if (shape) SH = Math.min(SH, (SW - 2 * PAD) * shape + 2 * PAD);
        piece.style.top = '';
      } else {                                         // beside the text: one fixed slot for every shape
        SH = Math.min(VH * 0.8, 1100); SW = Math.min(SH, box * 0.62 + 2 * PAD);
        const bar = $('.bar').offsetHeight;            // kept centred in the space under the site's bar while the notes scroll
        piece.style.top = `${Math.floor(Math.max(bar + 12, (VH + bar - SH) / 2))}px`;
      }
      piece.style.width = `${Math.floor(SW)}px`; piece.style.height = `${Math.floor(SH)}px`;
      if (isFull()) { SW = piece.clientWidth; SH = piece.clientHeight; }   // (full screen: the screen is the slot)
      const H = shape || (row.on && row.shape);       // (a family's pieces share their shape, so a row keeps its own meanwhile)
      if (!H) return;
      const aw = Math.min(SW - 2 * PAD, (SH - 2 * PAD) / H), ah = aw * H;   // the artwork, contained in the slot
      const w = Math.floor(aw + 2 * PAD), h = Math.floor(ah + 2 * PAD), top = Math.floor((SH - h) / 2);
      let left = Math.floor((SW - w) / 2);
      // beside the text, a row moves the piece left (by up to the column gap) so that the siblings on either side show about
      // as much of themselves, the one on the right stopping well short of the text
      if (row.on && !stacked.matches) {
        const S = rowSpan();
        if (S.gap) left -= Math.round(Math.min(S.gap, Math.max(0, ((left + PAD - S.X0) - (S.X1 - left - w + PAD)) / 2)));
      }
      Object.assign(frame.style, { width: `${w}px`, height: `${h}px`, left: `${left}px`, top: `${top}px` });
      if (shape && !st.fam) {
        frame.style.visibility = 'visible';
        // (a frame resized while hidden gets no resize event, and would keep the artwork where its last size put it)
        if (frame.dataset.size !== `${w}x${h}`) { frame.dataset.size = `${w}x${h}`; frame.contentWindow.postMessage('vigil:layout', '*'); }
      }
      // (while another family's strip opens, the one on screen keeps its layout: laid out for the family opening, its row
      // would scroll to that family's piece, held at its own last one, and the family would then open there)
      if (st.fam && sf && !sfNext) layFamily(Math.floor(SW), Math.floor(SH), w, h, left, top, H);
    };
    new ResizeObserver(fit).observe(piece.parentElement);   // fire only when the layout changes size
    addEventListener('resize', fit);
    // The pieces report their seed, shape (height / width) and traits: the lone piece once it opens; a family's strip once it
    // opens, and again for each piece that comes to the middle (with the messenger's timetable).
    const reported = d => {
      shape = d.H; st.booting = false;
      if (st.fam) row.shape = d.H;
      fit(); mark();
      showing()?.pause?.(pauseOffscreen());
      reveal();
      waiting.splice(0).forEach(r => r());
    };
    addEventListener('message', e => {
      const d = e.data && e.data.vigil; if (!d) return;
      if (sfNext && e.source === sfNext.contentWindow) takeStrip();   // (a new family's strip, ready to show)
      else if (!sf || e.source !== sf.contentWindow) {
        if (e.source !== frame.contentWindow || st.fam) return;       // (the lone piece, unless a family has opened since)
        st.seed = d.seed; st.traits = d.traits; st.reported = d.seed;
        reported(d);
        if (sf || sfNext) (async () => {               // a family left: it stays on screen (over the lone piece) until that has drawn
          for (let k = 0; k < 60 && !lab()?.fps; k++) await new Promise(r => requestAnimationFrame(r));
          if (!st.fam) dropStrip();
        })();
        return;
      }
      if (!st.fam) return;
      if (d.fi !== st.fam.i) { stripLab()?.strip.focus(st.fam.i); return; }   // (another piece came to the middle meanwhile)
      st.seed = d.seed; st.traits = d.traits; st.reported = d.seed;
      if (sf.hour !== st.hour) { sf.hour = st.hour; stripLab()?.setHour(st.hour); }   // (the light changed while it opened)
      if (d.msg) {                                     // the messenger's timetable
        st.timing = d.msg;
        if (st.fam.shift === null && st.msg) setClock(); else tell(sf);   // (a switch made while it opened)
      }
      reported(d); develop();
    });
    fit();
    // Stacked, a button in the notes brings the piece into view, far above it. A pill at the foot of the screen then leads
    // back to the button, until the button is in view again however the reader gets there (an IntersectionObserver tells,
    // so nothing runs meanwhile).
    const back = document.createElement('button');
    back.type = 'button'; back.className = 'btn back';
    back.innerHTML = '<svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true"><path d="M5 1v10M1 7l4 4 4-4"/></svg><span></span>';
    document.body.append(back);
    let backTo = null;
    const backOff = () => { back.classList.remove('in'); if (backTo) { backTo.seen.disconnect(); backTo = null; } };
    const leaveMark = (el, y) => {                     // y: where the button was on screen when it was clicked
      backOff();
      const sec = el.closest('section') || text, h = sec.querySelector('h3');
      back.lastChild.textContent = `返回${h ? '「' + h.textContent + '」' : '作品说明'}`;
      let gone = false;
      const seen = new IntersectionObserver(([e]) => {
        if (e.intersectionRatio < 0.5) { gone = true; back.classList.add('in'); }
        else if (gone) backOff();
      }, { threshold: 0.5 });
      backTo = { el, sec, y, seen };
      seen.observe(el);
    };
    back.addEventListener('click', () => {
      if (!backTo) return;
      const { el, sec, y } = backTo, there = el.isConnected;   // (a new family's thumbnails may be gone by now: its section, then)
      backOff();
      const to = there ? el : sec, at = there ? y : $('.bar').offsetHeight + 16;
      scrollTo({ top: scrollY + to.getBoundingClientRect().top - at, behavior: smooth() });
      if (there) el.focus({ preventScroll: true });
    });
    text.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const y = b.getBoundingClientRect().top;         // (before the click changes anything above it)

      if (b.dataset.fi !== undefined) openSibling(b);
      else if (b.dataset.trait) choose(b);
      else if (b.dataset.hour) { const h = b.dataset.hour === 'now' ? null : +b.dataset.hour; if (h !== null || st.hour !== null) setHour(h === st.hour ? null : h); }
      else if (b.dataset.vigil === 'messenger') switchMessenger();
      else if (b.dataset.vigil === 'family') openFamily(randomCode(), famSize, 0, true);
      else if (b.dataset.vigil === 'fewer' || b.dataset.vigil === 'more') { resize(b.dataset.vigil === 'more' ? 1 : -1); return; }   // (the piece stays where it is)
      else if (b.dataset.vigil === 'row') { if (row.on) showOne(st.fam.i); else showRow(); return; }
      else return;
      // stacked, the piece sits above the notes: bring it into view to show what the button changed, and leave the way back.
      // Its top goes where a piece of the full height would sit centred, whatever its format (a new piece reports that only
      // once it has opened); by the window's own smooth scroll, since Chrome drops a smooth scrollIntoView once the row moves.
      if (stacked.matches) {
        const r = piece.getBoundingClientRect(), slot = Math.min(vh() * 0.76, 900);
        scrollTo({ top: scrollY + r.top - Math.max($('.bar').offsetHeight, (innerHeight - slot) / 2), behavior: smooth() });
        leaveMark(b, y);
      }
    });
    $('[data-vigil="new"]').addEventListener('click', () => {
      const wasFam = !!st.fam;

      st.fam = null; st.pick = null; say(text, ''); mark();
      if (wasFam || !lab()) { st.seed = null; hideRow(); reopen(); }   // (out of a family the lone piece reopens; the family stays until it is ready)
      else frame.contentWindow.postMessage('vigil:new', '*');
    });
    // A still of the piece in the middle, to keep: 4,000 px wide where the device allows it (the piece's own limit of 30
    // million pixels, 16 on phones and in Safari, takes it down there), a PNG carrying its seed, moment and light, as the
    // piece's own panel saves it. A family's piece is drawn by its strip, which gives it as a JPEG, without the messenger.
    // The file's name holds the seed, so the field beside the button opens the piece again from it.
    const SAVE_W = 4000, saver = $('[data-vigil="save"]');
    saver?.addEventListener('click', async () => {
      if (saver.hasAttribute('aria-busy')) return;
      await ready();
      const L = showing(), fam = st.fam, seed = st.seed;
      if (!L || !seed || (fam && (sfNext || !L.strip))) return;   // (a family's strip still opening)
      saver.style.width = `${saver.getBoundingClientRect().width}px`;   // (the shorter label leaves the field beside it where it is)
      saver.setAttribute('aria-busy', 'true'); saver.textContent = '保存中…';
      await new Promise(r => setTimeout(r, 30));      // (the label shows before the drawing holds the page)
      try {
        const t = +L.T.toFixed(1), h = +L.hour.toFixed(2);
        const blob = fam ? await L.strip.still(fam.i, SAVE_W)
          : await L.tagPNG((await L.R.exportPNG(L.ST, SAVE_W)).blob, JSON.stringify({ seed, t: +L.T.toFixed(3), h: +L.hour.toFixed(3) }));
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = `vigil-gravel-${seed}-${t.toFixed(1)}s-${h.toFixed(2)}h.${fam ? 'jpg' : 'png'}`;
        document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      } catch (e) { console.error(e); }
      saver.removeAttribute('aria-busy'); saver.textContent = '保存静帧'; saver.style.width = '';
    });
    // Beside it, the two other files the mint page and the mosaic offer of a minted piece (tools/site/save-piece.js), here of
    // any seed: a video (20 seconds, 1,080 px wide, recorded as it plays in a frame of its own, from the moment on show, in
    // the light pinned here and with the messenger as it is set here) and the live piece (the artwork as one web page with
    // this seed and its place in its family, which draws it from disk, by the clock). Nothing runs until a button is pressed.
    const more = $('[data-vigil="more"]');
    if (more) saves = Saving.bar(more, { host: document.body, kinds: ['video', 'live'], lead: ' · ', cls: 'act',
      get: () => {
        const L = showing(), F = st.fam;
        if (!L || !st.seed || (F && (sfNext || !L.strip))) return null;   // (a piece or a family's strip still opening)
        const q = new URLSearchParams();
        if (st.hour !== null) q.set('hour', st.hour);
        if (F && !st.msg) q.set('msg', 0);
        if (F && st.msg && st.fam.shift !== null) q.set('mt', st.fam.shift);
        return { html: pieceHTML, seed: st.seed, first: F ? F.id : st.seed, i: F ? F.i : 0, n: F ? F.n : 1, view: q.size ? `&${q}` : '', t: L.T };
      } });
    // A seed typed or pasted in, or a saved still's name: it opens as the piece in the middle. A family's piece (<family>-2
    // to -20, as the families name them) opens its family around it, with as many pieces as the notes give that family, or
    // up to that piece for one they don't hold (a piece's look doesn't depend on its family's size).
    const seedIn = v => {
      let s = String(v).trim().replace(/^.*[\\/]/, '').replace(/(\s*\(\d+\))?\.(png|jpe?g)$/i, '');
      const m = s.match(/^vigil-[a-z]+-(.+?)-\d+(?:\.\d+)?s(?:-\d+(?:\.\d+)?h)?$/i); if (m) s = m[1];
      return /^[a-z0-9]{10}(-\d+)?$/i.test(s) ? s.toLowerCase() : s;   // (the codes are lower case; a phone may capitalise)
    };
    const opener = $('[data-vigil="open"]');
    opener?.addEventListener('submit', e => {
      e.preventDefault();
      const s = seedIn(opener.seed.value);
      if (!s) { opener.seed.focus(); return; }
      opener.seed.value = ''; opener.seed.blur();     // (a phone's keyboard goes away, and the piece shows below)
      st.pick = null; say(text, '');
      const f = s.match(/^([a-z0-9]{10})-([2-9]|1\d|20)$/);
      const ex = f && [...text.querySelectorAll(`[data-family="${f[1]}"]`)].find(el => !el.closest('.famview'));   // (not a new family's thumbnails)

      if (f) toPiece(f[1], Math.max(+f[2], ex ? +ex.dataset.fn : 0), +f[2] - 1, !ex);
      else openSeed(s);
      mark();
    });
    // full screen shows one piece (a row stays on the page); the layout follows it in and out (a lone piece fills its frame
    // there by itself, a family's strip is told where its piece goes)
    const overlay = on => { piece.classList.toggle('full', on); fit(); };
    $('[data-vigil="full"]').addEventListener('click', () => {
      if (row.on) { hideRow(); mark(); }
      if (window === window.top && document.fullscreenEnabled) piece.requestFullscreen().catch(() => overlay(true));
      else overlay(true);
    });
    if (familyView) {
      const first = seed || 'c7f3eh54kf';
      const example = text.querySelector(`.family[data-family="${first}"]`);
      openFamily(first, example ? Number(example.dataset.fn) : 4, 0, !example);
    }
    const readDemoState = () => {
      const params = new URLSearchParams();
      if (st.fam) {
        params.set('demo', 'family');
        if (st.fam.id) params.set('seed', st.fam.id);
      }
      if (st.hour !== null) params.set('hour', String(st.hour));
      const href = params.size ? `index.html?${params}` : 'index.html';
      return { id: st.fam ? 'family' : 'exhibition', href };
    };
    demoConn = window.AtlasEmbedDemo?.connect({
      read: readDemoState,
      syncEmbeddedUrl: false,
      syncStandaloneUrl: false,
      async select(target) {
        const nextId = target.id || target.query?.demo || 'exhibition';
        if (nextId === 'family') {
          const requestedSeed = (target.query?.seed || '').toLowerCase();
          const first = /^[abcdefghjkmnpqrstuvwxyz2-9]{10}$/.test(requestedSeed) ? requestedSeed : 'c7f3eh54kf';
          const example = text.querySelector(`.family[data-family="${first}"]`);
          openFamily(first, example ? Number(example.dataset.fn) : 4, 0, !example);
          return true;
        }
        if (nextId === 'exhibition') {
          if (st.fam) await leaveFamily();
          return true;
        }
        return false;
      },
    }) ?? null;
    if (window.AtlasEmbedDemo?.hosted) {
      $('.btn.space')?.addEventListener('click', event => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        location.replace(event.currentTarget.href);
      });
    }
    document.addEventListener('fullscreenchange', fit);
    $('.piece .close').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); overlay(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && piece.classList.contains('full')) overlay(false); });
  }
})();
