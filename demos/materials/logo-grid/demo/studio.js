import {
  h,
  createRoot,
  Button,
  Slider,
  Checkbox,
  Select,
  Dialog,
  DialogContent,
  ColorPicker,
  SearchField,
  SegmentedControl,
} from '../../../../site/runtime/material-shell.js';
import { grid, presets, generate } from './grids.js';
import { path, colorAt } from './geometry.js';
import { stage, shapeName } from './stage.js';
import { Studio, example, blank } from './model.js';
import { saveFile, output } from './export.js';
import { Deck, openDeck } from './deck.js';
const root = createRoot(document.querySelector('main')),
  storage = 'atlas-logo-grid:';
const saved = JSON.parse(localStorage.getItem(storage + 'draft') || 'null');
const m = new Studio(saved || example(), () => {
  root.render(h(Editor));
  m.render?.();
});
let starred = JSON.parse(localStorage.getItem(storage + 'stars') || '[]'),
  clip,
  noticeTimer,
  layer = 0,
  query = '',
  moving;
const compactQuery = window.matchMedia('(max-width: 760px)');
let compact = compactQuery.matches,
  sheetOpen = false,
  sheetFull = false,
  fabOpen = false,
  tray = null;
compactQuery.addEventListener('change', (e) => {
  compact = e.matches;
  fabOpen = false;
  tray = null;
  if (compact) sheetOpen = false;
  m.redraw();
});
let format = 'svg',
  size = 4096,
  withGrid = false,
  progress = null,
  notice = '',
  filename = '';
function notify(s) {
  notice = s;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => {
    notice = '';
    m.redraw();
  }, 3200);
  m.redraw();
}
m.save = () => {
  if (!m.timer) return;
  clearTimeout(m.timer);
  m.timer = null;
  try {
    localStorage.setItem(storage + 'draft', JSON.stringify(m.d));
  } catch {
    notify('浏览器存储空间不足，请下载设计文件');
  }
};
window.addEventListener('pagehide', m.save);
const icon = (name, size = 17) =>
  h(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.8,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': true,
    },
    ...(lucide.icons[name] || lucide.icons.Circle).map(([tag, attrs], key) => h(tag, { key, ...attrs }))
  );
const div = (cls, ...kids) => h('div', { className: cls }, ...kids);
const row = (...kids) => div('row', ...kids);
const btn = (name, fn, img, active = false, disabled = false, cls = '') =>
  h(
    Button,
    { variant: active ? 'primary' : 'secondary', size: 'sm', onClick: fn, disabled, className: cls },
    img && icon(img),
    name
  );
const ib = (name, img, fn, on = false, disabled = false) =>
  h(
    Button,
    {
      variant: on ? 'primary' : 'ghost',
      size: 'sm',
      'aria-label': name,
      title: name,
      onClick: fn,
      disabled,
      className: 'icon',
    },
    icon(img)
  );
const heading = (text, ...kids) => div('heading', h('strong', null, text), ...kids);
const options = (dict) => Object.entries(dict).map(([value, label]) => ({ value, label }));
const choice = (label, dict, value, fn) =>
  h(Select, { label, options: options(dict), value: String(value), onValueChange: fn });
const tabs = (label, dict, value, fn) =>
  h(SegmentedControl, { label, options: options(dict), value: String(value), onValueChange: fn });
const check = (label, value, fn) => h(Checkbox, { label, checked: !!value, onCheckedChange: fn });
const slide = (label, value, min, max, step, fn, unit = '') =>
  h(Slider, {
    label,
    min,
    max,
    step,
    value,
    showValue: true,
    onValueChange: fn,
    format: (v) => String(+v.toFixed(2)) + unit,
  });
function prop(obj, k, type = 'style') {
  return (v) =>
    m.change(
      type,
      () => {
        obj[k] = v;
        if (k === 'turn' && type === 'grid') {
          m.turnGrid = obj;
          clearTimeout(m.turnTimer);
          m.turnTimer = setTimeout(() => {
            m.turnGrid = null;
            m.render();
          }, 1100);
        }
      },
      typeof v === 'number' || Array.isArray(obj)
        ? [k, m.d.grids.indexOf(obj), m.selected].join('/')
        : null,
      Math.max(0, m.d.grids.indexOf(obj))
    );
}
const range = (obj, key, label, min, max, step = 1, unit = '', type) =>
  slide(label, obj[key], min, max, step, prop(obj, key, type), unit);
function modal(id) {
  m.modal = id;
  query = '';
  if (id) {
    fabOpen = false;
    tray = null;
  }
  m.redraw();
}
function setTool(id) {
  if (compact) {
    fabOpen = false;
    tray = null;
  }
  if (id === 'image') {
    document.getElementById('picture').click();
    return;
  }
  if (id === 'sketch' && !m.d.sketch) {
    m.panel = 'sketch';
    return setTool('image');
  }
  m.tools = id;
  m.measure = null;
  if (shapeName[id]) m.panel = 'shapes';
  if (id === 'sketch') m.panel = 'sketch';
  if (id !== 'select') m.selected = -1;
  m.redraw();
}
const tools = {
  select: ['选择', 'MousePointer2', 'V'],
  hand: ['平移', 'Hand', 'H'],
  sketch: ['移动底图', 'Move', 'K'],
  fill: ['区域填色', 'PaintBucket', 'M'],
  erase: ['擦除', 'Eraser', 'E'],
  line: ['直线', 'Slash', 'L'],
  rect: ['矩形', 'Square', 'R'],
  triangle: ['三角形', 'Triangle', 'T'],
  circle: ['圆或椭圆', 'Circle', 'O'],
  measure: ['测量', 'Ruler', 'I'],
  image: ['导入底图', 'ImagePlus', 'P'],
};
const shortTool = {
  select: '选择',
  hand: '平移',
  sketch: '移底图',
  fill: '填色',
  erase: '擦除',
  line: '直线',
  rect: '矩形',
  triangle: '三角形',
  circle: '椭圆',
  measure: '测量',
  image: '导底图',
};
const panels = { sketch: '底图', grids: '网格', shapes: '形状', style: '样式', logo: '标志' };
const panelIcons = {
  sketch: 'Image',
  grids: 'LayoutGrid',
  shapes: 'Shapes',
  style: 'Palette',
  logo: 'Hexagon',
};
const labels = [
  '',
  '横向格数',
  '横向格数',
  '三角形数',
  '六边形数',
  '菱形数',
  '行数',
  '横向圆数',
  '横向环数',
  '横向圆数',
  '横向圆数',
  '横向格数',
  '横向格数',
  '环数',
  '方形数',
  '尺寸级数',
  '八边形数',
  '横向圆数',
  '横向格数',
  '螺旋段数',
  '三角形数',
  '六边形数',
  '射线数',
  '圆数',
  '花瓣数',
  '横向格数',
  '环数',
  '横向格数',
];
const thumbs = presets.map((_, id) => generate(grid(id)).map(path).join(''));
const thumb = (id) =>
  h(
    'svg',
    { viewBox: '0 0 1000 1000', 'aria-hidden': true, className: 'thumb' },
    h('path', { stroke: 'currentColor', strokeWidth: 12, fill: 'none', d: thumbs[id] })
  );
