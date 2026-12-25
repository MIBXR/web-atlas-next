// 3D skeletal pose template, merge, shortest-angle wrapping, and interpolation.

export const DEG = Math.PI / 180;

const ANGULAR_FIELDS = new Set([
  'root.yaw',
  'root.roll',
  'root.pitch',
  'head.yaw',
  'tail.phase',
]);

export function rest() {
  return {
    root: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, pivotY: 0, squash: 1 },
    pelvis: { x: 0, y: 25, z: -15, roll: 0 },
    chest: { x: 0, y: 27, z: 13, roll: 0 },
    head: { x: 0, y: 50, z: 22, yaw: 0, pitch: 0, roll: 0 },
    earL: { pitch: 0, splay: 0 },
    earR: { pitch: 0, splay: 0 },
    legFL: { x: 10, y: 0, z: 17, curl: 0 },
    legFR: { x: -10, y: 0, z: 17, curl: 0 },
    legBL: { x: 10, y: 0, z: -17, curl: 0 },
    legBR: { x: -10, y: 0, z: -17, curl: 0 },
    tail: { lift: 35 * DEG, side: 0, curlUp: 40 * DEG, curlSide: 0, wave: 0, phase: 0, ground: 1 },
    eyes: { open: 1, lookX: 0, lookY: 0, happy: 0, dizzy: 0, phase: 0 },
    mouth: { open: 0 },
    spinner: { alpha: 0, phase: 0 },
    shadow: { alpha: 1, scale: 1 },
    fx: { zzz: 0, hearts: 0, stars: 0, impactL: 0, impactR: 0, purr: 0, meow: 0, loud: 1, boil: 0, phase: 0 },
  };
}

export function merge(base, overrides) {
  for (const part in overrides) {
    if (base[part]) Object.assign(base[part], overrides[part]);
  }
  return base;
}

export function make(overrides) {
  return merge(rest(), overrides || {});
}

export function wrap(angle) {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

export function lerp(from, to, t) {
  const out = {};
  for (const part in from) {
    out[part] = {};
    for (const key in from[part]) {
      const a = from[part][key];
      const b = to[part][key];
      out[part][key] = ANGULAR_FIELDS.has(`${part}.${key}`)
        ? a + wrap(b - a) * t
        : a + (b - a) * t;
    }
  }
  return out;
}

export const CatPose = { rest, make, merge, lerp, wrap, DEG };
