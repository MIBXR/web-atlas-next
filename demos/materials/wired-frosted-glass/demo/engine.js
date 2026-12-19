// Wired Frosted Glass multi-pass WebGL2 renderer (zero external dependencies)
// Passes:
//   Startup: 1024x1024 periodic Smooth Voronoi + Value Noise normal/height/curvature bake
//   Pass 1:  Full-res HDR 3D backdrop + 400+ instanced backlit foliage (RGB + optical depth in Alpha)
//   Pass 2:  4-level (8-pass) ping-pong Dual Kawase blur pyramid preserving optical depth
//   Pass 3:  3D tilting wired frosted glass + 8-tap golden-angle scattering + dual-lobe GGX + rain + breakdowns/transfers

export const SHADER_FILES = Object.freeze([
  {
    key: 'glassFragSrc',
    filename: 'glass.frag.glsl',
    passLabel: 'Pass 3 · 夹丝磨砂玻璃主片元（深度模糊、双尺度折射色散、夹层丝网、双波瓣 GGX、雨滴与原理拆解）',
  },
  {
    key: 'glassVertSrc',
    filename: 'glass.vert.glsl',
    passLabel: 'Pass 3 · 3D 倾斜玻璃面板顶点（输出平面坐标与世界 TBN 基底）',
  },
  {
    key: 'normalBakeFragSrc',
    filename: 'normal-bake.frag.glsl',
    passLabel: '启动烘焙 · 1024×1024 无缝周期 Smooth Voronoi + Value Noise 压花法线/高度/曲率贴图',
  },
  {
    key: 'fullscreenVertSrc',
    filename: 'fullscreen.vert.glsl',
    passLabel: '全屏三角形顶点着色器（gl_VertexID 零 VBO 生成）',
  },
  {
    key: 'backdropVertSrc',
    filename: 'forest-backdrop.vert.glsl',
    passLabel: 'Pass 1a · 温室林间背景平面顶点',
  },
  {
    key: 'backdropFragSrc',
    filename: 'forest-backdrop.frag.glsl',
    passLabel: 'Pass 1a · 程序化阳光林冠虚化背景（写入远景光学深度 Alpha=1.0）',
  },
  {
    key: 'customBgFragSrc',
    filename: 'custom-background.frag.glsl',
    passLabel: 'Pass 1a（可选）· 自定义底图视差与亮度估算光学深度',
  },
  {
    key: 'foliageVertSrc',
    filename: 'foliage.vert.glsl',
    passLabel: 'Pass 1b · 实例化 3D 弯曲叶片顶点（风动摆幅与相机空间光学深度）',
  },
  {
    key: 'foliageFragSrc',
    filename: 'foliage.frag.glsl',
    passLabel: 'Pass 1b · 叶片主脉/侧脉、逆光次表面透光与归一化光学深度输出',
  },
  {
    key: 'kawaseBlurFragSrc',
    filename: 'kawase-blur.frag.glsl',
    passLabel: 'Pass 2 · 4 级 8-Pass Dual Kawase 模糊金字塔（同步过滤 RGB 与深度 Alpha）',
  },
]);

export const DEFAULT_PARAMS = Object.freeze({
  time: 0,
  mouseX: 0,
  mouseY: 0,
  maxTiltDeg: 18,
  frost: 0.96,
  baseFrost: 0.1,
  bumpStrength: 0.2,
  pebbleScale: 3.0,
  refract: 0.08,
  glare: 0.32,
  wireDensity: 54,
  wireRefract: 0.16,
  wireOpacity: 0.9,
  rain: 0,
  split: 0,
  wind: 0.35,
  viewMode: 0,
  compareMix: 0.5,
  depthViewMix: 0,
  uniformBlurMix: 0,
  pebblePhase: 0,
  chromaBoost: 1,
  flatNormalMix: 0,
  transferKind: 0,
  transferParam: 0,
  customBgMix: 0,
});

export async function loadShaderSources() {
  const entries = await Promise.all(
    SHADER_FILES.map(async (item) => {
      const url = new URL(`./shaders/${item.filename}`, import.meta.url);
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`无法加载着色器 ${item.filename} (${response.status})`);
      }
      const source = await response.text();
      return { ...item, source };
    }),
  );
  const sources = Object.fromEntries(entries.map((entry) => [entry.key, entry.source]));
  return { files: entries, sources };
}

