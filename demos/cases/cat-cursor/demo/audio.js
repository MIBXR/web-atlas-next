// Web Audio sound engine: loads all 43 extracted MP3 files from assets/sound/ on demand,
// manages seamless loop regions (purr, sleep, roll, pant, nibble, munch), per-species voices,
// coat-based pitch shifts, mute persistence, and background tab suspension.

const STORAGE_KEY = 'cat-cursor-sound';

export const SHARED_SOUNDS = ['pat', 'pats', 'rub', 'drop', 'fall', 'roll'];

export const LOOPS = {
  roll: [0.1, 0.46],
  purr: [0.1, 8.03263],
  sleep: [0.1, 5.37363],
  pant: [0.1, 2.02249],
  dogsleep: [0.1, 5.93],
  hamsleep: [0.1, 4.25333],
  nibble: [0.1, 2.071],
  munch: [0.1, 2.27601],
  rabbitsleep: [0.1, 3.47172],
};

export const VOICES = {
  cat: { loud: ['meow1', 'meow2', 'meow3', 'meow4'], soft: ['mew1', 'mew2'], happy: 'purr', sleep: 'sleep' },
  dog: { loud: ['bark1', 'bark2', 'bark3', 'bark4'], soft: ['boof1', 'boof2'], happy: 'pant', sleep: 'dogsleep', again: 0.36 },
  hamster: { loud: ['squeak1', 'squeak2', 'squeak3', 'squeak4'], soft: ['peep1', 'peep2'], happy: 'nibble', sleep: 'hamsleep', again: 0.3 },
  pug: { loud: ['arf1', 'arf2', 'arf3'], soft: ['boof1', 'boof2'], happy: 'pant', sleep: 'dogsleep', again: 0.36 },
  dachshund: { loud: ['ruff1', 'ruff2', 'ruff3'], soft: ['boof1', 'boof2'], happy: 'pant', sleep: 'dogsleep', again: 0.36 },
  rabbit: { loud: ['thump1', 'thump2', 'thump3'], soft: ['thumplow1', 'thumplow2'], happy: 'munch', sleep: 'rabbitsleep', wait: 0.1, again: 0.36 },
};

