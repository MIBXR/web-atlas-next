export const paper = '#efeee9';
export const shadowTone = .375;
export const clamp = t => Math.min(1, Math.max(0, t));
export const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
export const blend = (a, b, t) => a.map((c, i) => c + (b[i] - c) * t);
export const color = values => 'rgb(' + values.join(' ') + ')';

export function random(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const grain = Float32Array.from({ length: 256 * 256 }, random(52));
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y);
  const u = x - i, v = y - j;
  const a = i & 255, b = (i + 1) & 255, c = (j & 255) * 256, d = ((j + 1) & 255) * 256;
  return (grain[c + a] * (1 - u) + grain[c + b] * u) * (1 - v)
    + (grain[d + a] * (1 - u) + grain[d + b] * u) * v;
}

export const outline = new Path2D(`
  M24 320 Q22 309 26 300 L29 277 Q32 270 35 260 Q39 245 56 232
  C63 228 64 211 76 201 Q88 189 111 184 Q121 182 130 178 L145 175 L151 175
  L168 169 L181 169 L189 165 Q214 164 230 159 L254 150 Q259 148 273 148
  L294 146 Q297 146 307 151 C327 147 340 153 355 161 L379 173
  Q382 178 398 186 L410 199 Q424 204 423 209 L424 230 L421 253
  Q419 266 425 272 L429 293 Q428 300 434 317 L434 327 L437 357 L435 374
  Q437 392 429 411 Q423 419 416 423 L407 425 Q398 430 388 432
  L351 435 Q339 434 318 436 Q305 436 293 439 L256 441 Q235 445 214 445
  L172 445 L140 443 C107 442 75 439 63 431 L52 418 L44 399 L36 391
  L27 368 Q26 361 27 352 Z`);
export const shadow = new Path2D(`
  M178 443 Q314 421 435 345 Q451 350 466 357 L507 374 Q535 383 516 395
  C504 407 445 431 414 442 Q385 451 327 454 Q291 455 178 443 Z`);
const light = new Path2D(`
  M12 359 Q37 373 55 352 Q75 339 80 340 Q94 329 107 310 C126 282 141 301 167 281
  Q187 274 204 258 Q208 251 230 245 Q257 233 271 239 Q282 242 303 233
  C314 226 316 248 324 238 Q334 229 333 212 Q331 197 345 191 Q370 180 356 151
  L238 115 L25 165 Z`);
const shade = new Path2D(`
  M16 375 Q36 379 50 367 Q62 353 80 351 Q94 349 95 328 Q112 288 142 296
  Q165 301 168 288 Q188 280 183 295 Q170 313 194 300 L208 293 Q234 271 217 293
  C222 304 192 308 194 319 Q175 334 208 334 Q215 343 231 339
  C224 351 253 349 247 371 Q238 379 265 380 Q278 376 289 394
  Q295 399 302 385 L314 378 C329 389 350 366 337 354
  Q329 350 316 355 Q297 354 320 338 Q347 321 332 308
  Q346 283 307 282 Q249 290 278 273 L294 266 Q306 248 312 264
  Q323 276 339 222 Q345 201 380 174 L460 195 L470 464 L20 464 Z
  M90 356 Q112 349 123 344 Q139 345 149 336 C166 326 198 329 174 341 L158 354 Q100 364 90 356 Z
  M174 373 Q180 359 199 355 Q219 353 196 368 Q186 376 174 373 Z
  M202 389 Q217 373 229 382 C242 392 208 398 202 389 Z
  M88 426 C81 415 102 400 119 402 L152 406 Q171 403 181 413
  C214 416 188 448 173 427 Q162 416 148 421 C132 428 111 407 110 428 Q104 445 88 426 Z
  M237 417 Q253 396 264 409 C267 418 240 426 237 417 Z
  M248 323 Q254 299 278 296 Q299 300 273 309 Z
  M222 273 Q236 259 244 273 Q232 281 222 273 Z
  M224 305 Q234 292 242 303 Q232 314 224 305 Z`);

const swatches = [
  [514,519,520,518,519,522,525,526,525,523,524,524,520,517,522,525,522,518],
  [545,550,555,555,553,556,561,561,556,554,552,549,550,556,556,552,552,553],
  [582,584,583,583,586,585,584,589,596,595,590,587,585,583,582,580,580,584],
  [610,613,616,616,611,606,612,618,618,617,622,625,624,626,626,624,621,620],
  [660,662,656,651,653,655,652,651,651,647,644,648,649,644,638,638,640,644],
];

