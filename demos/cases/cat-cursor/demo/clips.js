// 16 procedural animation clips + Hermite keyframe sequencer and gait helpers.

import { CatPose } from './pose.js';

const { make, DEG } = CatPose;
const TAU = Math.PI * 2;
const sinC = t => Math.sin(t * TAU);
const cosC = t => Math.cos(t * TAU);
const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
const mix = (a, b, t) => a + (b - a) * t;
const ss = (lo, hi, v) => {
  const t = clamp((v - lo) / (hi - lo));
  return t * t * (3 - 2 * t);
};
const frac = t => t - Math.floor(t);
const bump = (t, center, radius) => {
  const d = Math.abs(t - center) / radius;
  return d >= 1 ? 0 : (1 + Math.cos(d * Math.PI)) / 2;
};
const win = (t, a, b, edge) => ss(a, a + edge, t) * (1 - ss(b - edge, b, t));

const clone = pose => {
  const out = {};
  for (const part in pose) out[part] = Object.assign({}, pose[part]);
  return out;
};
const over = (pose, patch) => CatPose.merge(clone(pose), patch);
const add = (pose, delta) => {
  for (const part in delta) {
    for (const key in delta[part]) pose[part][key] += delta[part][key];
  }
  return pose;
};

// Monotonic cubic Hermite keyframe sequencer with per-part follow-through lag
function seq(keys, lag = {}) {
  const count = keys.length;
  const times = keys.map(k => k[0]);
  const parts = Object.keys(keys[0][1]);
  const tracks = {};

  for (const part of parts) {
    tracks[part] = {};
    for (const prop in keys[0][1][part]) {
      const vals = keys.map(k => k[1][part][prop]);
      const slopes = [];
      const mIn = new Array(count).fill(0);
      const mOut = new Array(count).fill(0);
      for (let i = 0; i < count - 1; i++) slopes.push((vals[i + 1] - vals[i]) / (times[i + 1] - times[i]));
      for (let i = 1; i < count - 1; i++) {
        if (keys[i][2] === 'hit') {
          mIn[i] = 2 * slopes[i - 1];
          mOut[i] = 0;
          continue;
        }
        if (slopes[i - 1] * slopes[i] > 0) {
          const dt0 = times[i] - times[i - 1];
          const dt1 = times[i + 1] - times[i];
          const w1 = 2 * dt1 + dt0;
          const w2 = dt1 + 2 * dt0;
          mIn[i] = mOut[i] = (w1 + w2) / (w1 / slopes[i - 1] + w2 / slopes[i]);
        }
      }
      tracks[part][prop] = { v: vals, mi: mIn, mo: mOut };
    }
  }

  const evalTrack = (tr, t) => {
    let i = 0;
    while (i < count - 2 && t >= times[i + 1]) i++;
    const dt = times[i + 1] - times[i];
    const u = clamp((t - times[i]) / dt);
    const u2 = u * u;
    const u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * tr.v[i]
      + (u3 - 2 * u2 + u) * dt * tr.mo[i]
      + (3 * u2 - 2 * u3) * tr.v[i + 1]
      + (u3 - u2) * dt * tr.mi[i + 1];
  };

  return t => {
    const out = {};
    for (const part of parts) {
      const delay = lag[part] || 0;
      const sampleT = delay ? clamp(t - delay * ss(0, 3 * delay, t) * (1 - ss(1 - 3 * delay, 1, t))) : t;
      out[part] = {};
      for (const prop in tracks[part]) out[part][prop] = evalTrack(tracks[part][prop], sampleT);
    }
    return out;
  };
}

const standBase = overrides => CatPose.merge(
  make({ pelvis: { y: 28, z: -16.5 }, chest: { y: 29.5, z: 14 }, head: { y: 53, z: 23 } }),
  overrides || {},
);
const idleRest = standBase({ tail: { lift: 50 * DEG, curlUp: 55 * DEG, side: 0, curlSide: 0 } });

function poseIdle(t) {
  const p = clone(idleRest);
  const breath = 0.5 - 0.5 * cosC(2 * t);
  p.chest.y += 0.9 * breath;
  p.pelvis.y += 0.5 * breath;
  p.head.y += 1.4 * (0.5 - 0.5 * cosC(2 * t - 0.08));
  p.head.x += 0.9 * sinC(t);
  p.head.yaw += 6 * DEG * bump(t, 0.62, 0.2);
  p.head.roll += 4 * DEG * bump(t, 0.62, 0.22);
  p.pelvis.x += 0.7 * sinC(t);
  p.chest.x += 0.7 * sinC(t);
  p.tail.side += 14 * DEG * sinC(t);
  p.tail.curlSide += 30 * DEG * sinC(t - 0.14);
  p.tail.curlUp += 8 * DEG * sinC(2 * t - 0.2);
  p.eyes.open = 1 - bump(t, 0.3, 0.035);
  const earTwitch = bump(t, 0.545, 0.022) + 0.7 * bump(t, 0.6, 0.022);
  p.earL.splay += 24 * DEG * earTwitch;
  p.earL.pitch += 14 * DEG * earTwitch;
  return p;
}
const IDLE_0 = poseIdle(0);

// Walk & Run gait generators
const WALK_CFG = { stride: 40, duty: 0.62 };
const WALK_PHASE = { legBL: 0, legFL: 0.25, legBR: 0.5, legFR: 0.75 };
const RUN_CFG = { stride: 100, duty: 0.27 };
const RUN_PHASE = { legBL: 0, legBR: 0.07, legFR: 0.43, legFL: 0.51 };

