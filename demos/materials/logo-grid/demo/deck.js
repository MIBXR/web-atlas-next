import {
  h,
  Button,
  Select,
  Slider,
  Checkbox,
  Shuffle,
  Layers,
  ChevronLeft,
  ChevronRight,
  Check,
  useState,
} from '../../../../site/runtime/material-shell.js';
import { presets } from './grids.js';
import { compose, deal, families, fills, tones } from './draw.js';

const defaults = {
  family: 'auto',
  tone: 'auto',
  fill: 'auto',
  density: 'auto',
  count: 3,
  order: 75,
  motion: 65,
};
let cards = [],
  index = 0,
  serial = 0,
  settings = { ...defaults },
  showLines = false;
function build(recipe, options, custom, id) {
  const result = compose(recipe, options, custom);
  return { ...result, recipe, options, custom, id };
}
function draw(count, palette) {
  for (let i = 0; i < count; i++) {
    const previous = cards.at(-1);
    let best;
    for (let attempt = 0; attempt < 4; attempt++) {
      const candidate = build(deal(previous?.recipe), settings, palette.slice(), serial + 1);
      const repeated =
        previous?.artwork.length === candidate.artwork.length &&
        candidate.artwork.every(
          ({ d, color }, i) => d === previous.artwork[i].d && color === previous.artwork[i].color
        );
      const penalty = candidate.balance + (repeated ? 1 : 0);
      if (!best || penalty < best.penalty) best = { candidate, penalty };
      if (!penalty) break;
    }
    serial++;
    cards.push(best.candidate);
  }
  cards = cards.slice(-12);
  index = cards.length - 1;
}
export function openDeck(palette) {
  if (!cards.length) draw(3, palette);
}
function graphic(card, show = false) {
  return h(
    'svg',
    { viewBox: '0 0 1000 1000', 'aria-hidden': true },
    ...card.artwork.map(({ color, d }) => h('path', { key: color, d, fill: color, fillRule: 'evenodd' })),
    show &&
      h('path', { d: card.wires, stroke: 'currentColor', strokeWidth: 2, fill: 'none', opacity: 0.26 })
  );
}
function button(label, action, Icon, variant = 'secondary', disabled = false) {
  return h(Button, { onClick: action, variant, disabled }, h(Icon), label);
}
function select(label, options, value, fn) {
  return h(Select, {
    label,
    value,
    onValueChange: fn,
    options: Object.entries({ auto: '随机', ...options }).map(([value, label]) => ({ label, value })),
  });
}
export function Deck({ palette, apply }) {
  const [, refresh] = useState(0);
  const update = () => refresh((n) => n + 1);
  const card = cards[index];
  const choose = (i) => {
    index = i;
    settings = cards[i].options;
    update();
  };
  const change = (key, value) => {
    settings = { ...settings, [key]: value };
    cards[index] = build(card.recipe, settings, key === 'tone' ? palette.slice() : card.custom, card.id);
    update();
  };
  const slider = (label, key, min, max) =>
    h(Slider, {
      label,
      value: settings[key],
      min,
      max,
      step: 1,
      showValue: true,
      format: (v) => v + (key === 'count' ? ' 色' : '%'),
      onValueChange: (v) => change(key, v),
    });
  const start = Math.max(0, Math.min(cards.length - 5, index - 2));
  return h(
    'div',
    { className: 'deck' },
    h(
      'div',
      { className: 'hand' },
      h(
        'div',
        { className: 'print', key: card.id },
        h(
          'div',
          { className: 'stamp' },
          h('span', null, 'NO. ' + String(card.id).padStart(3, '0')),
          h(
            'span',
            null,
            ...card.design.palette.map((c, i) => h('i', { key: i, style: { backgroundColor: c } }))
          )
        ),
        graphic(card, showLines),
        h(
          'div',
          { className: 'caption', 'aria-live': 'polite' },
          h('b', null, families[card.family] + ' · ' + fills[card.fill]),
          h('span', null, card.design.grids.map((g) => presets[g.id][0]).join(' + '))
        )
      ),
      h(
        'div',
        { className: 'recent' },
        h(
          Button,
          {
            variant: 'ghost',
            size: 'sm',
            className: 'icon',
            'aria-label': '上一张',
            disabled: index === 0,
            onClick: () => choose(index - 1),
          },
          h(ChevronLeft)
        ),
        ...cards
          .slice(start, start + 5)
          .map((c, i) =>
            h(
              Button,
              {
                className: 'mini',
                key: c.id,
                variant: 'ghost',
                'aria-label': '查看第 ' + c.id + ' 张',
                'aria-pressed': index === start + i,
                onClick: () => choose(start + i),
              },
              graphic(c)
            )
          ),
        h(
          Button,
          {
            variant: 'ghost',
            size: 'sm',
            className: 'icon',
            'aria-label': '下一张',
            disabled: index === cards.length - 1,
            onClick: () => choose(index + 1),
          },
          h(ChevronRight)
        )
      )
    ),
    h(
      'div',
      { className: 'tuning' },
      h(
        'div',
        { className: 'pair' },
        select('构图', families, settings.family, (v) => change('family', v)),
        select('填色方式', fills, settings.fill, (v) => change('fill', v))
      ),
      h(
        'div',
        { className: 'pair' },
        select('色系', { ...tones, current: '当前色板' }, settings.tone, (v) => change('tone', v)),
        select('图案密度', { 0: '疏朗', 1: '适中', 2: '紧密' }, settings.density, (v) =>
          change('density', v)
        )
      ),
      slider('规整度', 'order', 0, 100),
      slider('动势', 'motion', 0, 100),
      slider('用色上限', 'count', 1, 4),
      h(Checkbox, {
        label: '预览构造网格',
        checked: showLines,
        onCheckedChange: (v) => {
          showLines = v;
          update();
        },
      })
    ),
    h(
      'div',
      { className: 'deal-actions' },
      button(
        '再抽一张',
        () => {
          draw(1, palette);
          update();
        },
        Shuffle
      ),
      button(
        '抽三张',
        () => {
          draw(3, palette);
          update();
        },
        Layers
      ),
      button('应用到画板', () => apply(structuredClone(card.design)), Check, 'primary')
    )
  );
}
