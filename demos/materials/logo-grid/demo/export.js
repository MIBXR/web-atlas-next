import { painted, path } from './geometry.js';
import { initialBox, construction } from './grids.js';
export function saveFile(blob, name) {
  const a = document.createElement('a');
  a.download = name;
  a.href = URL.createObjectURL(blob);
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
const NS = 'http://www.w3.org/2000/svg';
function scene(d, options) {
  const layers = painted(d.ink, d).map((l) => ({ ...l, width: d.stroke }));
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('style', 'position:fixed;visibility:hidden');
  for (let l of layers) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', l.d);
    svg.append(p);
    l.length = p.getTotalLength();
  }
  document.body.append(svg);
  const b = svg.getBBox();
  svg.remove();
  let w = b.width + d.stroke,
    h = b.height + d.stroke,
    x = b.x - d.stroke / 2,
    y = b.y - d.stroke / 2;
  if (!layers.length || d.frame !== 'logo') {
    const [l, t, r, bottom] = d.board ?? initialBox;
    x = l;
    y = t;
    w = r - l;
    h = bottom - t;
  }
  if (options.square) {
    const s = Math.max(w, h);
    x -= (s - w) / 2;
    y -= (s - h) / 2;
    w = h = s;
  }
  const margin = (d.margin / 100) * Math.max(w, h);
  if (options.grid || d.frame === 'grid') {
    const wires = construction(d, [x - margin, y - margin, x + w + margin, y + h + margin])
      .map(path)
      .join('');
    layers.push({ d: wires, width: d.weight * 2, color: options.gridColor || '#939da5' });
  }
  return { box: [x - margin, y - margin, w + 2 * margin, h + 2 * margin], layers, bg: d.bg };
}
function vector({ box, layers, bg }, tone) {
  const [x, y, w, h] = box;
  return (
    '<svg xmlns="' +
    NS +
    '" width="' +
    Math.ceil(w) +
    '" height="' +
    Math.ceil(h) +
    '" viewBox="' +
    box.join(' ') +
    '">' +
    (bg
      ? '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + bg + '"/>'
      : '') +
    layers
      .map(
        (l) =>
          '<path d="' +
          l.d +
          '" ' +
          (l.width
            ? 'fill="none" stroke="' +
              (tone || l.color) +
              '" stroke-width="' +
              l.width +
              '" stroke-linejoin="round"'
            : 'fill="' + (tone || l.color) + '" fill-rule="evenodd"') +
          '/>'
      )
      .join('') +
    '</svg>'
  );
}
function raster(s, size, tone) {
  const c = document.createElement('canvas'),
    [x, y, w, h] = s.box,
    k = size / Math.max(w, h);
  c.width = Math.max(1, Math.round(k * w));
  c.height = Math.max(1, Math.round(k * h));
  const ctx = c.getContext('2d');
  ctx.scale(k, k);
  ctx.translate(-x, -y);
  ctx.lineJoin = 'round';
  const paths = s.layers.map((l) => new Path2D(l.d));
  function draw(frame) {
    if (s.bg || frame != null) {
      ctx.fillStyle = s.bg || '#ffffff';
      ctx.fillRect(x, y, w, h);
    }
    s.layers.forEach((l, i) => {
      ctx.save();
      ctx.fillStyle = ctx.strokeStyle = tone || l.color;
      ctx.lineWidth = l.width || 3;
      if (frame != null && l.length && frame < 0.99) {
        const t = Math.min(1, frame * 1.45);
        ctx.setLineDash([l.length * t, l.length + 1]);
        ctx.stroke(paths[i]);
        if (!l.width && frame > 0.5) {
          ctx.globalAlpha = 2 * frame - 1;
          ctx.fill(paths[i], 'evenodd');
        }
      } else if (l.width) ctx.stroke(paths[i]);
      else ctx.fill(paths[i], 'evenodd');
      ctx.restore();
    });
  }
  draw();
  return { c, ctx, draw };
}
const bitmap = (s, size, tone, format = 'png') =>
  new Promise((resolve, reject) =>
    raster(s, size, tone).c.toBlob(
      (b) => (b ? resolve(b) : reject(Error('位图尺寸超出浏览器限制'))),
      'image/' + format,
      1
    )
  );
