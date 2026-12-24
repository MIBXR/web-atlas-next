import * as T from 'three';
import { lettering, drawLettering, footer } from './type.js';
import { surface, stone, paint, finish, vertex, quad } from './shaders.js';
import { cosmos, starlight } from './galaxy.js';
import { buildBanks as basin } from './banks.js';
import { life } from './life.js';
import { buildBanks } from './rocks.js';

export function createScene(canvas, look) {
  const sky = look === 'astralight';
  const portrait = ['rays', 'bloom', 'mist'].includes(look);
  const renderer = new T.WebGLRenderer({ canvas, alpha: false });
  const world = new T.Scene();
  const camera = new T.PerspectiveCamera(79.22, 720 / 1018, 0.05, 60);
  const screen = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const source = new T.WebGLRenderTarget(1, 1);
  const wash = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
  const u = {};
  for (const key of [
    'aligned',
    'colorSteps',
    'time',
    'look',
    'stepNo',
    'strength',
    'sun',
    'brush',
    'ink',
    'level',
    'wave',
    'angle',
    'pitch',
    'showNav',
    'arrangement',
  ]) {
    u[key] = { value: 0 };
  }
  for (const k of [
    'waterSpeed',
    'edgeSpeed',
    'causticSpeed',
    'clarity',
    'opening',
    'exposure',
    'rayGain',
    'shafts',
    'glow',
    'wordScale',
    'baseline',
    'offset',
    'bend',
    'inside',
    'outline',
    'night',
    'pond',
    'starsGain',
    'meteorsGain',
    'cloudSpeed',
    'seed',
    'floorDepth',
    'showType',
    'rimWidth',
    'ratioSun',
  ])
    u[k] = { value: 0 };
  for (const k of ['water', 'sand', 'tint', 'sunColor']) u[k] = { value: new T.Color() };
  u.base = { value: source.texture };
  u.colored = { value: wash.texture };
  u.view = { value: new T.Vector4() };
  u.nav = { value: new T.CanvasTexture(footer(2)) };
  u.letters = { value: null };
  u.lightDir = { value: new T.Vector3() };
  u.look.value = sky ? -1 : Math.max(0, ['rays', 'bloom', 'mist'].indexOf(look));
  const material = (fragmentShader, vertexShader = vertex) =>
    new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms: u, side: T.DoubleSide });
  const plane = new T.PlaneGeometry(2, 2);
  const pass = (shader) => new T.Mesh(plane, material(shader, quad));
  const filter = pass(paint),
    composite = pass(sky ? starlight : finish);
  let lake, arrange, animals, sand;
  if (sky) {
    world.add(pass(cosmos));
  } else {
    const rock = material(stone);
    const bank = new T.Group();
    world.add(bank);
    let layout, make;
    arrange = (cfg, aligned) => {
      if (layout !== aligned) {
        for (const obj of bank.children) obj.traverse((m) => m.geometry?.dispose());
        bank.clear();
        layout = aligned;
        make = aligned ? buildBanks(bank, rock) : basin(bank, rock);
      }
      if (aligned) {
        bank.position.y = 0.99 - cfg.floor;
        make(cfg.composition);
      } else {
        bank.position.y = 0;
        make(cfg);
      }
    };
    lake = new T.Mesh(new T.PlaneGeometry(140, 56), material(surface));
    lake.rotation.x = Math.PI / 2;
    lake.position.z = -25;
    sand = new T.Mesh(new T.PlaneGeometry(140, 52), rock);
    sand.rotation.x = -Math.PI / 2;
    sand.position.set(0, -0.99, -23);
    world.add(lake, sand);
    world.background = new T.Color(
      ...(look === 'mist'
        ? [0.996, 0.936, 0.793]
        : look === 'rays'
          ? [0.63, 0.84, 0.89]
          : [0.49, 0.827, 0.906]),
    );
  }

  let word, composition, size;
  return (time, c) => {
    const w = innerWidth,
      h = innerHeight;
    if (!w || !h) return;
    const scale = Math.min(w / 720, h / 880);
    const width = w / scale,
      height = h / scale;
    const ratio = Math.min(
      c.quality === 'standard' ? 1 : Math.max(1 / scale, devicePixelRatio),
      2,
      2160 / w,
      1440 / h,
    );
    const key = [w, h, ratio, c.fov].join('/');
    if (size !== key) {
      size = key;
      const x = 360 - width / 2,
        y = (sky ? 900 : 1018) - height;
      u.view.value.set(x, y, width, height);
      camera.fov = c.fov;
      camera.setViewOffset(720, 1018, x, y, width, height);
      renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false);
      source.setSize(canvas.width, canvas.height);
      wash.setSize(canvas.width, canvas.height);
    }
    if (word !== c.word) {
      word = c.word;
      u.letters.value?.dispose();
      u.letters.value = new T.CanvasTexture(sky ? drawLettering(word) : lettering(word));
    }
    const aligned = portrait && c.composition !== 'bay';
    u.aligned.value = Number(aligned);
    u.colorSteps.value = c.colorSteps;
    const layoutKey = [c.composition, c.seed, c.floor].join();
    if (composition !== layoutKey) {
      composition = layoutKey;
      arrange?.(c, aligned);
      u.arrangement.value = Math.max(0, ['original', 'channel', 'open'].indexOf(c.composition));
    }
    const angle = c.angle + (c.composition === 'channel' ? 8 : c.composition === 'open' ? -6 : 0);
    const sun = c.sun + c.pointer[0] * 0.16;
    for (const k of [
      'waterSpeed',
      'edgeSpeed',
      'causticSpeed',
      'clarity',
      'opening',
      'exposure',
      'shafts',
      'glow',
      'wordScale',
      'baseline',
      'offset',
      'bend',
      'inside',
      'outline',
      'night',
      'cloudSpeed',
      'seed',
    ])
      u[k].value = Number(c[k]);
    u.showType.value = Number(!!word);
    u.rayGain.value = c.rays;
    u.starsGain.value = c.stars;
    u.meteorsGain.value = c.meteors;
    u.rimWidth.value = c.fade;
    u.floorDepth.value = c.floor;
    u.ratioSun.value = c.elevation;
    u.pond.value = Number(look === 'pond');
    for (const k of ['water', 'sand', 'tint', 'sunColor']) u[k].value.set(c[k]).convertLinearToSRGB();
    u.time.value = time;
    u.stepNo.value = Number(c.phase);
    u.showNav.value = Number(c.nav);
    u.wave.value = c.waves;
    u.level.value = (c.line - 0.45) * 900;
    u.strength.value = c.light;
    u.sun.value = sun;
    u.angle.value = angle;
    u.pitch.value = c.pitch;
    u.brush.value = c.brush;
    u.ink.value = c.ink;
    if (!sky) {
      const a = T.MathUtils.degToRad(angle);
      camera.position.set(4 * Math.sin(a), 0, 4 * (Math.cos(a) - 1));
      camera.rotation.set(0.4538 + T.MathUtils.degToRad(c.pitch), a, 0, 'YXZ');
      lake.position.y = c.depth - u.level.value * (aligned ? 0.009 : 0.00555);
      sand.position.y = -c.floor;
      if (!animals && (c.grass || c.pads || c.fish || c.bloomCount)) animals = life(world, u);
      animals?.(time, c, lake.position.y);
      u.lightDir.value
        .set(
          sun,
          aligned && c.elevation === 64 ? 1 : Math.tan(T.MathUtils.degToRad(c.elevation)) * 0.51,
          0.25,
        )
        .normalize();
    }
    renderer.setRenderTarget(source);
    renderer.render(world, sky ? screen : camera);
    renderer.setRenderTarget(wash);
    renderer.render(filter, screen);
    renderer.setRenderTarget(null);
    renderer.render(composite, screen);
  };
}