export function createAudio({ CatRig, getKind, buttonEl }) {
  const buffers = {};
  const inflight = {};
  const loops = {};
  const lastPlayed = {};
  let enabled = true;
  let ctx = null;
  let master = null;
  let sleepSince = -1e9;
  let fallSource = null;
  let voiceIdx = 0;

  try {
    enabled = localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {}

  const voiceProfile = () => VOICES[CatRig.animal] || VOICES[getKind()] || VOICES.cat;
  const pitchRate = () => (CatRig.coat === 'orange' ? 0.88 : CatRig.coat === 'black' ? 1.06 : 1);

  function loadClip(name) {
    if (!ctx || buffers[name]) return Promise.resolve(buffers[name] || null);
    if (inflight[name]) return inflight[name];
    inflight[name] = fetch(`assets/sound/${name}.mp3`)
      .then(res => (res.ok ? res.arrayBuffer() : null))
      .then(arr => (arr && ctx ? ctx.decodeAudioData(arr) : null))
      .then(buf => {
        if (buf) buffers[name] = buf;
        return buf;
      })
      .catch(() => null);
    return inflight[name];
  }

  function warmActiveSpecies() {
    if (!ctx) return;
    const v = voiceProfile();
    for (const k of [...SHARED_SOUNDS, ...v.loud, ...v.soft, v.happy, v.sleep]) loadClip(k);
  }

  function unlock() {
    if (!enabled || document.hidden) return;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.connect(ctx.destination);
      warmActiveSpecies();
    }
    if (ctx.state !== 'running') {
      const p = ctx.resume();
      if (p) p.catch(() => {});
    }
  }

  const canPlay = name => enabled && ctx && ctx.state === 'running' && !document.hidden && buffers[name];

  function makeNode(name, rate, gainVal) {
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    src.buffer = buffers[name];
    src.playbackRate.value = rate;
    gain.gain.value = gainVal;
    src.connect(gain);
    gain.connect(master);
    return { s: src, g: gain };
  }

  function playOneShot(name, opts = {}) {
    if (!enabled || document.hidden) return null;
    if (!ctx) unlock();
    if (!buffers[name]) {
      const requestedAt = performance.now();
      loadClip(name).then(buf => {
        if (buf && performance.now() - requestedAt < 300) playOneShot(name, opts);
      });
      return null;
    }
    if (!canPlay(name)) return null;
    const now = ctx.currentTime;
    const group = opts.group || name;
    if (now - (lastPlayed[group] == null ? -9 : lastPlayed[group]) < (opts.gap || 0.04)) return null;
    lastPlayed[group] = now;
    const vary = opts.vary == null ? 0.1 : opts.vary;
    const node = makeNode(name, (opts.rate || 1) * (1 + (Math.random() - 0.5) * vary), opts.gain || 1);
    node.s.start();
    return node;
  }

  function setLoop(name, active, opts = {}) {
    const cur = loops[name];
    if (active && !cur) {
      if (!buffers[name]) { loadClip(name); return; }
      if (!canPlay(name)) return;
      const node = makeNode(name, opts.rate || 1, 0);
      const [start, dur] = LOOPS[name];
      const now = ctx.currentTime;
      node.s.loop = true;
      node.s.loopStart = start;
      node.s.loopEnd = start + dur;
      node.g.gain.setValueAtTime(1e-4, now);
      node.g.gain.linearRampToValueAtTime(opts.gain || 1, now + (opts.fade || 0.2));
      node.s.start(now, start);
      loops[name] = node;
    } else if (!active && cur) {
      const now = ctx.currentTime;
      const out = opts.out || 0.2;
      cur.g.gain.cancelScheduledValues(now);
      cur.g.gain.setTargetAtTime(0, now, out / 3);
      cur.s.stop(now + out * 2);
      delete loops[name];
    }
  }

  function stopAll() {
    for (const key in loops) setLoop(key, false, { out: 0.05 });
    if (fallSource) {
      try { fallSource.s.stop(); } catch {}
      fallSource = null;
    }
  }

  function triggerVocal(loud) {
    const v = voiceProfile();
    const list = v.loud;
    const clip = loud > 0.5
      ? list[(voiceIdx = (voiceIdx + 1 + Math.floor(Math.random() * 2)) % list.length)]
      : v.soft[Math.floor(Math.random() * v.soft.length)];
    if (!playOneShot(clip, { rate: pitchRate(), gap: loud > 0.5 ? 0.7 : 0.35, group: 'meow' }) || !v.again) return;
    const echo = list[(voiceIdx + 1) % list.length];
    const animal = CatRig.animal;
    if (loud > 0.5) {
      setTimeout(() => {
        if (CatRig.animal === animal) playOneShot(echo, { gain: 0.8 });
      }, v.again * 1000);
    }
  }

  function meow(loud) {
    const delay = voiceProfile().wait;
    if (delay) setTimeout(() => triggerVocal(loud), delay * 1000);
    else triggerVocal(loud);
  }

  function paw(side) {
    playOneShot(side === 'both' ? 'pats' : 'pat', { vary: 0.16 });
  }

  function change(state, prev) {
    if (state === 'stretch') playOneShot('rub');
    else if (prev === 'stretch' && state !== 'spinFall') playOneShot('drop');
    if (state === 'spinFall') fallSource = playOneShot('fall', { vary: 0 });
    else if (prev === 'spinFall') fallSource = null;
    if (state === 'sleep') sleepSince = performance.now();
  }

  function frame(state) {
    if (!ctx) return;
    const v = voiceProfile();
    setLoop(v.happy, state === 'purr360', { rate: pitchRate(), fade: 0.35, out: 0.6 });
    setLoop('roll', state === 'roll', { fade: 0.08, out: 0.12 });
    setLoop(v.sleep, state === 'sleep' && performance.now() - sleepSince < 14000, { rate: pitchRate(), fade: 1.2, out: 1.6 });
  }

  function swap() {
    for (const sp in VOICES) {
      for (const slot of ['happy', 'sleep']) {
        const key = VOICES[sp][slot];
        if (key !== voiceProfile()[slot]) setLoop(key, false, { out: 0.15 });
      }
    }
    warmActiveSpecies();
  }

  function syncButton() {
    buttonEl.setAttribute('aria-pressed', String(enabled));
    buttonEl.title = enabled ? 'Sound on' : 'Sound off';
  }

  buttonEl.addEventListener('click', () => {
    enabled = !enabled;
    syncButton();
    try { localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off'); } catch {}
    if (enabled) unlock();
    else stopAll();
  });

  for (const ev of ['pointerdown', 'pointerup', 'keydown', 'touchend']) {
    addEventListener(ev, unlock, { capture: true, passive: true });
  }
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) { stopAll(); ctx.suspend(); }
    else if (enabled) unlock();
  });

  syncButton();
  return { meow, paw, change, frame, swap };
}
