import { drawCanvas } from "../dot-matrix/dot-matrix-canvas";
import { placeOf, type DotMatrixLattice } from "../dot-matrix/dot-matrix-lattice";
import { CORE_FROM } from "../dot-matrix/dot-matrix-look";
import type { DotMatrixPaint, Rgb } from "../dot-matrix/dot-matrix-paint";
import { SCALE_MAX, type DotMatrixTrack } from "../dot-matrix/dot-matrix-track";
import type { DotMatrixView } from "../dot-matrix/dot-matrix-view";
import {
  FORM_CODES,
  FRAGMENT_SHADER,
  MAX_COLORS,
  MAX_POINTS,
  UNIFORMS,
  VERTEX_SHADER,
  type UniformName,
} from "./dot-matrix-shader";


const ATLAS_SIDE = 4096;

const STILL_DRAWS_PER_FLUSH = 24;

const RESTORE_WAIT_MS = 5000;

const CONTEXT_ATTRIBUTES: WebGLContextAttributes = {
  alpha: true,
  premultipliedAlpha: true,
  antialias: false,
  depth: false,
  stencil: false,
  powerPreference: "low-power",
};

type Place = { x: number; y: number; width: number; height: number; due: boolean };

type TrackTextures = Readonly<{
  channels: WebGLTexture;
  hue: WebGLTexture | undefined;
  rows: number;
}>;

type Build = {
  program: WebGLProgram;
  shaders: readonly WebGLShader[];
  linked: boolean;
};

type Pool = {
  readonly canvas: HTMLCanvasElement;
  readonly gl: WebGL2RenderingContext;
  readonly limit: number;
  readonly side: number;
  parallel: KHR_parallel_shader_compile | null;
  build: Build | undefined;
  uniforms: Map<UniformName, WebGLUniformLocation | null>;
  textures: WeakMap<DotMatrixTrack, TrackTextures>;
  places: WeakMap<DotMatrixLattice, WebGLTexture>;
  lost: boolean;
  wait: ReturnType<typeof setTimeout> | undefined;
  readonly views: Set<DotMatrixView>;
  readonly spots: WeakMap<DotMatrixView, Place>;
  readonly due: DotMatrixView[];
  readonly batch: DotMatrixView[];
  queued: boolean;
};

type PoolSlot = { pool: Pool | undefined; failed: boolean };

const POOL: PoolSlot = { pool: undefined, failed: false };