function footCycle(phase, stride, duty, liftH) {
  phase = frac(phase);
  const half = (stride * duty) / 2;
  if (phase < duty) return { z: half - stride * phase, y: 0, curl: 0, swing: 0 };
  const u = (phase - duty) / (1 - duty);
  const air = 1 - duty;
  const vel = -stride * air;
  const u2 = u * u;
  const u3 = u2 * u;
  const z = (2 * u3 - 3 * u2 + 1) * -half + (u3 - 2 * u2 + u) * vel + (3 * u2 - 2 * u3) * half + (u3 - u2) * vel;
  const y = liftH * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.85)), 1.25);
  return { z, y, curl: Math.pow(Math.sin(Math.PI * Math.pow(u, 0.7)), 2), swing: Math.sin(Math.PI * u) };
}

function poseWalk(t) {
  const p = standBase();
  for (const leg in WALK_PHASE) {
    const cyc = footCycle(t - WALK_PHASE[leg], WALK_CFG.stride, WALK_CFG.duty, leg[3] === 'F' ? 10.5 : 9);
    const side = leg[4] === 'L' ? 1 : -1;
    const lp = p[leg];
    lp.z += cyc.z;
    lp.y = cyc.y;
    lp.curl = 0.8 * cyc.curl;
    lp.x = side * (8.6 - 1.4 * cyc.swing);
  }
  p.pelvis.y = 27.4 + 1.3 * cosC(2 * t - 0.62);
  p.chest.y = 29 + 1.3 * cosC(2 * t - 1.12);
  p.pelvis.x = 1.6 * cosC(t - 0.31);
  p.chest.x = 1.4 * cosC(t - 0.56);
  p.pelvis.roll = 6 * DEG * cosC(t - 0.31);
  p.chest.roll = 5 * DEG * cosC(t - 0.56);
  p.head.y = 52 + 1.2 * cosC(2 * t - 1.28);
  p.head.z = 24.5 + 0.8 * cosC(2 * t - 0.3);
  p.head.x = 1 * cosC(t - 0.62);
  p.head.pitch = 3 * DEG + 2.2 * DEG * cosC(2 * t - 0.2);
  p.head.roll = -2 * DEG * cosC(t - 0.6);
  p.earL.pitch = p.earR.pitch = 5 * DEG + 3 * DEG * cosC(2 * t - 0.45);
  Object.assign(p.tail, {
    lift: 48 * DEG + 4 * DEG * cosC(2 * t - 0.8),
    curlUp: 62 * DEG + 9 * DEG * cosC(2 * t - 1.05),
    side: 12 * DEG * cosC(t - 0.45),
    curlSide: 30 * DEG * cosC(t - 0.68),
  });
  return p;
}

function poseRun(t) {
  const p = standBase();
  const stretch = cosC(t - 0.36);
  const flight = 0.5 + 0.5 * cosC(2 * t - 0.74);
  for (const leg in RUN_PHASE) {
    const front = leg[3] === 'F';
    const side = leg[4] === 'L' ? 1 : -1;
    const cyc = footCycle(t - RUN_PHASE[leg], RUN_CFG.stride, RUN_CFG.duty, front ? 13 : 12);
    const lp = p[leg];
    lp.z = (front ? 22 : -16) + cyc.z;
    lp.y = cyc.y;
    lp.curl = 0.9 * cyc.curl;
    lp.x = side * (front ? 7.5 : 9);
  }
  p.pelvis.y = 26 + 4 * flight + 4.5 * cosC(t - 0.86);
  p.chest.y = 27 + 4 * flight + 4 * cosC(t - 0.3);
  p.pelvis.z = -16 - 4.5 * stretch;
  p.chest.z = 14 + 5 * stretch;
  p.head.y = 47 + 4 * flight + 2.6 * cosC(t - 0.36);
  p.head.z = 27 + 5 * stretch;
  p.head.pitch = 7 * DEG - 6 * DEG * cosC(t - 0.42);
  p.earL.pitch = p.earR.pitch = 18 * DEG + 7 * DEG * cosC(t - 0.62);
  p.earL.splay = p.earR.splay = 6 * DEG;
  Object.assign(p.tail, {
    lift: 20 * DEG + 13 * DEG * cosC(t - 0.16),
    curlUp: 12 * DEG + 28 * DEG * cosC(t - 0.42),
    side: 5 * DEG * sinC(t),
    curlSide: 10 * DEG * sinC(t - 0.15),
    wave: 0.1,
    phase: -TAU * t,
  });
  p.shadow.scale = 1 - 0.1 * flight;
  p.shadow.alpha = 1 - 0.15 * flight;
  return p;
}

// Sit, Loading, Sleep, Lie down, Wake up
const SIT_BASE = make({
  pelvis: { y: 14, z: -6 },
  chest: { y: 33, z: 3.5 },
  head: { y: 62.5, z: 12, yaw: 0.47, roll: 0.15, pitch: -0.04 },
  legFL: { x: 7.5, z: 18 },
  legFR: { x: -7.5, z: 18 },
  legBL: { x: 16, z: 8 },
  legBR: { x: -16, z: 8 },
  tail: { lift: 0, side: 2.35, curlUp: 0, curlSide: -2.1 },
});

function poseSit(t) {
  const p = clone(SIT_BASE);
  const breath = 0.5 - 0.5 * cosC(2 * t);
  p.chest.y += 0.9 * breath;
  p.head.y += 1.3 * (0.5 - 0.5 * cosC(2 * t - 0.08));
  p.head.x += 0.5 * sinC(t);
  p.head.roll += 3 * DEG * sinC(t);
  p.tail.curlSide += 16 * DEG * sinC(t - 0.1);
  p.tail.side += 4 * DEG * sinC(t);
  p.tail.curlUp += 14 * DEG * bump(t, 0.55, 0.13);
  p.eyes.open = 1 - bump(t, 0.4, 0.035);
  const twitch = bump(t, 0.7, 0.025);
  p.earR.splay += 22 * DEG * twitch;
  p.earR.pitch += 12 * DEG * twitch;
  return p;
}

