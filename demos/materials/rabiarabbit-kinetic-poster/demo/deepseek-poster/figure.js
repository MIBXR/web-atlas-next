function createFigure(canvas, image) {
  const gl = location.protocol === 'file:' ? null : canvas.getContext('webgl', {
    alpha: true, antialias: false, depth: false, preserveDrawingBuffer: true
  });
  const columns = gl ? 46 : 20;
  const rows = gl ? 42 : 19;
  const stride = columns + 1;
  const count = stride * (rows + 1);
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  const stepX = width / columns;
  const stepY = height / rows;
  const positions = new Float32Array((count + 1) * 2);
  const uv = new Float32Array(count * 2);
  const indices = new Uint16Array(columns * rows * 6);

  // Each region has its own amplitude and phase, with zero slope at its boundary.
  const regions = [
    [254, 389, 445, 276, 21, 30, -0.65],
    [460, 271, 248, 206, 9, 15, 0.55],
    [1222, 548, 313, 330, -19, 32, 1.75],
    [1114, 226, 258, 210, 4, 8, 0.48],
    [954, 377, 137, 135, 4, -7, 1.93],
    [633, 412, 128, 122, -4, 6, -1.31],
    [348, 569, 308, 153, 8, -10, -0.93],
    [135, 740, 495, 312, -15, 24, -0.86],
    [850, 830, 236, 279, 11, 15, 1.36],
    [847, 1050, 420, 302, 21, -17, 2.5],
    [154, 999, 309, 169, 22, 14, 0.82],
    [229, 1138, 194, 267, -19, 17, -0.58]
  ];

  function vertex(x, y) {
    const headDistance = ((x - 740) / 221) ** 2 + ((y - 202) / 191) ** 2;
    const fade = Math.max(0, Math.min(1, (headDistance - 1) / 0.8));
    const flexible = fade * fade * (3 - 2 * fade);
    let xs = 0, xc = 0, ys = 0, yc = 0;
    for (const [cx, cy, rx, ry, dx, dy, delay] of regions) {
      const nx = (x - cx) / rx;
      const ny = (y - cy) / ry;
      const weight = Math.max(0, 1 - nx * nx - ny * ny) ** 2 * flexible;
      const phase = delay + 0.5 * nx - 0.3 * ny;
      xs += weight * dx * Math.cos(phase);
      xc += weight * dx * Math.sin(phase);
      ys += weight * dy * Math.cos(phase + 0.85);
      yc += weight * dy * Math.sin(phase + 0.85);
    }
    return {x, y, xs, xc, ys, yc};
  }

  const vertices = [];
  let face = 0;
  for (let row = 0; row <= rows; row++) {
    for (let col = 0; col <= columns; col++) {
      const i = row * stride + col;
      vertices.push(vertex(col * stepX - 32, row * stepY - 32));
      uv[i * 2] = col / columns;
      uv[i * 2 + 1] = row / rows;
      if (row < rows && col < columns) {
        indices.set([i, i + 1, i + stride, i + stride + 1, i + stride, i + 1], face);
        face += 6;
      }
    }
  }
  vertices.push(vertex(1114, 219));

  function webglDraw() {
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, `
        attribute vec2 position, uv;
        varying vec2 tex;
        void main() {
          tex = uv;
          vec2 clip = position / vec2(960.0, -540.0) + vec2(-1.0, 1.0);
          gl_Position = vec4(clip, 0.0, 1.0);
        }`],
      [gl.FRAGMENT_SHADER, `
        precision mediump float;
        uniform sampler2D art;
        varying vec2 tex;
        void main() {
          gl_FragColor = texture2D(art, tex);
        }`]
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    function attribute(name, data, usage) {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, data, usage);
      const slot = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot, 2, gl.FLOAT, false, 0, 0);
    }
    attribute('uv', uv, gl.STATIC_DRAW);
    attribute('position', positions, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    return (showBitmap) => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (!showBitmap) return;
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, positions);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    };
  }

  function canvasDraw() {
    const ctx = canvas.getContext('2d');
    return (showBitmap) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!showBitmap) return;
      // Complementary coverage adds back to one along shared triangle edges.
      ctx.globalCompositeOperation = 'lighter';
      for (let f = 0; f < indices.length; f += 3) {
        const a = indices[f], b = indices[f + 1], c = indices[f + 2];
        const x = (a % stride) * stepX, y = Math.floor(a / stride) * stepY;
        const sx = b > a ? stepX : -stepX, sy = c > a ? stepY : -stepY;
        const ax = positions[2 * a], ay = positions[2 * a + 1];
        const xx = (positions[2 * b] - ax) / sx, xy = (positions[2 * b + 1] - ay) / sx;
        const yx = (positions[2 * c] - ax) / sy, yy = (positions[2 * c + 1] - ay) / sy;
        ctx.save();
        ctx.setTransform(xx, xy, yx, yy, ax, ay);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(sx, 0);
        ctx.lineTo(0, sy);
        ctx.closePath();
        ctx.clip();
        const left = Math.min(0, sx) - 2, top = Math.min(0, sy) - 2;
        ctx.drawImage(image, x + left, y + top, stepX + 4, stepY + 4, left, top, stepX + 4, stepY + 4);
        ctx.restore();
      }
    };
  }

  let mesh;

  function drawMesh(visible) {
    if (!mesh && visible) {
      const overlay = document.createElement('canvas');
      overlay.width = canvas.width;
      overlay.height = canvas.height;
      overlay.setAttribute('aria-hidden', 'true');
      canvas.after(overlay);
      mesh = overlay.getContext('2d');
    }
    if (!mesh) return;
    mesh.clearRect(0, 0, canvas.width, canvas.height);
    if (!visible) return;
    mesh.strokeStyle = '#4D6BFEB8';
    mesh.lineWidth = 0.9;
    mesh.beginPath();
    for (let f = 0; f < indices.length; f += 3) {
      const a = indices[f] * 2, b = indices[f + 1] * 2, c = indices[f + 2] * 2;
      mesh.moveTo(positions[a], positions[a + 1]);
      mesh.lineTo(positions[b], positions[b + 1]);
      mesh.lineTo(positions[c], positions[c + 1]);
      mesh.closePath();
    }
    mesh.stroke();
  }

  const paint = gl ? webglDraw() : canvasDraw();
  return function drawFigure(phase, showMesh = false, showBitmap = true) {
    const sin = Math.sin(phase), cos = Math.cos(phase);
    const lean = 0.012 * Math.sin(phase - 0.24);
    const scale = 0.63;
    const turnX = scale * Math.cos(lean), turnY = scale * Math.sin(lean);
    const pivotX = 220 + 692 * scale + 4 * Math.cos(phase - 0.3);
    const pivotY = 159 + 545 * scale + 8 * Math.sin(phase + 0.18);
    for (let i = 0; i < vertices.length; i++) {
      const v = vertices[i];
      const dx = v.x - 692 + v.xs * sin + v.xc * cos;
      const dy = v.y - 545 + v.ys * sin + v.yc * cos;
      positions[i * 2] = pivotX + dx * turnX - dy * turnY;
      positions[i * 2 + 1] = pivotY + dx * turnY + dy * turnX;
    }
    paint(showBitmap);
    drawMesh(showBitmap && showMesh);
    return {x: positions[count * 2], y: positions[count * 2 + 1] - 31, canvas};
  };
}