function pick(i) {
  layer = i;
  modal('pick');
}
function changeGrid(id) {
  m.change(
    'grid',
    () => {
      const old = m.d.grids[layer];
      const g = grid(id);
      g.snap = layer > 0 && id !== 0;
      if (old)
        Object.assign(g, {
          size: old.size,
          x: old.x,
          y: old.y,
          turn: id === 23 ? 0 : old.turn,
          snap: old.snap,
        });
      m.d.grids[layer] = g;
    },
    null,
    layer
  );
  modal(null);
}
function grids(d) {
  return div(
    'settings',
    ...d.grids.map((g, i) => {
      const [name, , , min, max, extra] = presets[g.id],
        step = g.snap ? 100 / (d.grids[0].n || 200) : 0.5;
      const shift = (k, label) =>
        slide(
          label,
          g[k],
          -50,
          50,
          0.5,
          (v) => prop(g, k, 'grid')(Math.max(-50, Math.min(50, Math.round(v / step) * step))),
          '%'
        );
      return h(
        'section',
        { key: i },
        heading(
          '网格 ' + (i + 1),
          row(
            i > 0 &&
              ib(g.hidden ? '显示此层' : '隐藏此层', g.hidden ? 'EyeOff' : 'Eye', () =>
                prop(g, 'hidden', 'grid')(!g.hidden)
              ),
            ib('重置此层', 'RotateCcw', () => m.change('grid', () => Object.assign(g, grid(g.id)))),
            d.grids.length > 1 &&
              ib('移除此层', 'Trash2', () =>
                m.change('grid', () => {
                  d.grids.splice(i, 1);
                  d.grids[0].snap = false;
                  d.grids[0].size = 100;
                })
              )
          )
        ),
        h(
          Button,
          { className: 'current', variant: 'secondary', onClick: () => pick(i) },
          thumb(g.id),
          name,
          icon('ChevronsUpDown')
        ),
        g.id !== 0 &&
          div(
            'stack',
            range(g, 'n', labels[g.id], min, max, 1, '', 'grid'),
            extra &&
              range(
                g,
                'angle',
                g.id === 12 ? '双线间距' : '夹角',
                extra[1],
                extra[2],
                extra[3],
                g.id === 12 ? '%' : '°',
                'grid'
              ),
            i > 0 && range(g, 'size', '大小', 25, 400, 5, '%', 'grid'),
            g.id !== 23 && range(g, 'turn', '旋转', 0, 90, 1, '°', 'grid'),
            shift('x', '水平偏移'),
            shift('y', '垂直偏移'),
            i > 0 && d.grids[0].id !== 0 && check('吸附到网格 1', g.snap, prop(g, 'snap'))
          )
      );
    }),
    btn('叠加网格', () => pick(d.grids.length), 'Plus'),
    btn('扩展画板', expandBoard, 'Expand'),
    range(d, 'weight', '网格线宽', 0.5, 4, 0.5, ' px'),
    check('标志跟随网格变化', d.followGrid, prop(d, 'followGrid'))
  );
}
function shapes(d) {
  const s = m.shape;
  return div(
    'settings',
    heading('构造形状'),
    row(
      ...Object.entries(shapeName).map(([id, name]) =>
        ib('画' + name, tools[id][1], () => setTool(id), m.tools === id)
      )
    ),
    check('吸附交点与边线', m.snap, (v) => {
      m.snap = v;
      m.redraw();
    }),
    check('标志跟随形状变化', d.followShape, prop(d, 'followShape')),
    !d.shapes.length &&
      h('p', null, '在画布上单击或拖动即可创建形状。拖动时按住 Shift 锁定比例或角度，按住 Alt 从中心起画。'),
    ...d.shapes.map((sh, i) =>
      div(
        'entry',
        btn(
          shapeName[sh.type] + ' ' + (i + 1),
          () => {
            m.selected = i;
            setTool('select');
          },
          tools[sh.type][1],
          s === sh
        ),
        ib('复制形状', 'Copy', () => m.duplicate(sh)),
        ib('删除形状', 'Trash2', () => {
          m.selected = i;
          m.remove();
        })
      )
    ),
    s &&
      div(
        'stack',
        s.type === 'line' && check('延长至画板边缘', s.extend, prop(s, 'extend', 'shape')),
        range(
          s,
          'turn',
          '旋转',
          s.type === 'line' ? -89 : -180,
          s.type === 'line' ? 90 : 180,
          1,
          '°',
          'shape'
        ),
        s.type !== 'line' && range(s, 'skew', '倾斜', -60, 60, 1, '°', 'shape'),
        range(s, 'w', s.type === 'line' ? '长度' : '宽度', 1, 1600, 1, ' px', 'shape'),
        s.type !== 'line' && range(s, 'h', '高度', 1, 1600, 1, ' px', 'shape'),
        s.type === 'circle' &&
          slide(
            '相对高度',
            Math.round((s.h / s.w) * 100),
            10,
            500,
            1,
            (v) => prop(s, 'h', 'shape')((s.w * v) / 100),
            '%'
          ),
        s.type === 'circle' &&
          btn(
            '设为正圆',
            () =>
              m.change('shape', () => {
                s.h = s.w;
                s.skew = 0;
              }),
            'Circle'
          )
      )
  );
}
function sketch(d) {
  const p = d.sketch;
  return div(
    'settings',
    heading('描摹底图'),
    btn(p ? '更换底图' : '添加底图', () => setTool('image'), 'ImagePlus'),
    h('p', null, '可拖入或粘贴图片。底图只保存在设计文件中，不会出现在导出的标志里。'),
    p &&
      div(
        'stack',
        btn('移动与缩放', () => setTool('sketch'), 'Move', m.tools === 'sketch'),
        check('显示底图', p.visible, prop(p, 'visible')),
        range(p, 'opacity', '不透明度', 0, 100, 1, '%'),
        range(p, 'turn', '旋转', -180, 180, 1, '°'),
        btn(
          '移除底图',
          () =>
            m.change('style', () => {
              d.sketch = null;
              m.tools = 'fill';
            }),
          'Trash2'
        )
      )
  );
}
function reorder(d, i, j) {
  if (j < 0 || j >= d.palette.length || i === j) return;
  if (!Number.isInteger(i)) return;
  m.change('style', () => {
    const order = d.palette.map((_, k) => k + 1);
    order.splice(j, 0, ...order.splice(i, 1));
    d.palette = order.map((k) => d.palette[k - 1]);
    for (let l of d.ink) l.color = order.indexOf(l.color) + 1;
    m.color = order.indexOf(m.color) + 1;
  });
}
function swatches(d, edit = false) {
  return div(
    'swatches',
    ...d.palette.map((c, i) =>
      h(
        'span',
        {
          key: i,
          draggable: edit,
          onDragStart: () => (moving = i),
          onDragEnd: () => (moving = null),
          onDragOver: (e) => e.preventDefault(),
          onDrop: () => reorder(d, moving, i),
          onKeyDown: (e) => {
            if (edit && ['ArrowUp', 'ArrowDown'].includes(e.key)) {
              e.preventDefault();
              e.stopPropagation();
              reorder(d, i, i + (e.key === 'ArrowUp' ? -1 : 1));
            }
          },
        },
        h(
          Button,
          {
            variant: 'ghost',
            size: 'sm',
            className: 'swatch',
            'aria-label': '颜色 ' + (i + 1) + ' ' + c,
            'aria-pressed': m.color === i + 1,
            title: c,
            onClick: () => {
              m.color = i + 1;
              if (!edit) {
                tray = null;
                setTool('fill');
              }
              m.redraw();
            },
          },
          h('i', { style: { background: c } })
        )
      )
    ),
    edit &&
      d.palette.length < 10 &&
      ib('新增颜色', 'Plus', () =>
        m.change('style', () => {
          m.color = d.palette.push('#2988ff');
        })
      )
  );
}
function style(d) {
  const i = m.color - 1;
  return div(
    'settings',
    heading(
      '色板 · ' + d.palette.length + ' / 10',
      ib(
        '删除当前颜色及对应填色',
        'Trash2',
        () =>
          m.change('style', () => {
            d.palette.splice(i, 1);
            d.ink = d.ink.filter((l) => l.color !== m.color);
            for (let l of d.ink) if (l.color > m.color) l.color--;
            m.color = Math.min(d.palette.length, m.color);
          }),
        false,
        d.palette.length <= 1
      )
    ),
    swatches(d, true),
    h(ColorPicker, { label: '颜色 ' + m.color, value: d.palette[i], onValueChange: prop(d.palette, i) }),
    heading('绘制方式'),
    tabs('绘制方式', { fill: '填充', outline: '描边' }, d.stroke ? 'outline' : 'fill', (v) =>
      prop(d, 'stroke')(v === 'fill' ? 0 : 14)
    ),
    !!d.stroke && range(d, 'stroke', '描边粗细', 2, 60, 1, ' px'),
    range(d, 'radius', '圆角半径', 0, 150, 1, ' px'),
    check('同时倒圆内角', d.inner, prop(d, 'inner')),
    btn('重置局部圆角', () => prop(d, 'corners')({}), 'RotateCcw'),
    h(
      'p',
      null,
      '按 V，拖动拐角内侧的圆点调整圆角。按住 Shift 拖动可同时调整同色区域的各个角。两块同色区域只在一点相接时，拖动交点旁的菱形可让它们平滑相连。右键点击手柄可重置。'
    )
  );
}
function logo(d) {
  return div(
    'settings',
    heading('画板'),
    btn('扩展画板', expandBoard, 'Expand'),
    h('p', null, '按住空格拖动平移，在纸面外落笔会自动扩展画板。按 0 查看全图。'),
    heading('导出设置'),
    tabs('导出范围', { logo: '仅标志', board: '整画板', grid: '带网格' }, d.frame, prop(d, 'frame')),
    range(d, 'margin', '外围留白', 0, 40, 1, '%'),
    check('填充背景色', d.bg, (v) => prop(d, 'bg')(v ? '#ffffff' : null)),
    d.bg && h(ColorPicker, { value: d.bg, label: '背景', onValueChange: prop(d, 'bg') }),
    btn('导出文件', () => modal('export'), 'Download', true),
    btn(
      '制作图标包',
      () => {
        format = 'zip';
        modal('export');
      },
      'Package'
    ),
    btn(
      '存入设计库',
      () => {
        filename = d.name;
        modal('files');
      },
      'FolderHeart'
    ),
    btn(
      '清空填色',
      () =>
        m.change('style', () => {
          d.ink = [];
          d.corners = {};
        }),
      'Eraser',
      false,
      !d.ink.length
    )
  );
}
function choose() {
  const star = (id) => {
    starred = starred.includes(id) ? starred.filter((i) => i !== id) : [...starred, id];
    localStorage.setItem(storage + 'stars', JSON.stringify(starred));
    m.redraw();
  };
  const ids = presets
    .map((_, i) => i)
    .filter(
      (i) => (i || !layer) && presets[i].slice(0, 2).join(' ').toLowerCase().includes(query.toLowerCase())
    )
    .sort((a, b) => Number(starred.includes(b)) - Number(starred.includes(a)));
  return div(
    'stack',
    h(SearchField, {
      label: '搜索网格',
      placeholder: '输入中文或英文名称',
      value: query,
      onValueChange: (t) => {
        query = t;
        m.redraw();
      },
    }),
    div(
      'presets',
      ...ids.map((i) =>
        h(
          'div',
          { key: i, className: 'preset' },
          h(
            Button,
            {
              variant: i === m.d.grids[layer]?.id ? 'primary' : 'secondary',
              className: 'sample',
              onClick: () => changeGrid(i),
              title: presets[i][1],
            },
            div('tile', thumb(i), presets[i][0])
          ),
          ib(
            (starred.includes(i) ? '取消收藏' : '收藏') + presets[i][0],
            starred.includes(i) ? 'StarOff' : 'Star',
            () => star(i),
            starred.includes(i)
          )
        )
      ),
      !ids.length && '没有匹配的网格'
    )
  );
}
async function download() {
  try {
    progress = 0;
    m.redraw();
    const blob = await output(m.d, { format, size, grid: withGrid }, (v) => {
      progress = v;
      m.redraw();
    });
    saveFile(blob, m.d.name + '.' + format);
    modal(null);
  } catch (e) {
    notify('导出失败，' + e.message);
  } finally {
    progress = null;
    m.redraw();
  }
}
function exportsPanel() {
  return div(
    'stack',
    choice(
      '格式',
      {
        svg: 'SVG · 矢量',
        pdf: 'PDF · 矢量',
        png: 'PNG · 位图',
        webp: 'WebP · 位图',
        zip: 'ZIP · 标志与图标包',
        mp4: 'MP4 · 绘制动画',
        gif: 'GIF · 循环动画',
      },
      format,
      (v) => {
        format = v;
        m.redraw();
      }
    ),
    ['png', 'webp'].includes(format) &&
      slide(
        '长边分辨率',
        size,
        16,
        8192,
        1,
        (v) => {
          size = v;
          m.redraw();
        },
        ' px'
      ),
    ['png', 'webp'].includes(format) &&
      row(
        ...[512, 1080, 2048, 4096].map((n) =>
          btn(
            String(n),
            () => {
              size = n;
              m.redraw();
            },
            null,
            n === size
          )
        )
      ),
    m.d.frame !== 'grid' &&
      check('同时导出网格线', withGrid, (v) => {
        withGrid = v;
        m.redraw();
      }),
    format === 'zip' &&
      h('p', null, '含彩色、纯黑和纯白三版标志，每版均有透明底 SVG 和 PNG。另附网页图标、应用图标、头像和清单文件。'),
    ['gif', 'mp4'].includes(format) &&
      h('p', null, format === 'gif' ? '600 × 600，4 秒循环绘制动画' : '1080 × 1080，4 秒描边填色动画'),
    btn(
      progress === null ? '下载 ' + format.toUpperCase() : '正在生成 ' + progress + '%',
      download,
      'Download',
      true,
      progress !== null
    )
  );
}