function poseLoading(t) {
  const p = clone(SIT_BASE);
  const breath = 0.5 - 0.5 * cosC(2 * t);
  p.chest.y += 0.8 * breath;
  p.head.y += 1.3 * (0.5 - 0.5 * cosC(2 * t - 0.08));
  const tiltL = win(t, 0.12, 0.46, 0.09);
  const tiltR = win(t, 0.58, 0.92, 0.09);
  p.head.roll += 9 * DEG * tiltL - 8 * DEG * tiltR;
  p.head.x += 1.6 * tiltL - 1.4 * tiltR;
  p.earL.splay += 5 * DEG * tiltL;
  p.earR.splay += 5 * DEG * tiltR;
  p.eyes.lookX = 0;
  p.eyes.open = 1 - bump(t, 0.53, 0.03);
  p.tail.curlSide += 16 * DEG * sinC(t - 0.1);
  p.tail.side += 4 * DEG * sinC(t);
  p.spinner.alpha = 1;
  p.spinner.phase = frac(0.75 + 4 * t);
  return p;
}

const SLEEP_BASE = make({
  pelvis: { x: 6, y: 12, z: -15 },
  chest: { x: -2, y: 12, z: 5 },
  head: { x: 4, y: 14, z: 22, yaw: 52 * DEG, pitch: 10 * DEG, roll: 14 * DEG },
  earL: { pitch: 8 * DEG, splay: 6 * DEG },
  earR: { pitch: 8 * DEG, splay: 4 * DEG },
  legFL: { x: 13, z: 9, curl: 1 },
  legFR: { x: -4, z: 16, curl: 1 },
  legBL: { x: 17, z: 1, curl: 0.6 },
  legBR: { x: -9, z: -10, curl: 0.6 },
  tail: { lift: -10 * DEG, side: 84 * DEG, curlUp: 0, curlSide: 140 * DEG },
  eyes: { open: 0 },
  shadow: { scale: 1.05 },
});

function poseSleep(t) {
  const p = clone(SLEEP_BASE);
  const breath = 0.5 - 0.5 * cosC(t);
  p.root.squash = 1 + 0.035 * breath;
  p.chest.y += 1.3 * breath;
  p.pelvis.y += 1 * breath;
  p.head.y += 0.7 * (0.5 - 0.5 * cosC(t - 0.08));
  p.tail.curlSide += 5 * DEG * breath;
  const twitch = bump(t, 0.72, 0.03) + 0.6 * bump(t, 0.79, 0.03);
  p.earL.splay += 14 * DEG * twitch;
  p.fx.zzz = 1;
  p.fx.phase = t;
  return p;
}
const SLEEP_0 = poseSleep(0);

const lieDownSeq = (() => {
  const sit = over(SIT_BASE, { eyes: { open: 1 }, head: { pitch: 3 * DEG } });
  const crouch = over(SIT_BASE, {
    pelvis: { y: 11, z: -12 }, chest: { y: 12, z: 6 },
    head: { y: 32, z: 16, pitch: 6 * DEG, yaw: 8 * DEG },
    legFL: { x: 8, z: 24 }, legFR: { x: -8, z: 24 }, legBL: { x: 13, z: -5 }, legBR: { x: -12, z: -6 },
    tail: { side: 112 * DEG, curlSide: 0 }, eyes: { open: 0.78 },
  });
  const curl = over(SLEEP_BASE, {
    pelvis: { y: 13 }, head: { y: 22, x: 5, z: 21, yaw: 36 * DEG, roll: 5 * DEG, pitch: 2 * DEG },
    chest: { y: 13 }, legFL: { z: 19, curl: 0.6 }, legFR: { z: 19, curl: 0.6 },
    tail: { curlSide: 100 * DEG }, eyes: { open: 0.08 },
  });
  const settle = over(SLEEP_0, { root: { squash: 0.95 }, head: { y: 13.2 }, fx: { zzz: 0 } });
  return seq([[0, IDLE_0], [0.26, sit], [0.36, over(sit, { head: { y: 61 } })], [0.58, crouch], [0.78, curl], [0.9, settle], [1, SLEEP_0]], { tail: 0.05, earL: 0.03, earR: 0.03, head: 0.02 });
})();

function poseLieDown(t) {
  const p = lieDownSeq(t);
  p.eyes.open *= 1 - bump(t, 0.33, 0.045);
  p.legBL.y += 3.5 * bump(t, 0.12, 0.07);
  p.legBR.y += 3.5 * bump(t, 0.19, 0.07);
  p.legFL.y += 3 * bump(t, 0.43, 0.05);
  p.legFR.y += 3 * bump(t, 0.5, 0.05);
  p.fx.zzz = ss(0.92, 1, t);
  p.fx.phase = 0;
  return p;
}

function headShake(p, t, a, b, cycles) {
  if (t <= a || t >= b) return;
  const u = (t - a) / (b - a);
  const env = Math.pow(Math.sin(Math.PI * u), 1.2);
  const w = sinC(cycles * u);
  const earW = sinC(cycles * u - 0.16);
  p.head.roll += 15 * DEG * env * w;
  p.head.yaw += 13 * DEG * env * w;
  p.earL.splay += 20 * DEG * env * (0.6 - earW);
  p.earR.splay += 20 * DEG * env * (0.6 + earW);
  p.chest.roll += 4 * DEG * env * sinC(cycles * u - 0.1);
  p.tail.curlSide -= 14 * DEG * env * sinC(cycles * u - 0.3);
  p.eyes.open *= 1 - 0.95 * ss(0, 0.2, u) * (1 - ss(0.8, 1, u));
}

