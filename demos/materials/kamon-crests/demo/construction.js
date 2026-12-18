import {
  h, useState, useLayoutEffect, useRef, Button, Slider, Checkbox, SegmentedControl,
  Play, Pause, RotateCcw, ChevronLeft, ChevronRight,
} from '../../../../site/runtime/material-shell.js';
import {
  animatedSvg, staticSvg, stepSvg, stepTimes, durationOf,
} from '../vendor/@johnmorrisdotca/kamon-crests@1.17.0/dist/animate.js';
import { termName } from '../vendor/@johnmorrisdotca/kamon-crests@1.17.0/dist/parts.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const translations = {
  Palm: '棕榈', 'Daikon radish': '萝卜', Bamboo: '竹', Eggplant: '茄子', 'Banana leaf': '芭蕉',
  'Spiny lobster': '伊势虾', Hawk: '鹰', Perch: '鹰架', Swallow: '燕', Dove: '鸽', Bulbul: '鹎',
  Phoenix: '凤凰', Dragon: '龙', 'Mount Fuji': '富士', 'Court cap': '乌帽子', Helmet: '兜',
  'War fan': '军配', Spear: '枪', 'Woven-ribbon pattern': '浮线绫', 'Hiragana i': '平假名「い」',
};
const translate = text => text.replace(/[A-Za-z]+(?:[ -][A-Za-z]+)*/g, word => translations[word] ?? word);
export const term = id => translate(termName(id, 'zh-Hans'));

const operations = {
  centres: '定圆心', guide: '绘辅助线', mark: '截等分点', trace: '取弧描边', white: '留白分隔',
  thicken: '加粗轮廓', draw: '填实墨色', turn: '对称布列', fade: '收起底稿',
};

const speeds = ['0.5', '1', '2'].map(value => ({ value, label: value + '×' }));

function isCentredLine(guide) {
  const [x = 0, y = 0, dx = 0, dy = 0] = (guide?.d.match(/-?[\d.]+/g) ?? []).map(Number);
  const across = /h/.test(guide?.d ?? '') ? [dx, 0] : /v/.test(guide?.d ?? '') ? [0, dx] : [dx, dy];
  return Math.abs((x - 100) * across[1] - (y - 100) * across[0]) < 0.05 * Math.hypot(across[0], across[1]);
}

