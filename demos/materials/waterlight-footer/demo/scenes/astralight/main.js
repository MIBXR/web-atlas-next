(() => {
  const canvas = document.querySelector('canvas');
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
  const header = `#version 300 es
    precision highp float;
    precision highp int;
  `;
  const geometry = `
    vec2 corner() {
      return vec2(gl_VertexID&1, gl_VertexID>>1)*2.-1.;
    }
    uniform float spanScale;
    vec4 project(vec2 p) {
      vec2 ndc = p*vec2(1./360.,-1./450.)+vec2(-1.,1.);
      return vec4(ndc.x*spanScale,ndc.y,0.,1.);
    }
  `;
  const quad = 'void main() { gl_Position=vec4(corner(),0.,1.); }';

  function program(fragment, vertex = quad) {
    const id = gl.createProgram();
    function attach(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, header + source);
      gl.compileShader(shader);
      gl.attachShader(id, shader);
      gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER, geometry + vertex);
    attach(gl.FRAGMENT_SHADER, 'out vec4 frag;\n' + fragment);
    gl.linkProgram(id);
    if (!gl.getProgramParameter(id, gl.LINK_STATUS)) {
      const errors = gl.getAttachedShaders(id).map(s => gl.getShaderInfoLog(s));
      throw new Error(errors.join('\n') + gl.getProgramInfoLog(id));
    }
    const locations = {};
    for (let i = 0; i < gl.getProgramParameter(id, gl.ACTIVE_UNIFORMS); i++) {
      const {name} = gl.getActiveUniform(id, i);
      locations[name] = gl.getUniformLocation(id, name);
    }
    return { id, ...locations };
  }

  function texture(unit, wrap) {
    const image = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return image;
  }

  const noise = program(noiseSource);
  const sea = program(seaSource);
  const finish = program(`
    uniform sampler2D field;
    void main() {
      vec2 uv = gl_FragCoord.xy / vec2(textureSize(field,0));
      vec3 center = texture(field,uv).rgb;
      vec2 u = .64/vec2(textureSize(field,0));
      vec3 soft = .25*(texture(field,uv+u).rgb+texture(field,uv-u).rgb+
                        texture(field,uv+vec2(-u.x,u.y)).rgb+texture(field,uv+vec2(u.x,-u.y)).rgb);
      float water = smoothstep(338.,393.,900.*(1.-uv.y));
      vec3 c = mix(center,soft,.17+.126*water);
      frag=vec4(c,1.);
    }`);
  const stars = program(starSource, starVertex);
  const meteor = program(meteorSource, meteorVertex);

  const typeTex = texture(0, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawLettering());
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

  const grain = texture(1, gl.REPEAT);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 512, 512);
  const target = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, grain, 0);
  gl.viewport(0, 0, 512, 512);
  gl.useProgram(noise.id);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(target);
  gl.deleteProgram(noise.id);

  const field = texture(2, gl.CLAMP_TO_EDGE);
  const scene = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, scene);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, field, 0);
  gl.useProgram(finish.id);
  gl.uniform1i(finish.field, 2);
  gl.useProgram(sea.id);
  gl.uniform1i(sea.letters, 0);
  gl.uniform1i(sea.grain, 1);

  const cfg = { word: 'Astralight', line: 0.45, waves: 1, light: 1, ink: 1, quality: 'high', pointer: [0, 0] };
  let wings, wingCount, events;
  function resize() {
    const box = canvas.getBoundingClientRect();
    const dpr = cfg.quality === 'standard' ? 1 : devicePixelRatio;
    const w = Math.max(1, Math.round(box.width * dpr));
    const h = Math.max(1, Math.round(box.height * dpr));
    if (events && w === canvas.width && h === canvas.height) return;
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, field);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const pixel = 900 / h;
    const margin = (900 * w - 720 * h) / (2 * h);
    gl.useProgram(sea.id);
    gl.uniform1f(sea.pixel, pixel);
    gl.uniform1f(sea.margin, margin);
    // Allow for the eastward drift over the ten-second loop.
    const strips = margin > 0 ? Math.ceil((margin + 156) / 226) : 0;
    wingCount = strips * 2 * 2420;
    if (wingCount && !wings) wings = program(starSource, '#define WINGS\n' + starVertex);
    for (const layer of [stars, meteor, wings]) {
      if (!layer) continue;
      gl.useProgram(layer.id);
      gl.uniform1f(layer.spanScale, 720 * h / (900 * w));
    }
    events = extendShowers(margin);
    if (!playing) render(position);
  }

  function trackDensity() {
    matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener('change', () => {
      resize();
      trackDensity();
    }, {once: true});
  }

  function drawMeteors(t) {
    gl.useProgram(meteor.id);
    gl.uniform1f(meteor.lightScale, cfg.light);
    for (const [at, x, y, fall, angle, speed, end, slopeAir = angle*.335] of events) {
      const age = t*60-at;
      const life = (end-y)/speed;
      if (age < -((y+15)/fall) || age > life+34) continue;
      const air = age < 0;
      const slope = air ? slopeAir : angle;
      const distance = air ? age*fall : Math.min(age,life)*speed;
      const tail = air ? 82 : Math.min(270, speed*41);
      gl.blendFunc(air ? gl.SRC_ALPHA : gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform2f(meteor.head, x+slope*distance, y+distance);
      gl.uniform2f(meteor.entry, x, y);
      gl.uniform1f(meteor.air, Number(air));
      gl.uniform1f(meteor.slope, slope);
      gl.uniform1f(meteor.approach, slopeAir);
      gl.uniform1f(meteor.age, age);
      gl.uniform1f(meteor.life, life);
      gl.uniform1f(meteor.tail, tail*Math.min(1,1-(age-life)/38));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }

  function render(t) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, scene);
    gl.disable(gl.BLEND);
    gl.useProgram(sea.id);
    gl.uniform1f(sea.time, t);
    gl.uniform4f(sea.ctrl, (cfg.line - 0.45) * 420, cfg.waves, cfg.light, cfg.ink);
    gl.uniform2f(sea.ptr, cfg.pointer[0], cfg.pointer[1]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(stars.id);
    gl.uniform1f(stars.time, t);
    gl.uniform1f(stars.lightScale, cfg.light);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 9680);
    if (wingCount) {
      gl.useProgram(wings.id);
      gl.uniform1f(wings.time, t);
      gl.uniform1f(wings.lightScale, cfg.light);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, wingCount);
    }
    drawMeteors(t);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.useProgram(finish.id);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  const params = new URLSearchParams(location.search);
  let position = 0, started = 0, playing = false, frame;
  const loop = t => t - 10*Math.floor(t/10);
  function getTime() {
    return playing ? loop(position + (performance.now()-started)/1000) : position;
  }
  function tick() {
    render(getTime());
    frame = requestAnimationFrame(tick);
  }
  function setTime(seconds) {
    position = loop(Number(seconds) || 0);
    started = performance.now();
    render(position);
  }
  function setPlaying(on) {
    if (playing === Boolean(on)) return;
    position = getTime();
    started = performance.now();
    playing = Boolean(on);
    if (playing) frame = requestAnimationFrame(tick);
    else {
      cancelAnimationFrame(frame);
      render(position);
    }
  }
  function setConfig(patch) {
    const prevWord = cfg.word, prevQuality = cfg.quality;
    Object.assign(cfg, patch);
    if (cfg.word !== prevWord) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, typeTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawLettering(cfg.word));
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    if (cfg.quality !== prevQuality) resize();
    else if (!playing) render(position);
  }
  window.__remake = { setTime, setPlaying, getTime, setConfig };
  position = loop(Number(params.get('t')) || 0);
  resize();
  new ResizeObserver(resize).observe(canvas);
  trackDensity();
  setPlaying(params.get('paused') !== '1');
})();
