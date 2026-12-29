const textureIds = [
  'ribbed-glass', 'smoke', 'liquid-metal', 'halftone', 'dither',
  'pixel', 'thread', 'grain', 'silk', 'clean',
];
const glassIds = [
  'reeded', 'frosted', 'hammered', 'block', 'prism',
  'fishscale', 'bullseye', 'wave', 'rain', 'crackle',
];

export const isGlass = id => glassIds.includes(id);

const vertex = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID%2*4-1,gl_VertexID/2*4-1);gl_Position=vec4(p,0,1);}`;

function compile(gl, source, index) {
  // Specialize the material branch at the GLSL entry point, after uniform declarations.
  const entry = source.indexOf('void main(');
  const fragment = source.slice(0, entry) + '\n#define surf ' + index + '\n' + source.slice(entry);
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program), gl.getAttachedShaders(program).map(shader => gl.getShaderInfoLog(shader)));
    gl.deleteProgram(program);
    return null;
  }
  const keys = ['R', 'unit', 'time', 'K', 'shape', 'size', 'tex', 'off', 'strength'];
  const u = Object.fromEntries(keys.map(key => [key, gl.getUniformLocation(program, key)]));

  function paint(look, width, height, unit, time) {
    gl.useProgram(program);
    gl.uniform2f(u.R, width, height);
    gl.uniform1f(u.unit, unit);
    gl.uniform1f(u.time, time);
    const colors = [...look.colors, look.colors[0]];
    gl.uniform3fv(u.K, colors.flatMap(hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)));
    gl.uniform1i(u.shape, look.shape);
    if (u.strength) gl.uniform1f(u.strength, look.strength);
    gl.uniform1f(u.size, look.size);
    gl.uniform1f(u.tex, look.texture);
    gl.uniform2f(u.off, look.x, look.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  return { paint, dispose: () => gl.deleteProgram(program) };
}

function renderer(canvas, sources) {
  const gl = canvas.getContext('webgl2', { antialias: false });
  if (!gl) return null;
  const programs = new Map();
  function program(id) {
    if (!programs.has(id)) {
      const glass = isGlass(id);
      const index = (glass ? glassIds : textureIds).indexOf(id);
      programs.set(id, compile(gl, glass ? sources.glass : sources.texture, index));
    }
    return programs.get(id);
  }

  function draw(look, width, height, unit, time, previous, progress) {
    const w = Math.round(width * unit), h = Math.round(height * unit);
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    gl.viewport(0, 0, w, h);
    const paint = style => programs.get(style.surface).paint(style, width, height, unit, time);
    if (!previous) return paint(look);
    paint(previous);
    const cut = Math.round(w * progress);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, cut, h);
    paint(look);
    gl.scissor(cut, 0, Math.max(2, Math.round(1.5 * unit)), h);
    gl.clearColor(.95, .95, .95, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.SCISSOR_TEST);
  }
  return { draw, program, dispose() { for (const item of programs.values()) item?.dispose(); } };
}

export function attachGradient(canvas, sources, initial, onLoss, onReady) {
  const main = renderer(canvas, sources);
  if (!main?.program(initial.surface)) return null;
  let look = initial, previous, start, frame, last, time = initial.phase;
  let visible = true, dirty = true, scale = 1, slowFrames = 0;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function tick(now) {
    frame = 0;
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!visible || !width || !height) return;
    const moving = look.speed > 0;
    if (moving && last) {
      time += Math.min(now - last, 200) * look.speed / 1000;
      slowFrames = now - last > 26 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames > 40 && scale > .4) {
        scale *= .75;
        slowFrames = 0;
      }
    }
    last = moving ? now : 0;
    if (motion.matches || now - start >= 600) previous = null;
    const t = previous ? Math.max(0, (now - start) / 600) : 1;
    const progress = t ** 2.2 / (t ** 2.2 + (1 - t) ** 2.6);
    if (dirty || moving || start != null) {
      main.draw(look, width, height, Math.min(2, devicePixelRatio) * scale, time, previous, progress);
      dirty = false;
      onReady?.();
      onReady = null;
    }
    if (!previous) start = null;
    if (moving || previous) frame = requestAnimationFrame(tick);
  }
  function refresh() {
    dirty = true;
    if (!frame) frame = requestAnimationFrame(tick);
  }
  const resize = new ResizeObserver(refresh);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    last = 0;
    refresh();
  });
  resize.observe(canvas);
  visibility.observe(canvas);
  motion.addEventListener('change', refresh);
  canvas.addEventListener('webglcontextlost', onLoss);
  refresh();

  return {
    update(next, resetClock = false) {
      if (next.surface !== look.surface && !main.program(next.surface)) {
        onLoss();
        return;
      }
      if (resetClock) {
        time = next.phase;
        last = 0;
        previous = null;
        start = null;
      }
      if (!resetClock && (next.surface !== look.surface || next.shape !== look.shape || next.preset !== look.preset)) {
        previous = look;
        start = performance.now();
      }
      look = next;
      refresh();
    },
    exportPNG(done) {
      const { clientWidth: w, clientHeight: h } = canvas;
      main.draw(look, w, h, 2880 / Math.max(w, h), time);
      canvas.toBlob(done, 'image/png');
      previous = null;
      refresh();
    },
    dispose() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      motion.removeEventListener('change', refresh);
      canvas.removeEventListener('webglcontextlost', onLoss);
      main.dispose();
    },
  };
}
