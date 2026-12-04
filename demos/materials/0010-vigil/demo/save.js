// ---- saving a piece: shared by the mint page, the mosaic page (tools/sync-mint.mjs puts this file before each page's code)
// and the vigil page (tools/sync-site.mjs puts it into the shell, where the page's own "save still" gets the video and the
// live piece beside it, for any seed: see bar's `kinds`).
// Under a piece opened larger, a line offers three files of it, each made in the browser when it is asked for:
//  - a still: a PNG 4,000 px wide where the device allows it (the piece's own limit of 30 million pixels, 16 on phones and in
//    Safari, takes it down there), carrying its seed, moment and light, and named as the vigil page names its stills, so the
//    seed field there opens the piece again from the file.
//  - a video: 20 seconds of the piece as it draws, 1,080 px wide at 30 frames a second, written by the browser's own
//    MediaRecorder: H.264 in an MP4 where the browser writes one (Chrome, Edge, Safari), WebM in Firefox. About 14 bits a
//    pixel a second (16 Mbit/s for a square piece, 24 at most, so 40 to 60 MB): the gravel is fine detail all over, which a
//    lower rate smears. It is recorded as it plays, so it takes its 20 seconds.
//  - the live piece: the artwork itself as one web page (about 180 KB) with the token's settings, as the contract's renderer
//    hands it out (animation_url). Opened from disk it draws the piece live in any browser, offline, at any size, in the
//    light of the hour. This is the file to play the piece from; the video is for places that take no web page.
// The still and the video come from a frame of their own, made for the job and removed after it: the page's copy of the
// artwork with the token's settings (res=1080 fixes the canvas at the video's width, whatever the frame's size) and a small
// helper script beside it, which uses the hooks the artwork leaves on its page (window.__lab: its renderer, its clock, its
// still's tag, loading a seed at a moment). The frame lies in the window's corner, 8 px square and drawn at 1% opacity, which
// no eye sees: a browser stops drawing frames that are out of view, and holds back those it does not draw at all (measured
// 2026-11-29 in Chrome: a frame at opacity 0 got 30 frames a second while the piece on show was drawing and 2 while it was
// paused; at opacity 0.01 it got the display's 60 either way, at any size). So the recording does not depend on the piece
// on show, which goes on as it was. Nothing runs before a button is pressed or after its file is saved.
const Saving = (() => {
  const VIDEO_S = 20, VIDEO_W = 1080, STILL_W = 4000, GROUND = '#0b0b0d';
  const TYPES = ['video/mp4;codecs=avc1.640033', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
  const videoType = () => { try { return (window.MediaRecorder && HTMLCanvasElement.prototype.captureStream && TYPES.find(t => MediaRecorder.isTypeSupported(t))) || null; } catch { return null; } };
  // P, a piece: { html (the artwork), id (its token; none for a seed that is no token), seed, first (its family's first
  // seed), i (its place), n (the family's size) }, and for the still and the video also, where the page has them: view (more
  // settings of the piece as it is on show, "&hour=21"), t (the moment of its flow on show, where the video sets out).
  // On the vigil page a seed is whatever was typed, so it is written as an address writes it (a seed code stays as it is).
  const params = P => `embed=1&pad=0&seed=${encodeURIComponent(P.seed)}` + (P.n > 1 ? `&family=${encodeURIComponent(P.first)}&fi=${P.i}&fn=${P.n}` : '');
  const stem = P => P.id != null ? `vigil-${P.id}-${P.seed}` : `vigil-${P.seed}`;   // a file's name, without its ending
  const inScript = v => JSON.stringify(v).replace(/</g, '\\u003c');   // a text as a string in a page's script
  const down = (blob, name) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  };
  // the live piece: the artwork, told its settings as the renderer tells it, on the renderer's ground
  const live = P => down(new Blob([P.html
    .replace('<head>', () => `<head><script>window.__vigilParams = "${params(P)}"; addEventListener('DOMContentLoaded', () => { document.title = ${inScript(P.id != null ? `Vigil #${P.id}` : `vigil ${P.seed}`)}; });<\/script>`)
    .replace('</head>', () => `<style>html, html.embed, html.embed body { background: ${GROUND}; }</style></head>`)], { type: 'text/html' }), `${stem(P)}.html`);

  // The helper, in the work frame. It is asked once, { vigilSave: { still: <width> } } or { vigilSave: { video: <type>,
  // ms, t } }, and answers { vigilSaved: { blob, t, h } } or { vigilSaved: { error } }. The flow is first taken 10 seconds in,
  // as the artwork's own stills are (at the start the pebbles stand in the columns they set out from), or to the moment t
  // if that is later: the piece is loaded again by a still's name, which carries the moment, and keeps its family.
  const helper = () => addEventListener('message', async e => {
    const o = e.data && e.data.vigilSave; if (!o) return;
    const say = m => parent.postMessage({ vigilSaved: m }, '*');
    try {
      const L = window.__lab, cv = document.getElementById('cv');
      const t0 = Math.max(+o.t || 0, 10 * L.speed);
      if (L.T < t0) L.loadFrom(`vigil-gravel-${L.seed}-${t0.toFixed(3)}s`);
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));   // (drawn at that moment)
      const tag = { t: +L.T.toFixed(3), h: +L.hour.toFixed(3) };
      if (o.still) {
        const out = await L.R.exportPNG(L.ST, o.still);
        say({ blob: await L.tagPNG(out.blob, JSON.stringify({ seed: L.seed, ...tag })), ...tag });
      } else {
        const rec = new MediaRecorder(cv.captureStream(30), { mimeType: o.video, videoBitsPerSecond: Math.min(24e6, cv.width * cv.height * 14) });
        const parts = [];
        rec.ondataavailable = d => parts.push(d.data);
        rec.onerror = () => say({ error: '录制已中断' });
        rec.onstop = () => say({ blob: new Blob(parts, { type: rec.mimeType }), ...tag });
        rec.start(); setTimeout(() => { if (rec.state !== 'inactive') rec.stop(); }, o.ms);
      }
    } catch (err) { say({ error: String((err && err.message) || err) }); }
  });

  let job = null;   // the file being made: { f: its frame, end }
  const stop = () => { if (job) job.end(null); };
  // a still or a video of P, from a work frame inside `host` (the open dialog); null if it was stopped or couldn't be made
  const make = (P, ask, host, ms) => new Promise(res => {
    stop();
    const f = document.createElement('iframe');
    f.sandbox = 'allow-scripts'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true');
    Object.assign(f.style, { position: 'fixed', left: '0', top: '0', width: '8px', height: '8px', border: '0', opacity: '0.01', pointerEvents: 'none', zIndex: '-1' });
    f.srcdoc = P.html.replace('<head>', () => `<head><script>window.__vigilParams = "${params(P)}${P.view || ''}&res=${VIDEO_W}";<\/script><script>(${helper})()<\/script>`);
    let asked = false;
    const heard = e => {
      if (e.source !== f.contentWindow || !e.data) return;
      if (e.data.vigil && !asked) { asked = true; f.contentWindow.postMessage({ vigilSave: ask }, '*'); }   // (it has drawn)
      else if (e.data.vigilSaved) me.end(e.data.vigilSaved.blob ? e.data.vigilSaved : (console.error('vigil: not saved:', e.data.vigilSaved.error), null));
    };
    const me = job = { f, end(v) { if (job === me) job = null; clearTimeout(t); removeEventListener('message', heard); f.remove(); res(v); } };
    const t = setTimeout(() => me.end(null), ms);
    addEventListener('message', heard);
    host.append(f);
  });

  // The line of buttons, in `el` (a paragraph under the piece's links). get(): the piece on show, or null; host: the dialog
  // (or the page's body). A page with a still button of its own asks for the others only and leads them in after it
  // (kinds: ['video', 'live'], lead: ' · '); cls: a class for the buttons.
  // Returns { reset }: called when another piece comes on show or the box closes, it stops the file being made.
  function bar(el, { get, host, kinds = ['still', 'video', 'live'], lead = '', cls = '' }) {
    const type = videoType(), b = {}, text = { still: '保存静帧', video: '录制视频', live: '独立网页' };
    const title = {
      still: '保存 PNG 静帧，目标宽度为 4000 像素。',
      video: type ? `录制 ${VIDEO_S} 秒的 ${/mp4/.test(type) ? 'MP4' : 'WebM'} 视频，目标宽度为 1080 像素。` : '',
      live: '保存为独立 HTML 文件（约 180 KB），离线打开即可观看实时画面。',
    };
    el.append(lead);
    for (const k of kinds.filter(k => k !== 'video' || type)) {
      b[k] = Object.assign(document.createElement('button'), { type: 'button', className: cls, textContent: text[k], title: title[k] });
      if (el.childNodes.length > 1) el.append(' · ');
      el.append(b[k]);
    }
    let turn = 0, tick = 0;
    const idle = () => { clearInterval(tick); for (const k in b) { b[k].disabled = false; b[k].textContent = text[k]; } };
    const reset = () => { turn++; stop(); idle(); };
    const run = async k => {
      const P = get(); if (!P || !P.html) return;
      if (k === 'live') { live(P); return; }
      const mine = ++turn;
      for (const x in b) b[x].disabled = true;
      let made;
      if (k === 'still') {
        b.still.textContent = '绘制中…';
        made = await make(P, { still: STILL_W }, host, 60000);
      } else {
        let left = VIDEO_S;
        const show = () => { b.video.textContent = left > 0 ? `录制中 · 剩余 ${left} 秒` : '保存中…'; };
        show(); tick = setInterval(() => { left--; show(); if (left <= 0) clearInterval(tick); }, 1000);
        made = await make(P, { video: type, ms: VIDEO_S * 1000, t: P.t }, host, VIDEO_S * 1000 + 40000);
      }
      if (mine !== turn) return;   // (another piece came on show meanwhile)
      idle();
      if (!made) return;
      if (k === 'still') down(made.blob, `vigil-gravel-${P.seed}-${made.t.toFixed(1)}s-${made.h.toFixed(2)}h.png`);
      else down(made.blob, `${stem(P)}.${/mp4/.test(made.blob.type) ? 'mp4' : 'webm'}`);
    };
    el.addEventListener('click', e => { const k = Object.keys(b).find(k => b[k] === e.target); if (k && !b[k].disabled) run(k); });
    return { reset };
  }
  return { bar };
})();
