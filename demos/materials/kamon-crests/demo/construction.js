import {
  animatedSvg, staticSvg, stepSvg, stepTimes, durationOf, stepCaption,
} from '../vendor/@johnmorrisdotca/kamon-crests@1.17.0/dist/animate.js';
import { termName } from '../vendor/@johnmorrisdotca/kamon-crests@1.17.0/dist/parts.js';

const $ = id => document.getElementById(id);
const drawing = $('drawing');
const progress = $('progress');
const position = $('position');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const translations = {
  Palm: '棕榈', 'Daikon radish': '萝卜', Bamboo: '竹', Eggplant: '茄子', 'Banana leaf': '芭蕉叶',
  'Spiny lobster': '龙虾', Hawk: '鹰', Perch: '鹰架', Swallow: '燕', Dove: '鸽', Bulbul: '鹎',
  Phoenix: '凤凰', Dragon: '龙', 'Mount Fuji': '富士山', 'Court cap': '乌帽子', Helmet: '头盔',
  'War fan': '军扇', Spear: '长矛', 'Woven-ribbon pattern': '编带纹', 'Hiragana i': '平假名「い」',
  'Rule the white line in one stroke': '一笔划出留白线',
};
const translate = text => text.replace(/[A-Za-z]+(?:[ -][A-Za-z]+)*/g, word => translations[word] ?? word);
export const term = id => translate(termName(id, 'zh-Hans'));

const operations = {
  centres: '标出圆心', guide: '画辅助线', mark: '截取角点', trace: '描出轮廓', white: '留白',
  thicken: '加重轮廓', draw: '上墨', turn: '重复排列', fade: '收起辅助线',
};
let model;
let times;
let duration;
let index;
let speed = 1;
let frame;
let elapsed;
let playhead;
let animations = [];
let firstTomoe;

function describe(i) {
  index = i;
  const step = model.steps[i];
  const label = firstTomoe && i === 16
    ? '沿辅助圆取弧，连接巴纹的圆头和尾尖。再向前一步，观察哪些弧线被加粗。'
    : translate(stepCaption(step, model, 'zh-Hans'));
  $('action').textContent = operations[step.op];
  $('instruction').textContent = label;
  $('number').textContent = '第 ' + (i + 1) + ' 步，共 ' + model.steps.length + ' 步';
  progress.value = i + 1;
  progress.setAttribute('aria-valuetext', $('number').textContent + '，' + label);
  $('finish').disabled = i === model.steps.length - 1;
  $('previous').disabled = i === 0;
  $('next').disabled = i === model.steps.length - 1;
}

export function stop() {
  cancelAnimationFrame(frame);
  frame = 0;
  animations.forEach(a => a.pause());
  $('toggle').textContent = '播放';
}

function still(i) {
  stop();
  animations = [];
  describe(i);
  elapsed = times[i + 1] ?? duration;
  drawing.innerHTML = stepSvg(model, i);
}

function advance(now) {
  elapsed += (now - playhead) * speed / 1000;
  playhead = now;
  if (elapsed >= duration) {
    still(times.length - 1);
    return;
  }
  let i = index;
  while (times[i + 1] <= elapsed) i++;
  if (index !== i) {
    describe(i);
    if (!animations.length) drawing.innerHTML = stepSvg(model, i);
  }
  frame = requestAnimationFrame(advance);
}

function play(fromStart = false) {
  stop();
  if (fromStart || elapsed >= duration) elapsed = 0;
  if (elapsed === 0) describe(0);
  if (!reduced.matches) {
    drawing.innerHTML = animatedSvg(model, { id: 'kamon' });
    animations = drawing.getAnimations({ subtree: true });
    for (const a of animations) {
      a.currentTime = elapsed * 1000;
      a.playbackRate = speed;
    }
  } else {
    animations = [];
    drawing.innerHTML = stepSvg(model, index);
  }
  $('toggle').textContent = '暂停';
  playhead = performance.now();
  frame = requestAnimationFrame(advance);
}

$('restart').onclick = () => play(true);
$('finish').onclick = () => still(times.length - 1);
$('toggle').onclick = () => frame ? stop() : play();
$('previous').onclick = () => still(index - 1);
$('next').onclick = () => still(index + 1);
progress.oninput = () => still(+progress.value - 1);
$('speed').onclick = event => {
  if (!event.target.dataset.speed) return;
  speed = +event.target.dataset.speed;
  for (const b of $('speed').children) b.setAttribute('aria-pressed', b === event.target);
  animations.forEach(a => { a.playbackRate = speed; });
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden && frame) stop();
});

function split(value) {
  position.value = value;
  drawing.style.setProperty('--split', position.value + '%');
  for (const b of $('splits').children) b.setAttribute('aria-pressed', b.dataset.position === position.value);
}

function compare() {
  const guides = $('guides').checked && !!model.guides.length;
  const guideArt = staticSvg(model, { guides, fill: false });
  drawing.innerHTML = staticSvg(model) + guideArt + '<span id="divider"></span>';
  if (guides) {
    const svg = drawing.querySelector('svg:last-of-type');
    for (const g of model.guides) {
      if (!g.at) continue;
      const dot = document.createElementNS(svg.namespaceURI, 'circle');
      dot.setAttribute('cx', g.at[0]);
      dot.setAttribute('cy', g.at[1]);
      dot.setAttribute('r', 1);
      svg.append(dot);
    }
  }
  $('guide-toggle').hidden = !model.guides.length;
  $('hint').textContent = guides
    ? '左右拖动分界线。左侧的朱线是作图时的辅助线，圆点标出圆心。'
    : '左右拖动分界线，对照左侧轮廓与右侧成纹。';
  split(position.value);
}

function drag(event) {
  const bounds = drawing.querySelector('svg').getBoundingClientRect();
  split(Math.round((event.clientX - bounds.left) / bounds.width * 100));
}
drawing.onpointerdown = event => {
  if (!drawing.classList.contains('split')) return;
  drawing.setPointerCapture(event.pointerId);
  drag(event);
};
drawing.onpointermove = event => {
  if (drawing.hasPointerCapture(event.pointerId)) drag(event);
};
position.oninput = () => split(position.value);
$('splits').onclick = event => {
  if (event.target.dataset.position) split(event.target.dataset.position);
};
$('guides').onchange = compare;

export function showDrawing(source, mode, isTomoe) {
  stop();
  animations = [];
  const comparing = mode === 'compare';
  firstTomoe = isTomoe;
  model = source;
  drawing.classList.toggle('split', comparing);
  $('compare').hidden = !comparing;
  $('player').hidden = comparing || !source.steps.length;
  $('still').hidden = comparing || !!source.steps.length;
  if (comparing) {
    compare();
  } else if (source.steps.length) {
    times = stepTimes(model);
    duration = durationOf(model);
    progress.max = times.length;
    still(isTomoe ? 16 : times.length - 1);
    if (!isTomoe) {
      $('action').textContent = '完整纹样';
      $('instruction').textContent = '拖动滑杆查看各步底稿，或播放从定位到上墨的全过程。';
    }
  } else {
    drawing.innerHTML = staticSvg(source);
  }
}