function boundary(x, row) {
  const points = swatches[row];
  const u = Math.max(0, Math.min(17, x / 32)), i = Math.floor(u), t = u - i;
  const a = points[Math.max(0, i - 1)], b = points[i];
  const c = points[Math.min(17, i + 1)], d = points[Math.min(17, i + 2)];
  return b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
}

export function wave(x, row) {
  const low = Math.floor(row);
  const start = boundary(x, low);
  return Number.isInteger(row) ? start : start + (boundary(x, low + 1) - start) * (row - low);
}

function canvas2d(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas.getContext('2d', { willReadFrequently: true });
}

function makeField(width, height, data, stride, stone, relief) {
  const fx = stride / width, fy = data.length / stride / height;
  const at = (x, y) => x < 0 || y < 0 || x >= width || y >= height ? -1
    : data[Math.floor(y * fy) * stride + Math.floor(x * fx)];
  return { width, height, at, stone, relief, band: y => stone && y >= 500 };
}

let model;
export function stoneField() {
  if (model) return model;
  const w = 1088, h = 1360;
  const ctx = canvas2d(w, h);
  ctx.scale(2, 2);
  // 投影用绿色通道标记，灰阶的石面覆盖两者重叠的部分。
  ctx.fillStyle = '#004000';
  ctx.fill(shadow);
  ctx.save();
  ctx.clip(outline);
  const slope = ctx.createRadialGradient(300, 332, 18, 300, 332, 190);
  slope.addColorStop(0, '#797979');
  slope.addColorStop(.6, '#989898');
  slope.addColorStop(1, '#a4a4a4');
  ctx.fillStyle = slope;
  ctx.fillRect(0, 100, 450, 365);
  // 宽阔的明暗过渡和碎裂的锐边叠在同一张高度场上。
  for (const [path, value, blur] of [[light, '#0c0c0c', 9], [shade, '#dddddd', 5]]) {
    ctx.filter = 'blur(' + blur * 2 + 'px)';
    ctx.fillStyle = value;
    ctx.fill(path, 'evenodd');
    ctx.filter = 'none';
    ctx.globalAlpha = .34;
    ctx.fill(path, 'evenodd');
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  const pixels = ctx.getImageData(0, 0, w, h).data;
  const levels = new Float32Array(w * h).fill(-1);
  const relief = new Float32Array(w * h).fill(-1);
  for (let i = 0; i < levels.length; i++) {
    if (pixels[i * 4 + 3] < 128) continue;
    const x = i % w / 2, y = Math.floor(i / w) / 2;
    const v = pixels[i * 4] / 255;
    const chip = (noise(x / 15, (y + x * .35) / 6) - .5) * .27 + (noise(x / 7, y / 3) - .5) * .14;
    const face = clamp((x - 320) / 35) * clamp((v - .65) * 6);
    const foot = clamp((y - 360) / 74) * clamp((v - .7) * 6);
    const variation = chip * (.32 + .9 * clamp(v * 4)) * (1 - face);
    const ridge = clamp((y - 310) / 22) * clamp((430 - y) / 21) * clamp((345 - x) / 75);
    const fracture = noise(x / 34, (y + x * .27) / 10) - .5;
    const projected = pixels[i * 4] !== pixels[i * 4 + 1];
    levels[i] = projected ? shadowTone : clamp(v + variation + face * .18 + foot * .12 + ridge * fracture * .37);
    relief[i] = projected ? shadowTone : v + variation * .14;
  }
  for (let x = 0; x < w; x++) {
    for (let row = 0; row < 5; row++) {
      const start = Math.round(wave(x / 2, row) * 2);
      const end = row === 4 ? h : Math.round(wave(x / 2, row + 1) * 2);
      for (let y = start; y < end; y++) relief[y * w + x] = levels[y * w + x] = .1 + row * .2;
    }
  }
  model = makeField(544, 680, levels, w, true, makeField(544, 680, relief, w, true));
  return model;
}

export function imageField(image) {
  const scale = 1088 / Math.max(image.width, image.height);
  const w = Math.max(1, Math.round(image.width * scale));
  const h = Math.max(1, Math.round(image.height * scale));
  const ctx = canvas2d(w, h);
  ctx.drawImage(image, 0, 0, w, h);
  const pixels = ctx.getImageData(0, 0, w, h).data;
  const levels = new Float32Array(w * h);
  for (let i = 0; i < levels.length; i++) {
    const p = 4 * i, a = pixels[p + 3] / 255;
    const luma = (.2126 * pixels[p] + .7152 * pixels[p + 1] + .0722 * pixels[p + 2]) / 255;
    levels[i] = a < .04 ? -1 : (1 - luma) * a;
  }
  return makeField(image.width * scale / 2, image.height * scale / 2, levels, w, false);
}
