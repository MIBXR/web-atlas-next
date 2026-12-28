export const surfaces = [
  'ribbed-glass', 'smoke', 'liquid-metal', 'halftone', 'dither',
  'pixel', 'thread', 'grain', 'silk', 'clean',
];

const vertex = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID%2*4-1,gl_VertexID/2*4-1);gl_Position=vec4(p,0,1);}`;

function renderer(canvas, fragment) {
  const gl = canvas.getContext('webgl2', { antialias: false });
  if (!gl) return null;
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
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const keys = ['R', 'unit', 'time', 'K', 'shape', 'surf', 'size', 'tex', 'off'];
  const u = Object.fromEntries(keys.map(key => [key, gl.getUniformLocation(program, key)]));

  function paint(look) {
    const colors = [...look.colors, look.colors[0]];
    gl.uniform3fv(u.K, colors.flatMap(hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)));
    gl.uniform1i(u.shape, look.shape);
    gl.uniform1i(u.surf, surfaces.indexOf(look.surface));
    gl.uniform1f(u.size, look.size);
    gl.uniform1f(u.tex, look.texture);
    gl.uniform2f(u.off, look.x, look.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function draw(look, width, height, unit, time, previous, progress) {
    const w = Math.round(width * unit), h = Math.round(height * unit);
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    gl.viewport(0, 0, w, h);
    gl.uniform2f(u.R, width, height);
    gl.uniform1f(u.unit, unit);
    gl.uniform1f(u.time, time);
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
  return { draw, dispose: () => gl.deleteProgram(program) };
}

export function attachGradient(canvas, fragment, initial, onLoss) {
  const main = renderer(canvas, fragment);
  if (!main) return null;
  let look = initial, previous, start, frame, last, time = 16.4;
  let visible = true, dirty = true, scale = 1, slowFrames = 0;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function tick(now) {
    frame = 0;
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!visible || !width || !height) return;
    const moving = !motion.matches && look.speed > 0;
    if (moving && last && now - last < 200) {
      time += (now - last) * look.speed / 1000;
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
    update(next) {
      if (next.surface !== look.surface || next.shape !== look.shape || next.preset !== look.preset) {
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