function shaderOf(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (shader === null) {
    throw new Error("Dot Matrix WebGL: could not make a shader (the context is lost).");
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

function startBuild(pool: Pool): void {
  const { gl } = pool;
  pool.parallel = gl.getExtension("KHR_parallel_shader_compile");
  const program = gl.createProgram();
  const shaders = [
    shaderOf(gl, gl.VERTEX_SHADER, VERTEX_SHADER),
    shaderOf(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER),
  ];
  for (const shader of shaders) {
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  pool.build = { program, shaders, linked: false };
  pool.uniforms = new Map();
  pool.textures = new WeakMap();
  pool.places = new WeakMap();
}

function settled(pool: Pool): boolean {
  const { gl, build, parallel } = pool;
  if (build === undefined) {
    return false;
  }
  if (build.linked) {
    return true;
  }
  if (
    parallel !== null &&
    gl.getProgramParameter(build.program, parallel.COMPLETION_STATUS_KHR) !== true
  ) {
    return false;
  }
  if (gl.getProgramParameter(build.program, gl.LINK_STATUS) !== true) {
    if (gl.isContextLost()) {
      return false;
    }
    const logs = build.shaders.map((shader) => gl.getShaderInfoLog(shader) ?? "").join(" ");
    throw new Error(
      `Dot Matrix WebGL: the program did not build: ${logs} ${gl.getProgramInfoLog(build.program) ?? ""}`,
    );
  }
  for (const shader of build.shaders) {
    gl.deleteShader(shader);
  }
  pool.uniforms = new Map(
    UNIFORMS.map((name) => {
      return [name, gl.getUniformLocation(build.program, name)];
    }),
  );
  build.linked = true;
  return true;
}

function giveUp(pool: Pool, error: Error): void {
  clearTimeout(pool.wait);
  pool.wait = undefined;
  pool.build = undefined;
  POOL.pool = undefined;
  POOL.failed = true;
  pool.canvas.width = 1;
  pool.canvas.height = 1;
  const views = [...pool.views];
  pool.views.clear();
  pool.due.length = 0;
  for (const view of views) {
    drawCanvas(view);
  }
  reportError(error);
}

function waitForRestore(pool: Pool): void {
  const doc = pool.canvas.ownerDocument;
  const stillLost = () => {
    return pool.lost && POOL.pool === pool;
  };
  if (doc.visibilityState === "hidden") {
    doc.addEventListener(
      "visibilitychange",
      () => {
        if (stillLost()) {
          waitForRestore(pool);
        }
      },
      { once: true },
    );
    return;
  }
  pool.wait = setTimeout(() => {
    pool.wait = undefined;
    if (!stillLost()) {
      return;
    }
    if (doc.visibilityState === "hidden") {
      waitForRestore(pool);
      return;
    }
    giveUp(
      pool,
      new Error(
        `Dot Matrix WebGL: the browser did not restore the lost WebGL2 context in ${RESTORE_WAIT_MS / 1000} s, so ${pool.views.size} loader(s) now draw with the canvas renderer.`,
      ),
    );
  }, RESTORE_WAIT_MS);
}

function onLost(event: Event): void {
  event.preventDefault();
  const { pool } = POOL;
  if (pool === undefined || pool.lost) {
    return;
  }
  pool.lost = true;
  pool.build = undefined;
  waitForRestore(pool);
}

function onRestored(): void {
  const { pool } = POOL;
  if (pool === undefined) {
    return;
  }
  clearTimeout(pool.wait);
  pool.wait = undefined;
  pool.lost = false;
  startBuild(pool);
  for (const view of pool.views) {
    markDue(pool, view);
  }
}

function poolOf(doc: Document): Pool | undefined {
  if (POOL.pool !== undefined || POOL.failed) {
    return POOL.pool;
  }
  const canvas = doc.createElement("canvas");
  const gl = canvas.getContext("webgl2", CONTEXT_ATTRIBUTES);
  if (gl === null) {
    POOL.failed = true;
    return undefined;
  }
  const pool: Pool = {
    canvas,
    gl,
    limit: Math.min(Number(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)), ATLAS_SIDE),
    side: Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)),
    parallel: null,
    build: undefined,
    uniforms: new Map(),
    textures: new WeakMap(),
    places: new WeakMap(),
    lost: false,
    wait: undefined,
    views: new Set(),
    spots: new WeakMap(),
    due: [],
    batch: [],
    queued: false,
  };
  startBuild(pool);
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  POOL.pool = pool;
  return pool;
}

const UPLOAD_UNIT = 3;

function dataTexture(pool: Pool): WebGLTexture {
  const { gl } = pool;
  const texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + UPLOAD_UNIT);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

function uploadBytes(
  pool: Pool,
  sources: readonly (Uint8Array | undefined)[],
  frames: number,
  rows: number,
): WebGLTexture {
  const { gl } = pool;
  const total = (sources[0]?.length ?? 0) / frames;
  const blocks = Math.ceil(total / rows);
  const width = frames * blocks;
  const height = Math.min(total, rows);
  const stride = sources.length;
  const bytes = new Uint8Array(width * height * stride);
  for (let row = 0; row < total; row += 1) {
    const out = ((row % rows) * width + Math.floor(row / rows) * frames) * stride;
    for (const [channel, source] of sources.entries()) {
      if (source === undefined) {
        continue;
      }
      for (let frame = 0; frame < frames; frame += 1) {
        bytes[out + frame * stride + channel] = source[row * frames + frame] ?? 0;
      }
    }
  }
  const texture = dataTexture(pool);
  const [inner, outer] = stride === 1 ? [gl.R8, gl.RED] : [gl.RGBA8, gl.RGBA];
  gl.texImage2D(gl.TEXTURE_2D, 0, inner, width, height, 0, outer, gl.UNSIGNED_BYTE, bytes);
  return texture;
}

function textureOf(pool: Pool, track: DotMatrixTrack): TrackTextures {
  const hit = pool.textures.get(track);
  if (hit !== undefined) {
    return hit;
  }
  const { frames, light, scale, angle, tint, hue } = track;
  const rows = Math.min(pool.side, track.lattice.count * track.steps);
  const lightOnly = scale === undefined && angle === undefined && tint === undefined;
  const textures: TrackTextures = {
    channels: uploadBytes(pool, lightOnly ? [light] : [light, scale, angle, tint], frames, rows),
    hue: hue === undefined ? undefined : uploadBytes(pool, [hue], frames, rows),
    rows,
  };
  pool.textures.set(track, textures);
  return textures;
}