const wakeSeq = (() => {
  const blink = over(SLEEP_BASE, { head: { y: 24, x: 8, yaw: 26 * DEG, roll: 4 * DEG, pitch: 0 }, eyes: { open: 0.55 }, fx: { zzz: 0 } });
  const rise = over(IDLE_0, { pelvis: { y: 21, z: -14 }, chest: { y: 19, z: 7 }, head: { y: 40, z: 18, pitch: 4 * DEG }, legFL: { z: 20 }, legFR: { z: 20 }, tail: { lift: 30 * DEG, side: 20 * DEG, curlSide: 30 * DEG }, eyes: { open: 0.6 } });
  const bow = over(IDLE_0, { pelvis: { y: 32, z: -18 }, chest: { y: 13, z: 7 }, head: { y: 27, z: 21, pitch: -8 * DEG }, legFL: { x: 11, z: 38 }, legFR: { x: -11, z: 38 }, legBL: { x: 11, z: -18 }, legBR: { x: -11, z: -18 }, earL: { pitch: 13 * DEG, splay: 10 * DEG }, earR: { pitch: 13 * DEG, splay: 10 * DEG }, tail: { lift: 88 * DEG, curlUp: 55 * DEG }, eyes: { open: 0 } });
  const deepBow = over(bow, { pelvis: { y: 33.5, z: -19 }, chest: { y: 11.5 }, head: { y: 25, pitch: -14 * DEG }, legFL: { z: 40 }, legFR: { z: 40 }, tail: { lift: 96 * DEG, curlUp: 40 * DEG } });
  const up = over(IDLE_0, { pelvis: { y: 27 }, chest: { y: 31, z: 15 }, head: { y: 55, z: 24, pitch: -3 * DEG }, eyes: { open: 0.35 } });
  return seq([[0, SLEEP_0], [0.13, blink], [0.2, over(blink, { head: { y: 24.6 } })], [0.34, rise], [0.46, bow], [0.6, deepBow], [0.74, up], [0.9, over(IDLE_0, {})], [1, IDLE_0]], { tail: 0.035, earL: 0.025, earR: 0.025 });
})();

function poseWake(t) {
  const p = wakeSeq(t);
  p.fx.zzz = 1 - ss(0, 0.09, t);
  p.fx.phase = 0;
  p.legFL.y += 4 * bump(t, 0.27, 0.05) + 3 * bump(t, 0.4, 0.05) + 5 * bump(t, 0.66, 0.05);
  p.legFR.y += 4 * bump(t, 0.31, 0.05) + 3 * bump(t, 0.43, 0.05) + 5 * bump(t, 0.7, 0.05);
  p.tail.curlSide += 8 * DEG * win(t, 0.44, 0.62, 0.05) * Math.sin(t * 230);
  headShake(p, t, 0.76, 0.93, 3.5);
  p.eyes.open *= 1 - bump(t, 0.17, 0.03);
  return p;
}

// Paw swats (left, right, both)
const PAW_HIT = 0.4;
const PAW_REACH = { x: 5, z: 40 };
const DEFAULT_YAW = -45 * DEG;

function mirrorPose(pose) {
  const out = clone(pose);
  for (const prefix of ['ear', 'leg']) {
    for (const part in pose) {
      if (part.startsWith(prefix) && part.endsWith('L')) {
        const right = part.slice(0, -1) + 'R';
        out[part] = Object.assign({}, pose[right]);
        out[right] = Object.assign({}, pose[part]);
      }
    }
  }
  for (const part in out) {
    for (const prop of ['x', 'yaw', 'roll', 'side', 'curlSide', 'lookX']) {
      if (prop in out[part]) out[part][prop] = -out[part][prop] || 0;
    }
  }
  const tmp = out.fx.impactL;
  out.fx.impactL = out.fx.impactR;
  out.fx.impactR = tmp;
  return out;
}

const makePawSeq = (base, openYaw) => {
  const wind = openYaw
    ? over(base, { root: { yaw: 24 * DEG }, pelvis: { x: 0, y: 21, z: -13 }, chest: { x: -4, y: 36, z: 7, roll: 10 * DEG }, head: { x: -9, y: 57, z: 14, yaw: 2 * DEG, pitch: 2 * DEG, roll: -16 * DEG }, legFL: { x: 38, y: 55, z: 10, curl: 0.1 } })
    : over(base, { root: { yaw: 0 }, pelvis: { x: 0, y: 21, z: -15 }, chest: { x: -4, y: 36, z: 2, roll: 10 * DEG }, head: { x: -9, y: 57, z: 6, yaw: 4 * DEG, pitch: 2 * DEG, roll: -14 * DEG }, legFL: { x: 27, y: 47, z: 26, curl: 0.15 } });
  CatPose.merge(wind, { legFR: { z: 16 }, earL: { pitch: 10 * DEG }, earR: { pitch: 10 * DEG }, tail: { side: -10 * DEG, curlSide: -24 * DEG } });
  const slap = over(base, {
    pelvis: { x: 0, y: 26.5, z: -12 }, chest: { x: 2, y: 20.5, z: 18, roll: 7 * DEG },
    head: { x: 0, y: 39, z: 25, yaw: 6 * DEG, pitch: 14 * DEG, roll: 5 * DEG },
    legFL: { x: PAW_REACH.x, y: 0, z: PAW_REACH.z, curl: 0 }, legFR: { z: 16 },
    earL: { pitch: 24 * DEG, splay: 6 * DEG }, earR: { pitch: 24 * DEG, splay: 6 * DEG },
    tail: { lift: 60 * DEG, side: 4 * DEG, curlSide: 4 * DEG },
  });
  const hold = over(slap, { chest: { y: 19.8 }, head: { y: 38 }, legFL: { z: PAW_REACH.z + 0.6 } });
  const recover = over(base, { chest: { y: 28, z: 14.5 }, head: { y: 50, z: 23.5, pitch: 4 * DEG }, legFL: { x: 9, y: 7, z: 25, curl: 0.5 } });
  return seq([[0, base], [0.24, wind], [PAW_HIT, slap, 'hit'], [0.55, hold], [0.76, recover], [1, base]], { tail: 0.07, earL: 0.03, earR: 0.03 });
};

const makePawBlender = base => {
  const wide = makePawSeq(base, true);
  const tight = makePawSeq(base, false);
  return (t, blend) => CatPose.lerp(tight(t), wide(t), blend);
};
const pawLBlend = makePawBlender(IDLE_0);
const pawRBlend = makePawBlender(mirrorPose(IDLE_0));

