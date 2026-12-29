export const defaultPreset = { texture: 'smoke', glass: 'reeded' };

// Presets are visual fits to the two sets of posters. Coordinates use canvas heights.
const glass = {
  // shape, size, speed, texture, strength, x, y, phase
  reeded:    [1, 1, 1,    1, 1, 0, 0, 0],
  frosted:   [2, 1, 1.05, 1, 1, 0, 0, 0],
  hammered:  [2, 1, .95,  1, 1, 0, 0, 0],
  block:     [0, 1, .85,  1, 1, 0, 0, 0],
  prism:     [0, 1, .90,  1, 1, 0, 0, 0],
  fishscale: [0, 1, 1,    1, 1, 0, 0, 0],
  bullseye:  [0, 1, 1.05, 1, 1, 0, 0, 0],
  wave:      [0, 1, .90,  1, 1, 0, 0, 0],
  rain:      [0, 1, .95,  1, 1, 0, 0, 0],
  crackle:   [2, 1, .85,  1, 1, 0, 0, 0],
};

const texture = {
  clean:          [3, 1.25, .45, 1,    1, -.05,  .01, 35.7],
  grain:          [3, 1,    .40, .75,  1, -.75, -.21, 5.1],
  dither:         [3, .85,  .45, 1,    1,  .65, -.18, 18],
  halftone:       [3, .85,  .50, .85,  1, -.35,  .02, 16.2],
  smoke:          [3, 1,    1,   1,    1,  0,     0,    16.4],
  'ribbed-glass': [3, .90,  .50, .65,  1,  .70,  .15, 17.7],
  silk:           [3, .95,  .50, 1,    1, -.75,  .09, 5.4],
  pixel:          [3, .95,  .40, 1,    1,  .35, -.18, 33.6],
  'liquid-metal': [3, 1.25, .65, 1.15, 1, -.07,  -.1,   8.8],
  thread:         [3, .90,  .50, .50,  1,  .65, -.08, 18],
};

export function cardLook(work, palettes) {
  const [shape, size, speed, scale, strength, x, y, phase] = glass[work.id] ?? texture[work.id];
  const preset = work.colors ? work.id : work.paper ? 'paper' : '6';
  const colors = palettes.find(item => item.value === preset).colors;
  return { surface: work.id, colors, preset, shape, size, speed, texture: scale, strength, x, y, phase };
}
