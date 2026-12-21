import { tau, clamp, glow } from './draw.js';
import { prepare, plates, crop } from './engraving.js';

// 关节的周期位移同时驱动人物网格和指尖光网。
export function pose(t) {
  const a = (t * tau) / 6,
    s = Math.sin(a),
    d = 1 - Math.cos(a);
  return (x, y) => {
    const arm = clamp((1275 - x) / 170) * clamp((620 - y) / 125);
    const hand = clamp((1300 - x) / 160) * clamp((y - 560) / 75);
    const head = clamp((525 - y) / 205) * clamp((x - 1210) / 115) * clamp((1710 - x) / 104);
    const hair = clamp((x - 1660) / 395) * clamp((660 - y) / 150);
    const body = (1 - head) * (1 - arm) * (1 - hand) * clamp((1030 - y) / 185);
    const tilt = 0.054 * s + 0.018 * d;
    const dx =
      head * (5.7 * s + 0.35 * d + (346 - y) * tilt) +
      arm * (8 * s + 2 * d + 3 * s * s) +
      hand * (1.9 * s - 1.5 * d) -
      body * 2 * d -
      hair * (6 * d + 2 * s);
    const dy =
      head * (-7.2 * s + 0.7 * d + (x - 1416) * tilt) -
      arm * (24 * s + 2 * d) +
      hand * (-3 * s + 0.7 * d) -
      body * 7.5 * s +
      hair * (29 * s + 28 * d + 5 * Math.sin(a * 2));
    return [x + dx, y + dy];
  };
}

function blinkAt(t) {
  return clamp(1.6 - Math.min(Math.abs(t - 2.05), Math.abs(t - 4.69)) * 11);
}

function program(gl) {
  const p = gl.createProgram();
  function attach(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(p, shader);
  }
  attach(
    gl.VERTEX_SHADER,
    `
    attribute vec2 position, texel;
    varying vec2 uv, screen;
    void main() {
      uv=texel;
      screen=position;
      gl_Position=vec4((position-vec2(1512.,512.))/vec2(648.,-512.),0.,1.);
    }`,
  );
  attach(
    gl.FRAGMENT_SHADER,
    `
    precision highp float;
    varying vec2 uv, screen;
    uniform sampler2D character, prints, lids;
    uniform float blink, light, visible;
    uniform vec4 silverpoint, woodcut, region;

    bool inside(vec4 rect) {
      vec2 p=screen-rect.xy;
      return p.x>=0. && p.x<rect.z && p.y>=0. && p.y<rect.w;
    }

    void main() {
      if (inside(silverpoint) || inside(woodcut)) {
        vec2 printUV=(uv-region.xy)/region.zw;
        printUV.y=(printUV.y+float(inside(woodcut)))*.5;
        gl_FragColor=texture2D(prints,printUV);
        return;
      }
      vec4 color=texture2D(character,uv/vec2(1296.,1024.));
      vec2 eye=(uv-vec2(480.,298.))/vec2(180.,80.);
      if (blink>0. && eye.x>0. && eye.x<1. && eye.y>0. && eye.y<1.) {
        vec4 lid=texture2D(lids,eye);
        color.rgb=mix(color.rgb,lid.rgb,lid.a*blink);
      }
      float falloff=1.-smoothstep(15.,570.,distance(uv,vec2(182.,518.)));
      vec3 rim=vec3(.5,.94,1.)*light*falloff;
      vec3 pigment=color.rgb*mix(vec3(1.),vec3(.88,.88,.94),step(.001,light));
      gl_FragColor=vec4((pigment*visible+rim)*color.a,color.a*max(visible,light*falloff));
    }`,
  );
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);
  return p;
}