function drawSonarLight(ctx, {x, y, canvas}, phase, showCharacter) {
  const turn = Math.PI * 2;
  const cycle = (phase % turn) / turn;
  const beat = 0.5 + 0.5 * Math.cos(3 * phase);
  if (showCharacter) {
    const left = Math.floor(x) - 123;
    const top = Math.floor(y) - 6;
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, 174, 156);
    ctx.clip();
    ctx.drawImage(canvas, left, top, 174, 156, left, top, 174, 156);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.globalAlpha = 0.53;
    ctx.drawImage(canvas, left, top, 174, 156, left - 3, top + 4, 174, 156);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-in';
    const spill = ctx.createRadialGradient(x - 6, y + 30, 3, x - 20, y + 40, 105);
    spill.addColorStop(0, '#DCEBFF');
    spill.addColorStop(0.4, `rgba(127,168,255,${0.72 + 0.2 * beat})`);
    spill.addColorStop(1, '#4D6BFE00');
    ctx.fillStyle = spill;
    ctx.fillRect(left, top, 174, 156);
    ctx.restore();
  }

  const dx = 1342 - x;
  const dy = 209 - y;
  const distance = Math.hypot(dx, dy);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(dy, dx));
  ctx.strokeStyle = '#2347C8';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([27, 3, 2, 3]);
  ctx.beginPath();
  ctx.moveTo(40, 0);
  ctx.lineTo(distance, 0);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const at = 42 + (distance - 42) * i / 40;
    const major = i % 5 === 0;
    ctx.moveTo(at, major ? -2 : 1);
    ctx.lineTo(at, major ? 8 : 3.5);
  }
  ctx.lineWidth = 0.85;
  ctx.stroke();
  ctx.fillStyle = '#4D6BFE';
  ctx.fillRect(distance - 3, -3, 6, 6);
  const label = 'SONAR_LOCK [671B_MOE] -> [37B ACTIVE]';
  ctx.font = 'bold 14px Consolas, "Courier New", monospace';
  ctx.fillStyle = '#DCEBFFED';
  ctx.fillRect(62, -21, ctx.measureText(label).width + 12, 19);
  ctx.fillStyle = '#112454';
  ctx.fillText(label, 68, -7);
  ctx.restore();

  ctx.save();
  ctx.translate(x, y);
  const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 39 + 4 * beat);
  glow.addColorStop(0, '#DCEBFF');
  glow.addColorStop(0.14, '#7FA8FFF5');
  glow.addColorStop(0.33, '#4D6BFEAA');
  glow.addColorStop(0.65, '#4D6BFE32');
  glow.addColorStop(1, '#2347C800');
  ctx.fillStyle = glow;
  ctx.fillRect(-44, -44, 88, 88);

  const rippleInk = ctx.createLinearGradient(-36, -14, 32, 18);
  rippleInk.addColorStop(0, '#112454');
  rippleInk.addColorStop(0.43, '#4D6BFE');
  rippleInk.addColorStop(0.62, '#7FA8FF');
  rippleInk.addColorStop(1, '#2347C8');
  ctx.strokeStyle = rippleInk;
  for (let i = 0; i < 3; i++) {
    const age = (cycle + i / 3 + 0.12) % 1;
    ctx.globalAlpha = Math.min(1, age * 18) * (1 - age);
    ctx.lineWidth = 1.9 - 0.8 * age;
    ctx.beginPath();
    ctx.arc(0, 0, 8 + 38 * age, 0, turn);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(0, 0, 4.2 + beat * 1.1, 0, turn);
  ctx.fillStyle = '#DCEBFF';
  ctx.fill();
  ctx.strokeStyle = '#4D6BFE';
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.restore();
}