function captionOf(step, model) {
  if (!step) return '';
  if (step.place !== undefined) {
    return `第 ${step.place[0]}/${step.place[1]} 位（顺时针）：` + captionOf({ ...step, place: undefined }, model);
  }
  if (step.op === 'centres') {
    const width = model.guides[step.guides[0]]?.width;
    if (width === undefined) return '点定圆规落针基准圆心。';
    return step.guides.length === 1
      ? `点定 ${width} 号跨距的圆心，备作圆规落针基准。`
      : `依次点定 ${width} 号跨距的各处圆心，备作圆规落针基准。`;
  }
  if (step.op === 'mark') {
    const width = model.guides[step.guide]?.width;
    return width === undefined
      ? '保持圆规跨距不变，自正上方顺时针沿圆周截取六个等分角点。'
      : `保持圆规 ${width} 号跨距不变，自正上方顺时针沿圆周截取六个等分角点。`;
  }
  if (step.op === 'guide') {
    const guide = model.guides[step.guide];
    if (guide?.type !== 'circle') {
      return isCentredLine(guide)
        ? '以直尺过圆心拉出径向基准线，贯穿外圆两端。'
        : '以直尺自上而下依次拉出平行基准线，界定横竖比例。';
    }
    if (guide.width === undefined) return '以圆规绘出辅助圆，定出基本轮廓边界。';
    if (guide.gap === true) return `圆规取 ${guide.width} 号跨距落针对应圆心，绘出穿插留隙圆，标出交叠退让的空白。`;
    return `圆规取 ${guide.width} 号跨距，落针于标有 ${guide.width} 的圆心，绘出辅助圆。`;
  }
  if (step.op === 'trace') {
    const part = term(model.shapes[step.shapes[0]]?.part ?? '');
    return part ? `沿辅助圆与基准线切取所需弧段，勾出「${part}」的细线轮廓。` : '沿辅助圆与基准线切取所需弧段，勾出细线轮廓。';
  }
  if (step.op === 'white') return '顺势一笔划出留白细线，清晰分隔相邻墨面。';
  if (step.op === 'thicken') return '加粗已取定的轮廓边界，确立主线条的转折与留白张力。';
  if (step.op === 'fade') return '擦去全部辅助圆与基准线，呈现完整家纹成纹。';
  if (step.op === 'turn') {
    const mirrored = step.shapes.every(i => model.shapes[i]?.flip === true && model.shapes[i].turn === 0);
    return mirrored
      ? '沿中轴在另一侧依同样尺规法对称构图并填实墨色。'
      : '按顺时针等分角度，将其余各位置的单元依次构图并填墨成纹。';
  }
  const part = term(step.part ?? '');
  return part ? `为「${part}」轮廓内填实墨色，确立清晰剪影。` : '为轮廓内填实墨色，确立清晰剪影。';
}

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
    ? '沿既有辅助圆切取弧段，将饱满的巴头经肩弧顺接至内圆边，尾尖则随内侧辅助圆收窄。步进至下一步可见轮廓加重，随后填墨并按三分之一周旋布成三巴。'
    : finished ? '拖动进度滑杆可回溯任意尺规节点，或点击「重绘」从第一笔完整观摩作图工序。'
    : captionOf(step, model);

  return h('div', { className: 'workbench' },
    h('div', { className: 'drawing', role: 'img', 'aria-label': title, ref: canvas }),
    h('div', { className: 'tools' }, builder,
      step ? h('div', { className: 'controls' },
        h('div', { className: 'material-toolbar' },
          h('h2', {}, finished ? '成纹总览' : operations[step.op]),
          h('small', { id: 'number' }, '第 ' + (index + 1) + ' / ' + (last + 1) + ' 步')),
        h('p', { className: 'instruction' }, instruction),
        h(Slider, { label: '尺规进度', min: 1, max: last + 1, value: index + 1, showValue: false,
          onValueChange: n => engine.current.seek(n - 1) }),
        h('div', { className: 'transport' },
          h(Button, { variant: 'secondary', size: 'sm', title: '从第一笔重绘', 'aria-label': '从第一笔重绘', onClick: () => engine.current.play(true) }, h(RotateCcw), h('span', { className: 'restart-label' }, '重绘')),
          h(Button, { variant: 'secondary', size: 'sm', title: '上一步', 'aria-label': '上一步', disabled: index === 0, onClick: () => engine.current.seek(index - 1) }, h(ChevronLeft)),
          h(Button, { size: 'sm', onClick: () => playing ? engine.current.pause() : engine.current.play() },
            h(playing ? Pause : Play), playing ? '暂停' : '播放'),
          h(Button, { variant: 'secondary', size: 'sm', title: '下一步', 'aria-label': '下一步', disabled: index === last, onClick: () => engine.current.seek(index + 1) }, h(ChevronRight)),
          h(Button, { variant: 'secondary', size: 'sm', disabled: finished, onClick: () => engine.current.seek(last) }, '成纹')),
        h('div', { className: 'material-toolbar' }, h('span', {}, '演进倍速'),
          h(SegmentedControl, { label: '演进倍速', options: speeds, value: speed,
            onValueChange: value => { setSpeed(value); engine.current.rate(+value); } })))
        : h('div', { className: 'material-toolbar' }, h('p', {}, '此纹样当前仅收录静态成纹，暂未提供逐步尺规数据。'),
          h(Button, { variant: 'secondary', size: 'sm', onClick: compare }, '切换结构对照')),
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
      h('h2', {}, '底稿与成纹对照'),
      h('p', {}, visible ? '左右拖动分界线，可沿左侧辅助圆与圆心标点，核对每一段切弧如何落成右侧墨色成纹。' : '左右拖动分界线，在同一坐标系下比对左侧纯线轮廓与右侧墨色成纹的边界与留白。'),
      h(Slider, { label: '底稿覆盖比例', value: position, min: 0, max: 100, showValue: true, format: v => v + '%', onValueChange: setPosition }),
      h('div', { className: 'presets' }, ['纯底稿', '对半对照', '纯成纹'].map((name, i) =>
        h(Button, { key: name, size: 'sm', variant: position === 100 - i * 50 ? 'primary' : 'secondary', onClick: () => setPosition(100 - i * 50) }, name))),
      model.guides.length > 0 && h(Checkbox, { label: '显示辅助圆与圆心标点', checked: guides, onCheckedChange: setGuides }),
      details));
}
