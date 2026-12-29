import { palettes } from './palettes.js';

export const shapes = ['linear', 'radial', 'mesh', 'ribbon'];
const percent = x => Math.round(x * 100) + '%';
const pixels = x => (x < 10 ? Math.round(2 * x) / 2 : Math.round(x)) + 'px';

function scaleText(surface, t) {
  const scale = {
    'ribbed-glass': 'ribs about ' + pixels(60 * t) + ' wide',
    smoke: 'biggest lumps about ' + percent(.31 * t) + ' of the height',
    'liquid-metal': 'folds about ' + percent(.31 * t) + ' of the height',
    halftone: 'dots about ' + pixels(15 * t) + ' apart',
    dither: 'square cells about ' + pixels(4.5 * t) + ' wide',
    pixel: 'about ' + Math.round(16 / t) + ' squares across the shorter side',
    thread: 'lines about ' + pixels(10.9 * t) + ' apart',
    grain: 'noise about ' + pixels(1.5 * t) + ' wide',
    silk: 'folds about ' + percent(.3 * t) + ' of the height',
  };
  return scale[surface] ? ', ' + scale[surface] : '';
}

export function stylePrompt(look, prompt, work) {
  const { colors, shape, surface, size, texture, x, y, speed } = look;
  if (work.glassNote) {
    return [
      '请按以下参数实现一款玻璃渐变。只需确认使用场景，按此款直接制作。',
      '',
      '配色按顺序为 ' + colors.join(' → ') + '，在 OKLab 空间插值。',
      '形状采用' + ['线性', '径向', '网格', '丝带'][shape] + '，尺寸 ' + size + ' 倍。',
      '表面采用 ' + work.name + '（' + work.zh + '）。' + work.glassNote,
      '纹理尺度 ' + texture + ' 倍，折射强度 ' + look.strength + ' 倍。',
      '构图以画高为单位，向右偏移 ' + percent(x) + '，向下偏移 ' + percent(y) + '。',
      '初始时间 ' + look.phase + ' 秒，' + (speed ? '速度 ' + speed + ' 倍。' : '保持静止。'),
      '',
      prompt.slice(prompt.indexOf('实现与验收')),
    ].join('\n');
  }
  const palette = palettes.find(item => item.lists.some(list => list.join() === colors.join()));
  const kind = palette ? palette.name.toLowerCase() + '. ' : '';
  const form = [shapes[shape]];
  if (shape === 0) form.push('tilted about 15 degrees');
  if (shape === 3) form.push('the band takes about ' + percent(.4 * size) + ' of the height');
  if (shape === 1) {
    const centerX = percent(.96 + (x + (size - 1) * .46));
    const centerY = percent(1.02 + y + (size - 1) * .46);
    form.push('the center sits ' + centerX + ' across and ' + centerY + ' down');
  }
  if (shape !== 3 && size !== 1) form.push('drawn at ' + percent(size) + ' of its normal size');
  const movement = speed ? 'one wave passes in about ' + Math.round(9 / speed) + ' seconds' : 'none, a still picture';
  const sheet = prompt.slice(prompt.indexOf('Every gradient is three choices'));
  return `Build me this gradient. Ask me only where it's going (a website, an app screen, a post), then build it in full.

- Color: ${kind}${[...colors, colors[0]].join(', ')}
- Shape: ${form.join(', ')}
- Surface: ${surface.replace('-', ' ')}${scaleText(surface, texture)}
- Movement: ${movement}
- Placement: offset (${x.toFixed(3)}, ${y.toFixed(3)}) in canvas heights, positive right and down. Initial time ${look.phase}s.

The sheet below explains these words and how to build it. Where a number above is different from the sheet, use the one above.

${sheet}`;
}