function load(d) {
  m.mark();
  m.d = d;
  m.color = 1;
  m.selected = -1;
  m.tools = 'fill';
  m.panel = 'grids';
  m.measure = null;
  m.turnGrid = null;
  m.rebuild();
  m.resetView();
  m.update();
  modal(null);
}
function expandBoard() {
  const [l, t, r, b] = m.board;
  m.mark();
  m.d.board = [l - 500, t - 500, r + 500, b + 500];
  m.rebuild();
  m.resetView();
  m.update();
}
function clearCanvas() {
  const { name, palette } = m.d;
  m.hidden = false;
  load({ ...blank(), name, palette, grids: [grid(0)] });
}
function files() {
  let prefix = storage + 'file:',
    list = Object.keys(localStorage).filter((k) => k.startsWith(prefix));
  return div(
    'stack',
    row(
      btn('新建设计', () => load(blank()), 'FilePlus'),
      btn('风轮示例', () => load(example()), 'Flower2')
    ),
    h(SearchField, {
      label: '设计名称',
      placeholder: '输入名称',
      value: filename,
      onValueChange: (v) => {
        filename = v;
        m.redraw();
      },
    }),
    btn(
      '保存到当前浏览器',
      () => {
        const name = filename.trim() || '未命名设计';
        try {
          m.d.name = name;
          localStorage.setItem(prefix + name, JSON.stringify(m.d));
          m.update();
          modal(null);
          notify('已保存「' + name + '」');
        } catch {
          notify('浏览器存储空间不足，请下载设计文件');
        }
      },
      'Save',
      true
    ),
    row(
      btn(
        '下载 JSON',
        () => saveFile(new Blob([JSON.stringify(m.d)], { type: 'application/json' }), m.d.name + '.json'),
        'FileDown'
      ),
      btn('打开 JSON', () => document.getElementById('project').click(), 'FolderOpen')
    ),
    list.length > 0 && heading('本地设计库'),
    ...list.map((k) =>
      div(
        'entry',
        btn(k.slice(prefix.length), () => load(JSON.parse(localStorage.getItem(k))), 'File'),
        ib('从设计库删除', 'Trash2', () => {
          localStorage.removeItem(k);
          m.redraw();
        })
      )
    )
  );
}
function menu() {
  const p = m.context,
    color = colorAt(m.d.ink, p);
  return div(
    'stack',
    btn(
      '填入当前颜色',
      () => {
        m.mark();
        m.paint(p, false);
        m.update();
        modal(null);
      },
      'PaintBucket'
    ),
    btn(
      '清除此区域',
      () => {
        m.mark();
        m.paint(p, true);
        m.update();
        modal(null);
      },
      'Eraser'
    ),
    btn(
      '吸取此颜色',
      () => {
        m.color = color;
        setTool('fill');
        modal(null);
      },
      'Pipette',
      false,
      !color
    ),
    m.shape &&
      row(
        btn(
          '复制形状',
          () => {
            m.duplicate();
            modal(null);
          },
          'Copy'
        ),
        btn(
          '删除形状',
          () => {
            m.remove();
            modal(null);
          },
          'Trash2'
        )
      )
  );
}
function help() {
  return div(
    'stack',
    heading('构图与填色'),
    h(
      'p',
      null,
      '点「随机设计」抽卡，调好构图和配色后点「应用到画板」。也可以在「网格」中挑选或叠加预设。按 M，点击或拖过封闭区域填色。按住 Alt 临时擦除，右键点击已填色区域可吸色。'
    ),
    h(
      'p',
      null,
      '点「清屏」清空网格、形状、填色与底图并重置画板，保留名称与色板，可按 Ctrl + Z 撤销。只想重新上色时，选「标志」中的「清空填色」，网格、形状和底图都会保留。'
    ),
    heading('画板与旋转辅助线'),
    h(
      'p',
      null,
      '按住空格或鼠标中键拖动画布，在画板外填色或放置形状可自动扩展画板。滚轮或双指缩放，按 0 查看全图。旋转时，紫色虚线标出轴心和方向。开启「旋转复制」还能预览每一份的落点。'
    ),
    heading('形状旋转与区块圆角'),
    h(
      'p',
      null,
      '按 V 选中构造形状，拖动外侧小圆点旋转，按住 Shift 可每次转 15°。拖动方柄缩放，按住 Ctrl 拖动上下菱形柄可使形状倾斜。方向键微调位置，按住 Shift 大步移动，按住 Alt 精调。'
    ),
    h(
      'p',
      null,
      '填色区块拐角内侧的圆点用来调圆角。按住圆点向内拖，圆角变大，往拐角拖则变小。按住 Shift 拖动可同步调整同色区域的各个角。右键点击圆点可重置该角。'
    ),
    heading('工具快捷键'),
    div('keys', ...Object.values(tools).map(([name, img, k]) => row(icon(img), name, h('kbd', null, k)))),
    h(
      'p',
      null,
      '按单引号显示或隐藏网格，Esc 切回选择。Ctrl + Z 撤销，Ctrl + Shift + Z 或 Ctrl + Y 重做。Ctrl + C / X / V 复制、剪切或粘贴形状，Ctrl + D 在旁边创建副本，Delete 或 Backspace 删除选中形状。Ctrl + S 打开保存与文件选项。'
    )
  );
}
function canClear(d) {
  return !(
    m.board[2] - m.board[0] === 1000 &&
    m.board[3] - m.board[1] === 1000 &&
    !d.grids.some((g) => g.id) &&
    !d.shapes.length &&
    !d.ink.length &&
    !d.sketch &&
    !d.bg &&
    !m.measure
  );
}
function morePanel() {
  const d = m.d;
  const light = m.light ?? document.documentElement.dataset.theme !== 'dark';
  const toggle = (k) => prop(d, k)(!d[k]);
  return div(
    'stack',
    heading('创作与画板'),
    div(
      'more-grid',
      btn(
        '随机设计',
        () => {
          openDeck(d.palette);
          modal('deal');
        },
        'Shuffle'
      ),
      btn(
        '新建设计',
        () => {
          load(blank());
        },
        'FilePlus'
      ),
      btn(
        '清屏',
        () => {
          clearCanvas();
          modal(null);
        },
        'Eraser',
        false,
        !canClear(d)
      ),
      btn(
        '扩展画板',
        () => {
          expandBoard();
          modal(null);
        },
        'Expand'
      )
    ),
    heading('对称与复制'),
    div(
      'more-grid',
      btn('左右镜像', () => toggle('mirrorX'), 'FlipHorizontal2', d.mirrorX),
      btn('上下镜像', () => toggle('mirrorY'), 'FlipVertical2', d.mirrorY),
      btn('旋转复制', () => prop(d, 'copies')(d.copies > 1 ? 1 : 6), 'Orbit', d.copies > 1)
    ),
    d.copies > 1 &&
      choice(
        '旋转份数',
        Object.fromEntries(Array.from({ length: 7 }, (_, i) => [i + 2, i + 2 + ' 份'])),
        d.copies,
        (v) => prop(d, 'copies')(+v)
      ),
    heading('视图与帮助'),
    div(
      'more-grid',
      btn(
        light ? '深色画布' : '浅色画布',
        () => {
          m.light = !light;
          m.redraw();
        },
        light ? 'Moon' : 'Sun'
      ),
      btn('使用说明', () => modal('help'), 'CircleQuestionMark')
    )
  );
}
function popup() {
  let [title, body] =
    {
      pick: ['选择网格', choose],
      context: ['区域操作', menu],
      export: ['导出标志', exportsPanel],
      files: ['设计文件', files],
      help: ['使用说明与快捷键', help],
      more: ['更多工具', morePanel],
      deal: ['随机设计', () => h(Deck, { palette: m.d.palette, apply: load })],
    }[m.modal] || [];
  return (
    title &&
    h(
      Dialog,
      {
        open: true,
        onOpenChange: (open) => {
          if (!open) modal(null);
        },
      },
      h(DialogContent, { title, className: 'popup ' + m.modal }, body())
    )
  );
}
function view(d) {
  const light = m.light ?? document.documentElement.dataset.theme !== 'dark';
  function toggle(k) {
    prop(d, k)(!d[k]);
  }
  return div(
    'bar',
    row(
      ib('撤销 (Ctrl+Z)', 'Undo2', () => m.restore(m.undo, m.redo), false, !m.undo.length),
      ib('重做 (Ctrl+Shift+Z)', 'Redo2', () => m.restore(m.redo, m.undo), false, !m.redo.length),
      h(
        Button,
        {
          size: 'sm',
          variant: 'secondary',
          title: '清空网格、形状、填色与底图并重置画板，保留名称与色板，可撤销',
          onClick: clearCanvas,
          disabled: !canClear(d),
        },
        '清屏'
      )
    ),
    row(
      ib("显示或隐藏网格 (')", 'Grid3x3', () => toggle('show'), d.show),
      ib('左右镜像', 'FlipHorizontal2', () => toggle('mirrorX'), d.mirrorX),
      ib('上下镜像', 'FlipVertical2', () => toggle('mirrorY'), d.mirrorY),
      ib('旋转复制', 'Orbit', () => prop(d, 'copies')(d.copies > 1 ? 1 : 6), d.copies > 1),
      d.copies > 1 &&
        div(
          'copies',
          choice(
            '旋转份数',
            Object.fromEntries(Array.from({ length: 7 }, (_, i) => [i + 2, i + 2 + ' 份'])),
            d.copies,
            (v) => prop(d, 'copies')(+v)
          )
        )
    ),
    row(
      ib('切换画布明暗', light ? 'Moon' : 'Sun', () => {
        m.light = !light;
        m.redraw();
      }),
      ib('使用说明与快捷键', 'CircleQuestionMark', () => modal('help'))
    )
  );
}
function picture(file) {
  if (!file || !file.type.startsWith('image/')) return;
  let reader = new FileReader();
  reader.onload = async () => {
    const img = new Image();
    img.src = reader.result;
    try {
      await img.decode();
    } catch {
      return notify('无法读取该图片，请换一张重试');
    }
    let k = 800 / Math.max(img.width, img.height),
      c = document.createElement('canvas');
    c.width = img.width * k * 2;
    c.height = img.height * k * 2;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    m.change(
      'style',
      () =>
        (m.d.sketch = {
          url: c.toDataURL('image/webp', 0.86),
          w: k * img.width,
          h: k * img.height,
          x: 500,
          y: 500,
          skew: 0,
          turn: 0,
          opacity: 50,
          visible: true,
        })
    );
    setTool('sketch');
  };
  reader.readAsDataURL(file);
}
function validDesign(data) {
  const numeric = (obj, keys) => keys.every((k) => Number.isFinite(obj?.[k]));
  const coord = (p) => numeric(p, ['x', 'y']);
  return (
    (!data.board ||
      (Array.isArray(data.board) &&
        data.board.length === 4 &&
        data.board.every(Number.isFinite) &&
        data.board[0] < data.board[2] &&
        data.board[1] < data.board[3])) &&
    Array.isArray(data?.grids) &&
    data.grids.every(
      (g) =>
        Number.isInteger(g.id) &&
        presets[g.id] &&
        Number.isInteger(g.n) &&
        g.n >= presets[g.id][3] &&
        g.n <= presets[g.id][4] &&
        g.size >= 25 &&
        g.size <= 400 &&
        numeric(g, ['size', 'x', 'y', 'turn']) &&
        Math.abs(g.x) <= 50 &&
        Math.abs(g.y) <= 50 &&
        (!presets[g.id][5] ||
          (Number.isFinite(g.angle) && g.angle >= presets[g.id][5][1] && g.angle <= presets[g.id][5][2]))
    ) &&
    Array.isArray(data.palette) &&
    data.palette.length > 0 &&
    data.palette.length <= 10 &&
    (!data.bg || /^#[a-f0-9]{6}([a-f0-9]{2})?$/i.test(data.bg)) &&
    numeric(data, ['stroke', 'radius', 'margin', 'weight', 'copies']) &&
    data.copies >= 1 &&
    data.copies <= 8 &&
    (!data.sketch || numeric(data.sketch, ['x', 'y', 'w', 'h', 'turn', 'skew', 'opacity'])) &&
    data.shapes.every(
      (s) =>
        numeric(s, ['x', 'y', 'w', 'h', 'turn', 'skew']) &&
        s.w > 0 &&
        s.h > 0 &&
        Object.hasOwn(shapeName, s.type)
    ) &&
    data.ink.every(
      (l) =>
        Number.isInteger(l.color) &&
        l.color > 0 &&
        l.color <= data.palette.length &&
        l.edges.length &&
        l.edges.every(
          (e) => coord(e.a) && coord(e.b) && (!e.o || (coord(e.o) && numeric(e, ['start', 'sweep', 'r'])))
        )
    )
  );
}
async function project(file) {
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!data.corners) data.corners = {};
    if (
      !validDesign(data) ||
      !data.grids?.length ||
      !data.palette?.every((c) => /^#[a-f0-9]{6}([a-f0-9]{2})?$/i.test(c)) ||
      !Array.isArray(data.ink) ||
      !Array.isArray(data.shapes) ||
      (data.sketch && !/^data:image\/(webp|png);base64,[a-zA-Z0-9+/=]+$/.test(data.sketch.url))
    )
      throw Error();
    load(data);
  } catch {
    notify('无法导入，请选择本工具保存的 JSON 设计文件');
  }
}
const mount = (el) => stage(m, el);
function CompactEditor(d) {
  const activeColor = d.palette[m.color - 1] || d.palette[0];
  const hasSymmetry = d.mirrorX || d.mirrorY || d.copies > 1;
  const dismissFloat = () => {
    if (fabOpen || tray) {
      fabOpen = false;
      tray = null;
      m.redraw();
    }
  };
  return h(
    'div',
    { key: 'compact', className: 'studio compact' },
    h(
      'header',
      { className: 'compact-header' },
      row(
        div('mark compact-mark', icon('Aperture', 20)),
        btn(
          d.name,
          () => {
            filename = d.name;
            modal('files');
          },
          'FolderOpen',
          false,
          false,
          'file'
        )
      ),
      row(
        ib('撤销', 'Undo2', () => m.restore(m.undo, m.redo), false, !m.undo.length),
        ib('重做', 'Redo2', () => m.restore(m.redo, m.undo), false, !m.redo.length),
        ib(d.show ? '隐藏网格' : '显示网格', 'Grid3x3', () => prop(d, 'show')(!d.show), d.show),
        h(
          Button,
          {
            variant: hasSymmetry ? 'secondary' : 'ghost',
            size: 'sm',
            'aria-label': '更多工具',
            title: '更多工具',
            onClick: () => modal('more'),
            className: 'icon' + (hasSymmetry ? ' has-dot' : ''),
          },
          icon('Ellipsis')
        ),
        h(
          Button,
          {
            variant: 'primary',
            size: 'sm',
            'aria-label': '导出',
            title: '导出',
            onClick: () => modal('export'),
            className: 'compact-export',
          },
          icon('Download'),
          h('span', { className: 'export-label' }, '导出')
        )
      )
    ),
    h(
      'div',
      { className: 'work compact-work' },
      div(
        'workspace',
        h(
          'div',
          {
            key: 'board',
            className: 'board',
            ref: mount,
            onPointerDownCapture: dismissFloat,
            onDragOver: (e) => e.preventDefault(),
            onDrop: (e) => {
              e.preventDefault();
              picture(e.dataTransfer.files[0]);
            },
          },
          h('svg', { role: 'img', 'aria-label': '标志网格画布' }),
          h('output')
        ),
        !sheetOpen &&
          div(
            'hud-left',
            tray === 'color' &&
              div(
                'hud-tray color-tray',
                swatches(d),
                ib('编辑色板与样式', 'SlidersHorizontal', () => {
                  m.panel = 'style';
                  sheetOpen = true;
                  tray = null;
                  m.redraw();
                })
              ),
            tray === 'zoom' &&
              div(
                'hud-tray zoom-tray',
                ib('缩小', 'Minus', () => m.zoomAt(m.zoom / 1.25)),
                ib('适应画板', 'Maximize', () => {
                  m.resetView();
                  tray = null;
                  m.redraw();
                }),
                ib('放大', 'Plus', () => m.zoomAt(m.zoom * 1.25)),
                ib('向四周扩展画板', 'Expand', () => {
                  expandBoard();
                  tray = null;
                  m.redraw();
                })
              ),
            div(
              'hud-row',
              h(
                'button',
                {
                  type: 'button',
                  className: 'hud-pill hud-color' + (tray === 'color' ? ' active' : ''),
                  'aria-label': '当前颜色 ' + activeColor + '，点击切换色板',
                  'aria-expanded': tray === 'color',
                  onClick: () => {
                    tray = tray === 'color' ? null : 'color';
                    fabOpen = false;
                    m.redraw();
                  },
                },
                h('i', { style: { background: activeColor } })
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'hud-pill hud-zoom' + (tray === 'zoom' ? ' active' : ''),
                  'aria-label': '缩放比例 ' + Math.round(m.zoom * 100) + '%',
                  'aria-expanded': tray === 'zoom',
                  onClick: () => {
                    tray = tray === 'zoom' ? null : 'zoom';
                    fabOpen = false;
                    m.redraw();
                  },
                },
                Math.round(m.zoom * 100) + '%',
                icon('ChevronUp', 14)
              )
            )
          ),
        !sheetOpen &&
          div(
            'hud-right',
            fabOpen &&
              h(
                'div',
                { className: 'tool-pop', role: 'toolbar', 'aria-label': '绘图工具' },
                ...Object.entries(tools).map(([id, [name, img]]) =>
                  h(
                    'button',
                    {
                      key: id,
                      type: 'button',
                      className: 'tool-item' + (m.tools === id ? ' active' : ''),
                      'aria-label': name,
                      'aria-pressed': m.tools === id,
                      onClick: () => setTool(id),
                    },
                    icon(img, 18),
                    h('span', null, shortTool[id])
                  )
                )
              ),
            h(
              Button,
              {
                variant: 'primary',
                size: 'sm',
                className: 'fab' + (fabOpen ? ' open' : ''),
                'aria-label': fabOpen ? '收起工具菜单' : '绘图工具：' + tools[m.tools][0],
                'aria-expanded': fabOpen,
                onClick: () => {
                  fabOpen = !fabOpen;
                  tray = null;
                  m.redraw();
                },
              },
              icon(fabOpen ? 'X' : tools[m.tools][1], 20)
            )
          ),
        sheetOpen &&
          h(
            'aside',
            { className: 'sheet' + (sheetFull ? ' full' : ''), 'aria-label': panels[m.panel] + '设置' },
            div(
              'sheet-head',
              h('strong', { className: 'sheet-title' }, panels[m.panel]),
              h(
                'button',
                {
                  type: 'button',
                  className: 'sheet-handle',
                  'aria-label': sheetFull ? '恢复半高抽屉' : '展开更高抽屉',
                  onClick: () => {
                    sheetFull = !sheetFull;
                    m.redraw();
                  },
                },
                h('span', { 'aria-hidden': true })
              ),
              ib('收起抽屉', 'X', () => {
                sheetOpen = false;
                sheetFull = false;
                m.redraw();
              })
            ),
            h('div', { className: 'scroll', key: m.panel }, { sketch, grids, shapes, style, logo }[m.panel](d))
          )
      )
    ),
    h(
      'div',
      { className: 'dock-tabs', role: 'tablist', 'aria-label': '设置面板' },
      ...Object.entries(panels).map(([id, label]) => {
        const active = sheetOpen && m.panel === id;
        return h(
          'button',
          {
            key: id,
            type: 'button',
            role: 'tab',
            className: 'dock-tab' + (active ? ' active' : ''),
            'aria-selected': active,
            onClick: () => {
              if (active) {
                sheetOpen = false;
                sheetFull = false;
              } else {
                m.panel = id;
                sheetOpen = true;
                fabOpen = false;
                tray = null;
              }
              m.redraw();
            },
          },
          h('span', { className: 'dock-icon' }, icon(panelIcons[id], 18)),
          h('span', { className: 'dock-label' }, label)
        );
      })
    ),
    ...['picture', 'project'].map((id) =>
      h('input', {
        key: id,
        id,
        type: 'file',
        hidden: true,
        accept: id === 'picture' ? 'image/*' : '.json',
        onChange: (e) => {
          (id === 'picture' ? picture : project)(e.target.files[0]);
          e.target.value = '';
        },
      })
    ),
    popup(),
    notice && h('div', { className: 'toast', role: 'status' }, notice)
  );
}
function Editor() {
  const d = m.d;
  if (compact) return CompactEditor(d);
  return h(
    'div',
    {
      key: 'desktop',
      className: 'studio ' + (m.hidden ? 'wide' : ''),
      style: { '--panel': (m.width || 306) + 'px' },
    },
    h(
      'header',
      null,
      row(
        div('mark', icon('Aperture', 22), h('b', null, 'Logo Grid')),
        btn(
          d.name,
          () => {
            filename = d.name;
            modal('files');
          },
          'FolderOpen',
          false,
          false,
          'file'
        )
      ),
      row(
        ib('新建设计', 'FilePlus', () => load(blank())),
        btn(
          '随机设计',
          () => {
            openDeck(d.palette);
            modal('deal');
          },
          'Shuffle',
          false,
          false,
          'random-design'
        ),
        btn('导出', () => modal('export'), 'Download', true),
        ib(
          m.hidden ? '展开面板' : '收起面板',
          'PanelRight',
          () => {
            m.hidden = !m.hidden;
            m.redraw();
          },
          !m.hidden
        )
      )
    ),
    h(
      'div',
      { className: 'work ' + m.dock },
      view(d),
      div(
        'workspace',
        h(
          'div',
          {
            key: 'board',
            className: 'board',
            ref: mount,
            onDragOver: (e) => e.preventDefault(),
            onDrop: (e) => {
              e.preventDefault();
              picture(e.dataTransfer.files[0]);
            },
          },
          h('svg', { role: 'img', 'aria-label': '标志网格画布' }),
          h('output')
        ),
        h(
          'nav',
          { 'aria-label': '绘图工具' },
          ...Object.entries(tools).map(([id, [name, img, k]]) =>
            ib(name + ' (' + k + ')', img, () => setTool(id), m.tools === id)
          ),
          ib('切换工具栏位置', 'PanelLeft', () => {
            m.dock = { left: 'right', right: 'top', top: 'bottom', bottom: 'left' }[m.dock];
            m.redraw();
          })
        )
      ),
      div(
        'foot',
        swatches(d),
        row(
          ib('缩小', 'Minus', () => m.zoomAt(m.zoom / 1.25)),
          btn(Math.round(m.zoom * 100) + '%', () => m.resetView()),
          ib('放大', 'Plus', () => m.zoomAt(m.zoom * 1.25)),
          ib('向四周扩展画板', 'Expand', expandBoard),
          ib('适应画板', 'Maximize', () => m.resetView())
        )
      )
    ),
    !m.hidden &&
      h(
        'aside',
        null,
        h('div', {
          className: 'grip',
          onDoubleClick: () => {
            m.width = 306;
            m.redraw();
          },
          onPointerDown: (e) => e.target.setPointerCapture(e.pointerId),
          onPointerMove: (e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              m.width = Math.max(285, Math.min(innerWidth * 0.5, innerWidth - e.clientX));
              m.redraw();
            }
          },
        }),
        tabs('设置面板', panels, m.panel, (id) => {
          m.panel = id;
          m.redraw();
        }),
        h('div', { className: 'scroll', key: m.panel }, { sketch, grids, shapes, style, logo }[m.panel](d))
      ),
    ...['picture', 'project'].map((id) =>
      h('input', {
        key: id,
        id,
        type: 'file',
        hidden: true,
        accept: id === 'picture' ? 'image/*' : '.json',
        onChange: (e) => {
          (id === 'picture' ? picture : project)(e.target.files[0]);
          e.target.value = '';
        },
      })
    ),
    popup(),
    notice && h('div', { className: 'toast', role: 'status' }, notice)
  );
}
document.addEventListener('paste', (e) => {
  if (!m.modal && e.clipboardData.files.length) picture(e.clipboardData.files[0]);
});
window.addEventListener('keydown', (e) => {
  if (m.modal || e.target.closest('input,textarea,[role=slider],[role=combobox],[contenteditable=true]'))
    return;
  const k = e.key.toLowerCase(),
    ctrl = e.ctrlKey || e.metaKey,
    s = m.shape;
  if (ctrl) {
    if (k === 'z' || k === 'y')
      k === 'y' || e.shiftKey ? m.restore(m.redo, m.undo) : m.restore(m.undo, m.redo);
    else if (k === 's') {
      filename = m.d.name;
      modal('files');
    } else if (k === 'd' && s) m.duplicate();
    else if (['c', 'x'].includes(k) && s) {
      clip = { ...s };
      if (k === 'x') m.remove();
    } else if (k === 'v' && clip) m.duplicate(clip);
    else return;
  } else if (k === ' ') {
    if (e.target.closest('button') && e.target.matches(':focus-visible')) return;
    m.space = true;
    m.render();
  } else if (k === 'escape') setTool('select');
  else if (k === 'delete' || k === 'backspace') m.remove();
  else if (k === '0') m.resetView();
  else if (k === '-' || k === '=' || k === '+') m.zoomAt(m.zoom * (k === '-' ? 0.8 : 1.25));
  else if (k === "'") prop(m.d, 'show')(!m.d.show);
  else if (k.startsWith('arrow') && s) {
    const v =
      (e.shiftKey ? 1000 / (m.d.grids[0].n || 10) : e.altKey ? 0.1 : 1) *
      (['arrowup', 'arrowleft'].includes(k) ? -1 : 1);
    m.change('shape', () => (s[['arrowup', 'arrowdown'].includes(k) ? 'y' : 'x'] += v), 'nudge');
  } else {
    const id = Object.keys(tools).find((id) => tools[id][2] === k.toUpperCase());
    if (!id) return;
    setTool(id);
  }
  e.preventDefault();
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') {
    m.space = false;
    m.render();
  }
});
m.redraw();
