// Neon GI single-pass WebGL2 renderer (zero external dependencies)
// Programs:
//   main: Verbatim upstream Hankz NO.021 2D multi-light GI shader (neon-gi.frag.glsl)
//   lab:  Interactive warm-orb drag, jitter split-screen (0° vs hash21 vs IGN) & 9-stage GPU progression (neon-gi-lab.frag.glsl)
//   lamp: 3x3 pixel neighborhood comparison under a single cyan lamp (lamp-3x3.frag.glsl)

export const SHADER_FILES = Object.freeze([
  {
    key: 'mainFragSrc',
    filename: 'neon-gi.frag.glsl',
    passLabel: '上游原字节完整片元（双 SDF 场景 + 36 步射线步进 + 360° 采样 + 3 行 IGN 抖动 + ACES）',
  },
  {
    key: 'fullscreenVertSrc',
    filename: 'fullscreen.vert.glsl',
    passLabel: '全屏三角形顶点着色器（gl_VertexID 零 VBO 生成，上游原字节）',
  },
  {
    key: 'labFragSrc',
    filename: 'neon-gi-lab.frag.glsl',
    passLabel: '交互与原理拆解片元（支持拖拽光球、0° / hash21 / IGN 分屏对照与 9 步搭建演进）',
  },
  {
    key: 'lampFragSrc',
    filename: 'lamp-3x3.frag.glsl',
    passLabel: '3×3 像素邻域融合实验片元（基于上游单灯邻域实验，支持三种抖动分屏对照）',
  },
]);

export const DEFAULT_PARAMS = Object.freeze({
  mode: 'main', // 'main' | 'lab' | 'lamp'
  time: 2.1,
  rays: 24,
  range: 1.15,
  stage: 8,
  rayAngle: 0.9,
  leftJitter: 0,
  rightJitter: 2,
  splitEnabled: false,
  splitX: 0.5,
  aces: true,
  safeOrigin: true,
  pointerX: 0.25,
  pointerY: 0.12,
  pointerActive: false,
});

export async function loadShaderSources() {
  const entries = await Promise.all(
    SHADER_FILES.map(async (item) => {
      const url = new URL(`./shaders/${item.filename}`, import.meta.url);
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`无法加载着色器文件 ${item.filename} (HTTP ${res.status})`);
      }
      const source = await res.text();
      return { ...item, source };
    }),
  );
  const sources = {};
  for (const item of entries) {
    sources[item.key] = item.source;
  }
  return { files: entries, sources };
}

function compileShader(gl, type, source, label) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error(`WebGL2 无法创建着色器对象：${label}`);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) || '未知编译错误';
    gl.deleteShader(shader);
    throw new Error(`${label} 编译失败：${log}`);
  }
  return shader;
}

function createProgram(gl, vertSrc, fragSrc, label) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc, `${label} (vert)`);
  let fs;
  try {
    fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc, `${label} (frag)`);
  } catch (err) {
    gl.deleteShader(vs);
    throw err;
  }
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    throw new Error(`WebGL2 无法创建 Program：${label}`);
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program) || '未知链接错误';
    gl.deleteProgram(program);
    throw new Error(`${label} 链接失败：${log}`);
  }

  const uniforms = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    if (info) {
      uniforms[info.name] = gl.getUniformLocation(program, info.name);
    }
  }
  return { program, uniforms };
}

export function createNeonGiRenderer(canvas, sources) {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  });
  if (!gl) {
    throw new Error('浏览器未启用或当前设备不支持 WebGL2 上下文');
  }

  gl.disable(gl.DITHER);

  const vao = gl.createVertexArray();
  const programSpecs = {
    main: { frag: sources.mainFragSrc, label: 'neon-gi.frag.glsl' },
    lab: { frag: sources.labFragSrc, label: 'neon-gi-lab.frag.glsl' },
    lamp: { frag: sources.lampFragSrc, label: 'lamp-3x3.frag.glsl' },
  };
  const programs = Object.create(null);

  // Lazy-compile each shader program on first use to avoid blocking startup on unused demos
  function getProgram(key) {
    if (!programs[key]) {
      const spec = programSpecs[key];
      programs[key] = createProgram(gl, sources.fullscreenVertSrc, spec.frag, spec.label);
    }
    return programs[key];
  }

  let width = Math.max(2, canvas.width || 640);
  let height = Math.max(2, canvas.height || 360);
  let disposed = false;

  function resize(nextWidth, nextHeight) {
    const w = Math.max(2, Math.floor(nextWidth));
    const h = Math.max(2, Math.floor(nextHeight));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    width = w;
    height = h;
  }

  function render(params = {}) {
    if (disposed) return;
    const p = { ...DEFAULT_PARAMS, ...params };

    const useVerbatimMain =
      p.mode === 'main' &&
      !p.splitEnabled &&
      !p.pointerActive &&
      p.rightJitter === 2 &&
      p.aces &&
      p.safeOrigin &&
      p.stage === 8;

    const targetKey = p.mode === 'lamp' ? 'lamp' : useVerbatimMain ? 'main' : 'lab';
    const active = getProgram(targetKey);
    const u = active.uniforms;

    gl.viewport(0, 0, width, height);
    gl.useProgram(active.program);
    gl.bindVertexArray(vao);

    if (u.u_resolution) gl.uniform2f(u.u_resolution, width, height);
    if (u.u_time) gl.uniform1f(u.u_time, p.time);
    if (u.u_rays) gl.uniform1f(u.u_rays, p.rays);
    if (u.u_range) gl.uniform1f(u.u_range, p.range);

    if (targetKey === 'lab') {
      if (u.u_stage) gl.uniform1f(u.u_stage, p.stage);
      if (u.u_ray_angle) gl.uniform1f(u.u_ray_angle, p.rayAngle);
      if (u.u_left_jitter) gl.uniform1f(u.u_left_jitter, p.leftJitter);
      if (u.u_right_jitter) gl.uniform1f(u.u_right_jitter, p.rightJitter);
      if (u.u_split_enabled) gl.uniform1f(u.u_split_enabled, p.splitEnabled ? 1.0 : 0.0);
      if (u.u_split_x) gl.uniform1f(u.u_split_x, p.splitX);
      if (u.u_aces) gl.uniform1f(u.u_aces, p.aces ? 1.0 : 0.0);
      if (u.u_safe_origin) gl.uniform1f(u.u_safe_origin, p.safeOrigin ? 1.0 : 0.0);
      if (u.u_pointer) gl.uniform2f(u.u_pointer, p.pointerX, p.pointerY);
      if (u.u_pointer_active) gl.uniform1f(u.u_pointer_active, p.pointerActive ? 1.0 : 0.0);
    } else if (targetKey === 'lamp') {
      if (u.u_left_jitter) gl.uniform1f(u.u_left_jitter, p.leftJitter);
      if (u.u_right_jitter) gl.uniform1f(u.u_right_jitter, p.rightJitter);
      if (u.u_split_enabled) gl.uniform1f(u.u_split_enabled, p.splitEnabled ? 1.0 : 0.0);
      if (u.u_split_x) gl.uniform1f(u.u_split_x, p.splitX);
    }

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const item of Object.values(programs)) {
      gl.deleteProgram(item.program);
    }
    gl.deleteVertexArray(vao);
  }

  return {
    gl,
    resize,
    render,
    dispose,
  };
}
