import { createScene } from './world.js';

import { recipe, edits } from './recipes.js';
const url = new URLSearchParams(location.search);
const look = url.get('look') || 'rays';

const cfg = recipe(look, {
  ...edits[url.get('edit')],
  ...(url.has('composition') && { composition: url.get('composition') }),
});
for (const [k, v] of url)
  if (Object.hasOwn(cfg, k) && k !== 'pointer') {
    cfg[k] =
      typeof cfg[k] === 'number' ? Number(v) : typeof cfg[k] === 'boolean' ? v === '1' || v === 'true' : v;
  }
const draw = createScene(document.querySelector('canvas'), look);
let time = Number(url.get('t')) || 0;
let raf = 0,
  start;
function render() {
  draw(time, cfg);
}
function play(now) {
  time = (now - start) / 1000;
  render();
  raf = requestAnimationFrame(play);
}
function setTime(seconds) {
  time = seconds;
  start = performance.now() - time * 1000;
  render();
}
function setPlaying(on) {
  if (on === Boolean(raf)) return;
  if (on) {
    start = performance.now() - time * 1000;
    raf = requestAnimationFrame(play);
  } else {
    cancelAnimationFrame(raf);
    raf = 0;
  }
}
function setConfig(patch) {
  Object.assign(cfg, patch);
  if (!raf) render();
}
window.__remake = { setConfig, setTime, setPlaying, cfg };
window.addEventListener('resize', render);
render();
setPlaying(url.get('paused') !== '1');