function evalPaw(t, blend, side) {
  const p = (side > 0 ? pawLBlend : pawRBlend)(t, blend);
  const cy = Math.cos(p.root.yaw), sy = Math.sin(p.root.yaw);
  for (const leg of ['legFR', 'legBL', 'legBR']) {
    const lp = p[leg];
    const x = lp.x, z = lp.z;
    lp.x = x * cy - z * sy;
    lp.z = z * cy + x * sy;
  }
  p.fx.impactL = t < PAW_HIT ? 0 : Math.pow(clamp(1 - (t - PAW_HIT) / 0.36), 1.4);
  if (t >= PAW_HIT) p.fx.phase = t < 1 ? clamp((t - PAW_HIT) / 0.36) : 0;
  return side > 0 ? p : mirrorPose(p);
}

const yawBlend = (yaw, side) => Math.max(ss(-0.6, 0.6, -side * Math.sin(yaw)), ss(-0.1, 0.6, -Math.cos(yaw)));
const posePawLeft = (t, yaw = DEFAULT_YAW) => evalPaw(t, yawBlend(yaw, 1), 1);
const posePawRight = (t, yaw = DEFAULT_YAW) => evalPaw(t, yawBlend(yaw, -1), -1);

const pawBothSeq = (() => {
  const sym = (body, paw) => over(IDLE_0, Object.assign(body, { legFL: paw, legFR: Object.assign({}, paw, { x: -paw.x }) }));
  const prep = sym({ pelvis: { y: 22, z: -15 }, chest: { y: 25, z: 9 }, head: { x: 0, y: 46, z: 19, pitch: 6 * DEG }, earL: { pitch: 8 * DEG }, earR: { pitch: 8 * DEG } }, { x: 11, y: 4, z: 19, curl: 0.5 });
  const rear = sym({ pelvis: { x: 0, y: 21, z: -13 }, chest: { x: 0, y: 43, z: 0 }, head: { x: 0, y: 65, z: 6, yaw: 0, pitch: -4 * DEG, roll: 0 }, earL: { pitch: 10 * DEG, splay: 8 * DEG }, earR: { pitch: 10 * DEG, splay: 8 * DEG }, tail: { lift: 25 * DEG, curlUp: 50 * DEG, side: 0, curlSide: 0 }, eyes: { open: 1.12 } }, { x: 39, y: 58, z: 9, curl: 0.1 });
  const slam = sym({ pelvis: { x: 0, y: 28, z: -11 }, chest: { x: 0, y: 19.5, z: 18 }, head: { x: 0, y: 37, z: 26, yaw: 0, pitch: 16 * DEG, roll: 0 }, earL: { pitch: 28 * DEG, splay: 10 * DEG }, earR: { pitch: 28 * DEG, splay: 10 * DEG }, tail: { lift: 72 * DEG, side: 0, curlSide: 0 } }, { x: 7.5, y: 0, z: PAW_REACH.z, curl: 0 });
  const hold = over(slam, { chest: { y: 18.6 }, head: { y: 35.5 } });
  const recover = sym({ chest: { y: 28, z: 14.5 }, head: { x: 0, y: 50, z: 23.5, pitch: 4 * DEG } }, { x: 9.5, y: 6, z: 25, curl: 0.5 });
  return seq([[0, IDLE_0], [0.07, prep], [0.27, rear], [PAW_HIT, slam, 'hit'], [0.56, hold], [0.78, recover], [1, IDLE_0]], { tail: 0.07, earL: 0.03, earR: 0.03 });
})();

function posePawBoth(t, yaw = DEFAULT_YAW) {
  const p = pawBothSeq(t);
  const twist = -38 * DEG * Math.sin(yaw) * ss(0.04, 0.24, t) * (1 - ss(0.28, PAW_HIT, t));
  p.root.yaw += twist;
  for (const leg of ['legBL', 'legBR']) {
    const lp = p[leg];
    const x = lp.x, z = lp.z;
    lp.x = x * Math.cos(twist) - z * Math.sin(twist);
    lp.z = z * Math.cos(twist) + x * Math.sin(twist);
  }
  p.fx.impactL = p.fx.impactR = t < PAW_HIT ? 0 : Math.pow(clamp(1 - (t - PAW_HIT) / 0.36), 1.4);
  if (t >= PAW_HIT) p.fx.phase = t < 1 ? clamp((t - PAW_HIT) / 0.36) : 0;
  return p;
}

// Turning footstep helper for Purr 360 & Spin and fall
function turnSteps(p, yaw, stepArc, duty, liftH, weight, phases) {
  for (const leg in phases) {
    const cyc = frac(yaw / stepArc - phases[leg]);
    const lp = p[leg];
    let ang, lift = 0, curl = 0;
    if (cyc < duty) {
      ang = stepArc * (duty / 2 - cyc);
    } else {
      const u = (cyc - duty) / (1 - duty);
      ang = stepArc * duty * (ss(0, 1, u) - 0.5);
      lift = Math.sin(Math.PI * u);
      curl = lift * lift;
    }
    ang *= weight;
    const x = lp.x, z = lp.z;
    lp.x = x * Math.cos(ang) + z * Math.sin(ang);
    lp.z = z * Math.cos(ang) - x * Math.sin(ang);
    lp.y += liftH * weight * lift;
    lp.curl = Math.max(lp.curl, 0.9 * weight * curl);
  }
}