function placesOf(pool: Pool, lattice: DotMatrixLattice): WebGLTexture {
  const hit = pool.places.get(lattice);
  if (hit !== undefined) {
    return hit;
  }
  const { gl } = pool;
  const { cols, rows, rowStep, hex } = lattice;
  const grid = new Int32Array(cols * rows).fill(-1);
  const height = (rows - 1) * rowStep + 1;
  const width = cols + (hex ? 0.5 : 0);
  for (let dot = 0; dot < lattice.count; dot += 1) {
    const [x, y] = placeOf(lattice, dot);
    const row = Math.round((y * height - 0.5) / rowStep);
    const shift = hex && row % 2 === 1 ? 0.5 : 0;
    const col = Math.round(x * width - 0.5 - shift);
    grid[row * cols + col] = dot;
  }
  const texture = dataTexture(pool);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32I, cols, rows, 0, gl.RED_INTEGER, gl.INT, grid);
  pool.places.set(lattice, texture);
  return texture;
}

function reachOf(view: DotMatrixView, paint: DotMatrixPaint, step: number): number {
  const { pitch } = view;
  const sigma = Math.hypot(paint.wide.blur / 2, paint.soften);
  const grow = view.scene.track.scale === undefined ? 1 : SCALE_MAX;
  const reach = ((paint.size * 0.71 + sigma * 3) * grow) / (pitch * step);
  return Math.min(3, Math.max(0, Math.ceil(reach - 0.5)));
}

const POINTS = new Float32Array(MAX_POINTS * 2);

function polygonOf(points: readonly (readonly [number, number])[], size: number): number {
  let area = 0;
  const count = Math.min(points.length, MAX_POINTS);
  for (let at = 0; at < count; at += 1) {
    const [x, y] = points[at] ?? [0.5, 0.5];
    const [nextX, nextY] = points[(at + 1) % count] ?? [0.5, 0.5];
    POINTS[at * 2] = (x - 0.5) * size;
    POINTS[at * 2 + 1] = (y - 0.5) * size;
    area += x * nextY - nextX * y;
  }
  return Math.sqrt(Math.abs(area) / 2 / Math.PI) * size;
}

function setColor(gl: WebGL2RenderingContext, at: WebGLUniformLocation | null, color: Rgb): void {
  gl.uniform3f(at, color[0] / 255, color[1] / 255, color[2] / 255);
}

const COLORS = new Float32Array(MAX_COLORS * 3);

const SENT = new WeakMap<WebGLUniformLocation, Float32Array>();

function setColors(
  gl: WebGL2RenderingContext,
  at: WebGLUniformLocation | null,
  colors: readonly Rgb[],
): void {
  COLORS.fill(0);
  for (let index = 0; index < Math.min(colors.length, MAX_COLORS); index += 1) {
    const [red, green, blue] = colors[index] ?? [0, 0, 0];
    COLORS[index * 3] = red / 255;
    COLORS[index * 3 + 1] = green / 255;
    COLORS[index * 3 + 2] = blue / 255;
  }
  if (at === null) {
    return;
  }
  const sent = SENT.get(at);
  if (
    sent !== undefined &&
    sent.length === COLORS.length &&
    sent.every((value, index) => {
      return value === COLORS[index];
    })
  ) {
    return;
  }
  if (sent === undefined) {
    SENT.set(at, Float32Array.from(COLORS));
  } else {
    sent.set(COLORS);
  }
  gl.uniform3fv(at, COLORS);
}

function setForm(pool: Pool, paint: DotMatrixPaint): void {
  const { gl, uniforms } = pool;
  const { form, size } = paint;
  gl.uniform1i(uniforms.get("u_form") ?? null, FORM_CODES[form.kind]);
  gl.uniform1f(uniforms.get("u_ring") ?? null, form.kind === "ring" ? form.width * size : 0);
  if (form.kind !== "polygon") {
    gl.uniform1i(uniforms.get("u_pointCount") ?? null, 0);
    return;
  }
  gl.uniform1f(uniforms.get("u_polygonRadius") ?? null, polygonOf(form.points, size));
  gl.uniform1i(uniforms.get("u_pointCount") ?? null, Math.min(form.points.length, MAX_POINTS));
  gl.uniform2fv(uniforms.get("u_points") ?? null, POINTS);
}