function mat4Identity() {
  const m = new Float32Array(16);
  m[0] = m[5] = m[10] = m[15] = 1;
  return m;
}

function mat4Multiply(a, b) {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col++) {
    const b0 = b[col * 4];
    const b1 = b[col * 4 + 1];
    const b2 = b[col * 4 + 2];
    const b3 = b[col * 4 + 3];
    out[col * 4 + 0] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

function mat4Perspective(fovDeg, aspect, near, far) {
  const f = 1 / Math.tan((fovDeg * Math.PI) / 360);
  const nf = 1 / (near - far);
  const out = new Float32Array(16);
  out[0] = f / Math.max(aspect, 0.1);
  out[5] = f;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
  return out;
}

function mat4Translate(x, y, z) {
  const m = mat4Identity();
  m[12] = x;
  m[13] = y;
  m[14] = z;
  return m;
}

function mat4Transform(tx, ty, tz, rx, ry, rz, scale) {
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  const cz = Math.cos(rz);
  const sz = Math.sin(rz);

  const m00 = cy * cz + sy * sx * sz;
  const m01 = cz * sy * sx - cy * sz;
  const m02 = cx * sy;
  const m10 = cx * sz;
  const m11 = cx * cz;
  const m12 = -sx;
  const m20 = cy * sx * sz - cz * sy;
  const m21 = cy * cz * sx + sy * sz;
  const m22 = cy * cx;

  const out = new Float32Array(16);
  out[0] = m00 * scale;
  out[1] = m10 * scale;
  out[2] = m20 * scale;
  out[3] = 0;
  out[4] = m01 * scale;
  out[5] = m11 * scale;
  out[6] = m21 * scale;
  out[7] = 0;
  out[8] = m02 * scale;
  out[9] = m12 * scale;
  out[10] = m22 * scale;
  out[11] = 0;
  out[12] = tx;
  out[13] = ty;
  out[14] = tz;
  out[15] = 1;
  return out;
}

function srgbToLinear(c) {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function hexToLinearRgb(hex) {
  return [
    srgbToLinear(((hex >> 16) & 255) / 255),
    srgbToLinear(((hex >> 8) & 255) / 255),
    srgbToLinear((hex & 255) / 255),
  ];
}

function createMulberry32(seed = 20261112) {
  let t = seed >>> 0;
  return () => {
    t |= 0;
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function buildLeafGeometry(segsX = 6, segsY = 10) {
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iy = 0; iy <= segsY; iy++) {
    const v = iy / segsY;
    const widthProfile = Math.sin(v ** 0.7 * Math.PI) * (1 - 0.15 * v * v);
    const halfW = 0.35 * widthProfile;
    const archZ = Math.sin(v * Math.PI) * 0.085 - v * v * 0.04;
    for (let ix = 0; ix <= segsX; ix++) {
      const u = ix / segsX;
      const sx = (u - 0.5) * 2;
      const x = sx * halfW;
      const y = v;
      const cupZ = (1 - Math.abs(sx)) * -0.028 * widthProfile + sx * sx * 0.022 * widthProfile;
      positions.push(x, y, archZ + cupZ);
      uvs.push(u, v);
    }
  }

  for (let iy = 0; iy < segsY; iy++) {
    for (let ix = 0; ix < segsX; ix++) {
      const a = iy * (segsX + 1) + ix;
      const b = a + 1;
      const c = a + (segsX + 1);
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const normals = new Float32Array(positions.length);
  for (let i = 0; i < indices.length; i += 3) {
    const i0 = indices[i] * 3;
    const i1 = indices[i + 1] * 3;
    const i2 = indices[i + 2] * 3;
    const ax = positions[i1] - positions[i0];
    const ay = positions[i1 + 1] - positions[i0 + 1];
    const az = positions[i1 + 2] - positions[i0 + 2];
    const bx = positions[i2] - positions[i0];
    const by = positions[i2 + 1] - positions[i0 + 1];
    const bz = positions[i2 + 2] - positions[i0 + 2];
    const nx = ay * bz - az * by;
    const ny = az * bx - ax * bz;
    const nz = ax * by - ay * bx;
    normals[i0] += nx;
    normals[i0 + 1] += ny;
    normals[i0 + 2] += nz;
    normals[i1] += nx;
    normals[i1 + 1] += ny;
    normals[i1 + 2] += nz;
    normals[i2] += nx;
    normals[i2 + 1] += ny;
    normals[i2 + 2] += nz;
  }

  for (let i = 0; i < normals.length; i += 3) {
    const len = Math.hypot(normals[i], normals[i + 1], normals[i + 2]);
    if (len < 1e-6) {
      normals[i] = 0;
      normals[i + 1] = 0;
      normals[i + 2] = 1;
    } else {
      normals[i] /= len;
      normals[i + 1] /= len;
      normals[i + 2] /= len;
    }
  }

  return {
    positions: new Float32Array(positions),
    normals,
    uvs: new Float32Array(uvs),
    indices: new Uint16Array(indices),
  };
}

function buildFoliageInstances() {
  const rand = createMulberry32(20261112);
  const range = (min, max) => min + (max - min) * rand();
  const camZ = 2.35;
  const projectToDepth = (x, y, origZ, scale, targetZ) => {
    const factor = (camZ - targetZ) / (camZ - origZ);
    return { x: x * factor, y: y * factor, z: targetZ, scale: scale * factor };
  };

  const leaves = [];
  const addLeaf = ({
    x,
    y,
    z,
    scale,
    rotX,
    rotY,
    rotZ,
    colorHex,
    sway = 1,
    translucency = 0.68,
    vein = 0.88,
  }) => {
    const depthZ = z * 1.32 - 0.3;
    const p = projectToDepth(x, y, z, scale, depthZ);
    leaves.push({
      mat: mat4Transform(p.x, p.y, p.z, rotX, rotY, rotZ, p.scale),
      color: hexToLinearRgb(colorHex),
      params: [range(0, Math.PI * 2), sway, translucency, vein],
    });
  };

  const midGreens = [0x3b7426, 0x4c882f, 0x5c9536, 0x6ea53d, 0x2e5f20, 0x4a7f2b];
  const deepGreens = [0x0f270e, 0x183c15, 0x214c1b, 0x2c5e21, 0x143212];
  const coolGreens = [0x3d6e2e, 0x4b7d34, 0x588a3a, 0x346027];
  const sunlitGolds = [0x9eb238, 0xb9c042, 0x8ea630, 0xc9c24b];
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];

  // Near-glass foliage clusters (very crisp through frosted glass)
  const nearAnchors = [
    [-0.22, -0.92, -0.044], [0, -0.82, -0.035], [0.18, -0.9, -0.038], [0.36, -0.74, -0.048],
    [0.14, -0.62, -0.055], [-0.08, -0.7, -0.06], [0.52, -0.9, -0.04], [0.68, -0.74, -0.052],
    [0.84, -0.88, -0.062], [0.28, -1.02, -0.036], [-0.42, -0.96, -0.058], [0.56, -0.54, -0.072],
    [0.98, -0.68, -0.068], [0.78, -0.44, -0.084], [-0.54, -0.76, -0.078], [1.18, -0.38, -0.08],
    [1.32, -0.62, -0.066], [0.38, -0.48, -0.088], [-0.12, -1.04, -0.04], [0.62, -1.04, -0.044],
    [1.16, 0.08, -0.085], [1.34, 0.24, -0.092], [0.96, -0.18, -0.09],
  ];
  for (const [ax, ay, az] of nearAnchors) {
    const count = Math.floor(range(2, 4));
    for (let k = 0; k < count; k++) {
      addLeaf({
        x: ax + range(-0.11, 0.11),
        y: ay + range(-0.09, 0.09),
        z: az + range(-0.015, 0.008),
        scale: range(0.18, 0.29),
        rotX: range(-0.22, 0.22),
        rotY: range(-0.28, 0.28),
        rotZ: range(-1.35, 1.35),
        colorHex: rand() < 0.14 ? pick(sunlitGolds) : pick(midGreens),
        sway: range(0.32, 0.65),
        translucency: range(0.55, 0.92),
        vein: range(0.9, 1.25),
      });
    }
  }

  // Mid-ground canopy
  for (let i = 0; i < 155; i++) {
    const x = range(-0.65, 2.35);
    const y = range(-1.3, 1.3);
    const z = range(-0.74, -0.3);
    if (x < 0.15 && y > 0.12 && rand() < 0.72) continue;
    const isGold1 = Math.hypot(x - 1.04, y - 0.22) < 0.34;
    const isGold2 = Math.hypot(x - 1.32, y + 0.42) < 0.3;
    let colorHex;
    let translucency = range(0.45, 0.82);
    if (isGold1 || (isGold2 && rand() < 0.65)) {
      colorHex = pick(sunlitGolds);
      translucency = range(0.9, 1.28);
    } else if (y > 0.42 && x > 0.68) {
      colorHex = rand() < 0.72 ? pick(deepGreens) : pick(midGreens);
    } else {
      colorHex = rand() < 0.52 ? pick(midGreens) : pick(deepGreens);
    }
    addLeaf({
      x,
      y,
      z,
      scale: range(0.2, 0.38),
      rotX: range(-0.48, 0.48),
      rotY: range(-0.55, 0.55),
      rotZ: range(-Math.PI, Math.PI),
      colorHex,
      sway: range(0.75, 1.3),
      translucency,
      vein: range(0.5, 0.85),
    });
  }

  // Key hero accent leaves
  const heroLeaves = [
    [1, 0.8, -0.44, 0.3, 0x4c882f], [1.1, 0.75, -0.48, 0.27, 0x5e9939],
    [0.62, 0.6, -0.62, 0.28, 0x3a6d26], [0.86, 0.56, -0.56, 0.29, 0x457c2c],
    [1.04, 0.22, -0.46, 0.33, 0xc3c648], [1.15, 0.28, -0.5, 0.3, 0xabbc3c],
    [0.95, 0.14, -0.52, 0.28, 0x99ae34], [-0.38, 0.16, -0.68, 0.34, 0x467920],
    [-0.62, -0.18, -0.62, 0.36, 0x4f8424], [-0.95, -0.42, -0.56, 0.34, 0x4b7d32],
    [-1.22, -0.68, -0.5, 0.32, 0x558838], [-0.86, -0.8, -0.46, 0.34, 0x5e913c],
    [-1.28, 0.32, -0.64, 0.3, 0x4b7434], [-1.08, 0.04, -0.72, 0.32, 0x568139],
    [-0.78, 0.44, -0.82, 0.34, 0x527d38],
  ];
  for (const [x, y, z, scale, colorHex] of heroLeaves) {
    addLeaf({
      x,
      y,
      z,
      scale,
      rotX: range(-0.25, 0.25),
      rotY: range(-0.35, 0.35),
      rotZ: range(-1.2, 1.2),
      colorHex,
      sway: range(0.65, 1.1),
      translucency: 0.95,
      vein: 0.72,
    });
  }

  // Far-mid foliage
  for (let i = 0; i < 150; i++) {
    const x = range(-1.95, 2.75);
    const y = range(-1.65, 1.65);
    const z = range(-1.78, -0.9);
    if (Math.hypot((x + 1.05) * 0.9, (y - 0.78) * 1.1) < 0.72 && rand() < 0.78) continue;
    const isGold = x > 0.35 && y > -0.55 && y < 0.65 && rand() < 0.14;
    const isLeft = x < -0.2;
    const colorHex = isGold
      ? pick(sunlitGolds)
      : isLeft
        ? pick(coolGreens)
        : rand() < 0.68
          ? pick(deepGreens)
          : pick(midGreens);
    addLeaf({
      x,
      y,
      z,
      scale: range(0.36, 0.72),
      rotX: range(-0.5, 0.5),
      rotY: range(-0.5, 0.5),
      rotZ: range(-Math.PI, Math.PI),
      colorHex,
      sway: range(0.85, 1.45),
      translucency: isGold ? 1.15 : isLeft ? 0.85 : range(0.35, 0.65),
      vein: 0.35,
    });
  }

  // Deep distant silhouettes
  for (let i = 0; i < 95; i++) {
    const x = range(-2.8, 3.4);
    const y = range(-2, 2);
    const z = range(-3.15, -2.02);
    if (Math.hypot((x + 1.25) * 0.85, (y - 0.95) * 1) < 0.95 && rand() < 0.75) continue;
    addLeaf({
      x,
      y,
      z,
      scale: range(0.62, 1.18),
      rotX: range(-0.5, 0.5),
      rotY: range(-0.5, 0.5),
      rotZ: range(-Math.PI, Math.PI),
      colorHex: pick(x < -0.2 ? coolGreens : deepGreens),
      sway: range(0.9, 1.55),
      translucency: x < -0.2 ? 0.75 : 0.35,
      vein: 0.2,
    });
  }

  const count = leaves.length;
  const matrices = new Float32Array(count * 16);
  const colors = new Float32Array(count * 3);
  const params = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    matrices.set(leaves[i].mat, i * 16);
    colors.set(leaves[i].color, i * 3);
    params.set(leaves[i].params, i * 4);
  }
  return { count, matrices, colors, params };
}

function compileShader(gl, type, source, label) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) || 'Unknown GLSL compile error';
    gl.deleteShader(shader);
    throw new Error(`[${label}] GLSL compile error:\n${info}`);
  }
  return shader;
}

