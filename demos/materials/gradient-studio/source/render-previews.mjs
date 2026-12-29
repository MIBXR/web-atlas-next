import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import sirv from 'sirv';

const root = fileURLToPath(new URL('../', import.meta.url));
const serve = sirv(root, { dev: true });
const server = createServer((req, res) => {
  if (req.url !== '/') return serve(req, res);
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end('<!doctype html><link rel="icon" href="data:,"><body></body>');
});
const fps = 24, duration = 12;
const browser = await chromium.launch({ channel: process.env.ATLAS_BROWSER ?? (process.platform === 'win32' ? 'msedge' : 'chrome') });
const jpeg = url => Buffer.from(url.split(',')[1], 'base64');

async function renderStrip(group) {
  const page = await browser.newPage({ viewport: { width: 900, height: 720 }, reducedMotion: 'reduce' });
  const stem = join(root, 'assets', group + '-preview');
  const encoder = spawn('ffmpeg', [
    '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-vcodec', 'mjpeg', '-i', 'pipe:0',
    '-vf', 'scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
    '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-an', '-c:v', 'libx264', '-threads', '4', '-preset', 'slow', '-crf', '21',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-y', stem + '.mp4',
  ], { stdio: ['pipe', 'ignore', 'inherit'], windowsHide: true });
  const closed = once(encoder, 'close');
  try {
    await page.goto(origin);
    await page.exposeFunction('encode', async (image, first) => {
      const frame = jpeg(image);
      if (first) await writeFile(stem + '.jpg', frame);
      if (!encoder.stdin.write(frame)) await once(encoder.stdin, 'drain');
    });
    await page.evaluate(async ({ group, duration, fps }) => {
      const { attachGradient } = await import('/demo/renderer.js');
      const { cardLook } = await import('/demo/presets.js');
      const { paletteOptions } = await import('/demo/palettes.js');
      const read = async path => (await fetch(path)).text();
      const texture = JSON.parse(await read('demo/texture.json'));
      const glass = JSON.parse(await read('demo/glass.json'));
      const works = (group === 'texture' ? texture : glass).works;
      const sources = { texture: await read('assets/gradient.frag'), glass: await read('demo/glass.frag') };
      const colors = paletteOptions(glass.works);
      const width = 160, height = 646, swatchHeight = 234;
      const startTime = 8.8;
      const textureScale = [1, .52, .59, .54, .76, 1/3.375, 1.05, 1, .86, .48];
      if (group === 'texture') {
        // Supply a common projection to Sujin's surface pass only while rendering the overview.
        const projection = await read('source/panorama.glsl');
        const split = sources.texture.indexOf('float S(vec2');
        const helpers = sources.texture.slice(0, split);
        const materials = sources.texture.slice(split);
        sources.texture = helpers + '\n#define START_TIME ' + startTime + '\n'
          + projection.replace('#include "surface-pass"', materials);
      }
      const output = document.createElement('canvas');
      output.width = works.length * width;
      output.height = height + swatchHeight;
      const ctx = output.getContext('2d', { alpha: false });

      // The palette is one continuous surface with one origin, clock and set of boundaries.
      const strip = document.createElement('canvas');
      strip.width = output.width;
      strip.height = swatchHeight;
      const gl = strip.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true });
      const program = gl.createProgram();
      const vertex = '#version 300 es\nvoid main(){vec2 v=vec2(gl_VertexID%2*4-1,gl_VertexID/2*4-1);gl_Position=vec4(v,0,1);}';
      const fragment = await read('source/swatches.frag');
      for (const [type, source] of [[gl.VERTEX_SHADER,vertex], [gl.FRAGMENT_SHADER,fragment]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader,source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
        gl.attachShader(program,shader);
        gl.deleteShader(shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      const timeUniform = gl.getUniformLocation(program, 't');
      const swatches = works.flatMap(work => work.colors ?? texture.colors);
      gl.uniform3fv(gl.getUniformLocation(program, 'palette'),
        swatches.flatMap(hex => [1,3,5].map(i => parseInt(hex.slice(i,i+2),16)/255)));
      gl.uniform2f(gl.getUniformLocation(program, 'pixels'), width, swatchHeight / 5);
      gl.uniform1i(gl.getUniformLocation(program, 'glass'), Number(group === 'glass'));

      const cards = works.map((work, column) => {
        const canvas = document.createElement('canvas');
        canvas.style.cssText = 'position:absolute;inset:0;width:' + width + 'px;height:' + height + 'px';
        document.body.append(canvas);
        canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true });
        const look = cardLook(work, colors);
        if (group === 'texture') {
          // Camera offsets are measured in canvas heights. Each view begins where its neighbor ends.
          Object.assign(look, {
            shape: 3, size: 1, x: -column * width / height, y: 0,
            phase: startTime, speed: 1, texture: textureScale[column],
          });
        }
        const engine = attachGradient(canvas, sources, { ...look, speed: 0 }, () => { throw Error(work.id); });
        if (!engine) throw Error('WebGL2 unavailable for ' + work.id);
        return { canvas, look, engine };
      });
      async function paint(time, alpha) {
        for (const { look, engine } of cards) {
          engine.update({ ...look, speed: 0, phase: look.phase + time * look.speed }, true);
        }
        gl.uniform1f(timeUniform, time * 2 * Math.PI / duration);
        gl.drawArrays(gl.TRIANGLES,0,3);
        await new Promise(requestAnimationFrame);
        ctx.globalAlpha = alpha;
        cards.forEach(({ canvas }, i) => ctx.drawImage(canvas, i * width, 0));
        ctx.drawImage(strip, 0, height);
      }
      for (let frame = 0; frame < duration * fps; frame++) {
        const t = frame / fps;
        await paint(t, 1);
        // Crossfade to the second preceding the first frame, keeping motion forward at the seam.
        const u = t - duration + 1;
        if (u > 0) await paint(t - duration, u * u * (3 - 2 * u));
        await window.encode(output.toDataURL('image/jpeg', .96), frame === 0);
      }
      cards.forEach(({ engine }) => engine.dispose());
    }, { group, duration, fps });
  } finally {
    encoder.stdin.end();
    await page.close();
    const [code] = await closed;
    if (code) throw Error('FFmpeg failed for ' + stem);
  }
  console.log('Rendered', stem);
}

server.listen(0, '127.0.0.1');
await once(server, 'listening');
const origin = 'http://127.0.0.1:' + server.address().port;
try {
  for (const group of ['texture', 'glass']) await renderStrip(group);
  const page = await browser.newPage();
  await page.goto(origin);
  const cover = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1600;
    canvas.height = 880;
    const ctx = canvas.getContext('2d');
    for (const [i, name] of ['texture', 'glass'].entries()) {
      const image = new Image();
      image.src = '/assets/' + name + '-preview.jpg';
      await image.decode();
      ctx.drawImage(image, 0, 103, 1600, 440, 0, i * 440, 1600, 440);
    }
    return canvas.toDataURL('image/jpeg', .94);
  });
  await writeFile(join(root, '../../../previews/materials/gradient-studio.jpg'), jpeg(cover));
} finally {
  server.close();
  await browser.close();
}