async function pack(s) {
  const { zipSync, strToU8 } = await import('../vendor/fflate@0.8.2/browser.js');
  const files = {};
  for (let [name, tone] of [
    ['color', null],
    ['black', '#000000'],
    ['white', '#ffffff'],
  ]) {
    const logo = { ...s, bg: null };
    files[name + '.svg'] = strToU8(vector(logo, tone));
    files[name + '.png'] = new Uint8Array(await (await bitmap(logo, 2048, tone)).arrayBuffer());
  }
  for (let size of [16, 32, 48, 180, 192, 512, 1024]) {
    const name =
      size === 180
        ? 'apple-touch-icon'
        : size === 1024
          ? 'profile'
          : (size <= 48 ? 'favicon-' : 'app-') + size;
    files[name + '.png'] = new Uint8Array(await (await bitmap(s, size)).arrayBuffer());
  }
  files['site.webmanifest'] = strToU8(
    JSON.stringify({
      icons: [192, 512].map((size) => ({
        src: 'app-' + size + '.png',
        sizes: size + 'x' + size,
        type: 'image/png',
      })),
    })
  );
  return new Blob([zipSync(files)], { type: 'application/zip' });
}
// Convert SVG line, quadratic and circular segments to PDF path operators.
function pdfPath(d) {
  let x = 0,
    y = 0,
    out = '';
  const fmt = (...v) => v.map((n) => +n.toFixed(4)).join(' ');
  for (let [, cmd, args] of d.matchAll(/([MLAQZ])([^MLAQZ]*)/g)) {
    const v = args.trim().split(/ +/).map(Number),
      u = v.at(-2),
      w = v.at(-1);
    if (cmd === 'Z') {
      out += 'h\n';
      continue;
    }
    if (cmd === 'A') {
      const r = v[0],
        sign = v[4] ? 1 : -1,
        dx = u - x,
        dy = w - y,
        span = Math.hypot(dx, dy);
      if (!span) continue;
      const h = sign * (v[3] ? -1 : 1) * Math.sqrt(Math.max(0, (r * r) / span ** 2 - 0.25));
      const cx = (x + u) / 2 - h * dy,
        cy = (y + w) / 2 + h * dx;
      let a = Math.atan2(y - cy, x - cx),
        b = Math.atan2(w - cy, u - cx);
      if ((b - a) * sign < 0) b += sign * 2 * Math.PI;
      const n = Math.ceil(Math.abs(b - a) / (Math.PI / 2)),
        step = (b - a) / n,
        k = (4 / 3) * Math.tan(step / 4);
      for (let i = 0; i < n; i++) {
        let end = a + step,
          X = cx + r * Math.cos(end),
          Y = cy + r * Math.sin(end);
        out +=
          fmt(
            cx + r * (Math.cos(a) - k * Math.sin(a)),
            cy + r * (Math.sin(a) + k * Math.cos(a)),
            X + k * r * Math.sin(end),
            Y - k * r * Math.cos(end),
            X,
            Y
          ) + ' c\n';
        a = end;
      }
    } else if (cmd === 'Q')
      out +=
        fmt((x + 2 * v[0]) / 3, (y + 2 * v[1]) / 3, (u + 2 * v[0]) / 3, (w + 2 * v[1]) / 3, u, w) + ' c\n';
    else out += fmt(u, w) + (cmd === 'M' ? ' m\n' : ' l\n');
    x = u;
    y = w;
  }
  return out;
}
function pdf({ layers, box, bg }) {
  const [x, y, w, h] = box.map((v) => +v.toFixed(5));
  const rgb = (c) =>
    c
      .slice(1, 7)
      .match(/../g)
      .map((s) => (parseInt(s, 16) / 255).toFixed(4))
      .join(' ');
  const data =
    '1 0 0 -1 ' +
    -x +
    ' ' +
    (h + y).toFixed(5) +
    ' cm\n1 j\n' +
    (bg ? rgb(bg) + ' rg ' + [x, y, w, h].join(' ') + ' re f\n' : '') +
    layers
      .map(
        (l) =>
          rgb(l.color) +
          (l.width ? ' RG ' + l.width + ' w\n' : ' rg\n') +
          pdfPath(l.d) +
          (l.width ? 'S\n' : 'f*\n')
      )
      .join('');
  let doc = '%PDF-1.4\n',
    index = '0000000000 65535 f \n';
  const objects = [
    '/Type /Catalog /Pages 2 0 R',
    '/Type /Pages /Kids [3 0 R] /Count 1',
    '/Type /Page /Parent 2 0 R /MediaBox [0 0 ' + w + ' ' + h + '] /Resources <<>> /Contents 4 0 R',
    '/Length ' + data.length + ' >>\nstream\n' + data + 'endstream',
  ];
  objects.forEach((str, i) => {
    index += String(doc.length).padStart(10, '0') + ' 00000 n \n';
    doc += i + 1 + ' 0 obj\n<< ' + str + (i === 3 ? '' : ' >>') + '\nendobj\n';
  });
  doc += 'xref\n0 5\n' + index + 'trailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n' + doc.length + '\n%%EOF';
  return new Blob([doc], { type: 'application/pdf' });
}
async function movie(s, gif, progress) {
  const size = gif ? 600 : 1080,
    fps = gif ? 20 : 30,
    { c, ctx, draw } = raster(s, size);
  let encode, finish;
  if (gif) {
    const { GIFEncoder, quantize, applyPalette } = await import('../vendor/gifenc@1.0.3/gifenc.esm.js');
    const enc = GIFEncoder();
    draw(1);
    const palette = quantize(ctx.getImageData(0, 0, size, size).data, 128);
    encode = () => {
      const pixels = ctx.getImageData(0, 0, size, size).data;
      enc.writeFrame(applyPalette(pixels, palette), size, size, { palette, delay: 1000 / fps, repeat: 0 });
    };
    finish = () => {
      enc.finish();
      return new Blob([enc.bytes()], { type: 'image/gif' });
    };
  } else {
    const { Muxer, ArrayBufferTarget } = await import('../vendor/mp4-muxer@5.2.2/mp4-muxer.mjs');
    if (!window.VideoEncoder)
      throw Error('当前浏览器不支持 MP4 编码，请换用支持 WebCodecs 的浏览器或在 HTTPS 下打开');
    const mux = new Muxer({
      target: new ArrayBufferTarget(),
      video: { codec: 'avc', width: size, height: size },
      fastStart: 'in-memory',
    });
    let failure;
    const enc = new VideoEncoder({
      output: (chunk, meta) => mux.addVideoChunk(chunk, meta),
      error: (e) => (failure = e),
    });
    enc.configure({ codec: 'avc1.42002a', width: size, height: size, bitrate: 6000000, framerate: fps });
    encode = async (i) => {
      if (failure) throw failure;
      const frame = new VideoFrame(c, {
        timestamp: Math.round((i * 1e6) / fps),
        duration: Math.round(1e6 / fps),
      });
      enc.encode(frame, { keyFrame: i % fps === 0 });
      frame.close();
      if (enc.encodeQueueSize > 8) await enc.flush();
    };
    finish = async () => {
      await enc.flush();
      enc.close();
      mux.finalize();
      return new Blob([mux.target.buffer], { type: 'video/mp4' });
    };
  }
  for (let i = 0; i < fps * 4; i++) {
    draw(Math.min(1, i / (fps * 3.45)));
    await encode(i);
    if (i % 5 === 0) {
      progress(Math.round((i * 25) / fps));
      await new Promise((r) => setTimeout(r, 0));
    }
  }
  return finish();
}
export async function output(d, options, progress) {
  const { format, size } = options;
  const s = scene(d, { ...options, square: ['zip', 'mp4', 'gif'].includes(format) });
  if (format === 'svg') return new Blob([vector(s)], { type: 'image/svg+xml' });
  if (format === 'pdf') return pdf(s);
  if (format === 'zip') return pack(s);
  if (format === 'gif' || format === 'mp4') return movie(s, format === 'gif', progress);
  return bitmap(s, size, null, format);
}