const TURN_PHASES = { legFL: 0, legBR: 0.04, legFR: 0.5, legBL: 0.54 };
const purrSeq = (() => {
  const dip = over(IDLE_0, { chest: { y: 27 }, head: { y: 49, pitch: 6 * DEG }, pelvis: { y: 26 }, tail: { lift: 60 * DEG } });
  const proud = over(IDLE_0, { chest: { y: 32, z: 14 }, pelvis: { y: 29.5 }, head: { y: 57, z: 22, pitch: -7 * DEG }, tail: { lift: 90 * DEG, curlUp: 6 * DEG } });
  return seq([[0, IDLE_0], [0.07, dip], [0.17, proud], [0.84, proud], [0.93, over(IDLE_0, { chest: { y: 28.5 }, head: { y: 51 } })], [1, IDLE_0]], { tail: 0.03, earL: 0.02, earR: 0.02 });
})();

function posePurr360(t) {
  const p = purrSeq(t);
  const env = win(t, 0.07, 0.95, 0.1);
  const u = clamp((t - 0.09) / 0.8);
  const ramp = 0.16;
  const yaw = (TAU * (u < ramp ? (u * u) / (2 * ramp) : u > 1 - ramp ? 1 - ramp - ((1 - u) * (1 - u)) / (2 * ramp) : u - ramp / 2)) / (1 - ramp);
  p.root.yaw = t >= 0.89 ? TAU : yaw;
  const steps = 6;
  const stepPhase = (p.root.yaw / TAU) * steps;
  turnSteps(p, p.root.yaw, TAU / steps, 0.56, 12, win(t, 0.08, 0.92, 0.07), TURN_PHASES);
  p.chest.y += 1.9 * env * (0.5 - 0.5 * cosC(2 * stepPhase - 0.05));
  p.pelvis.y += 1.6 * env * (0.5 - 0.5 * cosC(2 * stepPhase - 0.12));
  p.head.y += 2 * env * (0.5 - 0.5 * cosC(2 * stepPhase - 0.16));
  p.head.roll += 7 * DEG * env * sinC(stepPhase - 0.1);
  p.head.yaw += 14 * DEG * env;
  p.chest.roll += 4 * DEG * env * sinC(stepPhase);
  p.pelvis.roll -= 4 * DEG * env * sinC(stepPhase);
  p.tail.wave += 0.1 * env;
  p.tail.phase = -TAU * 9 * t;
  p.tail.curlSide += 9 * DEG * env * Math.sin(TAU * 17 * t) - 10 * DEG * env * win(t, 0.1, 0.9, 0.15);
  p.eyes.happy = ss(0.09, 0.14, t) * (1 - ss(0.9, 0.95, t));
  p.fx.purr = env;
  p.fx.hearts = win(t, 0.16, 0.97, 0.1);
  p.fx.phase = t < 1 ? frac(t * 2) : 0;
  return p;
}

// Spin and fall (hard shake)
const SPIN_CFG = { a: 0.05, b: 0.4, turns: 3 };
const spinYawCurve = (() => {
  const speed = u => Math.min(1, u / 0.14) * Math.pow(1 - u, 0.75);
  const table = [0];
  for (let i = 0; i < 200; i++) table.push(table[i] + speed((i + 0.5) / 200));
  return t => {
    const pos = clamp((t - SPIN_CFG.a) / (SPIN_CFG.b - SPIN_CFG.a)) * 200;
    const i = Math.min(199, Math.floor(pos));
    return (SPIN_CFG.turns * TAU * mix(table[i], table[i + 1], pos - i)) / table[200];
  };
})();

const spinFallSeq = (() => {
  const brace = { legFL: { x: 14, z: 19 }, legFR: { x: -14, z: 19 }, legBL: { x: 14, z: -19 }, legBR: { x: -14, z: -19 } };
  const wind = over(IDLE_0, { root: { yaw: -26 * DEG }, chest: { y: 22 }, pelvis: { y: 21 }, head: { y: 42, yaw: -14 * DEG }, tail: { side: 20 * DEG, curlSide: 40 * DEG }, earL: { pitch: 8 * DEG }, earR: { pitch: 8 * DEG } });
  const whirl = over(over(IDLE_0, brace), { chest: { y: 26 }, pelvis: { y: 24 }, head: { y: 48, pitch: -2 * DEG }, earL: { pitch: 8 * DEG, splay: 14 * DEG }, earR: { pitch: 8 * DEG, splay: 14 * DEG }, tail: { lift: 30 * DEG, curlUp: 10 * DEG, side: -25 * DEG, curlSide: -95 * DEG }, eyes: { dizzy: 0.7 } });
  const wobbleL = over(over(IDLE_0, brace), { root: { roll: -10 * DEG }, chest: { x: 6, y: 24 }, pelvis: { x: 3, y: 22 }, head: { x: 12, y: 44, roll: -18 * DEG, pitch: 4 * DEG }, tail: { lift: 45 * DEG, side: 25 * DEG, curlSide: 60 * DEG }, eyes: { dizzy: 1 }, legFR: { y: 9, x: -14, z: 21, curl: 0.3 }, legBR: { y: 4 } });
  const wobbleR = over(over(IDLE_0, brace), { root: { roll: 13 * DEG, yaw: -10 * DEG }, chest: { x: -6, y: 25 }, pelvis: { x: -4, y: 22 }, head: { x: -14, y: 45, roll: 20 * DEG, pitch: -6 * DEG }, tail: { lift: 60 * DEG, side: -20 * DEG, curlSide: -50 * DEG }, eyes: { dizzy: 1 }, legFL: { y: 17, x: 18, z: 22, curl: 0.2 }, legBL: { y: 9, x: 17 } });
  const flop = over(IDLE_0, { root: { roll: 90 * DEG, yaw: -30 * DEG, x: 24, z: 6, y: 7 }, chest: { y: 25, z: 11 }, pelvis: { y: 25 }, head: { x: -2, y: 38, z: 27, yaw: 8 * DEG, pitch: 40 * DEG }, legFL: { x: 12, y: -6, z: 18 }, legFR: { x: -6, y: -8, z: 23 }, legBL: { x: 12, y: -6, z: -18 }, legBR: { x: -6, y: -8, z: -23 }, tail: { lift: 25 * DEG, side: -10 * DEG, curlUp: 25 * DEG, curlSide: 0 }, eyes: { dizzy: 1 } });
  const upside = over(flop, { root: { roll: 150 * DEG, yaw: -35 * DEG, x: 12, z: 9, y: 9 }, head: { y: 34, yaw: -25 * DEG, pitch: 62 * DEG }, legFL: { x: 24, y: -13, z: 13 }, legFR: { x: -24, y: -9, z: 12 }, legBL: { x: 26, y: -8, z: -22 }, legBR: { x: -18, y: -13, z: -22 }, tail: { side: 0, curlUp: -20 * DEG, curlSide: -55 * DEG } });
  const bounce = over(upside, { root: { roll: 162 * DEG, y: 13 }, head: { pitch: 50 * DEG }, legFL: { x: 28, y: -14, z: 18 }, legBL: { x: 30, y: -8, z: -28 }, legFR: { x: -23, y: -10 }, legBR: { x: -21, y: -14 }, tail: { curlUp: 20 * DEG } });
  const righting = over(IDLE_0, { root: { roll: 34 * DEG, yaw: -14 * DEG, x: 8, y: 3 }, chest: { y: 18 }, pelvis: { y: 17 }, head: { x: 5, y: 37, z: 21, pitch: 14 * DEG, roll: -16 * DEG }, eyes: { dizzy: 0.5 }, legFL: { x: 15, z: 20 }, legFR: { x: -6, z: 17 }, legBL: { x: 14 }, legBR: { x: -7 } });
  const settle = over(over(IDLE_0, brace), { chest: { y: 25 }, pelvis: { y: 23.5 }, head: { y: 46, pitch: 5 * DEG } });
  return seq([[0, IDLE_0], [0.05, wind], [0.13, whirl], [0.34, whirl], [0.43, wobbleL], [0.51, wobbleR], [0.57, flop, 'hit'], [0.61, bounce], [0.65, upside], [0.82, upside], [0.885, righting], [0.925, settle], [1, IDLE_0]], { tail: 0.02, earL: 0.012, earR: 0.012 });
})();

