import {
  h, useState, useLayoutEffect, useRef, Button, Slider, Checkbox, SegmentedControl,
  Play, Pause, RotateCcw, ChevronLeft, ChevronRight,
} from '../../../../site/runtime/material-shell.js';
import {
  animatedSvg, staticSvg, stepSvg, stepTimes, durationOf, stepCaption,
} from '../vendor/@johnmorrisdotca/kamon-crests@1.17.0/dist/animate.js';
import { termName } from '../vendor/@johnmorrisdotca/kamon-crests@1.17.0/dist/parts.js';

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

const speeds = ['0.5', '1', '2'].map(value => ({ value, label: value + '×' }));

function player(model, canvas, onStep, onPlay) {
  const times = stepTimes(model);
  const duration = durationOf(model);
  let elapsed = 0;
  let index = 0;
  let frame;
  let animations = [];
  let speed = 1;

  function pause() {
    cancelAnimationFrame(frame);
    animations.forEach(a => a.pause());
    onPlay(false);
  }

  function seek(i) {
    pause();
    animations = [];
    index = i;
    elapsed = times[i + 1] ?? duration;
    canvas.innerHTML = stepSvg(model, i);
    onStep(i);
  }

  function play(restart = false) {
    if (restart) cancelAnimationFrame(frame);
    if (restart || elapsed >= duration) {
      elapsed = 0;
      index = 0;
      onStep(index);
    }
    if (reduced.matches) {
      animations = [];
      canvas.innerHTML = stepSvg(model, index);
    } else {
      canvas.innerHTML = animatedSvg(model, { id: 'kamon' });
      animations = canvas.getAnimations({ subtree: true });
      for (const a of animations) {
        a.currentTime = elapsed * 1000;
        a.playbackRate = speed;
      }
    }
    onPlay(true);
    let previous = performance.now();
    function tick(now) {
      elapsed += (now - previous) * speed / 1000;
      previous = now;
      if (elapsed >= duration) return seek(times.length - 1);
      if (times[index + 1] <= elapsed) {
        while (times[index + 1] <= elapsed) index++;
        onStep(index);
        if (!animations.length) canvas.innerHTML = stepSvg(model, index);
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }

  return {
    pause, seek, play,
    rate(value) {
      speed = value;
      animations.forEach(a => { a.playbackRate = value; });
    },
  };
}

export function Construction({ model, title, tutorial, builder, details, compare }) {
  const canvas = useRef();
  const engine = useRef();
  const last = model.steps.length - 1;
  const [index, setIndex] = useState(tutorial ? 16 : last);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState('1');
  useLayoutEffect(() => {
    if (last < 0) {
      canvas.current.innerHTML = staticSvg(model);
      return;
    }
    const control = player(model, canvas.current, setIndex, setPlaying);
    engine.current = control;
    control.rate(+speed);
    control.seek(tutorial ? 16 : last);
    const hide = () => { if (document.hidden) control.pause(); };
    document.addEventListener('visibilitychange', hide);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      control.pause();
    };
  }, [model, tutorial, last]);

  const step = model.steps[index];
  const finished = index === last && !playing;
  const instruction = tutorial && index === 16
    ? '沿辅助圆取弧，连接巴纹的圆头和尾尖。再向前一步，观察哪些弧线被加粗。'
    : finished ? '拖动滑杆回看每一步，或从头播放整枚家纹的画法。'
    : step && translate(stepCaption(step, model, 'zh-Hans'));

  return h('div', { className: 'workbench' },
    h('div', { className: 'drawing', role: 'img', 'aria-label': title, ref: canvas }),
    h('div', { className: 'tools' }, builder,
      step ? h('div', { className: 'controls' },
        h('div', { className: 'material-toolbar' },
          h('h2', {}, finished ? '完整纹样' : operations[step.op]),
          h('small', { id: 'number' }, '第 ' + (index + 1) + ' 步，共 ' + (last + 1) + ' 步')),
        h('p', { className: 'instruction' }, instruction),
        h(Slider, { label: '作图进度', min: 1, max: last + 1, value: index + 1, showValue: false,
          onValueChange: n => engine.current.seek(n - 1) }),
        h('div', { className: 'transport' },
          h(Button, { variant: 'secondary', size: 'sm', title: '从头画', 'aria-label': '从头画', onClick: () => engine.current.play(true) }, h(RotateCcw), h('span', { className: 'restart-label' }, '从头画')),
          h(Button, { variant: 'secondary', size: 'sm', title: '上一步', 'aria-label': '上一步', disabled: index === 0, onClick: () => engine.current.seek(index - 1) }, h(ChevronLeft)),
          h(Button, { size: 'sm', onClick: () => playing ? engine.current.pause() : engine.current.play() },
            h(playing ? Pause : Play), playing ? '暂停' : '播放'),
          h(Button, { variant: 'secondary', size: 'sm', title: '下一步', 'aria-label': '下一步', disabled: index === last, onClick: () => engine.current.seek(index + 1) }, h(ChevronRight)),
          h(Button, { variant: 'secondary', size: 'sm', disabled: finished, onClick: () => engine.current.seek(last) }, '成纹')),
        h('div', { className: 'material-toolbar' }, h('span', {}, '播放速度'),
          h(SegmentedControl, { label: '播放速度', options: speeds, value: speed,
            onValueChange: value => { setSpeed(value); engine.current.rate(+value); } })))
        : h('div', { className: 'material-toolbar' }, h('p', {}, '原作仅提供成纹，暂无作图步骤。'),
          h(Button, { variant: 'secondary', size: 'sm', onClick: compare }, '对照轮廓')),
      details));
}

export function Comparison({ model, title, details }) {
  const [guides, setGuides] = useState(true);
  const [position, setPosition] = useState(50);
  const canvas = useRef();
  const visible = guides && model.guides.length > 0;
  useLayoutEffect(() => {
    const node = canvas.current;
    node.innerHTML = staticSvg(model) + staticSvg(model, { guides: visible, fill: false });
    if (!visible) return;
    const outline = node.lastElementChild;
    for (const guide of model.guides) {
      if (!guide.at) continue;
      const dot = document.createElementNS(outline.namespaceURI, 'circle');
      dot.setAttribute('cx', guide.at[0]);
      dot.setAttribute('cy', guide.at[1]);
      dot.setAttribute('r', 1);
      outline.append(dot);
    }
  }, [model, visible]);

  function drag(e) {
    const bounds = canvas.current.getBoundingClientRect();
    setPosition(Math.max(0, Math.min(100, Math.round((e.clientX - bounds.left) * 100 / bounds.width))));
  }

  return h('div', { className: 'workbench' },
    h('div', { className: 'drawing split', role: 'img', 'aria-label': title, style: { '--split': position + '%' },
      onPointerDown: e => { e.currentTarget.setPointerCapture(e.pointerId); drag(e); },
      onPointerMove: e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) drag(e); } },
      h('div', { className: 'layers', ref: canvas }),
      h('span', { className: 'divider' }, h(ChevronLeft), h(ChevronRight))),
    h('div', { className: 'tools' },
      h('h2', {}, '底稿与成纹'),
      h('p', {}, visible ? '左右拖动分界线，沿着左侧的绿色辅助线查看圆弧与成纹的交点。' : '左右拖动分界线，对照左侧轮廓与右侧成纹。'),
      h(Slider, { label: '底稿覆盖比例', value: position, min: 0, max: 100, showValue: true, format: v => v + '%', onValueChange: setPosition }),
      h('div', { className: 'presets' }, ['只看底稿', '对半', '只看成纹'].map((name, i) =>
        h(Button, { key: name, size: 'sm', variant: position === 100 - i * 50 ? 'primary' : 'secondary', onClick: () => setPosition(100 - i * 50) }, name))),
      model.guides.length > 0 && h(Checkbox, { label: '显示辅助线与圆心', checked: guides, onCheckedChange: setGuides }),
      details));
}
