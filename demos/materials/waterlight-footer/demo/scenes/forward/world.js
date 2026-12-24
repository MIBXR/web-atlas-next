import * as T from 'three';
import { lettering, drawLettering, footer } from './type.js';
import { surface, stone, paint, finish, vertex, quad } from './shaders.js';
import { cosmos, starlight } from './galaxy.js';
import { buildBanks } from './rocks.js';

export function createScene(canvas, look) {
  const sky = look === 'astralight';
  const renderer = new T.WebGLRenderer({ canvas, alpha: false });
  const world = new T.Scene();
  const camera = new T.PerspectiveCamera(79.22, 720 / 1018, 0.05, 60);
  const screen = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const source = new T.WebGLRenderTarget(1, 1);
  const wash = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
  const u = {};
  for (const key of [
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
  u.base = { value: source.texture };
  u.colored = { value: wash.texture };
  u.view = { value: new T.Vector4() };
  u.nav = { value: new T.CanvasTexture(footer(2)) };
  u.letters = { value: null };
  u.lightDir = { value: new T.Vector3() };
  u.look.value = ['rays', 'bloom', 'mist'].indexOf(look);
  const material = (fragmentShader, vertexShader = vertex) =>
    new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms: u, side: T.DoubleSide });
  const plane = new T.PlaneGeometry(2, 2);
  const pass = (shader) => new T.Mesh(plane, material(shader, quad));
  const filter = pass(paint),
    composite = pass(sky ? starlight : finish);
  let lake, arrange;
  if (sky) {
    world.add(pass(cosmos));
  } else {
    const rock = material(stone);
    arrange = buildBanks(world, rock);
    lake = new T.Mesh(new T.PlaneGeometry(140, 56), material(surface));
    lake.rotation.x = Math.PI / 2;
    lake.position.z = -25;
    const sand = new T.Mesh(new T.PlaneGeometry(140, 52), rock);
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
    const key = [w, h, ratio].join('/');
    if (size !== key) {
      size = key;
      const x = 360 - width / 2,
        y = (sky ? 900 : 1018) - height;
      u.view.value.set(x, y, width, height);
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
    if (composition !== c.composition) {
      composition = c.composition;
      arrange?.(composition);
      u.arrangement.value = ['original', 'channel', 'open'].indexOf(composition);
    }
    const angle = c.angle + (composition === 'channel' ? 8 : composition === 'open' ? -6 : 0);
    const sun = c.sun + c.pointer[0] * 0.16;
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
      lake.position.y = 2.34 - u.level.value * 0.009;
      u.lightDir.value.set(sun, 1, 0.25).normalize();
    }
    renderer.setRenderTarget(source);
    renderer.render(world, sky ? screen : camera);
    renderer.setRenderTarget(wash);
    renderer.render(filter, screen);
    renderer.setRenderTarget(null);
    renderer.render(composite, screen);
  };
}