function setUniforms(
  pool: Pool,
  view: DotMatrixView,
  paint: DotMatrixPaint,
  place: Place,
  textures: TrackTextures,
): void {
  const { gl, uniforms } = pool;
  const { track } = view.scene;
  const { lattice } = track;
  const at = (name: UniformName) => {
    return uniforms.get(name) ?? null;
  };
  const loop = view.progress - Math.floor(view.progress);
  gl.uniform1i(at("u_track"), 0);
  gl.uniform1i(at("u_places"), 1);
  gl.uniform1i(at("u_hue"), 2);
  gl.uniform1i(at("u_recolor"), textures.hue !== undefined && paint.from !== undefined ? 1 : 0);
  gl.uniform1i(at("u_scaled"), track.scale === undefined ? 0 : 1);
  gl.uniform1i(at("u_turned"), track.angle === undefined ? 0 : 1);
  gl.uniform1i(at("u_tinted"), track.tint === undefined ? 0 : 1);
  gl.uniform1i(at("u_frames"), track.frames);
  gl.uniform1i(at("u_count"), lattice.count);
  gl.uniform1i(at("u_steps"), track.steps);
  gl.uniform1i(at("u_rows"), textures.rows);
  gl.uniform1f(at("u_input"), view.input);
  gl.uniform1f(at("u_at"), track.once ? view.progress * (track.frames - 1) : loop * track.frames);
  gl.uniform1i(at("u_once"), track.once ? 1 : 0);
  gl.uniform2i(at("u_grid"), lattice.cols, lattice.rows);
  gl.uniform1i(at("u_hex"), lattice.hex ? 1 : 0);
  gl.uniform1f(at("u_rowStep"), lattice.rowStep);
  gl.uniform2i(at("u_reach"), reachOf(view, paint, 1), reachOf(view, paint, lattice.rowStep));
  gl.uniform2f(at("u_view"), place.width, place.height);
  gl.uniform2f(at("u_origin"), place.x, place.y);
  gl.uniform1f(at("u_dpr"), view.dpr);
  gl.uniform1f(at("u_pitch"), view.pitch);
  gl.uniform1f(at("u_bleed"), view.bleed);
  setColor(gl, at("u_color"), paint.color);
  setColor(gl, at("u_from"), paint.from ?? paint.color);
  setColors(gl, at("u_palette"), paint.palette);
  setColors(gl, at("u_cores"), paint.cores);
  gl.uniform1i(at("u_paletteCount"), Math.min(paint.palette.length, MAX_COLORS));
  gl.uniform1f(at("u_floor"), paint.floor);
  gl.uniform1f(at("u_coreFrom"), CORE_FROM);
  gl.uniform1f(at("u_size"), paint.size);
  gl.uniform1f(at("u_corner"), paint.corner);
  gl.uniform1f(at("u_soften"), paint.soften);
  gl.uniform2f(at("u_tight"), paint.tight.blur, paint.tight.alpha);
  gl.uniform2f(at("u_wide"), paint.wide.blur, paint.wide.alpha);
  setForm(pool, paint);
}

function copyPlace(pool: Pool, view: DotMatrixView, place: Place): void {
  const { context } = view;
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.globalAlpha = 1;
  context.clearRect(0, 0, place.width, place.height);
  context.drawImage(
    pool.canvas,
    place.x,
    pool.canvas.height - place.y - place.height,
    place.width,
    place.height,
    0,
    0,
    place.width,
    place.height,
  );
}

function drawBatch(pool: Pool, batch: readonly DotMatrixView[]): void {
  const { gl, canvas, build } = pool;
  if (batch.length === 0 || build === undefined) {
    return;
  }
  let width = 0;
  let height = 0;
  for (const view of batch) {
    const place = pool.spots.get(view);
    width = Math.max(width, (place?.x ?? 0) + (place?.width ?? 0));
    height = Math.max(height, (place?.y ?? 0) + (place?.height ?? 0));
  }
  if (canvas.width < width || canvas.height < height) {
    canvas.width = Math.max(canvas.width, width);
    canvas.height = Math.max(canvas.height, height);
  }
  gl.disable(gl.SCISSOR_TEST);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(build.program);
  let bound: DotMatrixTrack | undefined;
  let boundLattice: DotMatrixLattice | undefined;
  for (const view of batch) {
    const place = pool.spots.get(view);
    const { paint } = view;
    if (place === undefined || paint === undefined) {
      continue;
    }
    const { track } = view.scene;
    const textures = textureOf(pool, track);
    if (track.lattice !== boundLattice) {
      const places = placesOf(pool, track.lattice);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, places);
      boundLattice = track.lattice;
    }
    if (track !== bound) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, textures.channels);
      if (textures.hue !== undefined) {
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, textures.hue);
      }
      bound = track;
    }
    gl.viewport(place.x, place.y, place.width, place.height);
    setUniforms(pool, view, paint, place, textures);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  for (const view of batch) {
    const place = pool.spots.get(view);
    if (place !== undefined) {
      copyPlace(pool, view, place);
    }
  }
}

