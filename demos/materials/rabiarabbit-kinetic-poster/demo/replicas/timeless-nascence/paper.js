function drawPaper(ctx, opts = {}) {
  const showGrid = opts.grid !== false;
  const showType = opts.type !== false;
  const width = 1920, height = 1080;
  let seed = 514;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  if (showGrid) {
    const wash = ctx.createLinearGradient(0, 0, width, height);
    wash.addColorStop(0, '#eef1f6');
    wash.addColorStop(.36, '#eaeef4');
    wash.addColorStop(1, '#e4e9f1');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, width, height);
    for (const [x, w, color] of [
      [0, 82, '#e9ecf3'], [82, 248, '#f3f4f7'], [330, 102, '#e8edf3'],
      [432, 114, '#ecf0f5'], [1185, 101, '#e4e9f1'], [1701, 219, '#e3e8f0']
    ]) {
      ctx.fillStyle = color;
      ctx.fillRect(x, 0, w, height);
    }

    for (let i = 0; i < 11300; i++) {
      const x = random() * width, y = random() * height;
      const r = .25 + random() ** 3 * 1.05;
      ctx.fillStyle = i % 3 ? 'rgba(91,103,130,.123)' : 'rgba(255,255,255,.52)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 2 * Math.PI);
      ctx.fill();
    }

    ctx.strokeStyle = 'rgba(115,127,147,.23)';
    ctx.lineWidth = .8;
    ctx.beginPath();
    for (const [x, y1, y2] of [[82, 0, 286], [82, 321, 735], [82, 769, 1080],
      [126, 0, 287], [126, 319, 433], [330, 0, 1080], [431, 0, 1080],
      [888.5, 19, 1080], [1185, 19, 736], [1286.5, 0, 735], [1286.5, 768, 1080],
      [1701, 18, 285], [1701, 322, 1080], [1885.5, 0, 161], [1885.5, 323, 543], [1885.5, 769, 1080]]) {
      ctx.moveTo(x, y1); ctx.lineTo(x, y2);
    }
    for (const y of [68.5, 158.5, 416.5, 855, 1011]) {
      ctx.moveTo(17, y); ctx.lineTo(1170, y);
      ctx.moveTo(1230, y); ctx.lineTo(1902, y);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(98,109,126,.18)';
    for (const [cx, cy, radius] of [[464, 577, 342], [462, 577, 327],
      [1641, 256, 1320], [1641, 256, 1097], [1641, 256, 869], [1641, 256, 675], [1610, 257, 493]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, radius === 327 ? .88 : 0, radius === 327 ? 2.62 : 2 * Math.PI);
      ctx.stroke();
    }

    for (const [y0, rows, cols, ink] of [[68.6, 20, 34, '110,124,238'], [855, 26, 41, '105,111,142']]) {
      ctx.fillStyle = 'rgba(' + ink + ',.25)';
      ctx.beginPath();
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const radius = 1.92 * Math.max(0, 1 - (i / cols) ** 1.65) * (1 - .48 * j / rows);
          const x = 83 + i * 6.15, y = y0 + j * 6.15;
          ctx.moveTo(x + radius, y); ctx.arc(x, y, radius, 0, 2 * Math.PI);
        }
      }
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(20,31,48,.54)';
    ctx.lineWidth = 1;
    ctx.stroke(new Path2D('M27 48V27H48 M1872 27H1893V48 M27 1032V1053H48 M1872 1053H1893V1032 M881 69H896 M888.5 62V77'));
    ctx.strokeStyle = 'rgba(78,96,167,.53)';
    ctx.lineWidth = .8;
    ctx.beginPath();
    for (let x = 120; x <= 1800; x += 60) {
      const long = x % 240 === 0 ? 11 : 5;
      ctx.moveTo(x, 12); ctx.lineTo(x, 12 + long);
      ctx.moveTo(x, 1068); ctx.lineTo(x, 1068 - long);
    }
    ctx.stroke();
    const marks = ['M1 3H10V12H1Z M5 0V7', 'M2 12L6 1 M6 12L10 1',
      'M4 1H.8V12H4 M5 6H10', 'M1 12V4L6 1L11 4V12'];
    [0,1,2,2,0,3,3,1,2,1].forEach((mark, i) => {
      ctx.save(); ctx.translate(31, 343 + 15.15 * i);
      ctx.strokeStyle = '#91a8e3'; ctx.lineWidth = .9; ctx.stroke(new Path2D(marks[mark])); ctx.restore();
    });
  }
  if (!showType) return;

  // The glyphs share the same outlines in the offset impression and the reversed bands.
  const glyphs = {
    T: 'M0 0H100V16H62V100H37V16H0Z',
    I: 'M0 0H100V100H0Z',
    M: 'M0 100V0H22L50 66L78 0H100V100H81V31L57 90H43L19 31V100Z',
    E: 'M0 0H100V16H26V42H88V58H26V84H100V100H0Z',
    L: 'M0 0H27V84H100V100H0Z',
    S: 'M95 10L84 24C73 18 63 16 52 16C35 16 24 21 24 30C24 38 33 41 52 44C76 47 100 51 100 71C100 90 83 100 55 100C33 100 14 94 0 85L11 71C23 80 39 84 54 84C72 84 79 78 79 70C79 62 70 60 53 57C27 53 4 51 4 30C4 12 21 0 51 0C70 0 84 4 95 10Z',
    N: 'M0 0H23L78 72V0H100V100H77L22 28V100H0Z',
    A: 'M0 100L41 0H59L100 100H78L70 79H30L22 100ZM36 64H64L50 26Z',
    C: 'M100 29H74C71 20 63 16 51 16C33 16 26 26 26 43V58C26 75 34 84 51 84C62 84 71 80 74 70H100C96 89 78 100 51 100C19 100 0 84 0 59V42C0 16 19 0 51 0C77 0 95 12 100 29Z',
    0: 'M50 0C83 0 100 11 100 32V69C100 90 82 100 50 100C17 100 0 90 0 69V32C0 12 17 0 50 0ZM50 17C37 17 31 22 31 32V68C31 79 37 83 50 83C63 83 69 79 69 68V32C69 22 63 17 50 17Z',
    5: 'M3 0H94V18H32V40C39 35 48 33 59 33C86 33 100 45 100 65V69C100 89 82 100 51 100C21 100 2 89 0 71H30C32 79 38 83 50 83C63 83 69 77 69 67V65C69 55 62 50 50 50C42 50 35 53 30 59H3Z'
  };
  function word(letters, placements, y, h) {
    const path = new Path2D();
    [...letters].forEach((letter, i) => {
      const [x,w] = placements[i];
      path.addPath(new Path2D(glyphs[letter]), new DOMMatrix([w/100, 0, 0, h/100, x, y]));
    });
    return path;
  }
  const top = word('TIMELESS', [[33,72],[114.5,18.5],[154,85],[261.5,66],[344,66],[423,65],[502,69],[585,69]], -8, 96);
  const bottom = word('NASCENCE', [[48,80],[140,92],[235,79],[327,75],[420,70],[508.5,80],[610,75],[703,70]], 958.5, 106);
  function impression(path, x, y, w, h, lineColor) {
    ctx.fillStyle = 'rgba(93,108,138,.235)'; ctx.fill(path, 'evenodd');
    ctx.save(); ctx.translate(9, 6);
    ctx.lineWidth = 1; ctx.strokeStyle = lineColor; ctx.stroke(path);
    ctx.restore();
    ctx.fillStyle = '#090e18'; ctx.fillRect(x,y,w,h);
    ctx.save(); ctx.beginPath(); ctx.rect(x,y,w,h); ctx.clip();
    ctx.fillStyle = '#fff'; ctx.fill(path, 'evenodd'); ctx.restore();
  }
  impression(top, 31.5,43.5,540,21,'rgba(111,137,218,.77)');
  impression(bottom, 349,1014,322.5,22.5,'rgba(70,79,95,.79)');
  ctx.save();
  const letters = new Path2D(top);
  letters.addPath(bottom);
  ctx.clip(letters, 'evenodd');
  for (let i = 0; i < 2000; i++) {
    const x = random() * 785;
    const y = i % 2 ? random()*92 : 958 + random()*110;
    const size = .5 + random()**2*1.7;
    ctx.fillStyle = i % 7 ? 'rgba(255,255,255,.65)' : 'rgba(93,112,150,.32)';
    ctx.fillRect(x, y, size, size*.85);
  }
  ctx.restore();
  const number = word('05', [[995.5,71],[1088,68.5]], 40.5, 118.5);
  ctx.fillStyle = 'rgba(242,230,109,.47)'; ctx.fill(number, 'evenodd');
  ctx.save(); ctx.translate(4.4,4.1);
  ctx.lineWidth=1.05; ctx.strokeStyle='#a1b3eb'; ctx.stroke(number); ctx.restore();
  ctx.fillStyle = '#090e18';
  ctx.fillRect(577.5,43.5,304,21); ctx.fillRect(677.5,1014,232.5,22.5);
  ctx.font = 'bold 10.5px Consolas, monospace'; ctx.fillStyle = '#ffef61';
  ctx.fillText('THE FOUNDATION // CRETACEOUS ARCHIVE // 05', 588, 57);
  ctx.font = 'bold 10.2px Consolas, monospace'; ctx.fillStyle = '#63c8e8';
  ctx.fillText('SINGULARITY LOCK // ORIGIN_05 // ∞', 684, 1028);
}
