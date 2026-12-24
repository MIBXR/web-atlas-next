import { createScene } from './world.js';

const url = new URLSearchParams(location.search);
const look = url.get('look') || 'rays';
const sky = look === 'astralight';
const cfg = {
  word: sky ? 'Astralight' : 'Daylight',
  nav: !sky,
  line: 0.45,
  waves: 1,
  light: 1,
  ink: 1,
  quality: 'high',
  pointer: [0, 0],
  phase: '4',
  composition: 'original',
  angle: 0,
  pitch: 0,
  sun: -0.12,
  brush: 1.25,
};
for (const key of ['phase', 'composition', 'word']) if (url.has(key)) cfg[key] = url.get(key);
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
window.__remake = { setConfig, setTime, setPlaying };
window.addEventListener('resize', render);
render();
setPlaying(url.get('paused') !== '1');
