async function initCharacter(canvas, mesh) {
  const image = new Image();
  image.src = "assets/gemini-float.png";
  await image.decode();

  const height = 804;
  const width = height * image.naturalWidth / image.naturalHeight;
  const left = 124;
  const top = 184;
  const palm = [380 / 1254, 65 / 1254];
  const face = [.545, .163, .100, .088];
  // Source-space ellipses, horizontal/vertical travel in poster pixels, phase lag.
  const zones = [
    [.255, .435, .22, .22, 13, -10, .35],   // Left and right curls
    [.854, .348, .26, .23, -12, 16, 2.20],
    [.560, .797, .17, .23, 19, 15, 1.45],   // Plume
    [.107, .683, .23, .23, -16, 12, 3.90],  // Long robe streamers
    [.858, .771, .23, .22, 10, 18, 1.00],
    [.221, .338, .14, .21, -8, 13, 4.10],   // Bell sleeves
    [.736, .593, .15, .19, 9, 12, 2.90],
    [.157, .934, .14, .29, 13, -7, .80],    // Shoes and legs
    [.357, .796, .12, .22, -10, 7, 2.60],
    [.845, .505, .13, .11, 5, 6, 2.30],
    [palm[0], palm[1], .14, .12, 5, 7, 1.80],
  ];

  function node(u, v) {
    const faceRadius = Math.hypot((u - face[0]) / face[2], (v - face[1]) / face[3]);
    const faceBlend = Math.min(1, Math.max(0, (faceRadius - 1) * 2));
    const freedom = faceBlend * faceBlend * (3 - 2 * faceBlend);
    const point = { u, v, x: 0, y: 0, sinX: 0, cosX: 0, sinY: 0, cosY: 0 };
    for (const [cx, cy, rx, ry, dx, dy, lag] of zones) {
      const radius = ((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2;
      const weight = Math.max(0, 1 - radius) ** 2 * freedom;
      point.sinX += weight * dx * Math.cos(lag);
      point.cosX += weight * dx * Math.sin(lag);
      point.sinY += weight * dy * Math.cos(lag + .55);
      point.cosY += weight * dy * Math.sin(lag + .55);
    }
    return point;
  }

  const gl = location.protocol !== "file:" && canvas.getContext("webgl2", {
    alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true,
  });
  const columns = gl ? 48 : 25;
  const rows = gl ? 50 : 28;
  const points = [];
  const triangles = [];
  for (let row = 0; row <= rows; row++) {
    for (let col = 0; col <= columns; col++) {
      points.push(node(col / columns, row / rows));
      if (row === rows || col === columns) continue;
      const index = row * (columns + 1) + col;
      const below = index + columns + 1;
      triangles.push(index, index + 1, below, below + 1, below, index + 1);
    }
  }
  const hand = node(...palm);
  const draw = gl ? texturedMesh(gl, image, points, triangles) :
    canvasMesh(canvas.getContext("2d"), image, points, triangles);

  return function renderCharacter(phase, { layers: { character, handStar }, showMesh }) {
    const sine = Math.sin(phase);
    const cosine = Math.cos(phase);
    const angle = .010 * Math.sin(phase - .5);
    const tiltX = Math.cos(angle);
    const tiltY = Math.sin(angle);
    const midX = left + width / 2 + 2 * Math.sin(phase + .8);
    const midY = top + height / 2 + 8 * sine;
    function pose(point) {
      const x = (point.u - .5) * width + sine * point.sinX + cosine * point.cosX;
      const y = (point.v - .5) * height + sine * point.sinY + cosine * point.cosY;
      point.x = midX + tiltX * x - tiltY * y;
      point.y = midY + tiltY * x + tiltX * y;
    }
    if (character || showMesh) points.forEach(pose);
    pose(hand);
    const star = { x: hand.x - 8, y: hand.y - 49 + Math.sin(phase + .4) * 3 };
    draw(handStar ? star : undefined, character);
    if (showMesh) {
      mesh.save();
      mesh.strokeStyle = 'rgba(88, 184, 255, 0.68)';
      mesh.lineWidth = 1;
      mesh.beginPath();
      for (let i = 0; i < triangles.length; i += 3) {
        const a = points[triangles[i]], b = points[triangles[i + 1]], c = points[triangles[i + 2]];
        mesh.moveTo(a.x, a.y);
        mesh.lineTo(b.x, b.y);
        mesh.lineTo(c.x, c.y);
        mesh.closePath();
      }
      mesh.stroke();
      mesh.restore();
    }
    return star;
  };
}

function texturedMesh(gl, image, points, triangles) {
  function shader(type, source) {
    const result = gl.createShader(type);
    gl.shaderSource(result, source);
    gl.compileShader(result);
    if (!gl.getShaderParameter(result, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(result));
    return result;
  }
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, `#version 300 es
    in vec4 vertex;
    out vec2 uv;
    void main() {
      gl_Position = vec4(vertex.x / 960.0 - 1.0, 1.0 - vertex.y / 540.0, 0, 1);
      uv = vertex.zw;
    }`));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `#version 300 es
    precision highp float;
    uniform sampler2D art;
    uniform vec2 star;
    in vec2 uv;
    out vec4 color;
    void main() {
      color = texture(art, uv);
      vec2 ray = vec2(gl_FragCoord.x, 1080.0 - gl_FragCoord.y) - star;
      float contact = 1.0 - smoothstep(16., 130., length(ray));
      float scatter = 1.0 - smoothstep(0., 312., length(ray * vec2(.84, 1.15)));
      color.rgb = mix(color.rgb, vec3(.50,.69,1.) * color.a, scatter * .24);
      color.rgb = mix(color.rgb, vec3(.90,.93,1.) * color.a, contact * .58);
    }`));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const starUniform = gl.getUniformLocation(program, "star");
  const vertex = gl.getAttribLocation(program, "vertex");
  const data = new Float32Array(points.length * 4);
  points.forEach((point, index) => {
    data[index * 4 + 2] = point.u;
    data[index * 4 + 3] = point.v;
  });
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(vertex);
  gl.vertexAttribPointer(vertex, 4, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(triangles), gl.STATIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.generateMipmap(gl.TEXTURE_2D);
  return (star, visible) => {
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (!visible) return;
    points.forEach((point, index) => {
      data[index * 4] = point.x;
      data[index * 4 + 1] = point.y;
    });
    gl.uniform2f(starUniform, star?.x ?? -1920, star?.y ?? -1080);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
    gl.drawElements(gl.TRIANGLES, triangles.length, gl.UNSIGNED_SHORT, 0);
  };
}

