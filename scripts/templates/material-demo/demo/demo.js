import {
  h, Fragment, createRoot, useState, useEffect, useRef,
  SegmentedControl, Button, RotateCcw,
} from '../../../../site/runtime/material-shell.js';

const demos = [
  { value: 'preview', label: '预览' },
  { value: 'compare', label: '对照' },
];
const validIds = new Set(demos.map(item => item.value));

function readInitialDemo() {
  const param = new URLSearchParams(location.search).get('demo');
  return validIds.has(param) ? param : demos[0].value;
}

function App() {
  const [active, setActive] = useState(readInitialDemo);
  const current = useRef(active);
  const bridge = useRef(null);

  function selectDemo(id) {
    if (!validIds.has(id)) return false;
    current.current = id;
    setActive(id);
    bridge.current?.changed();
    return true;
  }

  useEffect(() => {
    const embed = window.AtlasEmbedDemo;
    bridge.current = embed?.connect({
      read: () => ({ id: current.current, href: embed.buildUrl(current.current) }),
      select: target => selectDemo(target.query?.demo ?? target.id),
    }) ?? null;

    const onPopState = () => selectDemo(readInitialDemo());
    if (!embed?.hosted) window.addEventListener('popstate', onPopState);
    window.AtlasMaterialLoading?.run();

    return () => {
      window.removeEventListener('popstate', onPopState);
      bridge.current?.dispose();
    };
  }, []);

  return h(Fragment, null,
    h('header', { className: 'material-toolbar' },
      h(SegmentedControl, {
        label: '样例切换',
        options: demos,
        value: active,
        onValueChange: selectDemo,
      }),
      h('div', { className: 'material-actions' },
        h(Button, {
          size: 'sm',
          variant: 'ghost',
          disabled: active === demos[0].value,
          onClick: () => selectDemo(demos[0].value),
        }, h(RotateCcw, { 'aria-hidden': true }), '重置'))),
    h('section', { className: 'stage', 'data-demo': active },
      h('h1', null, active === 'preview' ? '预览舞台' : '对照舞台'),
      h('p', { className: 'stage-note' }, active)));
}

createRoot(document.querySelector('main')).render(h(App));