function bakeRootRollOffset(p) {
  const rx = p.root.x, rz = p.root.z;
  const cr = Math.cos(p.root.roll), sr = Math.sin(p.root.roll);
  p.root.x = p.root.z = 0;
  for (const part of ['pelvis', 'chest', 'head', 'legFL', 'legFR', 'legBL', 'legBR']) {
    p[part].x += rx * cr;
    p[part].y -= rx * sr;
    p[part].z += rz;
  }
  return p;
}

function poseSpinFall(t) {
  const p = bakeRootRollOffset(spinFallSeq(t));
  const u = clamp((t - SPIN_CFG.a) / (SPIN_CFG.b - SPIN_CFG.a));
  const yaw = spinYawCurve(t);
  const spinEnv = win(t, 0.07, 0.43, 0.05);
  p.root.yaw += yaw;
  turnSteps(p, yaw, TAU * 0.42, 0.5, 12, spinEnv, TURN_PHASES);
  p.root.x += 3.5 * spinEnv * sinC(yaw / TAU);
  p.root.z += 3.5 * spinEnv * cosC(yaw / TAU);
  p.root.roll += 6 * DEG * spinEnv * sinC(u * 3);
  p.head.roll += 9 * DEG * spinEnv * sinC(u * 3 - 0.12);
  const kickEnv = win(t, 0.64, 0.85, 0.05);
  const kickT = (t - 0.64) / 0.115;
  p.legFL.z += 3.5 * kickEnv * sinC(kickT);
  p.legBL.z += 3 * kickEnv * sinC(kickT - 0.3);
  p.legFR.z += 2 * kickEnv * sinC(kickT - 0.5);
  p.legBR.y += 2 * kickEnv * sinC(kickT - 0.2);
  p.head.roll += 7 * DEG * kickEnv * sinC(kickT * 0.5);
  p.tail.curlUp += 40 * DEG * bump(t, 0.745, 0.05);
  p.eyes.dizzy = ss(0.12, 0.2, t) * (1 - ss(0.885, 0.9, t));
  headShake(p, t, 0.885, 0.985, 3);
  p.eyes.phase = t < 0.92 ? 3 * t * TAU : 0;
  p.fx.stars = ss(0.52, 0.6, t) * (1 - ss(0.85, 0.9, t));
  p.fx.phase = t < 0.95 ? frac(t * 3) : 0;
  return p;
}

// Stretch (dragging yarn / files), Meow, Roll
function stretchAt(t, height) {
  const h = clamp(height / 34);
  const fast = 0.5 - 0.5 * cosC(2 * t);
  const slow = 0.5 - 0.5 * cosC(t);
  const p = over(IDLE_0, {
    pelvis: { x: 0, y: 32 - 2 * h, z: -20 - 1.5 * slow },
    chest: { x: 0, y: 15.5 + 8 * h + 0.6 * fast, z: 11 - slow },
    head: { x: 0, y: 32 + 27 * h + 0.8 * fast, z: 21 - 9 * h - slow, yaw: 0, roll: 3 * DEG * sinC(t), pitch: (4 - 2 * h) * DEG },
    earL: { pitch: 14 * DEG, splay: 8 * DEG },
    earR: { pitch: 14 * DEG, splay: 8 * DEG },
    tail: { lift: 74 * DEG, curlUp: 34 * DEG, side: 12 * DEG * sinC(t), curlSide: 34 * DEG * sinC(t - 0.14) },
  });
  for (const side of [1, -1]) {
    const front = p[side > 0 ? 'legFL' : 'legFR'];
    const back = p[side > 0 ? 'legBL' : 'legBR'];
    front.x = side * (6.5 - h);
    front.y = height;
    front.z = PAW_REACH.z;
    front.curl = 0;
    back.z = -22;
  }
  p.eyes.open = 1 - bump(t, 0.5, 0.05);
  return p;
}
const poseStretch = t => stretchAt(t, 0);

