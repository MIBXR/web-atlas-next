(() => {
  const wing = new Path2D('M-2 71L84 -2H190C181 53 169 157 176 218Q177 243 193 255Q221 229 268 156V230Q238 253 204 272C163 304 115 326 81 331Q55 335 35 357L26 361Q26 344 39 330Q11 337 5 360H-2L16 310Q21 295 12 283L-2 254Z');
  const bottomHair = new Path2D('M127 364Q147 321 195 281Q224 256 267 208V363Z');
  const diagonalShade = new Path2D('M-2 71L82 -2H113L-2 123ZM-2 94Q55 53 102 23Q90 48 72 73Q24 138 8 217L-2 181ZM-2 133Q21 139 32 150Q58 165 79 135Q74 169 49 210Q23 243 15 299L-2 257ZM92 168Q99 186 110 184L103 249Q90 238 79 223ZM127 119C133 132 146 139 153 139L159 153L163 250Q149 234 136 234L118 249ZM194 278Q227 256 268 211V364H152Z');
  const paperHoles = new Path2D('M7 358Q26 316 42 296Q64 276 85 284Q99 288 100 309Q84 310 65 319Q45 315 39 334Q23 332 7 358ZM59 258Q65 233 75 223Q69 241 67 253ZM111 98Q122 65 144 32L133 64L124 91ZM145 149Q152 134 148 127Q146 124 144 137ZM161 242Q166 259 180 264L173 267Q163 261 158 256Z');
  const ribs = [
    'M-2 90C28 68 67 38 110 -3 M-2 86Q51 48 101 -3',
    'M-3 223C35 148 81 79 143 -4 M35 173C65 111 102 60 152 -4',
    'M3 359C20 312 37 266 59 218C78 176 98 133 111 93C123 57 140 22 157 -3',
    'M26 306C44 254 62 206 87 157C113 107 140 32 165 -3',
    'M105 312C105 254 110 187 122 124C131 77 150 25 174 -4 M113 264Q123 107 167 -3',
    'M182 -3C168 63 154 155 162 244Q163 254 177 262 M190 -4C175 69 171 159 175 221Q176 245 186 252',
    'M167 -2Q151 36 144 64 M109 145Q116 106 133 67 M81 191Q92 158 98 139',
    'M37 355Q56 333 84 326C154 327 210 253 268 208 M131 360Q163 313 193 289Q229 257 265 220',
    'M195 272Q220 250 265 190 M204 260Q222 222 269 158 M217 254Q241 231 255 214L248 233Z',
    'M154 362C177 329 207 295 230 263 M203 361Q216 326 232 315L216 354 M245 363Q256 323 267 303',
    'M18 343Q29 336 39 334Q30 306 59 305 M77 328Q100 316 108 313 M101 360L103 329',
    'M29 101Q38 88 45 85L42 94L48 92L44 99L47 101Q53 89 62 88 M51 148L61 145L64 140L68 142L73 137L79 135L83 129L86 130L89 124',
    'M119 100L116 110L118 114L115 120L117 121L113 128L111 127L109 135 M109 142L106 146L108 151L106 154L106 161L109 163L108 170L113 172',
    'M144 142Q142 133 147 128L148 119L151 117L152 124L149 132 M153 151L150 155L151 161L149 165L151 170L153 171L152 176L157 179',
  ].map(p => new Path2D(p));
  const pivRim = new Path2D('M-2 31C76 22 181 22 284 34L284 46C232 39 198 43 161 63C128 81 102 156 110 220H-2Z');
  const inclusions = new Path2D(`
M117,130 120,130 118,127 118,124 121,121 120,119 122,119 123,117 128,117 124,114 127,115 129,113 129,111 127,113 127,108 129,108 131,113 126,125 126,119 123,119 125,121 122,124 122,137 120,135 117,136 117,134 120,134Z
M89,105 94,104 94,102 97,101 96,104 91,107 91,109 109,110 106,108 111,108 111,111 94,111 93,113 90,113Z
M129,106 133,107 135,100 141,93 144,84 146,83 146,86 132,111Z
M84,68 94,69 99,66 101,66 101,68 105,66 105,68 101,71 86,70Z
M66,52 110,51 106,53Z
M59,75 61,77 63,74 66,74 71,67 82,68 80,70 71,69 70,73 64,75 61,79 59,79Z
M84,153 109,159 109,162 107,164 104,164 107,162 107,160 86,155Z
M134,80 143,80 143,86 136,86ZM136,81 138,82 137,85 142,84 141,81Z
M28,65 30,63 41,64 41,67 38,68 39,65 35,65 32,67 32,69 29,69Z
M101,95 106,96 108,100 112,101 111,107 104,107 106,105 110,106 110,102 107,102 107,99Z
M82,125 83,122 87,123 87,125 89,123 93,124 92,127Z
M17,138 23,138 25,144 20,144 20,141Z
M106,120 112,120 113,123 108,124 106,123Z
M23,113 29,113 39,117 34,117Z
M55,115 59,114 60,119 55,118Z
M59,124 72,126 72,128Z
M62,116 66,116 67,119 63,120Z
M94,121 95,119 99,120 98,123 95,123Z
M136,72 139,72 137,69 141,70 140,73Z
  `);

  function stroke(ctx, path, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(typeof path === 'string' ? new Path2D(path) : path);
  }

  function grid(ctx, w, h, color) {
    ctx.beginPath();
    for (let x = 1; x < w; x += 16) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = 1; y < h; y += 16) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.lineWidth = .57;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  function hatch(ctx, shape, slope, step, ink, bend = 0) {
    ctx.save();
    ctx.clip(shape);
    ctx.beginPath();
    for (let x = -430, i = 0; x < 680; x += step, i++) {
      const offset = .42 * Math.sin(i * 8.36);
      ctx.moveTo(x + offset, -2);
      ctx.quadraticCurveTo(x + 186 * slope + bend, 180, x + 372 * slope + offset, 372);
    }
    ctx.strokeStyle = ink;
    ctx.lineWidth = .68;
    ctx.stroke();
    ctx.restore();
  }

  function paperGrain(ctx, pixels, dark) {
    const w = pixels.width, h = pixels.height;
    const rgba = pixels.data;
    const ink = ctx.createImageData(w, h);
    const paper = dark ? [9, 15, 38] : [246, 246, 252];
    let seed = 1931;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const p = 4 * (y * w + x);
        const q = x + 1 < w ? p + 4 : p;
        const s = y + 1 < h ? p + w * 4 : p;
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const grain = ((seed / 4294967296) - .5) * 5.2;
        const edge = Math.abs(rgba[p+1] - rgba[q+1]) + Math.abs(rgba[p+1] - rgba[s+1]);
        const tone = Math.min(22, edge * .55) * rgba[p+3] / 255;
        for (let k = 0; k < 3; k++) {
          ink.data[p+k] = paper[k] + grain + (dark ? 1 : -1) * tone;
        }
        ink.data[p+3] = 255;
      }
    }
    const tile = document.createElement('canvas');
    tile.width = w;
    tile.height = h;
    tile.getContext('2d').putImageData(ink, 0, 0);
    ctx.drawImage(tile, 0, 0);
  }

  function silverpoint(ctx, pixels) {
    paperGrain(ctx, pixels, false);
    grid(ctx, 265, 360, 'rgba(111,115,145,.14)');
    let seed = 607;
    const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    ctx.save();
    ctx.clip(wing);
    for (const [x,y,dx,dy,spread,count] of [[118,0,-4,15,5,40],[94,43,-11,16,4,42],[78,65,-11,19,3,34],[143,42,-27,119,7.5,470],[155,77,-6,34,4.2,105],[95,145,-34,68,2.9,99]]) {
      for (let i = 0; i < count; i++) {
        const t = random();
        const px = x + dx * t + (random() - random()) * spread * (0.4 + Math.sin(Math.PI * t));
        const py = y + dy * t;
        const length = 1.2 + random() * 6;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + length * dx / dy, py + length);
        ctx.strokeStyle = `rgba(147,120,228,${.10 + .38 * random()})`;
        ctx.lineWidth = .55 + 1.2 * random();
        ctx.stroke();
      }
    }
    ctx.restore();
    hatch(ctx, wing, -.79, 4.35, 'rgba(29,29,40,.69)', 4.1);
    hatch(ctx, diagonalShade, .86, 5.6, 'rgba(33,34,47,.64)', -4);
    hatch(ctx, bottomHair, -.72, 3.25, 'rgba(9,12,25,.82)', 4);
    hatch(ctx, bottomHair, .82, 4.7, 'rgba(31,34,45,.55)');
    ctx.fillStyle = 'rgba(247,247,252,.88)';
    ctx.fill(paperHoles);
    for (let i = 0; i < ribs.length; i++) {
      stroke(ctx, ribs[i], i < 10 ? '#282933' : '#454454', i < 7 ? 1.2 : .85);
    }
    ctx.save();
    ctx.clip(wing);
    for (const [x,y,dx,dy,count] of [[68,41,23,16,38],[79,76,20,25,45],[86,115,31,25,72],[118,124,16,35,97],[150,132,12,27,70],[41,213,27,24,41],[107,233,11,30,65],[182,322,47,32,190]]) {
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const px = x + (random() - random()) * dx;
        const py = y + (random() - random()) * dy;
        const length = 1 + random() ** 3 * 10.5;
        const tilt = px < 100 ? -.61 : -.23;
        ctx.moveTo(px, py);
        ctx.quadraticCurveTo(px + tilt * length / 2 + .6, py + length / 2, px + tilt * length, py + length);
      }
      ctx.strokeStyle = 'rgba(17,16,29,.66)';
      ctx.lineWidth = .84;
      ctx.stroke();
    }
    ctx.restore();
    stroke(ctx, 'M231 -2Q246 131 195 257 M-2 183H78', 'rgba(162,136,224,.62)', .76);
    ctx.beginPath();
    ctx.arc(106, 182, 58.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(44,43,66,.78)';
    ctx.lineWidth = .73;
    ctx.stroke();
    ctx.strokeStyle = '#373347';
    ctx.lineWidth = .95;
    ctx.strokeRect(.5, .5, 264, 359);
  }

  function shearBoundary(ctx, pixels) {
    paperGrain(ctx, pixels, true);
    ctx.fillStyle = 'rgba(54,64,112,.40)';
    ctx.fill(pivRim);
    grid(ctx, 316, 219, 'rgba(139,151,185,.21)');
    hatch(ctx, pivRim, -.86, 6.25, 'rgba(165,174,203,.25)');
    hatch(ctx, new Path2D('M0 32Q114 17 282 34L282 45Q170 35 92 46L0 51ZM-2 169L70 219H29L-2 198Z'), .83, 4.4, 'rgba(184,192,220,.27)');
    stroke(ctx, 'M0 31Q132 17 284 34L284 46Q222 36 184 51Q148 63 138 87Q103 150 109 218', '#d2d9f0', 1.2);
    stroke(ctx, 'M-2 35Q95 24 193 30 M0 40Q110 31 200 34 M-2 47C86 37 192 33 256 41 M0 49Q96 46 163 40', '#f5f7ff', 2.0);
    stroke(ctx, 'M0 30Q94 22 185 27 M15 35L42 32 M79 27L135 26 M145 32L196 32 M70 45L109 43', '#ffffff', 1.2);
    stroke(ctx, 'M174 55C217 28 282 52 301 79 M177 53C214 46 287 66 306 96', '#a5a9d6', .62);
    stroke(ctx, 'M0 163Q9 164 8 168L18 170L22 173Q36 189 43 191L54 207 M0 176Q36 198 69 219 M0 183L56 218 M0 199L30 218', '#f3f7ff', 2.3);
    ctx.fillStyle = '#e9edf9';
    ctx.fill(inclusions, 'evenodd');
    stroke(ctx, 'M53 91Q64 84 76 82 M13 108L28 109 M31 97L42 94 M108 59L117 58 M10 76L7 79 M77 121L78 119 M113 127L126 120 M72 177L84 181 M79 187L106 196', '#919cbb', .75);
    stroke(ctx, 'M121 -2Q148 105 135 219', 'rgba(166,161,217,.60)', .78);
    ctx.lineWidth = 1.05;
    ctx.strokeStyle = '#e0e0f7';
    ctx.strokeRect(.55, .55, 314.9, 217.9);
  }

  window.drawLenses = function (ctx, figureCanvas) {
    const figure = figureCanvas.getContext('2d');
    for (const [x,y,w,h,render] of [[711,297,265,360,silverpoint],[1707,261,316,219,shearBoundary]]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.clip();
      render(ctx, figure.getImageData(x, y, w, h));
      ctx.restore();
    }
  };
})();
