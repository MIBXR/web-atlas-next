const ribbonCapture = { x: 100, y: 432, width: 1312, height: 600 };

const createRibbon = (backCanvas, frontCanvas) => {
  const tau = 2 * Math.PI;
  const count = 480;
  const lens = 1180;
  const centerX = 960;
  const centerY = 540;
  // Projected position, camera depth, half-width and roll at each station.
  const stations = [
    [200, 605, 145, 54, -.26], [212, 487, 86, 49, -.6],
    [344, 388, 8, 45, -.88], [537, 352, -102, 36, -.74],
    [690, 407, -216, 33, -.34], [841, 503, -282, 42, .09],
    [998, 535, -287, 53, .44], [1146, 490, -261, 56, .64],
    [1296, 404, -203, 61, .32], [1482, 354, -96, 62, -.36],
    [1627, 388, -17, 58, -.89], [1676, 498, 42, 53, -1.02],
    [1638, 617, 91, 47, -.67], [1496, 692, 133, 51, -.14],
    [1328, 697, 156, 52, .31], [1194, 732, 178, 54, .48],
    [1059, 829, 222, 62, .26], [907, 921, 266, 73, -.03],
    [735, 905, 289, 75, -.25], [570, 839, 286, 65, -.39],
    [432, 776, 252, 60, -.24], [288, 707, 207, 57, .18],
  ].map(([x, y, z, width, roll]) => [
    (x - centerX) * (1 - z / lens), (y - centerY) * (1 - z / lens), z, width, roll,
  ]);

  const wrap = value => value - Math.floor(value);
  function ease(a, b, value) {
    const t = Math.max(0, Math.min(1, (value - a) / (b - a)));
    return t ** 3 * (10 + t * (-15 + 6 * t));
  }

  function spline(u) {
    const s = wrap(u) * stations.length;
    const i = Math.floor(s);
    const t = s - i;
    const n = stations.length;
    const a = stations[(i + n - 1) % n], b = stations[i];
    const c = stations[(i + 1) % n], d = stations[(i + 2) % n];
    const w0 = (1 - t) ** 3, w1 = 4 - 6 * t * t + 3 * t ** 3;
    const w2 = 1 + 3 * t + 3 * t * t - 3 * t ** 3, w3 = t ** 3;
    return b.map((v, k) => (w0 * a[k] + w1 * v + w2 * c[k] + w3 * d[k]) / 6);
  }

  // Both truss tiers and the optical skin use the same spatial frame.
  function section(u) {
    const [x, y, z, width, roll] = spline(u);
    const a = spline(u - .0001), b = spline(u + .0001);
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    const xy = Math.hypot(dx, dy), length = Math.hypot(xy, dz);
    const nx = -dy / xy, ny = dx / xy;
    const bx = -dx * dz / (xy * length), by = -dy * dz / (xy * length), bz = xy / length;
    const c = Math.cos(roll), s = Math.sin(roll);
    return {
      x, y, z, width, scale: lens / (lens - z),
      sideX: nx * c + bx * s, sideY: ny * c + by * s, sideZ: bz * s,
      upX: bx * c - nx * s, upY: by * c - ny * s, upZ: bz * c,
    };
  }

  function project(s, v, depth = 0) {
    const across = v * s.width;
    const height = (1 - v * v) * 24 + depth;
    const scale = lens / (lens - (s.z + s.sideZ * across + s.upZ * height));
    return [
      centerX + (s.x + s.sideX * across + s.upX * height) * scale,
      centerY + (s.y + s.sideY * across + s.upY * height) * scale,
    ];
  }

  const sections = Array.from({ length: count + 1 }, (_, i) => section(i / count));
  const lengths = [0];
  let totalLength = 0;
  for (let i = 1; i <= count; i++) {
    const a = sections[i - 1], b = sections[i];
    totalLength += Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
    lengths.push(totalLength);
  }

  function atDistance(distance) {
    const target = wrap(distance) * totalLength;
    let low = 0, high = count;
    while (high - low > 1) {
      const middle = (high + low) >> 1;
      if (lengths[middle] > target) high = middle;
      else low = middle;
    }
    return (low + (target - lengths[low]) / (lengths[high] - lengths[low])) / count;
  }

  const waterStart = .621, waterFull = .714, waterRelease = .987, waterEnd = 1.077;
  function water(u) {
    u = .55 + wrap(u - .55);
    return ease(waterStart, waterFull, u) * (1 - ease(waterRelease, waterEnd, u));
  }

  const railAlpha = u => 1 - water(u);
  const back = backCanvas.getContext('2d');
  const front = frontCanvas.getContext('2d');
  const trussCanvas = document.createElement('canvas');
  trussCanvas.width = backCanvas.width;
  trussCanvas.height = backCanvas.height;
  const truss = trussCanvas.getContext('2d');

  function line(ctx, path, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(path);
  }

  function segment(path, a, b) {
    path.moveTo(...a);
    path.lineTo(...b);
  }

  const rails = [
    [-.93, -39, '#466EAB', 1.6], [0, -51, '#315FA5', 1.2], [.93, -39, '#446FB7', 1.6],
    [-1, 0, '#21467D', 2.8], [-.56, 1, '#3866A5', 1.6], [-.37, 3, '#204B89', 2],
    [0, 2, '#6090C6', 1.05], [.35, 3, '#204B89', 2], [.55, 1, '#3866A5', 1.6],
    [1, 0, '#21467D', 2.8],
  ];

  function paintTruss() {
    const spans = [
      [waterRelease, waterEnd, -1],
      [waterEnd, waterStart + 1, 0],
      [waterStart + 1, waterFull + 1, 1],
    ];
    const point = (u, v, z) => project(section(u), v, z);
    function fade(color, a, b, direction) {
      if (!direction) return color;
      const gradient = truss.createLinearGradient(...a, ...b);
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const opacity = ease(0, 1, direction < 0 ? t : 1 - t);
        gradient.addColorStop(t, color + Math.round(opacity * 255).toString(16).padStart(2, '0'));
      }
      return gradient;
    }

    truss.lineJoin = 'round';
    for (const [start, end, direction] of spans) {
      const steps = Math.ceil((end - start) * count);
      const surface = Array.from({ length: steps + 1 }, (_, i) => section(start + (end - start) * i / steps));
      for (const [left, right] of [[-.58, -.29], [.28, .57]]) {
        const outer = surface.map(s => project(s, left, 2));
        const inner = surface.map(s => project(s, right, 2));
        const panel = new Path2D();
        panel.moveTo(...outer[0]);
        outer.slice(1).forEach(p => panel.lineTo(...p));
        inner.reverse().forEach(p => panel.lineTo(...p));
        panel.closePath();
        const across = (left + right) / 2;
        truss.globalAlpha = .13;
        truss.fillStyle = fade('#7FA8DA', point(start, across, 2), point(end, across, 2), direction);
        truss.fill(panel);
      }
      for (const [v, depth, color, width] of rails) {
        const points = surface.map(s => project(s, v, depth));
        const a = points[0], b = points.at(-1);
        const path = new Path2D();
        path.moveTo(...a);
        for (let i = 1; i <= steps; i++) path.lineTo(...points[i]);
        truss.globalAlpha = depth < 0 ? .63 : .9;
        if (width >= 2) line(truss, path, fade('#A7CBEE', a, b, direction), width + 2.5);
        line(truss, path, fade(color, a, b, direction), width);
      }
    }

    const ribCount = 82;
    for (let i = 0; i < ribCount; i++) {
      const u = atDistance(i / ribCount), nextU = atDistance((i + 1) / ribCount);
      const opacity = railAlpha(u);
      if (opacity < .003) continue;
      const s = section(u), next = section(nextU);
      const main = i % 5 === 1;
      const strength = opacity * Math.min(1, .76 * s.scale);
      const a = project(s, -1), b = project(s, 1);
      const c = project(s, .93, -39), d = project(s, -.93, -39);

      const cage = new Path2D();
      cage.moveTo(...a);
      cage.lineTo(...d);
      cage.quadraticCurveTo(...project(s, 0, -66), ...c);
      cage.lineTo(...b);
      truss.globalAlpha = strength * (main ? .87 : .51);
      line(truss, cage, '#204B89', main ? 1.9 : 1.1);

      const brace = new Path2D();
      const side = i % 2 ? -.93 : .93;
      segment(brace, project(s, side, -39), project(next, side));
      if (main) segment(brace, project(s, -side, -39), project(next, -side));
      truss.globalAlpha *= railAlpha(nextU);
      line(truss, brace, '#2F5A94', 1);

      const cap = new Path2D();
      cap.moveTo(...a);
      cap.quadraticCurveTo(...project(s, 0, 23), ...b);
      truss.globalAlpha = strength * (main ? .84 : .44);
      line(truss, cap, main ? '#1C417E' : '#315D9E', main ? 2.4 : 1);
      if (!main) continue;

      for (const v of [-.94, -.46, .45, .94]) {
        const socket = new Path2D();
        segment(socket, project(s, v, -9), project(s, v, 9));
        line(truss, socket, '#31578C', 1.75);
        const node = new Path2D();
        node.arc(...project(s, v), 2.15 * s.scale, 0, tau);
        truss.fillStyle = '#E2F3FF';
        truss.fill(node);
        line(truss, node, '#2E5998', 1);
      }
    }
    truss.globalAlpha = 1;
  }

  paintTruss();

  function drawWire(progress) {
    back.clearRect(0, 0, backCanvas.width, backCanvas.height);
    back.drawImage(trussCanvas, 0, 0);
    back.lineCap = 'round';
    for (const [offset, direction, lane] of [[.15, 1, -.46], [.36, -1, .45], [.71, 1, -.46]]) {
      const head = offset + direction * progress;
      for (let i = 0; i < 27; i++) {
        const distance = head - direction * i * .00145;
        const u = atDistance(distance);
        const opacity = railAlpha(u) * (1 - i / 27) ** 1.8;
        if (opacity < .008) continue;
        const s = section(u);
        const next = section(atDistance(distance - direction * .00155));
        const beam = new Path2D();
        segment(beam, project(s, lane, 4), project(next, lane, 4));
        segment(beam, project(s, lane * .77, 10), project(next, lane * .77, 10));
        back.globalAlpha = opacity * .36;
        line(back, beam, '#5292E7', 7.4 * s.scale);
        back.globalAlpha = opacity;
        line(back, beam, '#225DA7', 3 * s.scale);
        line(back, beam, '#E9F7FF', 1.35 * s.scale);
      }
    }
    back.globalAlpha = 1;
  }

  const first = Math.floor(waterStart * count), last = Math.ceil(waterEnd * count);
  const skin = document.createElement('canvas');
  skin.width = ribbonCapture.width;
  skin.height = ribbonCapture.height;
  const gl = skin.getContext('webgl2', { antialias: false, depth: false, stencil: false });
  const renderSkin = gl && createWaterRenderer(gl);

  function createWaterRenderer(gl) {
    const vertex = `#version 300 es
      in vec2 point;
      in vec2 coordinate;
      in vec3 optics;
      uniform vec4 bounds;
      out vec2 uv;
      out vec2 screen;
      out vec3 profile;
      void main() {
        uv = coordinate;
        screen = point;
        profile = optics;
        gl_Position = vec4((point - bounds.xy) / bounds.zw * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
      }`;
    const fragment = `#version 300 es
      precision highp float;
      uniform sampler2D backdrop;
      uniform vec4 bounds;
      uniform float phase;
      in vec2 uv;
      in vec2 screen;
      in vec3 profile;
      out vec4 color;

      float bell(float x) { return exp(-x*x); }

      void main() {
        float u = uv.x * 6.28318530718;
        float v = uv.y;
        float water = profile.z;
        vec2 normal = normalize(profile.xy);
        vec2 tangent = vec2(normal.y, -normal.x);
        float shear = .075*sin(6.*u - 2.*phase + 2.1*v)
          + .032*sin(13.*u - 3.*phase - 4.*v);
        float flow = v + shear * (1. - v*v);
        float strata = sin(26.*flow + 1.4*sin(9.*u - phase)) + .44*sin(47.*flow + 7.*u - 2.*phase);
        float fold = bell((flow + .34) / .25);
        float returnFold = bell((flow - .41) / .19);
        float swell = sin(11.*u - 2.*phase + 6.*flow);
        // The convex section bends rays in opposite directions at its shoulders.
        float edge = 1. - abs(v);
        float slope = (flow - .06) * (1.1 + .26*fold) + .15*swell + .048*strata;
        float ray = clamp(slope, -1.2, 1.2) * (11. + 7.*fold);
        vec2 delta = water * smoothstep(0., .17, edge)
          * (ray*normal + (3.7*swell + 1.15*strata)*tangent);
        vec2 samplePos = (screen + delta - bounds.xy) / bounds.zw;
        vec2 stretch = (1.6 + 1.9*abs(slope)) * tangent / bounds.zw;
        vec4 scene = .68*texture(backdrop, samplePos)
          + .16*texture(backdrop, samplePos + stretch) + .16*texture(backdrop, samplePos - stretch);

        float rim = pow(abs(v), 6.);
        float reflection = .48 + .34*sin(5.*u - phase + 2.*v) + .18*swell;
        float crest = bell((flow + .67 + .045*swell) / .036);
        float undercurrent = bell((flow - .51 + .042*swell) / .052);
        float fibers = 62.*flow + 1.7*sin(8.*u - phase + 3.*flow)
          + .9*sin(17.*u - 3.*phase + 8.*flow);
        float current = smoothstep(-.65, .8, sin(14.*u + 8.*flow - 3.*phase));
        float thread = pow(.5 + .5*sin(fibers), 10.) * (.22 + .78*current);
        float trench = pow(.5 + .5*cos(fibers + .4), 16.) * current;
        float whiteRim = bell((edge - .028) / .013) * (.48 + .52*reflection);
        float blueRim = bell((edge - .066) / .021) * (.62 + .38*reflection);
        float shine = .22*crest + .17*undercurrent + .20*thread + .69*whiteRim;
        float absorption = .04 + .19*fold + .17*returnFold + .11*rim + .24*blueRim + .1*trench;
        vec3 ice = vec3(.88, .95, 1.);
        vec3 blue = mix(vec3(.13,.29,.52), vec3(.37,.65,.91), .4 + .46*reflection);
        float opacity = min(.97, absorption + shine);
        vec3 coating = mix(blue, ice, shine / (absorption + shine)) * opacity;

        // The two main conduits continue as denser folds through each material transition.
        float join = 4.*water*(1.-water);
        float conduit = bell((v + .46) / .046) + bell((v - .45) / .046);
        float joiningInk = join * (.16*conduit + .23*blueRim);
        coating = mix(coating, vec3(.13,.3,.53), joiningInk);
        opacity = mix(opacity, 1., joiningInk);
        float mask = water * smoothstep(0., max(.015, 1.15*fwidth(v)), edge);
        color = mask * vec4(scene.rgb*(1.-opacity) + coating, scene.a*(1.-opacity) + opacity);
      }`;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);

    const columns = 10;
    const vertices = [], indices = [];
    for (let i = first; i <= last; i++) {
      const u = i / count;
      const s = sections[i % count];
      const a = project(s, -1), b = project(s, 1);
      const nx = b[0] - a[0], ny = b[1] - a[1];
      for (let j = 0; j <= columns; j++) {
        const v = 2 * j / columns - 1;
        vertices.push(...project(s, v), u, v, nx, ny, water(u));
        if (i === last || j === columns) continue;
        const k = (i - first) * (columns + 1) + j;
        const next = k + columns + 1;
        indices.push(k, next, k + 1, k + 1, next, next + 1);
      }
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
    for (const [name, size, offset] of [['point', 2, 0], ['coordinate', 2, 8], ['optics', 3, 16]]) {
      const attribute = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(attribute);
      gl.vertexAttribPointer(attribute, size, gl.FLOAT, false, 28, offset);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    gl.uniform4f(gl.getUniformLocation(program, 'bounds'), ribbonCapture.x, ribbonCapture.y, skin.width, skin.height);
    const phaseUniform = gl.getUniformLocation(program, 'phase');

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

    return (progress, backdrop) => {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, backdrop);
      gl.uniform1f(phaseUniform, tau * progress);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      front.drawImage(skin, ribbonCapture.x, ribbonCapture.y);
    };
  }

  if (!renderSkin) {
    const still = skin.getContext('2d');
    still.translate(-ribbonCapture.x, -ribbonCapture.y);
    for (let i = first; i < last; i++) {
      const a = sections[i % count], b = sections[(i + 1) % count];
      still.globalAlpha = water((i + .5) / count);
      const near = project(a, -1), far = project(a, 1);
      const tint = still.createLinearGradient(...near, ...far);
      tint.addColorStop(0, '#B9DEFFAF');
      tint.addColorStop(.19, '#275F9B40');
      tint.addColorStop(.48, '#D7ECFF38');
      tint.addColorStop(.83, '#25558C66');
      tint.addColorStop(1, '#E0F4FFDA');
      still.beginPath();
      still.moveTo(...near);
      still.lineTo(...project(b, -1));
      still.lineTo(...project(b, 1));
      still.lineTo(...far);
      still.fillStyle = tint;
      still.fill();
    }
  }

  function drawWater(progress, backdrop) {
    front.clearRect(0, 0, frontCanvas.width, frontCanvas.height);
    if (renderSkin) renderSkin(progress, backdrop);
    else front.drawImage(skin, ribbonCapture.x, ribbonCapture.y);
    front.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const t = wrap(progress * (i % 4 === 0 ? 2 : 1) + i * .618034);
      const u = .707 + t * .345;
      const side = .78 * Math.sin(i * 2.39996);
      const path = new Path2D();
      const ends = [];
      for (let j = 0; j <= 12; j++) {
        const along = u - j * .00165;
        const curl = .082 * Math.sin(tau * (9 * along - 2 * progress) + i);
        const point = project(section(along), side + curl);
        if (j === 0) path.moveTo(...point);
        else path.lineTo(...point);
        if (j === 0 || j === 12) ends.push(...point);
      }
      const streak = front.createLinearGradient(...ends);
      streak.addColorStop(0, '#E9F8FF00');
      streak.addColorStop(.24, '#EDF8FF');
      streak.addColorStop(.55, '#92B9E4B0');
      streak.addColorStop(1, '#729FD300');
      front.globalAlpha = water(u) * Math.sin(Math.PI * t) ** 2 * .86;
      line(front, path, streak, i % 4 ? 1.7 : 2.65);
    }

    for (let i = 0; i < 46; i++) {
      const t = wrap(progress * (i % 7 === 0 ? 2 : 1) + i * .618034);
      const u = .72 + t * .333;
      const v = .79 * Math.sin(i * 2.39996) + .13 * Math.sin(tau * (2 * t - progress) + i);
      const [x, y] = project(section(u), v, 10 * t);
      const r = (.6 + .18 * (i % 9)) * (.8 + .5 * t);
      front.globalAlpha = .65 * water(u) * Math.sin(Math.PI * t) ** 2;
      const bubble = new Path2D();
      bubble.ellipse(x, y, r, r * .83, -.4, 0, tau);
      front.fillStyle = '#DAEEFF96';
      front.fill(bubble);
      line(front, bubble, '#3F72A8', .65);
      const glint = new Path2D();
      glint.arc(x, y, .78 * r, 3.5, 5.1);
      line(front, glint, '#F6FBFF', .8);
    }
    front.globalAlpha = 1;
  }

  return { drawWire, drawWater };
};