const MEOW_DELTA = {
  pelvis: { y: -1.5 },
  chest: { y: 3, z: 1.5 },
  head: { y: 6, z: 3, pitch: -19 * DEG },
  earL: { pitch: 20 * DEG, splay: 16 * DEG },
  earR: { pitch: 20 * DEG, splay: 16 * DEG },
  tail: { lift: 16 * DEG, curlUp: -22 * DEG },
};
const MEOW = { up: 0.17, down: 0.72, end: 0.95 };
const meowAt = t => ss(0.03, MEOW.up, t) * (1 - ss(MEOW.down, MEOW.end, t)) - 0.16 * bump(t, 0.03, 0.05);

function scream(p, amp, loud, clock) {
  const weight = amp * (0.6 + 0.4 * loud);
  const clamped = clamp(amp);
  const vib = Math.max(0, amp) * loud;
  for (const part in MEOW_DELTA) {
    for (const prop in MEOW_DELTA[part]) p[part][prop] += MEOW_DELTA[part][prop] * weight;
  }
  p.mouth.open = Math.max(p.mouth.open, clamped * (0.62 + 0.38 * loud) * (1 + 0.07 * Math.sin(clock * 41)));
  p.head.x += 0.5 * vib * Math.sin(clock * 67);
  p.head.roll += 1.6 * DEG * vib * Math.sin(clock * 53);
  p.eyes.happy = Math.max(p.eyes.happy, ss(0.3, 0.7, amp));
  p.fx.meow = Math.max(p.fx.meow, clamped);
  p.fx.loud = loud;
  p.fx.boil = Math.floor(clock * 7) % 3;
  return p;
}
const poseMeow = t => scream(clone(IDLE_0), meowAt(t), 1, t * 1.1);

const ROLL_BASE = make({
  root: { pivotY: 22 },
  pelvis: { y: 18, z: -10 },
  chest: { y: 26, z: 0 },
  head: { y: 21, z: 14, pitch: 32 * DEG },
  legFL: { x: 7, y: 3, z: 6, curl: 1 },
  legFR: { x: -7, y: 3, z: 6, curl: 1 },
  legBL: { x: 9, y: 2, z: -2, curl: 1 },
  legBR: { x: -9, y: 2, z: -2, curl: 1 },
  tail: { lift: -115 * DEG, curlUp: -120 * DEG, ground: 0 },
});

function poseRoll(t) {
  const p = clone(ROLL_BASE);
  const pitch = TAU * t;
  p.root.pitch = pitch;
  const bounce = Math.pow(0.5 + 0.5 * Math.cos(pitch - 130 * DEG), 1.5);
  p.earL.pitch = p.earR.pitch = (10 + 85 * bounce) * DEG;
  p.root.y = 2 * bounce;
  p.shadow.scale = 1 - 0.06 * bounce;
  return p;
}

const clips = {
  idle: { label: 'Idle', duration: 4, loop: true, frames: 32, pose: poseIdle },
  walk: { label: 'Walk', duration: 0.72, loop: true, frames: 16, pose: poseWalk, strideLength: WALK_CFG.stride },
  run: { label: 'Run', duration: 0.44, loop: true, frames: 12, pose: poseRun, strideLength: RUN_CFG.stride },
  sit: { label: 'Sit', duration: 4, loop: true, frames: 32, pose: poseSit },
  loading: { label: 'Loading', duration: 3.2, loop: true, frames: 32, pose: poseLoading },
  lieDown: { label: 'Lie down', duration: 2.1, loop: false, frames: 32, pose: poseLieDown, next: 'sleep' },
  sleep: { label: 'Sleep', duration: 3.6, loop: true, frames: 32, pose: poseSleep },
  wake: { label: 'Wake up', duration: 2.8, loop: false, frames: 42, pose: poseWake, next: 'idle' },
  pawLeft: { label: 'Left paw', duration: 0.42, loop: false, frames: 16, pose: posePawLeft, next: 'idle', hit: PAW_HIT, reach: { x: PAW_REACH.x, z: PAW_REACH.z } },
  pawRight: { label: 'Right paw', duration: 0.42, loop: false, frames: 16, pose: posePawRight, next: 'idle', hit: PAW_HIT, reach: { x: -PAW_REACH.x, z: PAW_REACH.z } },
  pawBoth: { label: 'Both paws', duration: 0.52, loop: false, frames: 20, pose: posePawBoth, next: 'idle', hit: PAW_HIT, reach: { x: 0, z: PAW_REACH.z } },
  spinFall: { label: 'Spin and fall', duration: 3.6, loop: false, frames: 48, pose: poseSpinFall, next: 'idle' },
  purr360: { label: 'Purr and turn', duration: 2.6, loop: false, frames: 40, pose: posePurr360, next: 'idle' },
  stretch: { label: 'Stretch', duration: 2.8, loop: true, frames: 24, pose: poseStretch },
  meow: { label: 'Meow', duration: 1.1, loop: false, frames: 28, pose: poseMeow, next: 'idle' },
  roll: { label: 'Roll', duration: 0.64, loop: true, frames: 24, pose: poseRoll },
};

const own = {};
let activeAnimal = 'cat';

for (const name in clips) {
  const basePose = clips[name].pose;
  clips[name].pose = (t, yaw) => {
    const override = own[activeAnimal] && own[activeAnimal][name];
    return override ? override(t, yaw, basePose) : basePose(t, yaw);
  };
}

export const CatClips = {
  own,
  get animal() { return activeAnimal; },
  set animal(id) { activeAnimal = id; },
  tools: { sin: sinC, cos: cosC, clamp, mix, ss, frac, bump, win, clone, over, add, seq, DEG, TAU },
  clips,
  scream,
  meowAt,
  MEOW,
  stretchAt,
  names: Object.keys(clips),
  strideLength: { walk: WALK_CFG.stride, run: RUN_CFG.stride },
};
