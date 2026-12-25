// Character cursor state machine: velocity-driven walk/run, shake detector (gentle vs hard),
// foot-planting IK lock, spring follow-through, idle -> sit -> lie down -> sleep -> wake cycle,
// and unified mouse/touch/wheel/scroll input bridge.

import { CatPose } from './pose.js';
import { CatRig } from './rig.js';
import { CatClips } from './clips.js';

const { sin, cos, sqrt, abs, min, max, exp, PI, hypot, atan2, sign, floor } = Math;
const TAU = PI * 2;
const SE = sin(CatRig.ELEVATION);
const SE_POW = Math.pow(SE, 0.62);

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const ss = (lo, hi, v) => { const t = clamp((v - lo) / (hi - lo), 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const frac = v => v - floor(v);
const wrap = CatPose.wrap;
const softCap = (v, lim) => lim * Math.tanh(v / lim);

const DEFAULT_HEADING = -PI / 4;
const PAW_CLIP = { left: 'pawLeft', right: 'pawRight', both: 'pawBoth' };
const PAW_LEGS = { left: ['legFL'], right: ['legFR'], both: ['legFL', 'legFR'] };
const ALL_LEGS = ['legFL', 'legFR', 'legBL', 'legBR'];

export const TUNE = {
  tow: 0.026,
  towMax: 34,
  back: 200,
  backLag: 0.06,
  lead: [0.045, 0.115],
  look: 0.12,
  turn: 21,
  turnMax: 17,
  dash: 0.3,
  jumpPx: 150,
  walkOn: 20,
  walkOff: 9,
  runOn: 185,
  runOff: 130,
  walkRate: 3.5,
  runRate: 4.6,
  stretch: [1.32, 1.8],
  ease: { walk: 2.4, run: 2.9 },
  stepAt: 9,
  stepMax: 17,
  settleAt: 2.2,
  sitAfter: 1,
  sleepAfter: 2.2,
  faceAfter: 0.5,
  wakePx: 5,
  runWakePx: 26,
  fastWake: 0.26,
  hard: { strokes: 4, within: 1, len: 55, speed: 1100, each: 420, even: 0.25 },
  soft: { strokes: 3, min: 0.45, within: 2.6, lenMin: 7, lenMax: 200, durMin: 0.06, dur: 0.36, speedMin: 40, speed: 1100, even: 0.3, grow: 1.5 },
  straight: 1.27,
  cooldown: 1.2,
  quiet: 0.35,
  roll: { rate: [1.15, 3], px: [250, 4500], quiet: 0.16, finish: 3.3, up: 0.9, demo: 1.6 },
  touchLift: 44,
  tapMs: 260,
  longPressMs: 480,
  slop: 10,
};

// Back-and-forth pointer oscillation detector distinguishing gentle pet-shakes from hard dizzy shakes
export class Shake {
  constructor() { this.reset(); }
  reset() { this.S = []; this.L = null; this.k = null; }

  add(x, y, t) {
    const prev = this.L;
    if (!prev) {
      this.L = { x, y, t };
      this.k = { px: x, py: y, pt: t, ex: x, ey: y, et: t, path: 0, pathE: 0 };
      return false;
    }
    const step = hypot(x - prev.x, y - prev.y);
    const cur = this.k;
    if (step < 2.5) {
      if (hypot(cur.ex - cur.px, cur.ey - cur.py) < 4) cur.pt = t;
      return false;
    }
    this.L = { x, y, t };
    cur.path += step;
    const dx = cur.ex - cur.px, dy = cur.ey - cur.py;
    const d = hypot(dx, dy);
    if (d < 4) {
      cur.ex = x; cur.ey = y; cur.et = t; cur.pathE = cur.path;
      return false;
    }
    const proj = ((x - cur.ex) * dx + (y - cur.ey) * dy) / d;
    if (proj >= 0) {
      cur.ex = x; cur.ey = y; cur.et = t; cur.pathE = cur.path;
      return false;
    }
    if (-proj < max(5, 0.1 * d)) return false;

    this.S.push({
      len: d,
      dur: max(0.004, (cur.et - cur.pt) / 1000),
      path: cur.pathE,
      ux: dx / d,
      uy: dy / d,
      t0: cur.pt,
      t: cur.et,
      mx: (cur.ex + cur.px) / 2,
      my: (cur.ey + cur.py) / 2,
    });
    if (this.S.length > 24) this.S.shift();
    const tail = hypot(x - cur.ex, y - cur.ey);
    this.k = { px: cur.ex, py: cur.ey, pt: cur.et, ex: x, ey: y, et: t, path: tail, pathE: tail };
    return true;
  }

  chain(minLen, maxDur) {
    const out = [];
    for (let i = this.S.length - 1; i >= 0; i--) {
      const s = this.S[i];
      const last = out[out.length - 1];
      if (
        s.len < minLen
        || s.dur > maxDur
        || s.path / s.len > TUNE.straight + (s.len < 32 ? 4.5 : 1.5) / s.len
        || (last && (s.ux * last.ux + s.uy * last.uy > -0.78 || last.t0 - s.t > 60))
      ) break;
      out.push(s);
    }
    return out;
  }

  read(now) {
    const hard = TUNE.hard, soft = TUNE.soft;
    const ch = this.chain(soft.lenMin, 0.6);
    const cur = this.k;
    const active = ch.length && now - ch[0].t < 420 ? ch : [];
    const res = { kind: null, n: active.length, x: 0, y: 0, len: 0 };
    if (!active.length) return res;
    const recent = active.slice(0, 2);
    for (const s of recent) {
      res.x += s.mx / recent.length;
      res.y += s.my / recent.length;
      res.len = max(res.len, s.len);
    }
    const sum = (arr, fn) => arr.reduce((a, b) => a + fn(b), 0);
    const even = arr => min(...arr.map(s => s.len)) / max(...arr.map(s => s.len));

    if (active.length >= hard.strokes) {
      const top = active.slice(0, hard.strokes);
      const totalLen = sum(top, s => s.len);
      const totalDur = sum(top, s => s.dur);
      if (
        totalDur <= hard.within
        && totalLen / top.length >= hard.len
        && totalLen / totalDur >= hard.speed
        && top.every(s => s.len / s.dur >= hard.each)
        && even(top) >= hard.even
      ) {
        res.kind = 'hard';
        return res;
      }
    }

    const gentle = active.filter(s => now - s.t0 < soft.within * 1000 && s.len <= soft.lenMax && s.dur >= soft.durMin);
    if (gentle.length >= soft.strokes && gentle.length === active.slice(0, gentle.length).length && gentle[gentle.length - 1] === active[gentle.length - 1]) {
      const totalLen = sum(gentle, s => s.len);
      const totalDur = sum(gentle, s => s.dur);
      const n = gentle.length;
      const spd = arr => sum(arr, s => s.len) / sum(arr, s => s.dur);
      const head = gentle.slice(0, soft.strokes);
      const drift = hypot(head[0].mx - head[head.length - 1].mx, head[0].my - head[head.length - 1].my);
      const curDur = max(0.03, (cur.et - cur.pt) / 1000);
      const curLen = hypot(cur.ex - cur.px, cur.ey - cur.py);
      const accel = spd(gentle.slice(0, 2)) > soft.grow * spd(gentle.slice(2)) || (curLen > 0.6 * gentle[0].len && curLen / curDur > (soft.grow * 1.25 * totalLen) / totalDur);
      if (
        (now - gentle[n - 1].t0) / 1000 >= soft.min
        && totalDur / n <= soft.dur
        && totalLen / totalDur >= soft.speedMin
        && totalLen / totalDur < soft.speed
        && spd(gentle.slice(0, 2)) < soft.speed
        && even(head) >= soft.even
        && drift < (1.1 * totalLen) / n
        && !accel
      ) {
        res.kind = 'soft';
      }
    }
    return res;
  }
}

// Flat pose vector layout for C2 quintic Hermite cross-fading between animations
const ANGULAR = { 'root.yaw': 1, 'root.roll': 1, 'root.pitch': 1, 'head.yaw': 1, 'tail.phase': 1 };
const SKIP_BLEND = { 'eyes.phase': 1, 'fx.phase': 1, 'spinner.phase': 1, 'spinner.alpha': 1 };
const FIELDS = [];
{
  const sample = CatPose.rest();
  for (const part in sample) {
    for (const prop in sample[part]) {
      if (!SKIP_BLEND[`${part}.${prop}`]) FIELDS.push([part, prop, !!ANGULAR[`${part}.${prop}`]]);
    }
  }
}
const FIELD_N = FIELDS.length;
const YAW_FIELD = FIELDS.findIndex(f => f[0] === 'root' && f[1] === 'yaw');

function packPose(pose, out) {
  for (let i = 0; i < FIELD_N; i++) out[i] = pose[FIELDS[i][0]][FIELDS[i][1]];
  return out;
}

function quinticDecay(dur, t) {
  const u = min(1, t / dur);
  const u3 = u * u * u, u4 = u3 * u, u5 = u4 * u;
  return [1 - 10 * u3 + 15 * u4 - 6 * u5, (u - 6 * u3 + 8 * u4 - 3 * u5) * dur];
}

function clampProps(obj, keys) {
  for (const k of keys) obj[k] = clamp(obj[k], 0, 1);
}

function analyzeClips() {
  const C = CatClips.clips;
  const facts = { C };
  const closestT = (clip, a, b, ref) => {
    let bestT = a, bestD = 1e9;
    for (let i = 0; i <= 80; i++) {
      const t = mix(a, b, i / 80);
      const p = C[clip].pose(t);
      let d = 0;
      for (const part of ['pelvis', 'chest', 'head']) {
        for (const axis of ['x', 'y', 'z']) d += (p[part][axis] - ref[part][axis]) ** 2;
      }
      if (d < bestD) { bestD = d; bestT = t; }
    }
    return bestT;
  };
  facts.sitAt = closestT('lieDown', 0, 0.6, C.sit.pose(0));
  const idle0 = C.idle.pose(0);
  facts.riseAt = 0.35;
  for (let i = 0; i <= 100; i++) {
    if (C.wake.pose(i / 100).pelvis.y > 0.8 * idle0.pelvis.y) { facts.riseAt = i / 100; break; }
  }
  facts.gait = {};
  for (const name of ['walk', 'run']) {
    const info = { stride: C[name].strideLength || (CatClips.strideLength || {})[name] || 60, mid: {}, air: [], down: {} };
    for (const leg of ALL_LEGS) info.mid[leg] = [1e9, -1e9];
    const airborne = [];
    for (let i = 0; i < 72; i++) {
      const p = C[name].pose(i / 72);
      let lowest = 1e9;
      for (const leg of ALL_LEGS) {
        lowest = min(lowest, p[leg].y);
        info.mid[leg][0] = min(info.mid[leg][0], p[leg].z);
        info.mid[leg][1] = max(info.mid[leg][1], p[leg].z);
      }
      airborne.push(lowest > 0.4);
    }
    for (const leg of ALL_LEGS) info.mid[leg] = (info.mid[leg][0] + info.mid[leg][1]) / 2;
    for (let i = 0; i < 72; i++) {
      if (!airborne[i]) { info.air.push(-1); continue; }
      let back = 0, fwd = 0;
      while (back < 72 && airborne[(i - back - 1 + 72) % 72]) back++;
      while (fwd < 72 && airborne[(i + fwd + 1) % 72]) fwd++;
      info.air.push((back + 0.5) / (back + fwd + 1));
    }
    info.airAt = ph => info.air[floor(frac(ph) * 72) % 72];
    facts.gait[name] = info;
  }
  const pawL = C.pawLeft;
  facts.hit = pawL.hit || 0.4;
  facts.reach = ((pawL.reach && pawL.reach.z) || pawL.pose(facts.hit).legFL.z) + 1.8;
  facts.spin = (((C.loading.pose(0.02).spinner.phase - C.loading.pose(0).spinner.phase + 1) % 1) / 0.02) / C.loading.duration;
  facts.spin0 = C.loading.pose(0).spinner.phase;
  return facts;
}

export function create(options) {
  const opts = Object.assign({ x: 0, y: 0, scale: 1, reducedMotion: false, heading: DEFAULT_HEADING }, options);
  const facts = analyzeClips();
  const C = facts.C;
  const reach = facts.reach;

  let scale = opts.scale;
  let reduced = !!opts.reducedMotion;
  let boundW = Infinity, boundH = Infinity;
  const listeners = { state: new Set(), hit: new Set(), meow: new Set() };
  const emit = (ev, payload) => { for (const fn of [...listeners[ev]]) fn(payload); };

  const pxToX = x => x / scale;
  const pxToZ = y => y / (scale * SE);
  const xToPx = x => x * scale;
  const zToPx = z => z * scale * SE;

  const ptr = { x: opts.x, y: opts.y, t: null, hist: [], seen: false };
  const shake = new Shake();
  let clockMs = 0;
  let holdW = 0, holdX = 0, holdZ = 0;
  let shakeRead = { n: 0, kind: null };
  let shakeArmed = true, spinCoolUntil = -1e9, purrCoolUntil = -1e9, lastShakeMs = -1e9;
  let pendingShake = null, shakeUsed = false;

  const root = { x: pxToX(ptr.x) - reach * sin(opts.heading), z: pxToZ(ptr.y) - reach * cos(opts.heading) };
  const vel = { x: 0, z: 0 };
  let yaw = opts.heading, yawVel = 0, turnBias = 0, targetYaw = opts.heading;
  let aim = { x: pxToX(ptr.x), z: pxToZ(ptr.y) };
  let dash = null, backDist = 0, backing = false, backSide = 0;
  let turnGoal = null, orbitDemo = null, restGoal = null;
  let moveSpeed = 0, gait = 'idle', gaitPhase = 0, idlePhase = 0;
  let stopTimer = 0, runTimer = 0, fastRatio = 0, hopWake = 0, airLift = 0;
  let idleSec = 0, stillPt = { x: ptr.x, y: ptr.y }, wakeMargin = 0;
  let action = { name: 'idle', t: 0 };
  let loadingOn = false, loadingUntil = 0, spinPhase = 0, spinAlpha = 0;
  let pawAct = null, pawQueue = [], deferredPaws = null;
  let lastState = 'idle', meowAct = null, gripAct = null;
  const rollIn = { d: 0, dir: 1, rate: 0, until: -1e9, demo: -1e9 };

  const curVec = new Float64Array(FIELD_N);
  const prevVec = new Float64Array(FIELD_N);
  const targetVec = new Float64Array(FIELD_N);
  const blendPos = new Float64Array(FIELD_N);
  const blendVel = new Float64Array(FIELD_N);
  let blend = null, lastDt = 1 / 60, fxPhase = 0, dizzyPhase = 0;

  const spring = { vx: 0, vz: 0, tx: 0, tz: 0, ax: 0, az: 0 };
  const tailLag = { x: 0, v: 0 };
  const gaze = { yaw: 0, ex: 0, ey: 0, w: 1 };
  const feet = {};
  let lastSnapshot = null;

  const isShakeAction = name => name === 'spinFall' || name === 'purr360';
  const isRestAction = name => name === 'sit' || name === 'lieDown' || name === 'sleep';
  const startBlend = dur => { blend = { dur, t: 0, fresh: true }; };

  function enterAction(name, blendDur, startT) {
    if (isShakeAction(action.name) || action.name === 'lieDown') {
      const baked = curVec[YAW_FIELD];
      yaw = wrap(yaw + baked);
      targetYaw = wrap(targetYaw + baked);
      prevVec[YAW_FIELD] -= baked;
      curVec[YAW_FIELD] = 0;
      yawVel = 0;
    }
    action = { name, t: startT || 0 };
    startBlend(blendDur);
  }

  function pointerMove(x, y, t) {
    if (!isFinite(x) || !isFinite(y)) return;
    if (t == null || !isFinite(t)) t = clockMs;
    x = clamp(x, 0, boundW);
    y = clamp(y, 0, boundH);
    const dist = hypot(x - ptr.x, y - ptr.y);
    const dt = ptr.t == null ? 1e9 : t - ptr.t;
    if (dt < 0) t = ptr.t;
    const jumped = dist > TUNE.jumpPx && (dt > 70 || !ptr.seen);
    ptr.x = x; ptr.y = y; ptr.t = t; ptr.seen = true;
    if (jumped) { startDash(); shake.reset(); ptr.hist.length = 0; }
    ptr.hist.push({ x, y, t });
    if (ptr.hist.length > 400) ptr.hist.splice(0, 200);
    if (orbitDemo && hypot(x - orbitDemo.px, y - orbitDemo.py) > 18) orbitDemo = null;
    if (!(jumped || orbitDemo) && shake.add(x, y, t)) checkShake(t);
  }

  function checkShake(t) {
    const r = (shakeRead = shake.read(t));
    if (r.n >= 2) lastShakeMs = t;
    if (!r.kind) return;
    if (action.name === 'spinFall' || gripAct || !shakeArmed || t < spinCoolUntil) return;
    if (r.kind === 'soft' && (shakeUsed || t < purrCoolUntil || action.name === 'purr360')) return;
    pendingShake = r.kind === 'hard' ? 'spinFall' : 'purr360';
    shakeArmed = false;
  }

  function startDash() {
    const d = hypot(pxToX(ptr.x) - root.x, pxToZ(ptr.y) - root.z) - reach;
    dash = { v: 0, max: clamp(d / TUNE.dash, 500, 9000) };
  }

  function scroll(dx, dy, t) {
    const delta = abs(dy) >= abs(dx) ? +dy : +dx;
    if (!delta || !isFinite(delta)) return;
    rollIn.d += clamp(delta, -600, 600);
    rollIn.dir = sign(delta);
    const now = t != null && isFinite(t) ? min(t, clockMs + 100) : clockMs;
    rollIn.until = max(rollIn.until, now + TUNE.roll.quiet * 1000);
  }

  function pointerLeave() {
    shake.reset();
    shakeRead = { n: 0, kind: null };
    ptr.seen = false;
  }

  function wakeUp(fast) {
    const cur = action.name;
    const toIdle = dur => { enterAction('idle', dur); gait = 'idle'; idlePhase = 0; };
    if (cur === 'sit' || cur === 'loading' || cur === 'roll' || (cur === 'lieDown' && action.t < facts.sitAt + 0.12)) {
      toIdle(0.17);
    } else if (cur === 'purr360') {
      toIdle(0.14);
    } else if (cur === 'lieDown' || cur === 'sleep') {
      enterAction('wake', cur === 'sleep' ? 0.05 : 0.12);
      action.full = !fast;
      if (fast && !reduced) hopWake = 1;
    } else if (cur === 'wake' && fast && action.full) {
      if (action.t > facts.riseAt) toIdle(0.16);
      else action.full = false;
    }
  }

  function startPaw(side) {
    if (action.name === 'purr360') enterAction('idle', 0.12);
    if (isRestAction(action.name) || action.name === 'wake' || action.name === 'loading' || action.name === 'roll') {
      enterAction('idle', 0.13);
      idlePhase = 0;
      gait = 'idle';
    }
    if (!pawAct) {
      pawAct = { side, t: 0, hit: false };
      pawQueue = [];
      return;
    }
    if (pawQueue.length < 3) pawQueue.push(side);
    else pawQueue[2] = side;
  }

  function press(side, x, y, t) {
    if (!PAW_CLIP[side]) side = 'left';
    if (isFinite(x) && isFinite(y) && x != null && y != null) pointerMove(x, y, t);
    orbitDemo = null; restGoal = null; idleSec = 0;
    stillPt.x = ptr.x; stillPt.y = ptr.y; wakeMargin = 0;
    if (action.name === 'spinFall' || (gripAct && gripAct.on)) return;
    if (deferredPaws) {
      deferredPaws.push(side);
      if (deferredPaws.length > 3) deferredPaws.shift();
      return;
    }
    if (dash) {
      wakeUp(true);
      deferredPaws = [side];
      return;
    }
    startPaw(side);
  }

  function meow(loud) {
    if (action.name === 'spinFall') return;
    loud = loud == null || !isFinite(loud) ? 1 : clamp(+loud, 0, 1);
    idleSec = 0; wakeMargin = 0;
    stillPt.x = ptr.x; stillPt.y = ptr.y;
    emit('meow', { loud });
    if (action.name === 'lieDown' || action.name === 'sleep' || action.name === 'wake') {
      enterAction('idle', 0.16);
      idlePhase = 0;
      gait = 'idle';
    }
    if (!meowAct) {
      meowAct = { t: 0, clock: 0, loud, to: loud };
      return;
    }
    const { MEOW, meowAt } = CatClips;
    meowAct.to = loud;
    if (meowAct.t > MEOW.down) {
      const curAmp = meowAt(meowAct.t);
      let lo = 0.05, hi = MEOW.up;
      for (let i = 0; i < 12; i++) {
        const mid = (lo + hi) / 2;
        if (meowAt(mid) < curAmp) lo = mid; else hi = mid;
      }
      meowAct.t = lo;
    } else if (meowAct.t > MEOW.up) {
      meowAct.t = MEOW.up;
    }
  }

  function grab(cfg) {
    if (action.name === 'spinFall') return false;
    cfg = cfg || {};
    orbitDemo = null; turnGoal = null; restGoal = null; deferredPaws = null;
    pawAct = null; pawQueue = []; wakeMargin = 0;
    if (action.name !== 'idle') { enterAction('idle', 0.16); idlePhase = 0; gait = 'idle'; }
    const prev = gripAct;
    gripAct = {
      on: true,
      g: prev ? prev.g : 0,
      h: cfg.height || 0,
      dy: cfg.dy || 0,
      off: prev ? prev.off : 0,
      t: prev ? prev.t : 0,
      until: cfg.until || Infinity,
      x: 0, z: 0, c: 0, s: 0,
    };
    return true;
  }

  function drop() { if (gripAct) gripAct.on = false; }

  function enterRest(name) {
    restGoal = null;
    idleSec = name === 'sleep' ? TUNE.sleepAfter : TUNE.sitAfter;
    enterAction(name, name === 'lieDown' ? 0.16 : 0.32);
  }

  function trigger(clipName) {
    if (gripAct && gripAct.until < Infinity) drop();
    if (!C[clipName]) return;
    orbitDemo = null; dash = null; turnGoal = null; restGoal = null;
    const markStill = () => { idleSec = 0; stillPt.x = ptr.x; stillPt.y = ptr.y; wakeMargin = 24; };
    const pawSide = Object.keys(PAW_CLIP).find(k => PAW_CLIP[k] === clipName);
    if (pawSide) {
      if (action.name !== 'spinFall') { startPaw(pawSide); idleSec = 0; }
      return;
    }
    pawAct = null; pawQueue = []; deferredPaws = null;
    if (isShakeAction(clipName)) { pendingShake = clipName; shakeArmed = false; markStill(); return; }
    if (clipName === 'meow') { meow(1); return; }
    if (clipName === 'stretch') { markStill(); grab({ until: clockMs + 2400 }); return; }
    if (clipName === 'roll') {
      rollIn.dir = 1; rollIn.rate = 1800;
      rollIn.demo = clockMs + TUNE.roll.demo * 1000;
      rollIn.until = rollIn.demo;
      markStill();
      return;
    }
    if (clipName === 'loading') { loadingUntil = clockMs + 4000; markStill(); return; }
    if (clipName === 'walk' || clipName === 'run') {
      const fast = clipName === 'run' && !reduced;
      const rad = fast ? 135 : 46;
      const spd = fast ? 340 : 105;
      const dx = isFinite(boundW) ? pxToX(boundW / 2) - root.x : 1;
      const dz = isFinite(boundH) ? pxToZ(boundH / 2) - root.z : 0;
      const dir = dx * cos(yaw) - dz * sin(yaw) >= 0 ? 1 : -1;
      wakeUp(true);
      if (action.name === 'spinFall') return;
      orbitDemo = { t: 0, dur: (TAU * rad) / spd, r: rad, s: dir, yaw, x: pxToX(ptr.x), z: pxToZ(ptr.y), px: ptr.x, py: ptr.y };
      markStill();
      return;
    }
    markStill();
    if (isRestAction(clipName)) {
      if (abs(wrap(bestRestYaw() - yaw)) > 0.05 || action.name === 'spinFall') {
        if (action.name !== 'idle') { enterAction('idle', 0.16); idlePhase = 0; }
        gait = 'idle';
        restGoal = clipName;
        return;
      }
      enterRest(clipName);
    } else if (clipName === 'idle') {
      enterAction('idle', 0.16); idlePhase = 0; gait = 'idle';
    } else {
      enterAction(clipName, 0.32);
      action.full = true;
    }
  }

  function pointerVelocity() {
    const h = ptr.hist;
    if (h.length < 2) return { x: 0, y: 0 };
    const now = max(clockMs, h[h.length - 1].t);
    const cutoff = now - 50;
    let i = h.length - 1;
    while (i > 0 && h[i].t > cutoff) i--;
    let a = h[i];
    if (a.t < cutoff && i + 1 < h.length) {
      const b = h[i + 1];
      const u = clamp((cutoff - a.t) / max(1, b.t - a.t), 0, 1);
      a = b.t - a.t > 120 ? b : { x: mix(a.x, b.x, u), y: mix(a.y, b.y, u) };
    }
    const last = h[h.length - 1];
    return { x: (last.x - a.x) / 0.05, y: (last.y - a.y) / 0.05 };
  }

  function bestRestYaw() {
    const cur = wrap(yaw);
    const lo = -1.35, hi = -0.5;
    const edgeCost = a => {
      const rx = xToPx(pxToX(ptr.x) - reach * sin(a));
      const ry = zToPx(pxToZ(ptr.y) - reach * cos(a));
      return 0.06 * max(0, 20 - rx / scale, rx / scale - (boundW / scale - 20)) + (ry > 60 * scale && ry < boundH ? 0 : 50);
    };
    if (cur > lo && cur < hi && !edgeCost(cur)) return cur;
    let best = null, bestScore = 1e9;
    for (let i = -20; i <= 20; i++) {
      const a = (i * PI) / 20;
      const sc = abs(wrap(a - cur)) + 3 * abs(wrap(a - clamp(a, lo + 0.25, hi - 0.25))) + edgeCost(a);
      if (sc < bestScore) { bestScore = sc; best = a; }
    }
    return best;
  }

  function stepSteering(dt, target, targetVel) {
    let dx = target.x - root.x, dz = target.z - root.z;
    let dist = hypot(dx, dz) || 1e-6;
    const spd = hypot(targetVel.x, targetVel.z * SE_POW);
    if (!backing && backDist > 7 && spd > 110 && !holdW && !turnGoal) backing = true;
    if (backing && (spd < 70 || holdW || dx * targetVel.x + dz * targetVel.z > 0.3 * reach * hypot(targetVel.x, targetVel.z))) backing = false;

    const leadTime = mix(TUNE.lead[0], TUNE.lead[1], ss(150, 420, spd)) * (1 - holdW);
    let lx = targetVel.x * leadTime, lz = targetVel.z * leadTime;
    const ll = hypot(lx, lz), maxLead = 1.6 * reach;
    if (ll > maxLead) { lx *= maxLead / ll; lz *= maxLead / ll; }
    const ax = dx + lx, az = dz + lz;

    if (turnGoal) targetYaw = wrap(targetYaw + clamp(wrap(turnGoal.to - targetYaw), -turnGoal.w * dt, turnGoal.w * dt));
    else if (backing) targetYaw = atan2(targetVel.x, targetVel.z);
    else if (holdW < 0.3 && hypot(ax, az) > mix(0.45, 0.2, ss(150, 420, spd)) * reach) targetYaw = atan2(ax, az);

    let err = wrap(targetYaw - yaw);
    if (abs(err) > 2.6 && !turnBias) turnBias = sin(yaw) > 0 ? -1 : 1;
    if (abs(err) > 2.4 && turnBias && sign(err) !== turnBias) err += TAU * turnBias;
    else turnBias = abs(err) > 0.6 ? sign(err) : 0;

    const k = TUNE.turn;
    const acc = k * k * err - 2 * k * yawVel;
    yawVel = clamp(yawVel + acc * dt, -TUNE.turnMax, TUNE.turnMax);
    yaw = wrap(yaw + yawVel * dt);

    const x0 = root.x, z0 = root.z;
    if (turnGoal) {
      const gx = target.x - reach * sin(yaw) - root.x;
      const gz = target.z - reach * cos(yaw) - root.z;
      const f = min(1, (700 * dt) / (hypot(gx, gz) || 1));
      root.x += gx * f; root.z += gz * f;
    } else if (dist > reach) {
      const gap = dist - reach;
      let rem;
      if (dash) {
        dash.max = max(dash.max, gap / 0.35);
        dash.v = min(dash.v + (dash.max / 0.07) * dt, dash.max, gap / 0.055 + 40);
        rem = max(0, gap - dash.v * dt);
        if (rem < 5) dash = null;
      } else {
        rem = min(gap * exp(-dt / TUNE.tow), TUNE.towMax);
      }
      root.x += (dx / dist) * (gap - rem);
      root.z += (dz / dist) * (gap - rem);
    } else {
      dash = null;
    }

    if (!turnGoal && !dash) {
      dx = target.x - root.x; dz = target.z - root.z;
      dist = hypot(dx, dz) || 1e-6;
      const sy = sin(yaw), cy = cos(yaw);
      const align = dist < 0.45 * reach ? 1 : ss(-0.1, 0.7, (dx * sy + dz * cy) / dist);
      const ex = dx - reach * sy, ez = dz - reach * cy;
      const el = hypot(ex, ez);
      const backRate = TUNE.back * (el / (hypot(ex, ez * SE_POW) || 1)) * align * (1 - 0.92 * ss(260, 700, spd)) * (dist < reach + 0.5 ? 1 : 0.4) * (backing ? 0.15 : 1);
      const sideFactor = ss(4, 13, backDist) * (1 - ss(95, 125, spd));
      const along = targetVel.x * sy + targetVel.z * cy;
      const pull = (1 - 0.85 * sideFactor * ss(4, 25, -along)) * min(el * (1 - exp(-dt / TUNE.backLag)), backRate * dt);
      if (el > 1e-6) { root.x += (ex / el) * pull; root.z += (ez / el) * pull; }
      if (along < -4) {
        backDist = min(60, backDist - along * dt * hypot(sy, cy * SE_POW));
        const crossV = targetVel.x * cy - targetVel.z * sy;
        if (abs(crossV) > 0.3 * spd ? backDist < 10 : !backSide) backSide = abs(crossV) > 0.3 * spd ? (crossV > 0 ? -1 : 1) : (sy > 0 ? 1 : -1);
        const sidestep = min(5.5 * sideFactor * -along, 430) * dt;
        root.x += cy * sidestep * backSide;
        root.z -= sy * sidestep * backSide;
      } else {
        backDist = max(0, backDist - 40 * dt - max(0, along) * dt);
        if (!backDist) backSide = 0;
      }
    }
    vel.x = (root.x - x0) / dt;
    vel.z = (root.z - z0) / dt;
  }

  function matchGaitPhase(name) {
    let bestT = 0, bestErr = 1e9;
    const cy = cos(yaw), sy = sin(yaw);
    for (let i = 0; i < 24; i++) {
      const p = C[name].pose(i / 24);
      let err = 0;
      for (const leg of ALL_LEGS) {
        const f = feet[leg];
        if (!f) return 0;
        const localZ = (f.x - root.x) * sy + (f.z - root.z) * cy;
        err += (localZ - p[leg].z) ** 2 + 2 * (f.y - p[leg].y) ** 2;
      }
      if (err < bestErr) { bestErr = err; bestT = i / 24; }
    }
    return bestT;
  }

  function overlayPaw(pose, dt) {
    const clipName = () => PAW_CLIP[pawAct.side];
    const speedUp = pawQueue.length ? 1.7 : 1;
    pawAct.t += (dt / C[clipName()].duration) * (pawAct.t < facts.hit ? speedUp : speedUp * 1.25);
    if (pawAct.t >= facts.hit && !pawAct.hit) {
      pawAct.hit = true; pawAct.now = true;
      pawAct.hx = aim.x; pawAct.hz = aim.z;
    }
    if (pawQueue.length && pawAct.hit && !pawAct.now && pawAct.t > facts.hit + 0.08) {
      pawAct = { side: pawQueue.shift(), t: 0.1, hit: false, chained: true };
      startBlend(0.07);
    }
    if (pawAct.t >= 1) { pawAct = null; idleSec = 0; return; }
    const clip = C[clipName()];
    const p = clip.pose(pawAct.t, yaw);
    const p0 = clip.pose(0, yaw);
    const activeLegs = PAW_LEGS[pawAct.side];
    const moving = gait === 'idle' ? 0 : 1;
    pawAct.mv = pawAct.mv == null ? moving : pawAct.mv + (moving - pawAct.mv) * (1 - exp(-dt / 0.05));
    const env = (pawAct.chained ? 1 : ss(0, 0.1, pawAct.t)) * (1 - ss(0.76, 1, pawAct.t));
    const mv = pawAct.mv;
    for (const part in p) {
      if (part === 'spinner' || part === 'shadow') continue;
      if (activeLegs.includes(part)) {
        for (const prop in p[part]) pose[part][prop] = mix(pose[part][prop], p[part][prop], env);
        continue;
      }
      const w = part === 'fx' ? 1 : ALL_LEGS.includes(part) ? 1 - mv : part === 'pelvis' ? 1 - 0.55 * mv : part === 'root' ? 1 - 0.6 * mv : part === 'chest' ? 1 - 0.3 * mv : 1 - 0.15 * mv;
      for (const prop in p[part]) {
        if (part === 'fx' && prop === 'phase') continue;
        pose[part][prop] += (p[part][prop] - p0[part][prop]) * w;
      }
    }
  }

  function applySecondaryMotion(pose, dt, targetVel, ptrX, ptrZ) {
    const act = action.name;
    const active = act === 'idle' && !reduced;
    gaze.w += ((active ? 1 : act === 'sit' || act === 'loading' ? 0.25 : 0) - gaze.w) * (1 - exp(-dt / 0.09));
    const subDt = dt / 4;
    for (let i = 0; i < 4; i++) {
      spring.vx += (vel.x - spring.vx) * (1 - exp(-subDt / 0.03));
      spring.vz += (vel.z - spring.vz) * (1 - exp(-subDt / 0.03));
      spring.ax += ((spring.vx - spring.tx) * 300 - spring.ax * 17) * subDt;
      spring.az += ((spring.vz - spring.tz) * 300 - spring.az * 17) * subDt;
      spring.tx += spring.ax * subDt;
      spring.tz += spring.az * subDt;
      tailLag.v += ((clamp(yawVel, -9, 9) * 0.075 - tailLag.x) * 210 - tailLag.v * 13) * subDt;
      tailLag.x += tailLag.v * subDt;
    }
    if (reduced) return;

    const cy = cos(yaw), sy = sin(yaw);
    const dx = spring.tx - spring.vx, dz = spring.tz - spring.vz;
    const w = gaze.w;
    const fwd = softCap((dx * sy + dz * cy) * 0.02, 6) * w;
    const lat = softCap((dx * cy - dz * sy) * 0.016, 4) * w;
    pose.pelvis.z += fwd * 0.4; pose.chest.z += fwd * 0.8; pose.head.z += fwd * 1.35;
    pose.head.y -= abs(fwd) * 0.3; pose.chest.y -= abs(fwd) * 0.15; pose.head.pitch += fwd * 0.022;
    pose.pelvis.x += lat * 0.3; pose.chest.x += lat * 0.6; pose.head.x += lat * 1.1;
    pose.head.roll -= lat * 0.02;
    pose.earL.pitch += max(0, -fwd) * 0.02; pose.earR.pitch += max(0, -fwd) * 0.02;
    const whip = softCap(tailLag.x, 0.75) * w;
    pose.tail.side -= whip * 0.6; pose.tail.curlSide -= whip * 1.5; pose.tail.curlUp += softCap(fwd * 0.05, 0.3);

    const lx = ptrX + targetVel.x * TUNE.look - root.x;
    const lz = ptrZ + targetVel.z * TUNE.look - root.z;
    const ld = hypot(lx, lz);
    let headYaw = 0, eyeX = 0, eyeY = 0;
    if (active && ld > 0.5 * reach) {
      const diff = wrap(atan2(lx, lz) - yaw);
      headYaw = clamp(diff, -0.85, 0.85) * (abs(diff) > 2.6 ? 0.3 : 1);
      eyeX = clamp(diff * 1.4, -1, 1);
      eyeY = -clamp((reach - ld) / reach, 0, 0.6) - 0.35 * (pawAct ? 1 : 0);
    }
    const k = 1 - exp(-dt / 0.055);
    gaze.yaw += (headYaw * 0.8 - gaze.yaw) * k;
    gaze.ex += (eyeX - gaze.ex) * k;
    gaze.ey += (eyeY - gaze.ey) * k;
    pose.head.yaw += gaze.yaw * w;
    pose.head.roll -= gaze.yaw * 0.12 * w;
    pose.eyes.lookX = clamp(pose.eyes.lookX + gaze.ex * w, -1, 1);
    pose.eyes.lookY = clamp(pose.eyes.lookY + gaze.ey * w, -1, 1);
  }

  function plantFeet(pose, dt, actName, freeLegs, airH) {
    const fullYaw = yaw + pose.root.yaw;
    const cy = cos(fullYaw), sy = sin(fullYaw);
    const rx = root.x + pose.root.x, rz = root.z + pose.root.z;
    const canPlant = actName === 'idle' || actName === 'sit' || actName === 'loading';
    const releaseAll = airH > 1.2 || !canPlant;
    const activeSteps = ALL_LEGS.filter(l => feet[l] && feet[l].step);
    const still = moveSpeed < 14 && abs(yawVel) < 0.6;
    const speedMetric = hypot(vel.x, vel.z * SE_POW) + abs(yawVel) * 20;
    const stepDur = clamp(0.17 - speedMetric * 2e-4, 0.09, 0.17);
    const candidates = [];

    for (const leg of ALL_LEGS) {
      const lp = pose[leg];
      const wx = rx + lp.x * cy + lp.z * sy;
      const wz = rz - lp.x * sy + lp.z * cy;
      const f = feet[leg] || (feet[leg] = { x: wx, z: wz, y: lp.y, rx: 0, rz: 0, h: 0, step: null, down: true });
      f.bx = wx; f.bz = wz; f.curl = lp.curl; f.by = lp.y;
      if (releaseAll || lp.y > 0.9 || freeLegs.includes(leg)) {
        f.step = null; f.down = false;
        const decay = exp(-dt / (freeLegs.includes(leg) ? 0.03 : releaseAll ? 0.05 : 0.04));
        f.rx *= decay; f.rz *= decay; f.h *= decay;
      } else if (f.step) {
        const st = f.step;
        st.u = min(1, st.u + dt / st.dur);
        const s = ss(0, 1, st.u);
        const track = st.tx == null ? 1 : 1 - ss(0.35, 0.7, st.u);
        const predX = wx + clamp(vel.x * st.dur * 0.6, -14, 14);
        const predZ = wz + clamp(vel.z * st.dur * 0.6, -14, 14);
        st.tx = track === 1 ? predX : mix(st.tx, predX, track);
        st.tz = track === 1 ? predZ : mix(st.tz, predZ, track);
        f.rx = mix(st.x, st.tx, s) - wx;
        f.rz = mix(st.z, st.tz, s) - wz;
        f.h = st.h * sin(PI * st.u);
        f.curl = max(f.curl, 0.5 * sin(PI * st.u));
        if (st.u >= 1) { f.step = null; f.down = true; f.h = 0; }
      } else {
        if (f.down) { f.rx = f.x - wx; f.rz = f.z - wz; } else f.down = true;
        f.h *= exp(-dt / 0.03);
        if (fastRatio > 0 && gait !== 'idle') {
          const decay = exp((-dt / 0.05) * fastRatio);
          f.rx *= decay; f.rz *= decay;
        }
        candidates.push([hypot(f.rx, f.rz * SE_POW), leg, f]);
      }
    }

    candidates.sort((a, b) => b[0] - a[0]);
    const opp = { legFL: 'legFR', legFR: 'legFL', legBL: 'legBR', legBR: 'legBL' };
    const thresh = still && gait === 'idle' ? TUNE.settleAt : TUNE.stepAt;
    const maxErr = TUNE.stepMax * (gait === 'run' ? 1.4 : 1);
    let stepping = activeSteps.length;
    for (const [err, leg, f] of candidates) {
      if (err > maxErr || (err > thresh && stepping < 2 && !feet[opp[leg]].step)) {
        f.step = { u: 0, dur: err > maxErr ? stepDur * 0.75 : stepDur, x: f.x, z: f.z, h: clamp(3 + err * 0.35, 3, 9) };
        stepping++;
      }
    }

    for (const leg of ALL_LEGS) {
      const f = feet[leg], lp = pose[leg];
      let wx = f.bx + f.rx, wz = f.bz + f.rz;
      if (gripAct && !pawAct && freeLegs.includes(leg)) {
        const cy0 = cos(yaw), sy0 = sin(yaw), g = gripAct.g;
        let dx = aim.x - (root.x + reach * sy0), dz = aim.z - (root.z + reach * cy0);
        const dl = hypot(dx, dz);
        if (dl > 26) { dx *= 26 / dl; dz *= 26 / dl; }
        gripAct.x = root.x + reach * sy0 + dx;
        gripAct.z = root.z + reach * cy0 + dz;
        wx += dx * g; wz += dz * g;
        pose.chest.x += (dx * cy0 - dz * sy0) * 0.15 * g;
        pose.chest.z += (dx * sy0 + dz * cy0) * 0.15 * g;
      } else if (freeLegs.includes(leg)) {
        const clip = C[PAW_CLIP[pawAct.side]];
        const hitLeg = clip.pose(facts.hit, yaw)[leg];
        const reachLocal = { x: freeLegs.length > 1 ? 0 : hitLeg.x, z: hitLeg.z };
        const chestPull = 0.25 / freeLegs.length;
        const env = ss(0.12, facts.hit, pawAct.t) * (1 - ss(0.56, 0.86, pawAct.t));
        const cy0 = cos(yaw), sy0 = sin(yaw), rz0 = reachLocal.z + 1.8;
        const tx = pawAct.hit ? pawAct.hx : aim.x, tz = pawAct.hit ? pawAct.hz : aim.z;
        let dx = tx - (root.x + reachLocal.x * cy0 + rz0 * sy0);
        let dz = tz - (root.z - reachLocal.x * sy0 + rz0 * cy0);
        const dl = hypot(dx, dz);
        if (dl > 26) { dx *= 26 / dl; dz *= 26 / dl; }
        pawAct.cx = dx * env; pawAct.cz = dz * env;
        wx += pawAct.cx; wz += pawAct.cz;
        pose.chest.x += (pawAct.cx * cy0 - pawAct.cz * sy0) * chestPull;
        pose.chest.z += (pawAct.cx * sy0 + pawAct.cz * cy0) * chestPull;
        f.lx = wx; f.lz = wz; f.wasHit = true;
      } else if (f.wasHit) {
        f.wasHit = false;
      }
      f.x = wx; f.z = wz; f.y = lp.y + f.h;
      const rx2 = wx - rx, rz2 = wz - rz;
      lp.x = rx2 * cy - rz2 * sy;
      lp.z = rx2 * sy + rz2 * cy;
      lp.y = f.y;
      lp.curl = f.curl;
    }
  }

  function update(dt, nowMs) {
    dt = clamp(+dt || 0, 0, 0.05);
    clockMs = nowMs != null && isFinite(nowMs) ? nowMs : clockMs + dt * 1000;
    if (dt < 1e-4) {
      if (lastSnapshot) return lastSnapshot;
      dt = 1e-4;
    }
    const pv = pointerVelocity();
    const pSpd = hypot(pv.x, pv.y);
    const movedPx = hypot(ptr.x - stillPt.x, ptr.y - stillPt.y);
    idleSec += dt;
    const moveThresh = max(wakeMargin, action.name === 'sleep' || action.name === 'lieDown' ? TUNE.wakePx : isRestAction(action.name) ? 3.5 : 2.5);
    const moved = movedPx > moveThresh;

    if (shakeRead.n && clockMs - lastShakeMs > TUNE.quiet * 1000) shakeRead = { n: 0, kind: null };
    if (clockMs - lastShakeMs > TUNE.quiet * 1000 && clockMs > spinCoolUntil && !isShakeAction(action.name)) {
      shakeArmed = true; shakeUsed = false;
    }
    if (gripAct) { idleSec = 0; if (clockMs > gripAct.until) drop(); }

    if (pendingShake) {
      const next = pendingShake;
      pendingShake = null;
      if (!(next === 'purr360' && action.name === 'spinFall')) {
        pawAct = null; pawQueue = []; deferredPaws = null; turnGoal = null; orbitDemo = null; dash = null;
        enterAction(next, 0.1);
        action.hx = holdW > 0 ? holdX : aim.x;
        action.hz = holdW > 0 ? holdZ : aim.z;
        action.len = pxToX(shakeRead.len || 40);
        if (next === 'purr360') { shakeArmed = true; action.far = 0; }
        shakeUsed = true;
      }
    }

    if (dt > 0) rollIn.rate += ((clockMs < rollIn.demo ? 1800 : abs(rollIn.d) / dt) - rollIn.rate) * (1 - exp(-dt / 0.14));
    rollIn.d = 0;
    const rolling = clockMs < rollIn.until;
    if (rolling && action.name !== 'roll' && action.name !== 'spinFall' && !pawAct && !deferredPaws && !gripAct) {
      orbitDemo = null; turnGoal = null; restGoal = null;
      enterAction('roll', 0.15);
      action.v = 0; action.sum = 0;
      const sideYaw = ((65 * PI) / 180) * (sin(yaw) > 0 ? 1 : -1);
      if (!dash && moveSpeed < TUNE.walkOn) turnGoal = { to: sideYaw, w: 260 / reach };
    }

    const act = action, clip = C[act.name];
    const dur = reduced && isShakeAction(act.name) ? 1.5 : clip.duration;
    if (act.name === 'spinFall') {
      act.t += dt / dur; idleSec = 0; stillPt.x = ptr.x; stillPt.y = ptr.y;
      if (act.t >= 1) {
        enterAction('idle', 0.12); gait = 'idle'; idlePhase = 0;
        spinCoolUntil = clockMs + TUNE.cooldown * 1000; shakeArmed = false;
        if (hypot(pxToX(ptr.x) - root.x, pxToZ(ptr.y) - root.z) > reach + 30) startDash();
      }
    } else if (act.name === 'purr360') {
      act.t += dt / dur; idleSec = 0; stillPt.x = ptr.x; stillPt.y = ptr.y;
      act.far = hypot(pxToX(ptr.x) - act.hx, pxToZ(ptr.y) - act.hz) > max(80, act.len * 1.2) ? act.far + dt : 0;
      const escaped = act.far > 0.14;
      if (act.t >= 1 || escaped) {
        enterAction('idle', escaped ? 0.14 : 0.1); gait = 'idle'; idlePhase = 0;
        purrCoolUntil = clockMs + TUNE.cooldown * 1000;
      }
    } else if (act.name === 'wake') {
      const fast = !act.full;
      act.t += dt / (fast ? TUNE.fastWake / facts.riseAt : clip.duration);
      if (act.full && (movedPx > max(TUNE.runWakePx, wakeMargin) || (pSpd > 260 && movedPx > wakeMargin + 8))) wakeUp(true);
      if (fast ? act.t >= facts.riseAt : act.t >= 1) {
        enterAction('idle', fast ? 0.18 : 0.05); gait = 'idle'; idlePhase = 0;
        idleSec = 0; stillPt.x = ptr.x; stillPt.y = ptr.y; wakeMargin = 0;
      }
    } else if (isRestAction(act.name)) {
      act.t += dt / clip.duration;
      if (moved || (loadingOn && !pawAct)) wakeUp(movedPx > TUNE.runWakePx || pSpd > 260 || loadingOn);
      else if (act.name === 'lieDown' && act.t >= 1) enterAction('sleep', 0.05);
      else if (act.name === 'sit' && idleSec > TUNE.sleepAfter) enterAction('lieDown', 0.12, facts.sitAt);
    } else if (act.name === 'loading') {
      act.t += dt / clip.duration;
    } else if (act.name === 'roll') {
      const rCfg = TUNE.roll;
      idleSec = 0;
      const wantV = rolling ? rollIn.dir * mix(rCfg.rate[0], rCfg.rate[1], ss(rCfg.px[0], rCfg.px[1], rollIn.rate)) : (sign(act.v) || 1) * max(abs(act.v), rCfg.finish);
      act.v += (wantV - act.v) * (1 - exp(-dt / 0.07));
      const before = act.t - rCfg.up;
      act.t += act.v * dt;
      act.sum += abs(act.v) * dt;
      const after = act.t - rCfg.up;
      if (!rolling && (floor(before) !== floor(after) || reduced) && (act.sum > 0.6 || reduced)) {
        act.t = reduced ? act.t : rCfg.up;
        enterAction('idle', 0.26); gait = 'idle'; idlePhase = 0;
        stillPt.x = ptr.x; stillPt.y = ptr.y; wakeMargin = 0;
      }
    }

    if (moved && action.name !== 'wake') {
      idleSec = 0; stillPt.x = ptr.x; stillPt.y = ptr.y; wakeMargin = 0;
      if (turnGoal && movedPx > 0) turnGoal = null;
    }
    if (pawAct || dash || orbitDemo) idleSec = min(idleSec, 0.05);

    const isLoading = loadingOn || clockMs < loadingUntil;
    const holding = !gripAct && shakeRead.n >= 2 && !isShakeAction(action.name) && !orbitDemo;
    if (gripAct) gripAct.off += ((gripAct.on ? gripAct.dy : 0) - gripAct.off) * (1 - exp(-dt / 0.06));
    const ptrX = pxToX(ptr.x), ptrZ = pxToZ(ptr.y + (gripAct ? gripAct.off : 0));
    let targetVel = { x: pv.x / scale, z: pv.y / (scale * SE) };
    let target = { x: ptrX, z: ptrZ };

    if (holding) {
      const sx = pxToX(shakeRead.x), sz = pxToZ(shakeRead.y);
      if (holdW < 0.02) { holdX = sx; holdZ = sz; }
      holdX += (sx - holdX) * (1 - exp(-dt / 0.1));
      holdZ += (sz - holdZ) * (1 - exp(-dt / 0.1));
      if (hypot(ptrX - holdX, ptrZ - holdZ) > pxToX(shakeRead.len) * 1.25 + 40) shakeRead = { n: 0, kind: null };
    }
    holdW += ((holding ? 1 : 0) - holdW) * (1 - exp(-dt / 0.05));
    if (holdW < 0.003) holdW = 0;
    if (holdW) {
      target.x = mix(target.x, holdX, holdW);
      target.z = mix(target.z, holdZ, holdW);
      targetVel.x *= 1 - holdW;
      targetVel.z *= 1 - holdW;
    }
    if (action.name === 'purr360') { target.x = action.hx; target.z = action.hz; targetVel.x = targetVel.z = 0; }
    if (orbitDemo) {
      orbitDemo.t += dt;
      const u = min(1, orbitDemo.t / orbitDemo.dur);
      const ang = (u - (sin(TAU * u) / TAU) * 0.35) * TAU;
      const o = orbitDemo;
      const cx = o.x + o.s * o.r * cos(o.yaw), cz = o.z - o.s * o.r * sin(o.yaw);
      const a = o.yaw - (o.s * PI) / 2 + o.s * ang;
      const nextPt = { x: cx + o.r * sin(a), z: cz + o.r * cos(a) };
      targetVel = { x: (nextPt.x - aim.x) / dt, z: (nextPt.z - aim.z) / dt };
      target = nextPt;
      if (u >= 1) orbitDemo = null;
    }

    if (restGoal && (moved || action.name !== 'idle')) restGoal = null;
    if (restGoal && !turnGoal && hypot(ptrX - root.x - reach * sin(yaw), ptrZ - root.z - reach * cos(yaw)) < 6) {
      const wantYaw = bestRestYaw();
      if (abs(wrap(wantYaw - yaw)) > 0.05) turnGoal = { to: wantYaw, w: 150 / reach };
      else enterRest(restGoal);
    }

    const canIdleTurn = action.name === 'idle' && !gripAct && !pawAct && !dash && !holdW && gait === 'idle' && !restGoal;
    if (canIdleTurn && !turnGoal && !isShakeAction(action.name) && idleSec > (isLoading ? 0.2 : TUNE.faceAfter)) {
      const wantYaw = bestRestYaw();
      if (abs(wrap(wantYaw - yaw)) > 0.25) turnGoal = { to: wantYaw, w: 95 / reach };
    }
    if (canIdleTurn && !turnGoal && meowAct && meowAct.t < 0.5 && cos(yaw) < 0.45) turnGoal = { to: bestRestYaw(), w: 330 / reach };
    if (turnGoal && (abs(wrap(turnGoal.to - yaw)) < 0.03 || pawAct)) turnGoal = null;
    if (action.name === 'spinFall' && action.t > 0.05 && action.t < 0.4) {
      yaw = wrap(yaw + wrap(DEFAULT_HEADING - yaw) * min(1, dt / (0.4 - action.t) / C.spinFall.duration));
      targetYaw = yaw;
    }

    if (action.name !== 'spinFall' && !isRestAction(action.name) && !(action.name === 'wake' && action.full)) {
      const sub = max(1, Math.ceil(dt / 0.006));
      const sdt = dt / sub;
      let vxSum = 0, vzSum = 0;
      for (let i = 1; i <= sub; i++) {
        stepSteering(sdt, { x: mix(aim.x, target.x, i / sub), z: mix(aim.z, target.z, i / sub) }, targetVel);
        vxSum += vel.x / sub; vzSum += vel.z / sub;
      }
      vel.x = vxSum; vel.z = vzSum;
    } else {
      vel.x = vel.z = 0;
      yawVel *= exp(-dt / 0.05);
    }
    aim = target;

    const cy = cos(yaw), sy = sin(yaw);
    const visFactor = hypot(sy, cy * 0.72);
    const fwdSpd = vel.x * sy + vel.z * cy;
    const rawSpd = hypot(vel.x, vel.z);
    moveSpeed += (hypot(fwdSpd, 0.45 * (vel.x * cy - vel.z * sy)) - moveSpeed) * (1 - exp(-dt / 0.045));

    if (deferredPaws) {
      const rem = hypot(ptrX - root.x, ptrZ - root.z) - reach;
      const eta = dash ? rem / max(dash.v, 1) : 0;
      if (!dash || eta < 0.07) {
        const list = deferredPaws;
        deferredPaws = null;
        for (const s of list) startPaw(s);
      }
    }

    const effSpd = moveSpeed * visFactor;
    if (action.name === 'idle') {
      const prevGait = gait;
      if (gripAct && gait === 'run') gait = 'walk';
      stopTimer = effSpd < TUNE.walkOff ? stopTimer + dt : 0;
      if (reduced) gait = effSpd > TUNE.walkOn ? 'walk' : stopTimer > 0.05 ? 'idle' : gait;
      else if (gait === 'run') { if (effSpd < TUNE.runOff) gait = effSpd < TUNE.walkOn ? 'idle' : 'walk'; }
      else if (effSpd > TUNE.runOn && !gripAct && (runTimer += dt) > 0.07 * (1 - ss(190, 290, effSpd))) gait = 'run';
      else if (gait === 'walk') { if (stopTimer > 0.05) gait = 'idle'; }
      else if (effSpd > TUNE.walkOn && !turnGoal) gait = 'walk';
      if (effSpd <= TUNE.runOn) runTimer = 0;
      if (gait !== prevGait) {
        if (gait === 'idle') { idlePhase = 0; startBlend(0.17); }
        else { gaitPhase = matchGaitPhase(gait); startBlend(prevGait === 'idle' ? 0.13 : 0.11); }
      }
      if (gait === 'idle') idlePhase += dt / C.idle.duration;
    }

    let strideScale = 1;
    fastRatio = 0;
    let jumpH = 0;
    if (action.name === 'idle' && gait !== 'idle') {
      const gInfo = facts.gait[gait];
      const maxRate = gait === 'walk' ? TUNE.walkRate : TUNE.runRate;
      const maxStretch = mix(TUNE.stretch[0], TUNE.stretch[1], cy ** 4);
      strideScale = clamp(moveSpeed / (gInfo.stride * TUNE.ease[gait]), 1, maxStretch);
      let rate = (abs(fwdSpd) > 0.4 * rawSpd ? fwdSpd : 0) / (gInfo.stride * strideScale);
      const rateCap = maxRate * 1.02;
      fastRatio = gait === 'run' || reduced ? ss(1, 1.25, abs(rate) / rateCap) : 0;
      if (gait === 'run' && fastRatio > 0) {
        const overSpd = clamp(abs(rate) / rateCap, 1, 4);
        const air = gInfo.airAt(gaitPhase);
        rate = sign(rate) * (air >= 0 ? mix(rateCap, 2.7, ss(1, 2, overSpd)) : rateCap * mix(1, 1.45, ss(1, 2, overSpd)));
        jumpH = air >= 0 ? sin(PI * air) * 9 * ss(1, 2.4, overSpd) : 0;
      } else {
        rate = clamp(rate, -rateCap, rateCap);
      }
      if (gait === 'run' && abs(rate) < 1.6) rate = rate < -0.3 ? rate : 1.6;
      gaitPhase = frac(gaitPhase + rate * dt);
    }
    airLift += (jumpH - airLift) * (1 - exp(-dt / 0.03));

    if (action.name === 'idle' && !pawAct && !deferredPaws && !dash && !orbitDemo && !turnGoal && !holdW && gait === 'idle' && !restGoal && (canIdleTurn || reduced)) {
      if (isLoading) { if (idleSec > 0.22) enterAction('loading', 0.3); }
      else if (idleSec > TUNE.sitAfter) enterAction('sit', 0.34);
    }
    if (action.name === 'loading') {
      if (moved) { enterAction('idle', 0.16); gait = 'idle'; idlePhase = 0; }
      else if (!isLoading) { enterAction('sit', 0.2, action.t % 1); idleSec = max(idleSec, TUNE.sitAfter); }
    }

    let pose;
    const actName = action.name;
    if (actName === 'idle') {
      if (gait === 'idle') pose = C.idle.pose(reduced ? 0 : frac(idlePhase));
      else if (reduced && fastRatio > 0) pose = C.idle.pose(0);
      else {
        pose = C[gait].pose(gaitPhase);
        if (strideScale > 1) {
          for (const leg of ALL_LEGS) pose[leg].z = facts.gait[gait].mid[leg] + (pose[leg].z - facts.gait[gait].mid[leg]) * strideScale;
        }
      }
    } else if (reduced && actName === 'roll') {
      pose = C.roll.pose(0.86);
    } else if (reduced && isShakeAction(actName)) {
      pose = C[actName].pose(actName === 'spinFall' ? 0.74 : 0.5);
      if (actName === 'purr360') pose.root.yaw = 0;
    } else {
      pose = C[actName].pose(C[actName].loop ? frac(action.t) : min(1, action.t), yaw);
    }

    if (pawAct) overlayPaw(pose, dt);
    if (gripAct) {
      const near = !dash && hypot(ptrX - root.x, ptrZ - root.z) < reach + 34;
      gripAct.t += dt;
      gripAct.g += ((gripAct.on && near && actName === 'idle' ? 1 : 0) - gripAct.g) * (1 - exp(-dt / 0.075));
      if (actName === 'spinFall' || (!gripAct.on && gripAct.g < 0.01)) {
        gripAct = null;
      } else {
        const sp = CatClips.stretchAt(reduced ? 0 : frac(gripAct.t / C.stretch.duration), gripAct.h);
        const g = gripAct.g;
        for (const [part, w] of [['pelvis', 0.85], ['chest', 0.9], ['head', 0.9], ['earL', 1], ['earR', 1], ['tail', 0.9]]) {
          for (const prop in pose[part]) pose[part][prop] = mix(pose[part][prop], sp[part][prop], g * w);
        }
        for (const leg of ['legBL', 'legBR']) pose[leg].z += -5 * g;
        for (const leg of ['legFL', 'legFR']) for (const prop in pose[leg]) pose[leg][prop] = mix(pose[leg][prop], sp[leg][prop], g);
      }
    }

    if (meowAct) {
      meowAct.t += dt / C.meow.duration;
      meowAct.clock += dt;
      meowAct.loud += (meowAct.to - meowAct.loud) * (1 - exp(-dt / 0.05));
      idleSec = min(idleSec, 0.1);
      if (meowAct.t >= 1 || actName === 'spinFall') meowAct = null;
      else CatClips.scream(pose, CatClips.meowAt(meowAct.t), meowAct.loud, reduced ? 0 : meowAct.clock);
    }

    const freeLegs = pawAct ? PAW_LEGS[pawAct.side] : gripAct && gripAct.g > 0.02 ? PAW_LEGS.both : [];
    packPose(pose, targetVec);

    if (blend) {
      if (blend.fresh) {
        blend.fresh = false;
        for (let i = 0; i < FIELD_N; i++) {
          let diff = curVec[i] - targetVec[i];
          let v = curVec[i] - prevVec[i];
          if (FIELDS[i][2]) { diff = wrap(diff); v = wrap(v); }
          v /= lastDt;
          const cap = (3 * abs(diff)) / blend.dur;
          blendPos[i] = diff;
          blendVel[i] = v * diff > 0 ? sign(v) * min(abs(v), cap * 0.5) : sign(v) * min(abs(v), cap);
        }
      }
      blend.t += dt;
      const bodyK = quinticDecay(blend.dur, blend.t);
      const tailK = quinticDecay(blend.dur * 1.6, blend.t);
      for (let i = 0; i < FIELD_N; i++) {
        const k = FIELDS[i][0] === 'tail' ? tailK : bodyK;
        targetVec[i] += blendPos[i] * k[0] + blendVel[i] * k[1];
      }
      for (let i = 0; i < FIELD_N; i++) pose[FIELDS[i][0]][FIELDS[i][1]] = targetVec[i];
      clampProps(pose.fx, ['zzz', 'hearts', 'stars', 'impactL', 'impactR', 'purr', 'meow', 'loud']);
      clampProps(pose.eyes, ['open', 'happy', 'dizzy']);
      for (const leg of ALL_LEGS) {
        pose[leg].curl = clamp(pose[leg].curl, 0, 1);
        if (!pose.root.roll) pose[leg].y = max(pose[leg].y, 0);
      }
      if (blend.t >= blend.dur * 1.6) blend = null;
    }

    prevVec.set(curVec);
    curVec.set(targetVec);
    lastDt = dt;

    fxPhase = { sleep: 1, spinFall: 1, purr360: 1 }[actName] ? pose.fx.phase : frac(fxPhase + dt * 0.35);
    pose.fx.phase = fxPhase;
    if (actName === 'spinFall') dizzyPhase = pose.eyes.phase;
    else pose.eyes.phase = dizzyPhase;

    spinAlpha += ((isLoading ? 1 : 0) - spinAlpha) * (1 - exp(-dt / 0.06));
    if (spinAlpha < 0.004) { spinAlpha = 0; spinPhase = 0; }
    else spinPhase += dt * facts.spin;
    pose.spinner.alpha = min(1, spinAlpha * 1.02);
    pose.spinner.phase = frac(facts.spin0 + spinPhase);

    applySecondaryMotion(pose, dt, targetVel, ptrX, ptrZ);
    hopWake = max(0, hopWake - dt / 0.3);
    const spinHop = reduced ? 0 : 4.5 * ss(9, 15, abs(yawVel)) * (actName === 'idle' ? 1 : 0);
    const totalLift = reduced ? 0 : airLift + 11 * sin(PI * hopWake) + spinHop;
    if (totalLift > 0) {
      pose.root.y += totalLift;
      pose.shadow.scale *= 1 - 0.012 * totalLift;
      pose.shadow.alpha *= 1 - 0.015 * totalLift;
    }
    plantFeet(pose, dt, actName, freeLegs, totalLift);
    pose.root.yaw += yaw;

    const stateName = actName === 'spinFall'
      ? actName
      : pawAct ? PAW_CLIP[pawAct.side]
      : gripAct && gripAct.on ? 'stretch'
      : meowAct ? 'meow'
      : actName === 'purr360' || actName === 'roll' ? actName
      : isLoading ? 'loading'
      : actName === 'idle' ? (turnGoal ? 'walk' : gait)
      : actName;

    lastSnapshot = {
      pose,
      x: xToPx(root.x),
      y: zToPx(root.z),
      scale,
      state: stateName,
      hotspot: { x: ptr.x, y: ptr.y },
      grip: gripAct && gripAct.g > 0.02 ? { x: xToPx(gripAct.x), y: zToPx(gripAct.z), g: gripAct.g, on: gripAct.on } : null,
      away: hypot(xToPx(root.x + reach * sin(yaw)) - ptr.x, zToPx(root.z + reach * cos(yaw)) - ptr.y),
    };
    if (stateName !== lastState) {
      const prev = lastState;
      lastState = stateName;
      emit('state', { state: stateName, prev });
    }
    if (pawAct && pawAct.now) {
      pawAct.now = false;
      emit('hit', { side: pawAct.side, x: ptr.x, y: ptr.y });
    }
    return lastSnapshot;
  }

  function attach(targetEl, attachOpts) {
    const el = targetEl || window;
    const doc = el.document || el.ownerDocument || el;
    const cleanups = [];
    const cfg = Object.assign({ touchLift: TUNE.touchLift }, attachOpts);
    const on = (t, ev, fn, opt) => { t.addEventListener(ev, fn, opt); cleanups.push(() => t.removeEventListener(ev, fn, opt)); };
    const ts = ev => (ev.timeStamp > 0 ? ev.timeStamp : performance.now());
    const touches = new Map();
    let primary = null, multi = null, longTimer = 0, lastRight = -1e9;
    const rightClick = (x, y, t) => { if (t - lastRight < 60) return; lastRight = t; press('right', x, y, t); };
    const coalesced = (ev, fn) => {
      const list = ev.getCoalescedEvents ? ev.getCoalescedEvents() : null;
      if (list && list.length) for (const e of list) fn(e);
      else fn(ev);
    };

    on(el, 'pointermove', ev => {
      if (ev.pointerType !== 'touch') { coalesced(ev, e => pointerMove(e.clientX, e.clientY, ts(e))); return; }
      const t = touches.get(ev.pointerId);
      if (!t) return;
      if (multi) {
        const dx = t.x - ev.clientX, dy = t.y - ev.clientY;
        t.x = ev.clientX; t.y = ev.clientY;
        if (!multi.moved && hypot(t.x - t.x0, t.y - t.y0) > TUNE.slop) multi.moved = true;
        if (multi.moved) scroll(dx, dy, ts(ev));
        return;
      }
      if (t === primary) {
        t.x = ev.clientX; t.y = ev.clientY;
        if (!t.drag && hypot(t.x - t.x0, t.y - t.y0) > TUNE.slop) { t.drag = true; clearTimeout(longTimer); }
        if (t.drag) coalesced(ev, e => pointerMove(e.clientX, e.clientY - cfg.touchLift, ts(e)));
      }
    }, { passive: true });

    on(el, 'pointerdown', ev => {
      if (ev.pointerType !== 'touch') {
        if (ev.button === 2 || (ev.button === 0 && ev.ctrlKey)) rightClick(ev.clientX, ev.clientY, ts(ev));
        else if (ev.button === 1) press('both', ev.clientX, ev.clientY, ts(ev));
        else if (ev.button === 0) press('left', ev.clientX, ev.clientY, ts(ev));
        return;
      }
      const t = { x0: ev.clientX, y0: ev.clientY, x: ev.clientX, y: ev.clientY, t: ts(ev), drag: false, done: false };
      touches.set(ev.pointerId, t);
      clearTimeout(longTimer);
      if (touches.size === 1) {
        primary = t;
        longTimer = setTimeout(() => {
          if (primary !== t || t.drag) return;
          pointerMove(t.x, t.y - cfg.touchLift, performance.now());
          longTimer = setTimeout(() => {
            if (primary === t && !t.drag && !t.done) { t.done = true; rightClick(t.x, t.y - cfg.touchLift, performance.now()); }
          }, TUNE.longPressMs - 160);
        }, 160);
      } else if (touches.size === 2 && primary && !primary.drag && !primary.done && t.t - primary.t < 300) {
        primary.done = t.done = true;
        multi = { x: primary.x, y: primary.y, moved: false };
      } else if (touches.size === 3 && multi && !multi.moved) {
        multi.three = true;
      }
    });

    on(doc, 'keydown', ev => {
      const m = /Volume(Up|Down|Mute)$/.exec(ev.key || '') || /Volume(Up|Down|Mute)$/.exec(ev.code || '');
      if (m) meow(m[1] === 'Up' ? 1 : 0);
    });
    on(el, 'mousedown', ev => { if (ev.button === 1) ev.preventDefault(); });
    on(el, 'pointerup', ev => {
      const t = touches.get(ev.pointerId);
      if (!t) return;
      touches.delete(ev.pointerId);
      if (multi) {
        if (!multi.moved) {
          multi.moved = true;
          if (multi.three) press('both', multi.x, multi.y, ts(ev));
          else rightClick(multi.x, multi.y, ts(ev));
        }
        if (!touches.size) multi = primary = null;
        return;
      }
      if (t === primary) {
        clearTimeout(longTimer);
        primary = null;
        if (!t.drag && !t.done && ts(ev) - t.t < TUNE.longPressMs) press('left', t.x, t.y, ts(ev));
      }
    });
    on(el, 'pointercancel', ev => {
      if (touches.delete(ev.pointerId)) { clearTimeout(longTimer); primary = multi = null; }
      pointerLeave();
    });
    on(el, 'wheel', ev => {
      if (ev.ctrlKey) return;
      const mult = ev.deltaMode === 1 ? 16 : ev.deltaMode === 2 ? 800 : 1;
      scroll(ev.deltaX * mult, ev.deltaY * mult, ts(ev));
    }, { passive: true });

    const scrollTop = () => (doc.defaultView || window).scrollY || 0;
    let lastScrollY = scrollTop(), lastScrollMs = -1e9;
    on(doc, 'scroll', ev => {
      const y = scrollTop(), t = ts(ev), dy = y - lastScrollY, chained = t - lastScrollMs < 150;
      lastScrollY = y; lastScrollMs = t;
      if (chained) scroll(0, dy, t);
    }, { passive: true });
    on(el, 'contextmenu', ev => ev.preventDefault());
    on(doc.documentElement || doc, 'pointerleave', ev => { if (ev.pointerType !== 'touch') pointerLeave(); });
    const win = doc.defaultView || window;
    on(win, 'blur', () => { touches.clear(); primary = multi = null; clearTimeout(longTimer); pointerLeave(); });
    on(doc, 'visibilitychange', () => { if (doc.hidden) { touches.clear(); primary = multi = null; clearTimeout(longTimer); pointerLeave(); } });

    return () => { clearTimeout(longTimer); cleanups.forEach(fn => fn()); };
  }

  packPose(C.idle.pose(0), curVec);
  prevVec.set(curVec);

  return {
    pointerMove,
    press,
    scroll,
    meow,
    grab,
    drop,
    trigger,
    update,
    pointerLeave,
    setLoading(on) { loadingOn = !!on; if (!on) loadingUntil = 0; },
    setBounds(w, h) {
      boundW = w > 0 ? w : Infinity;
      boundH = h > 0 ? h : Infinity;
      const x = clamp(ptr.x, 0, boundW), y = clamp(ptr.y, 0, boundH);
      if (x !== ptr.x || y !== ptr.y) { ptr.x = x; ptr.y = y; ptr.hist.length = 0; shake.reset(); startDash(); }
    },
    setScale(next) {
      if (!(next > 0) || next === scale) return;
      const ox = pxToX(ptr.x), oz = pxToZ(ptr.y);
      scale = next;
      const dx = pxToX(ptr.x) - ox, dz = pxToZ(ptr.y) - oz;
      root.x += dx; root.z += dz; aim.x += dx; aim.z += dz; holdX += dx; holdZ += dz;
      if (action.hx != null) { action.hx += dx; action.hz += dz; }
      if (gripAct) { gripAct.x += dx; gripAct.z += dz; }
      if (orbitDemo) { orbitDemo.x += dx; orbitDemo.z += dz; }
      if (pawAct && pawAct.hx != null) { pawAct.hx += dx; pawAct.hz += dz; }
      for (const leg in feet) {
        const f = feet[leg];
        f.x += dx; f.z += dz;
        if (f.step) {
          f.step.x += dx; f.step.z += dz;
          if (f.step.tx != null) { f.step.tx += dx; f.step.tz += dz; }
        }
      }
    },
    setReducedMotion(on) { if (reduced !== !!on) { reduced = !!on; startBlend(0.15); } },
    on(ev, fn) { return listeners[ev] ? (listeners[ev].add(fn), () => listeners[ev].delete(fn)) : () => {}; },
    attach,
    get state() { return lastState; },
    _: {
      TUNE,
      facts,
      get feet() { return feet; },
      get root() { return root; },
      get yaw() { return yaw; },
      get gait() { return gait; },
      get hold() { return holdW; },
      get speed() { return moveSpeed; },
    },
  };
}

export const CatController = { create, Shake, TUNE };