function canvasMesh(ctx, image, points, triangles) {
  // Each triangle has a horizontal and a vertical texture edge at its first vertex.
  const patches = [];
  for (let i = 0; i < triangles.length; i += 3) {
    const a = points[triangles[i]], b = points[triangles[i + 1]], c = points[triangles[i + 2]];
    const x = a.u * image.width, y = a.v * image.height;
    const w = (b.u - a.u) * image.width, h = (c.v - a.v) * image.height;
    const padX = Math.sign(w) * 1.7, padY = Math.sign(h) * 1.7;
    const clip = new Path2D();
    clip.moveTo(x - padX, y - padY);
    clip.lineTo(x + w + 3 * padX, y - padY);
    clip.lineTo(x - padX, y + h + 3 * padY);
    clip.closePath();
    patches.push({ a, b, c, x, y, w, h, clip, sx: Math.min(x, x + w) - 6, sy: Math.min(y, y + h) - 6 });
  }
  return (star, visible) => {
    ctx.clearRect(0, 0, 1920, 1080);
    if (!visible) return;
    for (const { a, b, c, x, y, w, h, clip, sx, sy } of patches) {
      const xx = (b.x - a.x) / w, xy = (b.y - a.y) / w;
      const yx = (c.x - a.x) / h, yy = (c.y - a.y) / h;
      ctx.save();
      ctx.setTransform(xx, xy, yx, yy, a.x - xx*x - yx*y, a.y - xy*x - yy*y);
      ctx.clip(clip);
      const sw = Math.abs(w) + 12, sh = Math.abs(h) + 12;
      ctx.drawImage(image, sx, sy, sw, sh, sx, sy, sw, sh);
      ctx.restore();
    }
    if (!star) return;
    const light = ctx.createRadialGradient(star.x, star.y, 15, star.x, star.y, 312);
    light.addColorStop(0, "rgba(230,238,255,.60)");
    light.addColorStop(.18, "rgba(209,221,255,.42)");
    light.addColorStop(.42, "rgba(128,176,255,.18)");
    light.addColorStop(1, "rgba(128,176,255,0)");
    ctx.save();
    ctx.globalCompositeOperation = "source-atop";
    ctx.fillStyle = light;
    ctx.fillRect(star.x - 312, star.y - 312, 624, 624);
    ctx.restore();
  };
}