function drawAtlas(pool: Pool, list: DotMatrixView[]): void {
  const { limit, batch } = pool;
  list.sort((first, second) => {
    return second.canvas.height - first.canvas.height;
  });
  batch.length = 0;
  let x = 0;
  let y = 0;
  let row = 0;
  for (const view of list) {
    const place = pool.spots.get(view);
    if (place === undefined) {
      continue;
    }
    const width = Math.min(view.canvas.width, limit);
    const height = Math.min(view.canvas.height, limit);
    if (x + width > limit) {
      x = 0;
      y += row;
      row = 0;
    }
    if (y + height > limit) {
      drawBatch(pool, batch);
      batch.length = 0;
      x = 0;
      y = 0;
      row = 0;
    }
    place.x = x;
    place.y = y;
    place.width = width;
    place.height = height;
    batch.push(view);
    x += width;
    row = Math.max(row, height);
  }
  drawBatch(pool, batch);
  batch.length = 0;
}

function flush(): void {
  const { pool } = POOL;
  if (pool === undefined) {
    return;
  }
  pool.queued = false;
  if (pool.lost || pool.gl.isContextLost()) {
    return;
  }
  try {
    if (!settled(pool)) {
      queueFlush(pool, true);
      return;
    }
  } catch (cause) {
    giveUp(
      pool,
      new Error(
        "Dot Matrix WebGL: the shader program did not build, so the loaders draw with the canvas renderer.",
        { cause },
      ),
    );
    return;
  }
  const { due } = pool;
  let still = 0;
  let write = 0;
  let later = false;
  for (const view of due) {
    const place = pool.spots.get(view);
    if (place === undefined) {
      continue;
    }
    if (!view.playing && still >= STILL_DRAWS_PER_FLUSH) {
      due[write] = view;
      write += 1;
      later = true;
      continue;
    }
    still += view.playing ? 0 : 1;
    place.due = false;
    pool.batch.push(view);
  }
  const drawing = pool.batch.splice(0);
  due.length = write;
  drawAtlas(pool, drawing);
  if (later) {
    queueFlush(pool, true);
  }
}

function queueFlush(pool: Pool, nextFrame: boolean): void {
  if (pool.queued) {
    return;
  }
  pool.queued = true;
  if (nextFrame) {
    pool.canvas.ownerDocument.defaultView?.requestAnimationFrame(flush);
  } else {
    queueMicrotask(flush);
  }
}

function markDue(pool: Pool, view: DotMatrixView): void {
  let place = pool.spots.get(view);
  if (place === undefined) {
    place = { x: 0, y: 0, width: 0, height: 0, due: false };
    pool.spots.set(view, place);
  }
  if (!place.due) {
    place.due = true;
    pool.due.push(view);
  }
  queueFlush(pool, false);
}

export function hasWebgl2(doc: Document): boolean {
  return poolOf(doc) !== undefined;
}

export function drawWebgl(view: DotMatrixView): void {
  const pool = poolOf(view.layer.ownerDocument);
  if (pool === undefined) {
    drawCanvas(view);
    return;
  }
  pool.views.add(view);
  markDue(pool, view);
}

export function releaseWebgl(view: DotMatrixView): void {
  const { pool } = POOL;
  if (pool === undefined) {
    return;
  }
  pool.views.delete(view);
  const place = pool.spots.get(view);
  if (place?.due === true) {
    place.due = false;
    const at = pool.due.indexOf(view);
    if (at !== -1) {
      pool.due.splice(at, 1);
    }
  }
  if (pool.views.size === 0) {
    pool.canvas.width = 1;
    pool.canvas.height = 1;
  }
}