export function rig(canvas, image) {
  const art = prepare(image);
  const gl = canvas.getContext('webgl', { antialias: false });
  if (!gl) return fallback(canvas.getContext('2d'), art);
  const p = program(gl);
  const uniform = (name) => gl.getUniformLocation(p, name);
  Object.entries(art).forEach(([name, source], i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE);
    gl.uniform1i(uniform(name), i);
  });
  gl.uniform4fv(uniform('region'), crop);
  const windows = Object.entries(plates).map(([id, box]) => ({ id, box, location: uniform(id) }));
  const cols = 54,
    rows = 48,
    stride = cols + 1;
  const vertices = new Float32Array(stride * (rows + 1) * 4),
    triangles = [];
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const n = j * stride + i;
      vertices[4 * n + 2] = (1296 * i) / cols;
      vertices[4 * n + 3] = (1024 * j) / rows;
      if (i < cols && j < rows) triangles.push(n, n + 1, n + stride, n + stride, n + 1, n + stride + 1);
    }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(triangles), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  for (const [name, offset] of [
    ['position', 0],
    ['texel', 8],
  ]) {
    const attr = gl.getAttribLocation(p, name);
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 16, offset);
  }
  const blink = uniform('blink'),
    light = uniform('light'),
    visible = uniform('visible');
  return (t, move, state) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    for (const { id, box, location } of windows) {
      if (state[id]) gl.uniform4fv(location, box);
      else gl.uniform4f(location, 0, 0, 0, 0);
    }
    if (!state.character && !state.lighting && !state.woodcut && !state.silverpoint) return;
    for (let i = 0; i < vertices.length; i += 4) {
      const [x, y] = move(vertices[i + 2] + 864, vertices[i + 3]);
      vertices[i] = x;
      vertices[i + 1] = y;
    }
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.DYNAMIC_DRAW);
    gl.uniform1f(blink, blinkAt(t));
    gl.uniform1f(light, state.lighting ? 0.075 + 0.035 * Math.sin((t * tau) / 3) : 0);
    gl.uniform1f(visible, Number(state.character));
    gl.drawElements(gl.TRIANGLES, triangles.length, gl.UNSIGNED_SHORT, 0);
  };
}

function fallback(c, { character, prints, lids }) {
  const source = document.createElement('canvas');
  source.width = 1296;
  source.height = 1024;
  const art = source.getContext('2d');
  art.drawImage(character, 0, 0, 1296, 1024);
  const [left, top, w, h] = crop;

  const eyes = art.getImageData(480, 298, lids.width, lids.height);
  function drawTiles(move, image, x0, y0, width, height, offset = 0) {
    const dx = 32,
      dy = 32;
    c.save();
    c.scale(c.canvas.width / 1296, c.canvas.height / 1024);
    for (let y = 0; y < height; y += dy)
      for (let x = 0; x < width; x += dx) {
        const px = x + x0 + 864,
          py = y + y0;
        const [u, v] = move(px, py);
        const [r, b] = move(px + dx, py);
        const [l, end] = move(px, py + dy);
        c.save();
        c.transform((r - u) / dx, (b - v) / dx, (l - u) / dy, (end - v) / dy, u - 864, v);
        c.drawImage(image, x, y + offset, dx, dy, 0, 0, dx + 0.65, dy + 0.65);
        c.restore();
      }
    c.restore();
  }
  return (t, move, state) => {
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    if (state.character) {
      art.putImageData(eyes, 480, 298);
      art.globalAlpha = blinkAt(t);
      art.drawImage(lids, 480, 298);
      art.globalAlpha = 1;
      drawTiles(move, source, 0, 0, 1296, 1024);
    }
    if (state.lighting) {
      c.save();
      c.scale(c.canvas.width / 1296, c.canvas.height / 1024);
      glow(c, 185, 528, 400, '#aaffff28');
      c.restore();
    }
    for (const [id, [x, y, width, height]] of Object.entries(plates)) {
      if (!state[id]) continue;
      c.save();
      c.beginPath();
      c.rect(
        ((x - 864) * c.canvas.width) / 1296,
        (y * c.canvas.height) / 1024,
        (width * c.canvas.width) / 1296,
        (height * c.canvas.height) / 1024,
      );
      c.clip();
      drawTiles(move, prints, left, top, w, h, id === 'woodcut' ? h : 0);
      c.restore();
    }
  };
}