function createProgram(gl, vertSrc, fragSrc, label) {
  const vert = compileShader(gl, gl.VERTEX_SHADER, vertSrc, `${label}:vert`);
  let frag;
  try {
    frag = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc, `${label}:frag`);
  } catch (err) {
    gl.deleteShader(vert);
    throw err;
  }
  const program = gl.createProgram();
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  gl.deleteShader(vert);
  gl.deleteShader(frag);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program) || 'Unknown program link error';
    gl.deleteProgram(program);
    throw new Error(`[${label}] Program link error:\n${info}`);
  }
  return program;
}

export function createWiredFrostedGlassRenderer(canvas, sources) {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    depth: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  });
  if (!gl) {
    throw new Error('当前浏览器或显卡环境未启用 WebGL2');
  }

  const extFloat = gl.getExtension('EXT_color_buffer_float');
  const extHalf = gl.getExtension('EXT_color_buffer_half_float');
  const supportsHdrFloat = Boolean(extFloat || extHalf);
  const internalFormat = supportsHdrFloat ? gl.RGBA16F : gl.RGBA8;
  const pixelType = supportsHdrFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;

  const normalBakeProg = createProgram(gl, sources.fullscreenVertSrc, sources.normalBakeFragSrc, 'normal-bake');
  const backdropProg = createProgram(gl, sources.backdropVertSrc, sources.backdropFragSrc, 'forest-backdrop');
  const customBgProg = createProgram(gl, sources.fullscreenVertSrc, sources.customBgFragSrc, 'custom-bg');
  const foliageProg = createProgram(gl, sources.foliageVertSrc, sources.foliageFragSrc, 'foliage');
  const blurProg = createProgram(gl, sources.fullscreenVertSrc, sources.kawaseBlurFragSrc, 'kawase-blur');
  const glassProg = createProgram(gl, sources.glassVertSrc, sources.glassFragSrc, 'glass');

  const emptyVao = gl.createVertexArray();

  function createPlaneQuad(width, height, z = 0) {
    const hw = width * 0.5;
    const hh = height * 0.5;
    const data = new Float32Array([
      -hw, -hh, z, 0, 0,
       hw, -hh, z, 1, 0,
       hw,  hh, z, 1, 1,
      -hw, -hh, z, 0, 0,
       hw,  hh, z, 1, 1,
      -hw,  hh, z, 0, 1,
    ]);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
    gl.bindVertexArray(null);
    return { vao, buf };
  }

  const backdropQuad = createPlaneQuad(22, 14, -5.2);
  const glassQuad = createPlaneQuad(10.5, 6.5, 0);

  const leafGeo = buildLeafGeometry(6, 10);
  const foliageData = buildFoliageInstances();
  const foliageVao = gl.createVertexArray();
  gl.bindVertexArray(foliageVao);
  const foliageBuffers = [];

  function bindAttr(loc, data, size, divisor = 0) {
    const buf = gl.createBuffer();
    foliageBuffers.push(buf);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    if (divisor) gl.vertexAttribDivisor(loc, divisor);
  }

  bindAttr(0, leafGeo.positions, 3);
  bindAttr(1, leafGeo.normals, 3);
  bindAttr(2, leafGeo.uvs, 2);

  const matBuf = gl.createBuffer();
  foliageBuffers.push(matBuf);
  gl.bindBuffer(gl.ARRAY_BUFFER, matBuf);
  gl.bufferData(gl.ARRAY_BUFFER, foliageData.matrices, gl.STATIC_DRAW);
  for (let col = 0; col < 4; col++) {
    gl.enableVertexAttribArray(3 + col);
    gl.vertexAttribPointer(3 + col, 4, gl.FLOAT, false, 64, col * 16);
    gl.vertexAttribDivisor(3 + col, 1);
  }
  bindAttr(7, foliageData.colors, 3, 1);
  bindAttr(8, foliageData.params, 4, 1);

  const indexBuf = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, leafGeo.indices, gl.STATIC_DRAW);
  gl.bindVertexArray(null);

  // Bake 1024x1024 seamless periodic Voronoi + Value Noise normal/height/curvature map once
  const glassNormalTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, glassNormalTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1024, 1024, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const bakeFbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, bakeFbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, glassNormalTex, 0);
  gl.viewport(0, 0, 1024, 1024);
  gl.disable(gl.DEPTH_TEST);
  gl.useProgram(normalBakeProg);
  gl.bindVertexArray(emptyVao);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindTexture(gl.TEXTURE_2D, glassNormalTex);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(bakeFbo);

  // Optional custom background texture (default 1x1 dark placeholder)
  const customBgTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, customBgTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([42, 0, 56, 255]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  let hasCustomBg = false;
  let customBgAspect = 1;

  function setCustomBgImage(img) {
    if (!img) {
      hasCustomBg = false;
      return;
    }
    const w = img.naturalWidth || img.width || 1;
    const h = img.naturalHeight || img.height || 1;
    gl.bindTexture(gl.TEXTURE_2D, customBgTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    customBgAspect = w / Math.max(1, h);
    hasCustomBg = true;
  }

  function createTarget(width, height, withDepth = false) {
    const w = Math.max(2, width);
    const h = Math.max(2, height);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, gl.RGBA, pixelType, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);

    let depthRb = null;
    if (withDepth) {
      depthRb = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, depthRb);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depthRb);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { fbo, tex, depthRb, w, h };
  }

  function deleteTarget(target) {
    if (!target) return;
    gl.deleteFramebuffer(target.fbo);
    gl.deleteTexture(target.tex);
    if (target.depthRb) gl.deleteRenderbuffer(target.depthRb);
  }

  let targetW = 0;
  let targetH = 0;
  let targets = null;

  function ensureTargets(width, height) {
    const w = Math.max(2, Math.round(width));
    const h = Math.max(2, Math.round(height));
    if (w === targetW && h === targetH && targets) return;
    if (targets) Object.values(targets).forEach(deleteTarget);
    targetW = w;
    targetH = h;
    targets = {
      scene: createTarget(w, h, true),
      b1t: createTarget(w >> 1, h >> 1),
      b1: createTarget(w >> 1, h >> 1),
      b2t: createTarget(w >> 2, h >> 2),
      b2: createTarget(w >> 2, h >> 2),
      b3t: createTarget(w >> 3, h >> 3),
      b3: createTarget(w >> 3, h >> 3),
      b4t: createTarget(w >> 4, h >> 4),
      b4: createTarget(w >> 4, h >> 4),
    };
  }

  const getUniforms = (prog, names) =>
    Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(prog, name)]));

  const uBackdrop = getUniforms(backdropProg, ['uProjView', 'uModel', 'uTime']);
  const uCustomBg = getUniforms(customBgProg, ['tCustomBg', 'uAspect', 'uImgAspect', 'uParallax']);
  const uFoliage = getUniforms(foliageProg, ['uProjView', 'uModel', 'uTime', 'uWind', 'uLightDir', 'uCameraPos', 'uMaxDepth']);
  const uBlur = getUniforms(blurProg, ['tInput', 'uTexelSize', 'uRadius']);
  const uGlass = getUniforms(glassProg, [
    'uProjView', 'uModel', 'tScene', 'tBlur1', 'tBlur2', 'tBlur3', 'tBlur4', 'tGlassNormal',
    'uResolution', 'uAspect', 'uTime', 'uCameraPos', 'uFixedLightPos',
    'uFrost', 'uBaseFrost', 'uBumpStrength', 'uPebbleScale', 'uRefract', 'uGlare',
    'uWireDensity', 'uWireRefract', 'uWireOpacity', 'uRain', 'uSplit',
    'uViewMode', 'uCompareMix', 'uDepthViewMix', 'uUniformBlurMix',
    'uPebblePhase', 'uChromaBoost', 'uFlatNormalMix', 'uTransferKind', 'uTransferParam',
  ]);

  const cameraPos = [0, 0, 2.35];
  const fixedLightPos = [-0.92, 0.96, 3.15];
  const lightLen = Math.hypot(...fixedLightPos);
  const lightDir = fixedLightPos.map((v) => v / lightLen);
  const viewMat = mat4Translate(0, 0, -2.35);

  function runBlurPass(src, dst, radius) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fbo);
    gl.viewport(0, 0, dst.w, dst.h);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(blurProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, src.tex);
    gl.uniform1i(uBlur.tInput, 0);
    gl.uniform2f(uBlur.uTexelSize, 1 / src.w, 1 / src.h);
    gl.uniform1f(uBlur.uRadius, radius);
    gl.bindVertexArray(emptyVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function resize(width, height) {
    const w = Math.max(2, Math.floor(width));
    const h = Math.max(2, Math.floor(height));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ensureTargets(w, h);
  }

  function render(overrides = {}) {
    const p = { ...DEFAULT_PARAMS, ...overrides };
    const w = Math.max(2, canvas.width);
    const h = Math.max(2, canvas.height);
    ensureTargets(w, h);

    const aspect = w / h;
    const projView = mat4Multiply(mat4Perspective(44, aspect, 0.05, 30), viewMat);
    const yawMax = (p.maxTiltDeg * Math.PI) / 180;
    const pitchMax = (p.maxTiltDeg * 0.72 * Math.PI) / 180;
    const modelMat = mat4Transform(0, 0, 0, p.mouseY * pitchMax, -p.mouseX * yawMax, 0, 1);

    // Pass 1: 3D scene (backdrop + instanced foliage, or custom background image)
    gl.bindFramebuffer(gl.FRAMEBUFFER, targets.scene.fbo);
    gl.viewport(0, 0, targets.scene.w, targets.scene.h);
    gl.disable(gl.BLEND);

    if (p.customBgMix > 0.5 && hasCustomBg) {
      gl.clearColor(0.025, 0, 0.045, 0.54);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.useProgram(customBgProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, customBgTex);
      gl.uniform1i(uCustomBg.tCustomBg, 0);
      gl.uniform1f(uCustomBg.uAspect, aspect);
      gl.uniform1f(uCustomBg.uImgAspect, customBgAspect);
      gl.uniform2f(uCustomBg.uParallax, p.mouseX * 0.045, -p.mouseY * 0.036);
      gl.bindVertexArray(emptyVao);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else {
      gl.clearColor(0.004, 0.018, 0.009, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.useProgram(backdropProg);
      gl.uniformMatrix4fv(uBackdrop.uProjView, false, projView);
      gl.uniformMatrix4fv(uBackdrop.uModel, false, modelMat);
      gl.uniform1f(uBackdrop.uTime, p.time);
      gl.bindVertexArray(backdropQuad.vao);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.disable(gl.CULL_FACE);
      gl.useProgram(foliageProg);
      gl.uniformMatrix4fv(uFoliage.uProjView, false, projView);
      gl.uniformMatrix4fv(uFoliage.uModel, false, modelMat);
      gl.uniform1f(uFoliage.uTime, p.time);
      gl.uniform1f(uFoliage.uWind, p.wind);
      gl.uniform3fv(uFoliage.uLightDir, lightDir);
      gl.uniform3fv(uFoliage.uCameraPos, cameraPos);
      gl.uniform1f(uFoliage.uMaxDepth, 2.65);
      gl.bindVertexArray(foliageVao);
      gl.drawElementsInstanced(gl.TRIANGLES, leafGeo.indices.length, gl.UNSIGNED_SHORT, 0, foliageData.count);
    }

    // Pass 2: 4-level (8-pass) Dual Kawase blur pyramid
    runBlurPass(targets.scene, targets.b1t, 1.35);
    runBlurPass(targets.b1t, targets.b1, 2.1);
    runBlurPass(targets.b1, targets.b2t, 1.75);
    runBlurPass(targets.b2t, targets.b2, 2.75);
    runBlurPass(targets.b2, targets.b3t, 2.2);
    runBlurPass(targets.b3t, targets.b3, 3.2);
    runBlurPass(targets.b3, targets.b4t, 2.65);
    runBlurPass(targets.b4t, targets.b4, 3.85);

    // Pass 3: Wired frosted glass composite & optical shading
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.disable(gl.DEPTH_TEST);
    gl.clearColor(0.02, 0.04, 0.03, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(glassProg);
    gl.uniformMatrix4fv(uGlass.uProjView, false, projView);
    gl.uniformMatrix4fv(uGlass.uModel, false, modelMat);

    const bindTex = (unit, tex, loc) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(loc, unit);
    };
    bindTex(0, targets.scene.tex, uGlass.tScene);
    bindTex(1, targets.b1.tex, uGlass.tBlur1);
    bindTex(2, targets.b2.tex, uGlass.tBlur2);
    bindTex(3, targets.b3.tex, uGlass.tBlur3);
    bindTex(4, targets.b4.tex, uGlass.tBlur4);
    bindTex(5, glassNormalTex, uGlass.tGlassNormal);

    gl.uniform2f(uGlass.uResolution, w, h);
    gl.uniform1f(uGlass.uAspect, aspect);
    gl.uniform1f(uGlass.uTime, p.time);
    gl.uniform3fv(uGlass.uCameraPos, cameraPos);
    gl.uniform3fv(uGlass.uFixedLightPos, fixedLightPos);
    gl.uniform1f(uGlass.uFrost, p.frost);
    gl.uniform1f(uGlass.uBaseFrost, p.baseFrost);
    gl.uniform1f(uGlass.uBumpStrength, p.bumpStrength);
    gl.uniform1f(uGlass.uPebbleScale, p.pebbleScale);
    gl.uniform1f(uGlass.uRefract, p.refract);
    gl.uniform1f(uGlass.uGlare, p.glare);
    gl.uniform1f(uGlass.uWireDensity, p.wireDensity);
    gl.uniform1f(uGlass.uWireRefract, p.wireRefract);
    gl.uniform1f(uGlass.uWireOpacity, p.wireOpacity);
    gl.uniform1f(uGlass.uRain, p.rain);
    gl.uniform1f(uGlass.uSplit, p.split);
    gl.uniform1f(uGlass.uViewMode, p.viewMode);
    gl.uniform1f(uGlass.uCompareMix, p.compareMix);
    gl.uniform1f(uGlass.uDepthViewMix, p.depthViewMix);
    gl.uniform1f(uGlass.uUniformBlurMix, p.uniformBlurMix);
    gl.uniform1f(uGlass.uPebblePhase, p.pebblePhase);
    gl.uniform1f(uGlass.uChromaBoost, p.chromaBoost);
    gl.uniform1f(uGlass.uFlatNormalMix, p.flatNormalMix);
    gl.uniform1f(uGlass.uTransferKind, p.transferKind);
    gl.uniform1f(uGlass.uTransferParam, p.transferParam);

    gl.bindVertexArray(glassQuad.vao);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  function dispose() {
    if (targets) Object.values(targets).forEach(deleteTarget);
    targets = null;
    gl.deleteTexture(glassNormalTex);
    gl.deleteTexture(customBgTex);
    gl.deleteProgram(normalBakeProg);
    gl.deleteProgram(backdropProg);
    gl.deleteProgram(customBgProg);
    gl.deleteProgram(foliageProg);
    gl.deleteProgram(blurProg);
    gl.deleteProgram(glassProg);
    gl.deleteVertexArray(emptyVao);
    gl.deleteVertexArray(backdropQuad.vao);
    gl.deleteBuffer(backdropQuad.buf);
    gl.deleteVertexArray(glassQuad.vao);
    gl.deleteBuffer(glassQuad.buf);
    gl.deleteVertexArray(foliageVao);
    foliageBuffers.forEach((buf) => gl.deleteBuffer(buf));
    gl.deleteBuffer(indexBuf);
  }

  return {
    resize,
    render,
    setCustomBgImage,
    dispose,
    supportsHdrFloat,
    leafCount: foliageData.count,
  };
}
