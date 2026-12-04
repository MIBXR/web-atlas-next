const PHONE = matchMedia('(max-width: 760px), (pointer: coarse) and (max-height: 500px)');   // (the same as the styles' phone layout)
const TOUCH = matchMedia('(pointer: coarse)').matches, CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const N_SYS = 36;                          // systems in a cluster
const PER_SYS = TOUCH ? 4500 : 36000;      // belt stones in one system
const FIELD = TOUCH ? 8000 : 14000;        // far stars inside a cluster
const SKY = 4000;                          // stars beyond the clusters
const N_FAR = 10, N_FAR_FULL = 3;          // other clusters in sight: the three nearest full ones and the nearest with room
const N_CLUSTERS = 300;                    // clusters on the map; each has a number, and 0 is the cairn's (300 × 8 places: 2,400 constellations)
const EDGE_IN = 64, EDGE_N = 128, EDGE_ROWS = 12;   // band edges: places sampled along a piece, angles round a system, edges kept for a system
const FOV = 62 * Math.PI / 180;
const HOME = 170, MAP = 880, FAR_VIEW = 5200, MIN_DIST = 0.3, MAX_DIST = 6000, CLUSTER_R = 1000;
const HOLE_RS = 0.15, HOLE_R = 13.4 * HOLE_RS;    // a black hole's radius, and the half size of the square its picture is drawn in
const RED = [0.89, 0.3, 0.24], LANTERN = [1, 0.8, 0.52], CAIRN_STONE = [0.6, 0.58, 0.54], PALE = [0.8, 0.82, 0.9];
const $ = id => document.getElementById(id);
const canvas = $('c');
const mapLoading = renderNotice($('stage'));
const Q = new URLSearchParams(location.search);
const FPS = Math.max(10, Math.min(120, +Q.get('fps') || 60));   // frames a second at most while something moves
const IDLE_FPS = Math.min(FPS, 30);                              // and while only the belts turn
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const byte = v => Math.max(0, Math.min(255, Math.round(v * 255)));
// random numbers that come out the same every time for the same seed, so a seed always gives the same system
function rng(a) { return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hashStr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const gauss = R => (R() + R() + R() + R() - 2) * 1.22;
const ABC = 'abcdefghjkmnpqrstuvwxyz23456789';
const codesFrom = (R, first) => { const out = first ? [first] : []; while (out.length < N_SYS) out.push(Array.from({ length: 10 }, () => ABC[Math.floor(R() * ABC.length)]).join('')); return out; };
const CODES = codesFrom(rng(20261115), 'gxvn7eqqm8');           // the first cluster's seeds, the same on every visit

// ---- the piece: opened in a hidden frame, asked for every seed's scene, then removed
function pieceSrcdoc(q) { return window.PIECE_HTML.replace(/<head>/i, m => `${m}<script>window.__vigilParams = ${JSON.stringify(q)};<\/script>`); }
// The piece opened in a hidden frame with the settings q, handed to fn once it is ready, and removed when fn is done.
function withPiece(q, fn) {
  return new Promise((res, rej) => {
    const f = document.createElement('iframe');
    f.id = 'src';
    f.srcdoc = pieceSrcdoc(q);
    let tries = 0;
    f.onload = () => {
      const poll = async () => {
        let L = null; try { L = f.contentWindow.__lab; } catch {}
        if (L && L.scene && L.scene.layerAt && L.load) {
          try { L.pause(true); res(await fn(L, f)); } catch (e) { rej(e); }
          f.remove();
        } else if (++tries > 120) { f.remove(); rej(new Error('未能载入 Vigil 作品。')); }
        else setTimeout(poll, 50);
      };
      poll();
    };
    document.body.append(f);
  });
}
const readScenes = codes => withPiece(`embed=1&seed=${encodeURIComponent(codes[0])}`, L => codes.map(c => { L.load(c); return summary(L.scene); }));
// what the map needs of a scene: its bands (colours, gravel spacing, share of the picture), its spheres, its star colour,
// and whether it holds an eclipse or a black hole
function summary(sc) {
  const n = Math.min(sc.layers.length, EDGE_ROWS - 1), at = (x, y) => clamp(sc.layerAt(x, y * sc.H) | 0, 0, n - 1);
  // which way the bands run: going across them, the band changes more often than going along them
  const P = 24, probe = []; let cx = 0, cy = 0;
  for (let j = 0; j < P; j++) for (let i = 0; i < P; i++) probe.push(at((i + 0.5) / P, (j + 0.5) / P));
  for (let j = 0; j < P; j++) for (let i = 0; i < P - 1; i++) { cx += probe[j * P + i] !== probe[j * P + i + 1]; cy += probe[i * P + j] !== probe[(i + 1) * P + j]; }
  const upright = cx > cy, NA = EDGE_IN, NC = 96;
  // edge[k * NA + a]: at place a along the bands, the share of the way across the piece that lies before band k. These
  // are the band edges as the piece draws them (arches, stairs, dunes and all), and a system's belts take them over.
  // bok[k][a]: how far band k's gravel has faded from its first ink to its second at place a (bokashi; null for a band
  // without one). The piece fades it along the band, between two places in its own along-the-band measure (L.grad).
  const edge = new Float32Array((n + 1) * NA), share = new Array(n).fill(0), count = new Array(n);
  const ring = sc.ring && sc.ring[0] > 0.5, bok = sc.layers.slice(0, n).map(L => L.grad && L.grad[0] > -5 && L.gcol2 ? new Float32Array(NA) : null);
  const ptOf = (a, c) => upright ? [(c + 0.5) / NC, (a + 0.5) / NA * sc.H] : [(a + 0.5) / NA, (c + 0.5) / NC * sc.H];
  for (let a = 0; a < NA; a++) {
    count.fill(0);
    for (let c = 0; c < NC; c++) count[upright ? at((c + 0.5) / NC, (a + 0.5) / NA) : at((a + 0.5) / NA, (c + 0.5) / NC)]++;
    let cum = 0;
    for (let k = 0; k < n; k++) {
      edge[k * NA + a] = cum / NC;
      if (bok[k]) {                                  // the fade, read in the middle of the band at this place
        const g = sc.layers[k].grad, [x, y] = ptOf(a, Math.min(NC - 1, cum + Math.floor(count[k] / 2))), b = sc.foldD(x, y)[1], v = ring ? Math.abs(b) : b;
        const f = clamp((v - g[0]) / (g[1] - g[0]), 0, 1); bok[k][a] = f * f * (3 - 2 * f);
      }
      cum += count[k]; share[k] += count[k] / (NC * NA);
    }
    edge[n * NA + a] = 1;
  }
  return { H: sc.H, traits: { ...sc.traits }, glint: [...sc.glint], share, edge, holes: sc.holes | 0,
    eclipse: sc.eclipse ? { col: [...sc.eclipse.col], corona: [...sc.eclipse.corona] } : null,
    layers: sc.layers.slice(0, n).map((l, k) => ({ col: [...l.col], gcol: [...l.gcol], gcol2: bok[k] ? [...l.gcol2] : null, bok: bok[k], sp: l.sp })),
    stones: (sc.stones || []).filter(s => !s.hidden && s.kind < 2).map(s => ({ x: s.x, y: s.y, r: s.r, giant: s.kind === 1, col: s.col ? [...s.col] : [0.8, 0.8, 0.8] })) };
}

// ---- colours on a dark ground
const lum = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const liftTo = (c, L) => { const l = lum(c); return l >= L ? c.slice() : l < 0.01 ? mixc(c, [0.32, 0.32, 0.32], 0.6) : c.map(v => Math.min(1, v * L / l)); };
// A night band's stones are its gravel, in its ink. A paper band is light paper stippled with dark ink: most of its
// stones take the paper's colour (see makeCluster), and the rest this ink, lifted, with some of the paper in it. So a
// piece that is half night and half day keeps that contrast as a system.
const stoneCol = (l, g = l.gcol) => lum(l.col) > 0.3 ? liftTo(mixc(l.col, g, 0.62), 0.4) : liftTo(g, 0.4);
// a stone's shade, from its seed byte, so that the vertex shader can shade a band's second ink the same way
const shadeOf = sd => 0.86 + 0.26 * ((Math.round(clamp(sd, 0, 1) * 255) / 255 * 7.31) % 1);
const css = c => `rgb(${c.map(v => byte(v)).join(' ')})`;

// ---- WebGL
const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
const NOISE = `
float h31(vec3 p){ p = fract(p*0.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y)*p.z); }
float vn3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f);
  return mix(mix(mix(h31(i), h31(i + vec3(1, 0, 0)), f.x), mix(h31(i + vec3(0, 1, 0)), h31(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(h31(i + vec3(0, 0, 1)), h31(i + vec3(1, 0, 1)), f.x), mix(h31(i + vec3(0, 1, 1)), h31(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`;
// Stones, spheres and dark bodies, all flat ink: nothing is lit. Every one belongs to a system and circles its centre: uSys
// holds, for each system, its centre, the two axes of its plane, its normal, how its plane rises and falls and how far
// its belts tilt toward the rim; uEdge holds, for each system, where the edge of every band runs at 128 angles round the
// centre (taken from the piece, see makeCluster). A stone's aA.x is its band and how far across the band it lies (2.25:
// a quarter of the way across band 2), so it follows its band's edges as it circles: the shape stays put and the gravel
// flows along it. posOf does the same sum on the CPU. aS.z says what a thing is: 0 a stone, 1 a sphere, 2 the dark disc
// of an eclipse.
// Pass 0: the ones big enough to make out, one flat shape per quad. Pass 1: stones smaller than a pixel, their light
// added: each is at least a dim point, dimmer the smaller its whole system looks, so a belt shows from across its system
// and a far system is a faint disc of its own colours.
const VS = `#version 300 es
layout(location=0) in vec2 aC; layout(location=1) in vec4 aA; layout(location=2) in vec4 aK; layout(location=3) in vec3 aS;
uniform highp sampler2D uSys, uEdge; uniform lowp sampler2D uBok; uniform mat4 uProj; uniform mat3 uRot; uniform vec3 uCam; uniform vec2 uTan;
uniform float uPass, uPx, uTime, uFloor, uFade; uniform vec2 uOff;
out vec2 vQ; out vec3 vCol; out float vSeed, vA, vKind;
void cull(){ gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vA = 0.0; }
void main(){
  float r = aA.w; vKind = aS.z; vQ = aC; vCol = aK.rgb*uFade; vSeed = aK.a;
  if (r <= 0.0) { cull(); return; }
  int i = int(aS.x);
  vec4 c = texelFetch(uSys, ivec2(0, i), 0), u = texelFetch(uSys, ivec2(1, i), 0), v = texelFetch(uSys, ivec2(2, i), 0), n = texelFetch(uSys, ivec2(3, i), 0);
  vec4 g = texelFetch(uSys, ivec2(4, i), 0);
  float th = aA.y + aS.y*uTime, rr = 0.0;
  if (aA.x >= 0.0) {
    float j = floor(aA.x), fa = fract((th + g.y*aA.x)/6.2832)*${EDGE_N}.0, k = fract(fa);
    int a0 = int(fa) & ${EDGE_N - 1}, a1 = (a0 + 1) & ${EDGE_N - 1}, row = i*${EDGE_ROWS} + int(j);
    float lo = mix(texelFetch(uEdge, ivec2(a0, row), 0).r, texelFetch(uEdge, ivec2(a1, row), 0).r, k);
    float hi = mix(texelFetch(uEdge, ivec2(a0, row + 1), 0).r, texelFetch(uEdge, ivec2(a1, row + 1), 0).r, k);
    rr = mix(lo, hi, aA.x - j);
    if (vKind < 0.1) {                                // bokashi: rgb the band's second ink, a how far it has faded to it here
      vec4 bk = mix(texelFetch(uBok, ivec2(a0, row), 0), texelFetch(uBok, ivec2(a1, row), 0), k);
      vCol = mix(vCol, bk.rgb*(0.86 + 0.26*fract(vSeed*7.31))*uFade, bk.a);
    }
  }
  float y = aA.z + u.w*rr*sin(v.w*th + n.w), tilt = g.x*rr/c.w, lz = rr*sin(th);
  vec3 w = c.xyz + u.xyz*(rr*cos(th)) + v.xyz*(lz*cos(tilt) - y*sin(tilt)) + n.xyz*(lz*sin(tilt) + y*cos(tilt));
  vec3 p = uRot*(w - uCam);
  if (p.z < 0.004) { cull(); return; }
  float rpx = r*uPx/p.z;
  bool dust = rpx < 1.0;
  if (dust != (uPass > 0.5)) { cull(); return; }
  vA = 1.0;
  if (dust) {
    float spx = c.w*uPx/p.z; vA = vKind > 1.5 ? 0.0 : max(min(1.0, 5.0*rpx*rpx), min(0.9, spx*spx*uFloor));   // (a stone of half a pixel already shows in full)
    if (vA < 0.004) { cull(); return; }
    r = 1.25*p.z/uPx;
  }
  if (abs(p.x) - r > p.z*uTan.x*(1.02 + uOff.x) || abs(p.y) - r > p.z*uTan.y*(1.02 + uOff.y)) { cull(); return; }   // off screen
  gl_Position = uProj*vec4(p.x + aC.x*r, p.y + aC.y*r, -p.z, 1.0);
}`;
const FS = `#version 300 es
precision highp float;
in vec2 vQ; in vec3 vCol; in float vSeed, vA, vKind;
uniform float uPass;
out vec4 o;
${NOISE}
void main(){
  float a = atan(vQ.y, vQ.x), s = vSeed*6.2832, rr = length(vQ);
  if (uPass > 0.5) { o = vec4(vCol*vA*exp(-rr*rr*3.0), 1.0); return; }
  // a pebble's outline is a little irregular, a sphere's is round
  float edge = vKind > 0.5 ? 1.0 : 1.0 - 0.13*(0.5 + 0.5*sin(a*3.0 + s)) - 0.07*(0.5 + 0.5*sin(a*5.0 - s*2.3));
  if (rr > edge) discard;
  if (vKind > 1.5) {                                               // the dark body: only a little grain
    o = vec4(vCol*(0.8 + 0.4*vn3(vec3(vQ*11.0, s)))*(1.0 - 0.25*smoothstep(0.7, 1.0, rr)), 1.0); return;
  }
  // A pebble is flat ink in two tones, as the piece prints its gravel. A sphere is a flat disc with a crisp edge, a broad
  // soft fade across it from one side, its bands or mottle in shades of its own colour, and fine grain.
  vec2 q = vQ/edge; vec3 c = vCol;
  if (vKind < 0.5) c *= 0.9 + 0.13*smoothstep(0.4, 0.6, vn3(vec3(q*5.5 + s*3.0, s*5.0)));
  else {
    float d = s*1.7; vec2 dir = vec2(cos(d), sin(d)), off = vec2(vSeed*91.7, vSeed*37.3);
    float pat = fract(vSeed*7.13) < 0.55
      ? vn3(vec3((dot(q, vec2(-dir.y, dir.x)) + 0.14*vn3(vec3(q*2.6 + off, 1.0)))*(3.0 + 4.0*fract(vSeed*3.7)), off))
      : 0.6*vn3(vec3(q*2.2 + off, 2.0)) + 0.4*vn3(vec3(q*5.0 + off, 3.0));
    c *= mix(0.8, 1.1, smoothstep(0.3, 0.7, pat))*mix(0.5, 1.08, smoothstep(-0.9, 0.9, dot(q, dir)));
    vec2 g = mat2(0.8, 0.6, -0.6, 0.8)*q;
    c *= 0.9 + 0.12*vn3(vec3(g*95.0 + off, 4.0)) + 0.08*vn3(vec3(q*210.0 - off, 5.0));
  }
  o = vec4(c, 1.0);
}`;
// Marks and lights, each a square facing you that never gets smaller than aH.a pixels. aI.x says which: 0 a flat four-point
// mark (a star, the cairn's lantern), 1 an eclipse's corona (light only outside the dark disc, in rays), 2 the thin ring of
// light round a black hole, 3 a thin ring that marks something (a stone to pick up, another cluster). aI.y is the dark
// disc's or the black hole ring's radius as a share of the square.
const VS_GLOW = `#version 300 es
layout(location=0) in vec2 aC; layout(location=1) in vec4 aG; layout(location=2) in vec4 aH; layout(location=3) in vec4 aI;
uniform mat4 uProj; uniform mat3 uRot; uniform vec3 uCam; uniform float uPx, uDpr;
out vec2 vQ; out vec3 vCol; out vec4 vI;
void main(){
  vQ = aC; vCol = aH.rgb; vI = aI;
  vec3 p = uRot*(aG.xyz - uCam);
  if (p.z < 0.01) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float rpx = aG.w*uPx/p.z, minPx = aH.a*uDpr;
  if ((aI.x < 0.5 || aI.x > 2.5) && rpx < minPx) vCol *= clamp(rpx/minPx*1.6, 0.7, 1.0);
  float r = max(rpx, minPx)*p.z/uPx;
  gl_Position = uProj*vec4(p.x + aC.x*r, p.y + aC.y*r, -p.z, 1.0);
}`;
const FS_GLOW = `#version 300 es
precision highp float;
in vec2 vQ; in vec3 vCol; in vec4 vI;
out vec4 o;
void main(){
  float r2 = dot(vQ, vQ), r = sqrt(r2), g, aa = fwidth(vQ.x)*1.3;
  if (vI.x < 0.5) { vec2 a = abs(vQ); o = vec4(vCol*(1.0 - smoothstep(-aa, aa, (pow(a.x, 0.56) + pow(a.y, 0.56) - 0.92)*0.9)), 1.0); return; }
  if (vI.x > 2.5) { o = vec4(vCol*(1.0 - smoothstep(aa*0.5, aa*1.5, abs(r - 0.86))), 1.0); return; }
  if (vI.x < 1.5) {
    float th = atan(vQ.y, vQ.x), rays = 0.72 + 0.28*sin(th*7.0 + vI.z)*sin(th*13.0 - vI.z*2.0), d = max(r - vI.y, 0.0);
    g = r < vI.y*0.97 ? 0.0 : exp(-d*10.0)*1.15*rays + exp(-d*3.2)*0.22;
  } else { float d = (r - vI.y)/0.028; g = exp(-d*d)*1.3 + exp(-abs(r - vI.y)*8.0)*0.16*step(vI.y, r); }
  o = vec4(vCol*g*(1.0 - smoothstep(0.8, 1.0, r2)), 1.0);
}`;
// Another cluster seen from far off: a flat square given by its centre and two axes, drawn as grains in two arms round a
// bright middle, wound the same way as that cluster's stars will be when you get there. aV.w: how much of it shows.
const VS_PLANE = `#version 300 es
layout(location=0) in vec2 aC; layout(location=1) in vec4 aP; layout(location=2) in vec4 aU; layout(location=3) in vec4 aV; layout(location=4) in vec4 aL;
uniform mat4 uProj; uniform mat3 uRot; uniform vec3 uCam;
out vec2 vUV; out vec4 vL; out float vAlpha;
void main(){
  vUV = aC; vL = aL; vAlpha = aV.w;
  vec3 p = uRot*(aP.xyz + (aU.xyz*aC.x + aV.xyz*aC.y)*aP.w - uCam);
  gl_Position = uProj*vec4(p.xy, -p.z, 1.0);
}`;
const FS_PLANE = `#version 300 es
precision highp float;
in vec2 vUV; in vec4 vL; in float vAlpha;
out vec4 o;
void main(){
  float r = length(vUV); if (r >= 1.0) discard;
  float th = atan(vUV.y, vUV.x), n = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  float rho = r*${CLUSTER_R.toFixed(1)}, arms = pow(0.5 + 0.5*cos(2.0*(th - vL.w - 2.2*log(1.0 + rho/90.0))), 4.0);
  float b = (exp(-rho*rho/28800.0)*0.8 + arms*smoothstep(960.0, 420.0, rho)*smoothstep(20.0, 130.0, rho)*0.3 + 0.035*(1.0 - r))*(0.3 + 2.4*n*n*n);
  o = vec4(vL.rgb*b*vAlpha, 1.0);
}`;
// Far stars: inside the cluster (they shift as you travel) and beyond every cluster (uSky: directions only, they never
// shift). Each is a small hard dot, and one in fourteen is a four-point mark. None flickers.
const VS_PT = `#version 300 es
layout(location=0) in vec4 aP; layout(location=1) in vec4 aK;
uniform mat3 uRot; uniform vec3 uCam; uniform vec2 uTan, uOff; uniform float uPx, uDpr, uSky, uFade;
out vec3 vCol; out float vMark;
void main(){
  vec3 p = uRot*(uSky > 0.5 ? aP.xyz : aP.xyz - uCam);
  if (p.z < 0.02) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 1.0; return; }
  float s = uSky > 0.5 ? aP.w*uDpr : aP.w*uPx/p.z;
  float b = pow(clamp(s/uDpr, uSky > 0.5 ? 0.0 : 0.3, 1.0), 1.4)*0.9;
  vMark = step(0.93, fract(aK.a*7.3));
  vCol = aK.rgb*b*uFade*(1.0 + 0.5*vMark);
  gl_PointSize = clamp(s, uDpr, 2.4*uDpr)*(1.7 + 3.0*vMark);
  gl_Position = vec4(p.x/(p.z*uTan.x) + uOff.x, p.y/(p.z*uTan.y) + uOff.y, 0.0, 1.0);
}`;
const FS_PT = `#version 300 es
precision highp float;
in vec3 vCol; in float vMark; out vec4 o;
void main(){
  vec2 q = gl_PointCoord*2.0 - 1.0, a = abs(q);
  float g = vMark > 0.5 ? 1.0 - smoothstep(0.78, 1.0, pow(a.x, 0.56) + pow(a.y, 0.56)) : (1.0 - smoothstep(0.35, 0.62, length(q)))*0.9;
  o = vec4(vCol*g, 1.0);
}`;
// The ground: dark paper, after the ground of the artist's darker pieces ('Transient': a blue charcoal, about #24252a, with
// a tooth of a pixel or two and a faint unevenness). One triangle over the whole view. The paper is fixed to the screen,
// and everything else is printed over it.
const VS_GROUND = `#version 300 es
void main(){ gl_Position = vec4(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0, 0.0, 1.0); }`;
const FS_GROUND = `#version 300 es
precision highp float;
uniform float uDpr; out vec4 o;
float h(vec2 p){ vec3 q = fract(vec3(p.xyx)*0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){
  vec2 p = gl_FragCoord.xy/uDpr;                                    // in CSS pixels, so the paper is the same on any screen
  float tooth = 0.6*h(floor(p*1.5)) + 0.4*h(floor(p*0.75) + 7.0) - 0.5;
  float fibre = vn(vec2(p.x*0.045, p.y*0.7)) + vn(vec2(p.x*0.6 + 40.0, p.y*0.05)) - 1.0;
  float uneven = vn(p*0.03) + 0.6*vn(p*0.008 + 11.0) - 0.8;
  o = vec4(vec3(0.116, 0.120, 0.137)*(1.0 + 0.3*tooth + 0.07*fibre + 0.1*uneven), 1.0);
}`;
// A black hole and its disc of gravel, as light bent round the hole shows them: the far side of the disc stands up over
// the hole and shows again beneath it, and a thin ring of light runs round the dark middle. Each is a square facing you;
// every pixel of it follows one ray of light past the hole in steps (the pull that bends it is the one that holds for
// light near a mass that does not spin: 1.5 h^2 / r^5 toward the hole, h being the ray's angular momentum), and takes the
// disc's ink wherever the ray crosses the disc's plane. Lengths are in the hole's radius: the disc runs from 2.7 to 12.
// aP: centre and the square's half size. aU: the disc's normal and a seed. aV: the ink near the hole and how much of the
// whole shows. aL: the ink at the rim and the hole's radius.
const VS_HOLE = `#version 300 es
layout(location=0) in vec2 aC; layout(location=1) in vec4 aP; layout(location=2) in vec4 aU; layout(location=3) in vec4 aV; layout(location=4) in vec4 aL;
uniform mat4 uProj; uniform mat3 uRot; uniform vec3 uCam;
out vec3 vQ; flat out vec3 vC, vN, vE, vIn, vOut; flat out float vSeed, vFade, vRs;
void main(){
  vec3 p = uRot*(aP.xyz - uCam);
  vC = p; vN = uRot*aU.xyz; vE = uRot*normalize(cross(aU.xyz, abs(aU.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
  vSeed = aU.w; vIn = aV.rgb; vFade = aV.w; vOut = aL.rgb; vRs = aL.w;
  vQ = vec3(p.xy + aC*aP.w, p.z);
  gl_Position = uProj*vec4(vQ.xy, -p.z, 1.0);
}`;
const FS_HOLE = `#version 300 es
precision highp float;
in vec3 vQ; flat in vec3 vC, vN, vE, vIn, vOut; flat in float vSeed, vFade, vRs;
uniform float uTime;
out vec4 o;
${NOISE}
const float RIN = 2.7, ROUT = 12.0, RB = 13.0;
void main(){
  vec3 d = normalize(vQ), pos = -vC/vRs, nv = normalize(vN), e1 = normalize(vE), e2 = cross(nv, e1);
  float b = dot(pos, d), disc = b*b - dot(pos, pos) + RB*RB;
  if (disc < 0.0) discard;                                          // the ray passes too far off to be bent or to meet the disc
  pos += d*max(-b - sqrt(disc), 0.0);
  vec3 vel = d, hv = cross(pos, vel); float h2 = dot(hv, hv);
  vec4 acc = vec4(0.0);
  for (int k = 0; k < ${TOUCH ? 40 : 64}; k++) {
    float r2 = dot(pos, pos), r = sqrt(r2);
    if (r < 1.0) { acc.a = 1.0; break; }                            // into the hole: black
    if (r > RB*1.02 && dot(pos, vel) > 0.0) break;                  // out again
    float dt = clamp(0.16*(r - 0.4), 0.05, 2.0);
    vec3 a = -1.5*h2*pos/(r2*r2*r), np = pos + vel*dt + 0.5*a*dt*dt;
    vel += a*dt;
    float s0 = dot(pos, nv), s1 = dot(np, nv);
    if (s0*s1 < 0.0) {                                              // through the disc's plane
      vec3 x = mix(pos, np, s0/(s0 - s1)); float rho = length(x);
      if (rho > RIN && rho < ROUT) {
        // The disc is rings of gravel, each ring turning at its own pace, faster nearer the hole. Its ink is in streaks
        // along the rings, with a grain, a little stronger on the side that turns toward you.
        float f = (rho - RIN)/(ROUT - RIN), ring = floor(rho*3.0)/3.0, ang = uTime*1.1*pow(ring, -1.5) + vSeed, ca = cos(ang), sa = sin(ang);
        vec2 q = vec2(dot(x, e1), dot(x, e2)), xr = vec2(q.x*ca + q.y*sa, q.y*ca - q.x*sa);
        float streak = smoothstep(0.3, 0.72, vn3(vec3(rho*2.4 + vSeed*9.0, xr*0.16)));
        float grain = vn3(vec3(xr*4.5, vSeed*5.0));
        float toward = 1.0 - 0.38*dot(cross(nv, x)/rho, d);
        vec3 col = mix(vOut, vIn, pow(1.0 - f, 2.2))*(0.42 + 0.7*streak)*(0.78 + 0.44*grain)*toward;
        float al = clamp((0.45 + 0.75*streak)*smoothstep(0.0, 0.04, f)*smoothstep(1.0, 0.55, f)*1.5, 0.0, 1.0);
        acc.rgb += (1.0 - acc.a)*col*al; acc.a += (1.0 - acc.a)*al;
        if (acc.a > 0.985) break;
      }
    }
    pos = np;
  }
  if (acc.a < 0.012) discard;
  o = acc*vFade;
}`;
function program(vs, fs) {
  const p = gl.createProgram();
  for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
  return { p, u };
}
function attrib(buf, loc, size, type, normed, stride, offset, perInstance) {
  gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, type, normed, stride, offset);
  if (perInstance) gl.vertexAttribDivisor(loc, 1);
}
const still = (data, usage = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, usage); return b; };
// The lines of the constellation: thin strips whose corners are worked out on the CPU, already in the view's own
// coordinates (there are seven lines at most). aP: x, y, and how strongly the line shows.
const VS_LINE = `#version 300 es
layout(location=0) in vec3 aP; out float vA;
void main(){ vA = aP.z; gl_Position = vec4(aP.xy, 0.0, 1.0); }`;
const FS_LINE = `#version 300 es
precision highp float;
in float vA; uniform vec3 uCol; out vec4 o;
void main(){ o = vec4(uCol*vA, 1.0); }`;
const lines = new Float32Array(64 * 18);
let P_LINE, lineVao, bufLine;
let P_STONE, P_GLOW, P_PT, P_PLANE, P_GROUND, P_HOLE, groundVao, quad, glowVao, planeVao, skyVao, bufGlow, bufPlane;
const glows = new Float32Array((N_SYS + N_FAR + 90) * 12), planes = new Float32Array((N_SYS + N_FAR + 4) * 16);
function initGL() {
  P_STONE = program(VS, FS); P_GLOW = program(VS_GLOW, FS_GLOW); P_PT = program(VS_PT, FS_PT); P_PLANE = program(VS_PLANE, FS_PLANE); P_GROUND = program(VS_GROUND, FS_GROUND); P_HOLE = program(VS_HOLE, FS_HOLE); P_LINE = program(VS_LINE, FS_LINE);
  lineVao = gl.createVertexArray(); gl.bindVertexArray(lineVao); bufLine = still(lines.byteLength, gl.DYNAMIC_DRAW); attrib(bufLine, 0, 3, gl.FLOAT, false, 0, 0, false);
  groundVao = gl.createVertexArray();
  quad = still(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
  glowVao = gl.createVertexArray(); gl.bindVertexArray(glowVao);
  attrib(quad, 0, 2, gl.FLOAT, false, 0, 0, false); bufGlow = still(glows.byteLength, gl.DYNAMIC_DRAW);
  for (let k = 0; k < 3; k++) attrib(bufGlow, 1 + k, 4, gl.FLOAT, false, 48, 16 * k, true);
  planeVao = gl.createVertexArray(); gl.bindVertexArray(planeVao);
  attrib(quad, 0, 2, gl.FLOAT, false, 0, 0, false); bufPlane = still(planes.byteLength, gl.DYNAMIC_DRAW);
  for (let k = 0; k < 4; k++) attrib(bufPlane, 1 + k, 4, gl.FLOAT, false, 64, 16 * k, true);
  // the stars beyond every cluster
  const R = rng(9), SP = new Float32Array(SKY * 4), SK = new Uint8Array(SKY * 4);
  for (let i = 0; i < SKY; i++) {
    const z = R() * 2 - 1, a = R() * 6.283, s = Math.sqrt(1 - z * z), g = 0.35 + 0.5 * R() ** 2;
    SP.set([s * Math.cos(a), z, s * Math.sin(a), 0.55 + 0.9 * R() ** 4], i * 4);
    SK.set([byte(g), byte(g), byte(g * (0.92 + 0.16 * R())), byte(R())], i * 4);
  }
  skyVao = gl.createVertexArray(); gl.bindVertexArray(skyVao);
  attrib(still(SP), 0, 4, gl.FLOAT, false, 0, 0, false); attrib(still(SK), 1, 4, gl.UNSIGNED_BYTE, true, 0, 0, false);
  gl.bindVertexArray(null);
}

// ---- a cluster: 36 systems along two spiral arms, far stars along the same arms. The first cluster also has the cairn
// at its centre.
// Per stone: A = its band and place across it (-1: at the centre), angle at time 0, height off the plane, radius; K =
// colour and a random byte; S = its system, how fast it circles, and what it is. A system's spheres come first in its
// stretch of the arrays, and its gravel after them in no order, so that drawing only the first part of the stretch thins
// every belt evenly.
const arm = (rho, k) => k * Math.PI + 2.2 * Math.log(1 + rho / 90);
function makeCluster(codes, scenes, num, phase, layout) {
  const home = num === 0, M = scenes.length;
  const RL = rng(layout), at = [];
  for (let i = 0; i < M; i++) for (let k = 0; k < 300; k++) {
    const rho = 70 + 500 * Math.pow((i + 0.6) / N_SYS, 0.85) * (0.85 + 0.3 * RL()), ang = phase + arm(rho, i % 2) + (RL() - 0.5) * 0.9;
    const p = [Math.cos(ang) * rho, gauss(RL) * (8 + 0.05 * rho), Math.sin(ang) * rho];
    if (k === 299 || at.every(q => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 60)) { at.push(p); break; }
  }
  const rhoOf = at.map(p => Math.hypot(p[0], p[2]));
  const cap = M * (PER_SYS + 12) + 8, A = new Float32Array(cap * 4), K = new Uint8Array(cap * 4), S = new Float32Array(cap * 3), SYS = new Float32Array((N_SYS + 1) * 24);
  const PA = new Float32Array(N_SYS * 40), PS = new Float32Array(N_SYS * 30); let np = 0;      // the spheres' own rows, kept for posOf after the rest has gone to the GPU
  const kept = () => { PA.set(A.subarray(n * 4 - 4, n * 4), np * 4); PS.set(S.subarray(n * 3 - 3, n * 3), np * 3); return np++; };
  const E = new Float32Array((N_SYS + 1) * EDGE_ROWS * EDGE_N), BK = new Uint8Array((N_SYS + 1) * EDGE_ROWS * EDGE_N * 4);
  let n = 0;
  const put = (s, x, th, y, size, col, om, kind, seed) => {
    let o = n * 4; A[o] = x; A[o + 1] = th; A[o + 2] = y; A[o + 3] = size; K[o] = byte(col[0]); K[o + 1] = byte(col[1]); K[o + 2] = byte(col[2]); K[o + 3] = byte(seed);
    o = n * 3; S[o] = s; S[o + 1] = om; S[o + 2] = kind; return n++;
  };
  const sys = scenes.map((sc, i) => {
    const code = codes[i], R = rng(hashStr(code)), nL = sc.layers.length, tr = sc.traits, folds = tr.Folds;
    const centre = sc.eclipse ? 'eclipse' : sc.holes ? 'hole' : 'star', bodyR = centre === 'eclipse' ? 0.95 : centre === 'hole' ? 0.45 : 0;
    const r0 = centre === 'star' ? 1.5 : 2.2, Rs = (6 + 0.45 * nL) * (folds === 'Aurora' ? 1.3 : 1), span = Rs - r0;
    const nrm = norm([gauss(R) * 0.38, 1, gauss(R) * 0.38]), u = norm(cross(nrm, [0.3, 0.1, 1])), v = cross(nrm, u);
    const dir = R() < 0.5 ? -1 : 1, ra = R(), side = R() < 0.5 ? -1 : 1;
    // The shape, from the piece. The belts take the piece's own band edges, the piece rolled into a ring: once round the
    // system is once down the piece and back up again, so the ring closes without a seam. A Rings piece is rings already,
    // so its belts are circles, each a little off the centre where the piece draws its circles by hand. Bend lifts the
    // plane into a saddle or into folds, a Whorl winds the edges into a spiral, a Fan tilts the belts further the further
    // out they lie, a Cascade sets each belt a step above the last, and a Curtain's belts are thin walls that hang above
    // and below the plane.
    const tot = sc.share.reduce((a, b) => a + b, 0) || 1, cum = [0]; for (const x of sc.share) cum.push(cum[cum.length - 1] + x / tot);
    const along = (k, x) => { const f = clamp(x, 0, 1) * (EDGE_IN - 1), a0 = Math.floor(f), a1 = Math.min(EDGE_IN - 1, a0 + 1); return sc.edge[k * EDGE_IN + a0] * (1 - (f - a0)) + sc.edge[k * EDGE_IN + a1] * (f - a0); };
    const off = tr.Edge === 'Drawn circles' ? 0.07 + 0.05 * ra : 0, offAt = R() * 6.283;
    for (let k = 0; k <= nL; k++) for (let a = 0; a < EDGE_N; a++) {
      const turn = a / EDGE_N * 2, x = turn < 1 ? turn : 2 - turn;
      E[(i * EDGE_ROWS + k) * EDGE_N + a] = folds === 'Rings' ? (r0 + span * cum[k]) * (1 + off * Math.cos(a / EDGE_N * 6.283 - offAt - k * 0.5))
        : r0 + span * (along(k, x - 0.012) + 2 * along(k, x) + along(k, x + 0.012)) / 4;
    }
    sc.layers.forEach((l, k) => {                    // bokashi: the band's second ink, and how far it has faded to it at each angle
      if (!l.bok) return;
      const c2 = stoneCol(l, l.gcol2), fa = x => { const f = clamp(x, 0, 1) * (EDGE_IN - 1), a0 = Math.floor(f), a1 = Math.min(EDGE_IN - 1, a0 + 1); return l.bok[a0] * (1 - (f - a0)) + l.bok[a1] * (f - a0); };
      for (let a = 0; a < EDGE_N; a++) { const turn = a / EDGE_N * 2, o = ((i * EDGE_ROWS + k) * EDGE_N + a) * 4; BK.set([byte(c2[0]), byte(c2[1]), byte(c2[2]), byte(fa(turn < 1 ? turn : 2 - turn))], o); }
    });
    const bend = { Still: 0.012, Sway: 0.05, Folded: 0.1 }[tr.Bend] ?? 0.03;
    const warp = [bend * (folds === 'Curtain' || folds === 'Aurora' ? 1 : 0.6), tr.Bend === 'Folded' ? 3 : 2];
    const swirl = tr.Whorl === 'Whorl' ? dir * 0.5 : 0, twist = tr.Composition === 'Fan' ? side * (0.3 + 0.3 * ra) : 0, terrace = tr.Composition === 'Cascade' ? side * span * 0.045 : 0;
    SYS.set([...at[i], Rs, ...u, warp[0], ...v, warp[1], ...nrm, R() * 6.283, twist, swirl, 0, 0, 0, 0, 0, 0], i * 24);
    const kep = r => dir * 0.05 * Math.pow(r / 1.5, -1.5);       // nearer the centre, faster round it
    // how much gravel each band gets: its share of the picture, more where the piece prints it finer
    const spMin = Math.min(...sc.layers.map(l => l.sp)), dens = sc.layers.map(l => (spMin / l.sp) ** 2);
    const gs = { Fine: 0.8, Coarse: 1.3 }[tr.Gravel] || 1, cols = sc.layers.map(l => stoneCol(l));
    const paper = sc.layers.map(l => lum(l.col) > 0.3), light = sc.layers.map(l => { const k = Math.min(1, 0.76 / Math.max(lum(l.col), 0.01)); return l.col.map(v => v * k); });
    const wt = sc.share.map((x, j) => (x * Math.pow(dens[j], 0.7) + 0.03) * (paper[j] ? 1.8 : 1)), wSum = wt.reduce((a, b) => a + b, 0);
    const pad = folds === 'Strata' ? 0.14 : folds === 'Aurora' ? 0.02 : 0.05;
    const belts = sc.share.map((x, j) => ({ lo: r0 + span * cum[j], hi: r0 + span * cum[j + 1], wall: span * (0.07 + 0.15 * R()) }));     // (about where each belt lies: for the list's small pictures)
    const stepOf = j => terrace * (j - (nL - 1) / 2), rOf = x => r0 + span * (cum[Math.floor(x)] + (x - Math.floor(x)) * (cum[Math.floor(x) + 1] - cum[Math.floor(x)]));
    const first = n; let maxSize = bodyR;
    if (centre === 'eclipse') put(i, -1, 0, 0, bodyR, sc.eclipse.col, 0, 2, R());
    const planets = sc.stones.slice(0, 10).map(s => {            // the piece's spheres: further down the piece, further out
      const f = clamp(s.y / sc.H, 0.04, 0.98), j = Math.max(0, cum.findIndex(c => c > f) - 1), x = j + clamp((f - cum[j]) / Math.max(cum[j + 1] - cum[j], 1e-4), 0.02, 0.98);
      const size = clamp(s.r * 9, 0.12, s.giant ? 1.3 : 0.8); maxSize = Math.max(maxSize, size);
      put(i, x, s.x * 6.283 + R() * 0.5, stepOf(j) + gauss(R) * 0.01 * rOf(x), size, s.col, kep(rOf(x)), 1, R()); return kept();
    });
    const special = n - first, mean = [0, 0, 0];
    for (let k = 0; k < PER_SYS; k++) {
      let w = R() * wSum, j = 0; while (j < nL - 1 && w > wt[j]) w -= wt[j++];
      let q = pad + R() * (1 - 2 * pad);
      if (folds === 'Rings') q = clamp((Math.floor(R() * 3) + 0.5) / 3 + gauss(R) * 0.03, 0.01, 0.99);          // three thin ringlets
      if (folds === 'Curtain') q = 0.5 + (q - 0.5) * 0.3;                                                       // a thin wall
      const x = j + q, r = rOf(x), size = Math.max(0.008, sc.layers[j].sp * 4.2 * gs * (0.4 + 1.5 * R() ** 4)), sd = R(), sh = shadeOf(sd), lit = paper[j] && R() < 0.74, c = lit ? light[j] : cols[j];
      if (size > maxSize) maxSize = size;
      mean[0] += c[0]; mean[1] += c[1]; mean[2] += c[2];
      put(i, x, R() * 6.283, stepOf(j) + (folds === 'Curtain' ? (R() - 0.5) * belts[j].wall : gauss(R) * (folds === 'Aurora' ? 0.03 : 0.012) * r), size, [c[0] * sh, c[1] * sh, c[2] * sh], kep(r), lit ? 0.25 : 0, sd);
    }
    return { i, code, sc, at: at[i], nrm, Rs, first, special, count: PER_SYS, planets, belts, cols, mean: mean.map(c => c / PER_SYS), rho: rhoOf[i], centre, bodyR, maxSize, seed: R() * 6.283,
      // a black hole's disc: pale near the hole, and toward its rim the strongest of the piece's own inks, warmed
      disc: centre === 'hole' ? [mixc(sc.glint, [1, 0.88, 0.7], 0.55), mixc(cols.reduce((a, c) => Math.max(...c) - Math.min(...c) > Math.max(...a) - Math.min(...a) ? c : a), [0.92, 0.36, 0.15], 0.5)] : null };
  });
  // the cairn: a pile of pale stones at the centre. Its "bands" are one unit wide each, so a stone's A.x is its distance
  // from the middle.
  let cairn = null;
  if (home) {
    SYS.set([0, 0, 0, 2, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], N_SYS * 24);
    for (let k = 0; k < EDGE_ROWS; k++) E.fill(k, (N_SYS * EDGE_ROWS + k) * EDGE_N, (N_SYS * EDGE_ROWS + k + 1) * EDGE_N);
    const RC = rng(4), first = n;
    for (const [r, th, y, size] of [[0.42, 0.4, 0.3, 0.44], [0.42, 2.6, 0.28, 0.42], [0.4, 4.6, 0.3, 0.4], [0.2, 1.3, 0.82, 0.33], [0.2, 4.3, 0.84, 0.31], [0.03, 0, 1.3, 0.25], [0.02, 2, 1.62, 0.16]]) {
      const sh = 0.88 + 0.24 * RC(); put(N_SYS, r, th, y, size, CAIRN_STONE.map(c => c * sh), 0, 0, RC());
    }
    cairn = { first, count: n - first };
  }
  // far stars inside the cluster: most along the arms, some round the centre, some anywhere in the disc
  const RF = rng(layout + 9), FP = new Float32Array(FIELD * 4), FK = new Uint8Array(FIELD * 4);
  for (let i = 0; i < FIELD; i++) {
    const kind = RF(); let rho, ang;
    if (kind < 0.58) { rho = 40 + 760 * Math.pow(RF(), 0.8); ang = phase + arm(rho, i % 2) + gauss(RF) * 0.3; }
    else if (kind < 0.8) { rho = Math.abs(gauss(RF)) * 110 + 8; ang = RF() * 6.283; }
    else { rho = 950 * Math.sqrt(RF()); ang = RF() * 6.283; }
    FP.set([Math.cos(ang) * rho, gauss(RF) * (14 + 0.07 * rho), Math.sin(ang) * rho, 0.12 + 0.5 * RF() ** 3], i * 4);
    const tint = mixc([0.82, 0.82, 0.85], sys[Math.floor(RF() * M)].mean, 0.45 * RF());
    FK.set([byte(tint[0]), byte(tint[1]), byte(tint[2]), byte(RF())], i * 4);
  }
  // to the GPU: one set of buffers for the cluster, and for each system a view of its own stretch of them
  const bufs = [still(A.subarray(0, n * 4)), still(K.subarray(0, n * 4)), still(S.subarray(0, n * 3)), still(FP), still(FK)], vaos = [];
  const stretch = first => {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); vaos.push(vao);
    attrib(quad, 0, 2, gl.FLOAT, false, 0, 0, false); attrib(bufs[0], 1, 4, gl.FLOAT, false, 0, first * 16, true);
    attrib(bufs[1], 2, 4, gl.UNSIGNED_BYTE, true, 0, first * 4, true); attrib(bufs[2], 3, 3, gl.FLOAT, false, 0, first * 12, true);
    return vao;
  };
  for (const s of sys) s.vao = stretch(s.first);
  if (cairn) cairn.vao = stretch(cairn.first);
  const fieldVao = gl.createVertexArray(); gl.bindVertexArray(fieldVao); vaos.push(fieldVao);
  attrib(bufs[3], 0, 4, gl.FLOAT, false, 0, 0, false); attrib(bufs[4], 1, 4, gl.UNSIGNED_BYTE, true, 0, 0, false);
  gl.bindVertexArray(null);
  const table = (fmt, w, h, kind, data, type = gl.FLOAT) => { const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, fmt, w, h, 0, kind, type, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); return tx; };
  return { n: num, home, phase, sys, SYS, E, PA, PS, bufs, vaos, fieldVao, sysTex: table(gl.RGBA32F, 6, N_SYS + 1, gl.RGBA, SYS), edgeTex: table(gl.R32F, EDGE_N, (N_SYS + 1) * EDGE_ROWS, gl.RED, E), bokTex: table(gl.RGBA8, EDGE_N, (N_SYS + 1) * EDGE_ROWS, gl.RGBA, BK, gl.UNSIGNED_BYTE), cairn };
}
function dispose(cl) { for (const b of cl.bufs) gl.deleteBuffer(b); for (const v of cl.vaos) gl.deleteVertexArray(v); gl.deleteTexture(cl.sysTex); gl.deleteTexture(cl.edgeTex); gl.deleteTexture(cl.bokTex); }
// where sphere idx of a cluster is now (the same sum the vertex shader does)
function posOf(cl, idx) {
  const { PA: A, PS: S, SYS, E } = cl, si = S[idx * 3], o = si * 24, x = A[idx * 4], th = A[idx * 4 + 1] + S[idx * 3 + 1] * t;
  let rr = 0;
  if (x >= 0) {
    const j = Math.floor(x), turn = (th + SYS[o + 17] * x) / 6.2832, fa = (turn - Math.floor(turn)) * EDGE_N, a0 = Math.floor(fa) & (EDGE_N - 1), a1 = (a0 + 1) & (EDGE_N - 1), k = fa - Math.floor(fa), row = (si * EDGE_ROWS + j) * EDGE_N;
    const lo = E[row + a0] * (1 - k) + E[row + a1] * k, hi = E[row + EDGE_N + a0] * (1 - k) + E[row + EDGE_N + a1] * k; rr = lo + (hi - lo) * (x - j);
  }
  const y = A[idx * 4 + 2] + SYS[o + 7] * rr * Math.sin(SYS[o + 11] * th + SYS[o + 15]), tilt = SYS[o + 16] * rr / SYS[o + 3];
  const lx = rr * Math.cos(th), z0 = rr * Math.sin(th), lz = z0 * Math.cos(tilt) - y * Math.sin(tilt), ly = z0 * Math.sin(tilt) + y * Math.cos(tilt);
  return [SYS[o] + SYS[o + 4] * lx + SYS[o + 8] * lz + SYS[o + 12] * ly, SYS[o + 1] + SYS[o + 5] * lx + SYS[o + 9] * lz + SYS[o + 13] * ly, SYS[o + 2] + SYS[o + 6] * lx + SYS[o + 10] * lz + SYS[o + 14] * ly];
}
// Every cluster has a number, and its number gives it its place on the map (they lie on a spiral, the cairn's in the
// middle), the way its arms wind, and its 36 seeds. So a cluster is the same for everyone and on every visit.
const clusterAt = n => {
  const a = n * 2.39996, r = 5500 * Math.sqrt(n); return [Math.cos(a) * r, (rng(7000 + n)() - 0.5) * 2600, Math.sin(a) * r];
};
const clusterPhase = n => n === 0 ? 0 : rng(8000 + n)() * 6.283;
const clusterCodes = n => n === 0 ? CODES : codesFrom(rng(20261115 + n * 7919), null);
const clusterName = n => n === 0 ? '石冢星团' : `星团 ${n}`;
// Cluster `to` as it is seen from cluster `from`: in its true direction, drawn no nearer than 8,500 and no farther than 12,500.
function farOf(from, to) {
  const a = clusterAt(from), p = clusterAt(to).map((v, i) => v - a[i]), d = Math.hypot(...p), k = clamp(d, 8500, 12500) / d;
  return { n: to, pos: p.map(v => v * k), phase: clusterPhase(to), home: to === 0 };
}
// The other clusters in sight from cluster n: ten in all, the three nearest that are full and the nearest that have room
// (more full ones only when fewer have room), so that from any cluster the open ones are one trip away; and also the
// cairn's wherever it is, and the one you came from (cameFrom).
let cameFrom = null;
function makeFars(n, from) {
  const here = clusterAt(n), all = [];
  for (let m = 0; m < N_CLUSTERS; m++) if (m !== n) all.push({ m, d: Math.hypot(...clusterAt(m).map((v, i) => v - here[i])) });
  all.sort((a, b) => a.d - b.d);
  const open = all.filter(q => (counts[q.m] || 0) < FIG_CAP), shut = all.filter(q => (counts[q.m] || 0) >= FIG_CAP);
  const nShut = Math.min(shut.length, Math.max(N_FAR_FULL, N_FAR - open.length));
  const out = [...shut.slice(0, nShut), ...open.slice(0, N_FAR - nShut)].sort((a, b) => a.d - b.d).map(q => farOf(n, q.m));
  if (n !== 0 && !out.some(f => f.home)) out.push(farOf(n, 0));
  if (from) { const j = out.findIndex(f => f.n === from.n); if (j >= 0) out[j] = from; else out.push(from); }
  return out;
}

const FIG_CAP = 8;
let counts = {}, selectedFigure = null;
const sourceDir = '../source/upstream/space/';
const readJSON = path => fetch(sourceDir + path).then(response => response.json());
const figuresOf = async n => counts[n] ? (await readJSON(`clusters/${n}.json`)).figs : [];
const sysOf = codes => codes.map(c => C.sys.find(s => s.code === c)).filter(Boolean);
const midOf = q => q.length ? [0, 1, 2].map(k => q.reduce((a, s) => a + s.at[k], 0) / q.length) : [0, 1, 0];
const figSys = () => selectedFigure ? sysOf(selectedFigure.codes) : [];
const othersHere = () => C.figures.filter(f => f !== selectedFigure);

function openFig(figure = selectedFigure) {
  if (jumping || !ready) return;
  if (PHONE.matches) openPanel(false);
  selectedFigure = figure || C.figures[0] || null;
  $('figCard').hidden = false;
  renderFig(); makeLabels(); syncSheets(); wake();
}
function closeFig() {
  $('figCard').hidden = true;
  selectedFigure = null;
  renderFig(); makeLabels(); syncSheets(); wake();
}

function showFig() {
  const systems = figSys();
  if (jumping || !systems.length) return;
  const center = midOf(systems);
  const radius = Math.max(...systems.map(s => Math.hypot(...s.at.map((v, i) => v - center[i]))));
  go({ k: 'point', p: center }, Math.max(60, 2.3 * radius));
}
function savePicture() {
  draw();
  const c = document.createElement('canvas'), k = canvas.width / stageW; c.width = canvas.width; c.height = canvas.height;
  const x = c.getContext('2d'); x.drawImage(canvas, 0, 0);
  x.textBaseline = 'middle'; x.shadowColor = '#000'; x.shadowBlur = 6 * k;
  for (const s of figSys()) { const p = toScreen(s.at); if (p.z > 0) { x.font = `${11 * k}px ui-monospace, Menlo, monospace`; x.fillStyle = 'rgba(233, 225, 213, .85)'; x.fillText(s.code, (p.x + 12) * k, p.y * k); } }
  x.font = `600 ${17 * k}px ui-monospace, Menlo, monospace`; x.fillStyle = '#e0655c'; x.fillText(selectedFigure.name, 22 * k, c.height - 46 * k);
  x.font = `${11 * k}px ui-monospace, Menlo, monospace`; x.fillStyle = 'rgba(233, 225, 213, .8)'; x.fillText('Vigil 星座 · 0010', 22 * k, c.height - 24 * k);
  c.toBlob(b => { if (!b) return; const a = el('a', { href: URL.createObjectURL(b), download: `vigil-${selectedFigure.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'constellation'}.png` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png');
}

// ---- where you are: looking at a point from dist away, from the side given by yaw and pitch. The point is whatever you
// travelled to last (follow), and keeps up with it as it circles its centre.
const cam = { T: [0, 1, 0], dist: 420, yaw: 0.5, pitch: 0.42 }, aim = { dist: HOME, yaw: 0.5, pitch: 0.42 };
const view = { pos: [0, 0, 0], right: [1, 0, 0], up: [0, 1, 0], fwd: [0, 0, -1], rot: new Float32Array(9) };
let C = null, HOMEC = null, fars = [], fade = 1, jumping = false;
let offX = 0, offAim = 0, offY = 0, offYAim = 0, follow = { k: 'cairn' }, travel = null, lastInput = 0, raf = 0, last = 0, t = 0, ready = false, stageW = 1, stageH = 1, sel = -1, hover = null;
// What the view looks at. 'pin' is what a scroll leaves behind: the point P of the map that was under the pointer stays
// under it while the distance changes, which it does when the looked-at point is P + v * distance.
const targetOf = f => f.k === 'sys' ? C.sys[f.i].at : f.k === 'obj' ? posOf(C, f.idx) : f.k === 'point' ? f.p : f.k === 'pin' ? f.P.map((x, i) => x + f.v[i] * cam.dist) : [0, 1, 0];
function updateView() {
  const cp = Math.cos(cam.pitch), back = [Math.sin(cam.yaw) * cp, Math.sin(cam.pitch), Math.cos(cam.yaw) * cp];
  view.pos = cam.T.map((v, i) => v + back[i] * cam.dist);
  const f = back.map(v => -v), r = norm([-f[2], 0, f[0]]), u = cross(r, f);
  view.fwd = f; view.right = r; view.up = u;
  view.rot.set([r[0], u[0], f[0], r[1], u[1], f[1], r[2], u[2], f[2]]);
}
function go(f, dist, done, jump) {
  if (jumping && !jump) return;
  const to = targetOf(f), L = Math.hypot(...to.map((v, i) => v - cam.T[i])), d0 = cam.dist, d1 = clamp(dist, MIN_DIST, MAX_DIST);
  follow = f;
  travel = { from: cam.T.slice(), l0: Math.log(d0), l1: Math.log(d1), t0: performance.now(), done, jump,
    dur: jump ? (CALM ? 1.6 : 6) : CALM ? 0.35 : clamp(1.2 + 0.5 * Math.log(1 + L / Math.max(d0, d1)), 1.2, 4.2),
    bump: Math.max(0, Math.log(0.55 * L / Math.sqrt(d0 * d1))) };       // on a long trip, pull back far enough to see both ends
  wake();
}
// Travelling to another cluster. Its seeds are read and its systems built before leaving. Half way there, with both
// clusters small, the map changes hands: this cluster dims into the far picture of itself, everything is counted from the
// new cluster's centre from then on, and the new cluster brightens out of its far picture.
async function jump(j, then) {
  const F = fars[j];
  if (jumping || !ready || !F) return;
  jumping = true; showView('list'); hover = null; canvas.classList.remove('over');
  try {
    let next = HOMEC;
    if (!F.home) {
      $('where').textContent = `正在读取星团 ${F.n} 的 ${N_SYS} 枚种子…`;
      const codes = clusterCodes(F.n);
      const [scenes, figures] = await Promise.all([readScenes(codes), figuresOf(F.n)]);
      next = makeCluster(codes, scenes, F.n, F.phase, 5000 + F.n);
      next.figures = figures;
    }
    const d = MAP;
    go({ k: 'point', p: F.pos.slice() }, d, () => { fade = 1; jumping = false; aim.dist = d; if (then) then(); }, { next, P: F.pos.slice(), swapped: false });
  } catch (e) { jumping = false; toast(String(e && e.message || e)); }
}
// travel to cluster n, whether or not it is in sight, and then do something there
function travelTo(n, then) {
  if (C.n === n) return then && then();
  let j = fars.findIndex(f => f.n === n);
  if (j < 0) { fars.push(farOf(C.n, n)); j = fars.length - 1; makeLabels(); }
  jump(j, then);
}
function jumpStep(e) {
  const J = travel.jump;
  if (!J.swapped && e < 0.5) { fade = 1 - smooth(0.34, 0.5, e); return; }
  if (!J.swapped) {
    J.swapped = true;
    const old = C, P = J.P;
    travel.from = travel.from.map((v, i) => v - P[i]); follow = { k: 'cairn' };
    if (!old.home) dispose(old);
    C = J.next; cameFrom = { n: old.n, pos: P.map(v => -v), phase: old.phase, home: old.home }; fars = makeFars(C.n, cameFrom); sel = -1; selectedFigure = null; $('figCard').hidden = true; syncSheets();
    makeLabels(); renderList(); renderFig();
  }
  fade = smooth(0.5, 0.66, e);
}
const atHome = then => travelTo(0, then);     // do something that belongs to the cairn's cluster, going there first
function rayAt(cx, cy) {
  const ty = Math.tan(FOV / 2), tx = ty * stageW / stageH, x = (cx / stageW * 2 - 1 - offX) * tx, y = (1 - cy / stageH * 2 - offY) * ty;
  return norm(view.fwd.map((v, i) => v + view.right[i] * x + view.up[i] * y));
}
const sizeOnScreen = s => s.Rs * (stageH / 2 / Math.tan(FOV / 2)) / Math.hypot(s.at[0] - view.pos[0], s.at[1] - view.pos[1], s.at[2] - view.pos[2]);
// What is under the pointer. A name on the map counts as the thing it names. Then a stone of the cairn's, then a planet or
// the centre of a system seen close, then a system (anywhere on it when it is seen close), the cairn or another cluster.
// Among equals, the one nearest you. Single belt stones are not for clicking.
function pick(cx, cy) {
  for (const l of labelShown) if (cx >= l.x + 3 && cx <= l.x + 15 + l.w && cy >= l.y - 13 && cy <= l.y + 13) return l.hit;
  const o = view.pos, d = rayAt(cx, cy), ppu = stageH / 2 / Math.tan(FOV / 2);
  let best = null;
  const test = (p, r, minPx, cls, hit) => {
    const wx = p[0] - o[0], wy = p[1] - o[1], wz = p[2] - o[2], tt = wx * d[0] + wy * d[1] + wz * d[2];
    if (tt < 0.01) return;
    const tol = Math.max(r, tt * minPx / ppu), miss = (wx * wx + wy * wy + wz * wz - tt * tt) / (tol * tol);
    if (miss > 1) return;
    // of two things of a kind the nearer one wins, except far systems, where the one nearer the pointer does
    if (!best || cls < best.cls || (cls === best.cls && (cls === 2 ? miss < best.miss : tt < best.tt))) best = { cls, tt, miss, ...hit };
  };
  if (C.home) {
    test([0, 1, 0], 1.5, 14, 2, { k: 'cairn' });
  }
  for (const s of C.sys) {
    if (sizeOnScreen(s) < 110) { test(s.at, s.Rs * 0.75, 16, 2, { k: 'sys', i: s.i }); continue; }
    test(s.at, Math.max(0.9, s.bodyR), 10, 1, { k: 'sys', i: s.i });
    for (const idx of s.planets) test(posOf(C, idx), C.PA[idx * 4 + 3] * 1.15, 8, 1, { k: 'obj', idx });
    const dn = dot(d, s.nrm);                                    // anywhere on its plane, within its belts
    if (Math.abs(dn) > 1e-4) { const tt = ((s.at[0] - o[0]) * s.nrm[0] + (s.at[1] - o[1]) * s.nrm[1] + (s.at[2] - o[2]) * s.nrm[2]) / dn;
      if (tt > 0 && Math.hypot(o[0] + d[0] * tt - s.at[0], o[1] + d[1] * tt - s.at[1], o[2] + d[2] * tt - s.at[2]) < s.Rs && (!best || best.cls > 3)) best = { cls: 3, tt, k: 'sys', i: s.i }; }
  }
  if (cam.dist > 1200) fars.forEach((f, j) => test(f.pos, 620, 26, 2, { k: 'far', j }));
  return best;
}
function clickAt(cx, cy) {
  if (jumping) return;
  const hit = pick(cx, cy);
  if (!hit) { if (sel >= 0 || follow.k !== 'cairn' || $('v-list').hidden) homeView(); return; }   // empty space: let go, back to the opening view
  if (hit.k === 'cairn') openCairn();
  else if (hit.k === 'fig') openFig(hit.figure);
  else if (hit.k === 'sys') openSys(hit.i, true);
  else if (hit.k === 'far') jump(hit.j);
  else { openSys(C.PS[hit.idx * 3], false); go({ k: 'obj', idx: hit.idx }, Math.max(0.8, C.PA[hit.idx * 4 + 3] * 5)); }
}

// ---- the panels
let pieceFor = null;
function showView(name) { for (const v of ['list', 'sys', 'cairn', 'mint', 'far']) $('v-' + v).hidden = v !== name; if (name !== 'sys') sel = -1; syncPiece(); }
function openPanel(yes) { if (yes && PHONE.matches && !$('figCard').hidden) { $('figCard').hidden = true; selectedFigure = null; makeLabels(); renderFig(); } $('panel').hidden = !yes; $('openPanel').hidden = yes; syncSheets(); syncPiece(); wake(); }
// The panel floats over the map's right side, so while it shows, the middle of the view (where what you travel to comes
// to rest) is the middle of the map that is left: offX shifts the whole picture left by half the panel's width, in the
// view's own units (the stage is 2 wide).
function setOff() {
  if (PHONE.matches) {                               // a phone: the sheet open at the bottom moves the middle up by the share it covers
    const sh = !$('panel').hidden ? $('panel') : !$('figCard').hidden ? $('figCard') : null;
    offAim = 0; offYAim = sh ? Math.min(0.6, sh.offsetHeight / stageH) : 0;
  } else { offYAim = 0; offAim = $('panel').hidden ? 0 : -($('panel').offsetWidth + 14) / stageW; }
}
// one sheet at a time on a phone; the buttons in the corners give way while one is open
function syncSheets() { $('app').classList.toggle('sheet', PHONE.matches && (!$('panel').hidden || !$('figCard').hidden)); setOff(); }
// The piece itself, moving, in the panel of the system that is drawn from it. It runs only while that panel shows.
function syncPiece() {
  const want = C && !$('panel').hidden && !$('v-sys').hidden && sel >= 0 ? C.sys[sel] : null;
  if (want === pieceFor) return;
  const box = $('pieceBox');
  pieceFor = want; box.replaceChildren();
  if (!want) return;
  const f = document.createElement('iframe'), q = `embed=1&pad=0&seed=${encodeURIComponent(want.code)}`;
  f.title = `Vigil 作品 ${want.code}`; f.style.aspectRatio = `1 / ${want.sc.H}`;
  f.srcdoc = pieceSrcdoc(q);
  box.style.position = 'relative';
  box.append(f);
  const loading = renderNotice(box);
  loading.style.background = '#000';
  f.addEventListener('load', function reveal() {
    if (!f.isConnected) return;
    const L = f.contentWindow.__lab;
    if (!L?.R.ok) return;
    if (L.fps) loading.remove();
    else requestAnimationFrame(reveal);
  }, { once: true });
}
function openSys(i, fly) {
  if (jumping) return;
  const s = C.sys[i], tr = s.sc.traits;
  sel = i;
  $('sysCode').textContent = s.code;
  $('sysSub').textContent = [tr.Palette, tr.Folds, tr.Edge, tr.Rare !== 'none' ? tr.Rare : ''].filter(Boolean).join(' · ');
  $('traits').replaceChildren(...Object.entries(tr).filter(([, v]) => v !== 'none').flatMap(([k, v]) =>
    [el('dt', {}, vigilTraitLabels[k] || k), el('dd', {}, v)]));
  showView('sys'); openPanel(true);
  if (fly) go({ k: 'sys', i }, s.Rs * 2.1);
}
function openCairn() { if (jumping) return; atHome(() => { showView('cairn'); openPanel(true); go({ k: 'cairn' }, 7); }); }
function toMap() { if (jumping) return; showView('list'); go({ k: 'cairn' }, MAP); }
function toFar() { if (jumping) return; showView('far'); renderFar(); openPanel(true); go({ k: 'cairn' }, FAR_VIEW); }
// The panel's list of the other clusters in sight, with how many constellations each holds: those with room first, then
// the full ones, each nearest first. A click on one travels to it; pointing at one marks it on the map.
function renderFar() {
  const here = clusterAt(C.n), d = n => Math.hypot(...clusterAt(n).map((v, i) => v - here[i]));
  $('farWhere').textContent = `从${clusterName(C.n)}可以飞往以下星团。每个星团最多有 ${FIG_CAP} 个星座。`;
  const full = n => (counts[n] || 0) >= FIG_CAP;
  $('farRows').replaceChildren(...fars.map((f, j) => ({ f, j, d: d(f.n) })).sort((a, b) => full(a.f.n) - full(b.f.n) || a.d - b.d).map(({ f, j }) => {
    const n = counts[f.n] || 0, mark = h => () => { hover = h; labelKey = ''; wake(); };
    const row = el('button', { type: 'button', onclick: () => travelTo(f.n), onpointerenter: mark({ k: 'far', j }), onpointerleave: mark(null) },
      el('span', {}, clusterName(f.n)), el('small', { className: n >= FIG_CAP ? 'full' : '' }, n >= FIG_CAP ? '已满' : `${n} / ${FIG_CAP}`));
    return row;
  }));
}
function homeView() { if (jumping) return; showView('list'); go({ k: 'cairn' }, HOME); }
function el(tag, props, ...kids) { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; }
function renderNotice(slot) {
  const notice = el('div', {}, '正在渲染画面…');
  notice.setAttribute('role', 'status');
  Object.assign(notice.style, { position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: '12px', pointerEvents: 'none' });
  slot.append(notice);
  return notice;
}

function renderFig() {
  const box = $('figDo');
  $('figName').textContent = selectedFigure?.name || '';
  if ($('figCard').hidden) return;
  if (!C.figures.length) {
    box.replaceChildren(el('p', { className: 'dim' }, '这个星团里还没有人留下星座。'));
    return;
  }
  selectedFigure ??= C.figures[0];
  const figure = selectedFigure;
  const picker = el('select', {}, ...C.figures.map((f, i) => el('option', { value: i, selected: f === figure }, f.name)));
  picker.setAttribute('aria-label', '选择星座');
  picker.onchange = () => { openFig(C.figures[picker.selectedIndex]); showFig(); };
  box.replaceChildren(picker, el('p', {}, `${figure.name} 由 ${figure.codes.length} 个星系连成。`),
    el('ol', { className: 'fig' }, ...sysOf(figure.codes).map(s =>
      el('li', {}, el('button', { type: 'button', className: 'link', onclick: () => openSys(s.i, true) }, s.code)))),
    el('div', { className: 'row' }, el('button', { type: 'button', className: 'btn', onclick: showFig }, '查看全貌'),
      el('button', { type: 'button', className: 'btn', onclick: savePicture }, '保存星图')));
}
// a system's belts as a small picture: its centre, then a ring for each belt in the belt's colour
function swatch(s) {
  const r0 = s.belts[0].lo, mid = s.centre === 'star' ? `${css(s.sc.glint)} 0 7%, #000 7% 16%` : s.centre === 'eclipse' ? `#000 0 8%, ${css(s.sc.eclipse.corona)} 8% 11%, #000 11% 16%` : `#000 0 9%, ${css(s.sc.glint)} 9% 10.5%, #000 10.5% 16%`;
  const stops = [mid];
  s.belts.forEach((b, j) => { const a = 16 + 84 * (b.lo - r0) / (s.Rs - r0), z = 16 + 84 * (b.hi - r0) / (s.Rs - r0); stops.push(`${css(s.cols[j].map(c => c * 0.85))} ${a.toFixed(1)}% ${z.toFixed(1)}%`, `#000 ${z.toFixed(1)}% ${(z + 1.5).toFixed(1)}%`); });
  return `radial-gradient(circle closest-side, ${stops.join(', ')}, #000 100%)`;
}
function renderList() {
  $('nSys').textContent = `(${C.sys.length})`; $('filter').value = '';
  $('emptyFilter').hidden = true;
  $('whichCluster').textContent = clusterName(C.n);
  $('rows').replaceChildren(...[...C.sys].sort((a, b) => a.rho - b.rho).map(s => {
    const tr = s.sc.traits, sub = [tr.Palette, tr.Folds, s.centre === 'eclipse' ? 'Eclipse' : s.centre === 'hole' ? 'Black hole' : '', tr.Rare !== 'none' ? tr.Rare : ''].filter(Boolean).join(' · ');
    const row = el('button', { type: 'button', onclick: () => openSys(s.i, true) }, el('div', { className: 'sw' }), el('span', {}, s.code, el('small', {}, sub)));
    row.firstChild.style.background = swatch(s); row.dataset.find = `${s.code} ${sub}`.toLowerCase();
    return row;
  }));
}
let toastTimer = 0;
function toast(text) { $('toast').textContent = text; $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').hidden = true, 5200); }

// ---- names on the map: each system's seed beside it, the cairn's beside the cairn, and one beside every other cluster.
// A name can be clicked like the thing it names (pick looks through labelShown).
let labels = [], labelShown = [], labelKey = '';
function makeLabels() {
  labels = C.sys.map(s => ({ e: el('div', {}, s.code), s, hit: { k: 'sys', i: s.i } }));
  if (C.home) labels.push({ e: el('div', {}, '石冢'), hit: { k: 'cairn' } });
  if (selectedFigure) labels.push({ e: el('div', {}, selectedFigure.name), fig: midOf(figSys()), active: true, hit: { k: 'fig', figure: selectedFigure } });
  for (const f of othersHere()) { const q = sysOf(f.codes); labels.push({ e: el('div', {}, f.name), fig: midOf(q), of: q, hit: { k: 'fig', figure: f } }); }       // other people's: shown while you point at one of their systems
  fars.forEach((f, j) => {                       // another cluster: its name, and under it how many constellations it holds ("full" in red when it has no room)
    const n = counts[f.n] || 0, e = el('div', {}, clusterName(f.n));
    if (n) e.append(el('span', { className: n >= FIG_CAP ? 'held full' : 'held' }, n >= FIG_CAP ? '已满' : `${n} / ${FIG_CAP}`));
    labels.push({ e, far: f, hit: { k: 'far', j } });
  });
  $('labels').replaceChildren(...labels.map(l => l.e));
  for (const l of labels) l.w = l.e.offsetWidth;
  labelKey = ''; labelShown = [];
  if (!$('v-far').hidden) renderFar();
}
// where a point of the map is on the stage, in CSS pixels, and how far in front of you
function toScreen(p) {
  const ty = Math.tan(FOV / 2), tx = ty * stageW / stageH, w = [p[0] - view.pos[0], p[1] - view.pos[1], p[2] - view.pos[2]], z = dot(w, view.fwd);
  return { x: (dot(w, view.right) / (z * tx) + offX + 1) / 2 * stageW, y: (1 - dot(w, view.up) / (z * ty) - offY) / 2 * stageH, z };
}
function placeLabels() {
  const key = `${offX.toFixed(4)}|${offY.toFixed(4)}|${view.pos.map(v => v.toFixed(3))}|${cam.yaw.toFixed(4)}|${cam.pitch.toFixed(4)}|${stageW}|${stageH}|${sel}|${hoverId(hover)}|${fade.toFixed(2)}|${jumping}`;
  if (key === labelKey) return; labelKey = key;
  const ppu = stageH / 2 / Math.tan(FOV / 2), farSee = smooth(1300, 2600, cam.dist);
  const all = labels.map(l => {
    const { x, y, z } = toScreen(l.s ? l.s.at : l.far ? l.far.pos : l.fig || [0, 2.2, 0]), size = (l.s ? l.s.Rs : l.far ? 600 : 2) * ppu / z;
    const on = !l.fig && ((!!hover && hover.k === l.hit.k && hover.i === l.hit.i && hover.j === l.hit.j) || (!!l.s && sel === l.s.i));
    const can = l.far ? farSee > 0.05 && !jumping : fade > 0.6 && (l.of ? (h => !!h && l.of.includes(h))(hover && hover.k === 'sys' ? C.sys[hover.i] : sel >= 0 ? C.sys[sel] : null) : l.s || l.fig ? cam.dist < 2400 : z < 700);
    return { l, x, y, z, on, opacity: l.far ? 0.75 * farSee : l.fig ? 0.95 : clamp(1.5 - z / 650, 0.3, 0.8),
      show: can && z > 0.5 && x > -40 && x < stageW + 10 && y > 0 && y < stageH + 10 && size < 0.42 * Math.min(stageW, stageH) };
  }).sort((a, b) => b.on - a.on || !!b.l.fig - !!a.l.fig || a.z - b.z);
  labelShown = [];
  for (const q of all) {                         // nearest first; a name that would sit on another is left out
    if (q.show && !q.on && labelShown.some(p => Math.abs(p.x - q.x) < 92 && Math.abs(p.y - q.y) < 15)) q.show = false;
    q.l.e.hidden = !q.show; if (!q.show) continue;
    labelShown.push({ x: q.x, y: q.y, w: q.l.w, hit: q.l.hit });
    q.l.e.style.transform = `translate(${(q.x + 9).toFixed(1)}px, ${(q.y - 8).toFixed(1)}px)`;
    q.l.e.style.opacity = q.on ? 1 : q.opacity.toFixed(2); q.l.e.className = q.on ? 'on' : q.l.active ? 'mark' : '';
  }
}
let heldShown = '';
function placeText() {
  const d = cam.dist, free = follow.k === 'pin' || follow.k === 'point', off = Math.hypot(...cam.T);
  let s = follow.k === 'sys' ? C.sys[follow.i] : follow.k === 'obj' ? C.sys[C.PS[follow.idx * 3]] : null;
  if (free && d < 400) s = C.sys.find(q => Math.hypot(q.at[0] - cam.T[0], q.at[1] - cam.T[1], q.at[2] - cam.T[2]) < q.Rs * 1.5) || null;   // looking at a system after a scroll or a drag
  const text = jumping ? (travel ? '正在飞向另一星团' : $('where').textContent)
    : s ? (d > s.Rs * 9 ? `${s.code} 附近` : `${s.code} · ${s.sc.traits.Palette} · ${s.sc.traits.Folds}`)
    : d > 2600 ? (C.home ? '石冢星团' : `星团 ${C.n}`)
    : C.home ? (free && off > 60 ? '石冢星团' : d < 30 ? '石冢旁' : d < 520 ? '星团中心 · 石冢附近' : '石冢星团')
    : d < 520 && !(free && off > 60) ? `星团 ${C.n} 中心附近` : `星团 ${C.n}`;
  if ($('where').textContent !== text) $('where').textContent = text;
  // after a line that names the cluster, how many constellations it holds, as in the list of clusters in sight
  const n = counts[C.n] || 0, held = !jumping && !s ? (n >= FIG_CAP ? '已满' : `${n} / ${FIG_CAP}`) : '';
  if (held !== heldShown) { heldShown = held; $('whereHeld').replaceChildren(...held ? [' · ', el('span', { className: n >= FIG_CAP ? 'full' : '' }, held)] : []); }
}

// ---- input: a click (or tap) travels, a drag turns you around the point you look at, the wheel (or a pinch) zooms
const ptrs = new Map(); let downAt = null, dragged = false, pinch0 = 0, pinchDist0 = 0, rect = { left: 0, top: 0 }, hoverRaf = 0, hoverXY = null;
const spread = () => { const [a, b] = [...ptrs.values()]; return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0; };
function wake() { lastInput = performance.now(); start(); }
const wantDist = () => travel ? Math.exp(travel.l1) : aim.dist;
function zoomTo(d) {
  d = clamp(d, MIN_DIST, MAX_DIST);
  if (travel && !travel.jump) travel.l1 = Math.log(d);
  if (!travel) { if (follow.k === 'pin') follow = { k: 'point', p: cam.T.slice() }; aim.dist = d; }
  wake();
}
// The wheel zooms toward what is under the pointer, as a map does: a system or a sphere there if there is one, otherwise
// the point at the distance you are looking at.
function zoomAt(d, cx, cy) {
  if (travel || !ready) return zoomTo(d);
  const o = view.pos, ray = rayAt(cx, cy), h = pick(cx, cy);
  const at = h && !h.tt && h.k === 'sys' ? C.sys[h.i].at : null;      // (a name was under the pointer: its system's distance)
  const tt = at ? (at[0] - o[0]) * ray[0] + (at[1] - o[1]) * ray[1] + (at[2] - o[2]) * ray[2] : h && h.tt && h.k !== 'far' ? h.tt : cam.dist / dot(ray, view.fwd), P = o.map((x, i) => x + ray[i] * tt);
  follow = { k: 'pin', P, v: cam.T.map((x, i) => (x - P[i]) / cam.dist) };
  aim.dist = clamp(d, MIN_DIST, MAX_DIST); wake();
}
canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 1) { downAt = { x: e.clientX, y: e.clientY }; dragged = false; }
  else { dragged = true; pinch0 = spread(); pinchDist0 = wantDist(); }
});
canvas.addEventListener('pointermove', e => {
  const p = ptrs.get(e.pointerId);
  if (!p) { if (e.pointerType === 'mouse' && ready) { hoverXY = [e.clientX - rect.left, e.clientY - rect.top]; if (!hoverRaf) hoverRaf = requestAnimationFrame(doHover); } return; }
  const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (ptrs.size >= 2) { const s = spread(); if (pinch0 > 0 && s > 0) zoomTo(pinchDist0 * pinch0 / s); return; }
  if (!dragged && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 6) return;
  if (!dragged) { dragged = true; canvas.classList.add('drag'); if (follow.k === 'pin') follow = { k: 'point', p: cam.T.slice() }; return; }
  aim.yaw -= dx * 0.005; aim.pitch = clamp(aim.pitch + dy * 0.005, -1.45, 1.45); wake();
});
function hoverId(h) { return h ? h.k + (h.i ?? h.j ?? h.n ?? h.idx ?? '') : ''; }
function doHover() {
  hoverRaf = 0; if (!hoverXY || ptrs.size || jumping) return;
  const h = pick(hoverXY[0], hoverXY[1]), was = hoverId(hover);
  hover = h; canvas.classList.toggle('over', !!h);
  if (hoverId(h) !== was) { if (raf) placeLabels(); else frameOnce(); }
}
const release = e => {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.delete(e.pointerId);
  if (e.type === 'pointerup' && !dragged && ptrs.size === 0 && ready) clickAt(e.clientX - rect.left, e.clientY - rect.top);
  if (ptrs.size === 0) { dragged = false; canvas.classList.remove('drag'); }
  else if (ptrs.size === 1) { const [q] = ptrs.values(); downAt = { x: q.x, y: q.y }; }
};
canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);
canvas.addEventListener('pointerleave', () => { hoverXY = null; if (hover) { hover = null; canvas.classList.remove('over'); frameOnce(); } });
canvas.addEventListener('wheel', e => { e.preventDefault(); zoomAt(wantDist() * Math.exp(e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX - rect.left, e.clientY - rect.top); }, { passive: false });
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  if (e.key === 'Escape' && ready) toMap();
});
$('navMap').onclick = () => ready && toMap();
$('navFar').onclick = () => ready && toFar();
$('figCount').onclick = () => ready && openFig();
$('hidePanel').onclick = () => openPanel(false); $('openPanel').onclick = () => openPanel(true);
for (const b of document.querySelectorAll('[data-hide]')) b.onclick = () => openPanel(false);
for (const b of document.querySelectorAll('[data-back]')) b.onclick = () => showView('list');
$('navCairn').onclick = () => ready && openCairn();
$('navDraw').onclick = () => ready && ($('figCard').hidden ? openFig() : closeFig());
$('figClose').onclick = closeFig;
$('navMint').onclick = () => { showView('mint'); openPanel(true); };
$('filter').oninput = e => {
  const query = e.target.value.trim().toLowerCase();
  for (const row of $('rows').children) row.hidden = !row.dataset.find.includes(query);
  $('emptyFilter').hidden = !!$('rows').querySelector('button:not([hidden])');
};
document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
function start() { if (!raf && !document.hidden && ready) { last = performance.now(); raf = requestAnimationFrame(frame); } }
function stop() { cancelAnimationFrame(raf); raf = 0; }
function frameOnce() { if (ready && !raf) { updateView(); placeLabels(); } }
function resize() {
  const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.5);
  rect = r; stageW = Math.max(1, r.width); stageH = Math.max(1, r.height); setOff(); if (!ready) offX = offAim;
  canvas.width = Math.round(stageW * dpr); canvas.height = Math.round(stageH * dpr);
  if (ready) { draw(); placeLabels(); }
}
new ResizeObserver(resize).observe($('stage'));
const ease = (k, dt) => 1 - Math.exp(-k * dt);
function step(now, dt) {
  t += dt;
  if (travel) {
    const k = Math.min(1, (now - travel.t0) / 1000 / travel.dur), e = k * k * k * (k * (k * 6 - 15) + 10);
    if (travel.jump) jumpStep(e);
    const to = targetOf(follow);
    cam.T = travel.from.map((v, i) => v + (to[i] - v) * e);
    cam.dist = Math.exp(travel.l0 + (travel.l1 - travel.l0) * e + travel.bump * Math.sin(Math.PI * e));
    if (k >= 1) { const done = travel.done; aim.dist = Math.exp(travel.l1); travel = null; if (done) done(); }
  } else { cam.dist += (aim.dist - cam.dist) * ease(6, dt); cam.T = targetOf(follow).slice(); }
  cam.yaw += (aim.yaw - cam.yaw) * ease(8, dt); cam.pitch += (aim.pitch - cam.pitch) * ease(8, dt);
  offX += (offAim - offX) * ease(6, dt); offY += (offYAim - offY) * ease(6, dt);
}
function frame(now) {
  raf = requestAnimationFrame(frame);
  const busy = travel || jumping || now - lastInput < 2500 || ptrs.size > 0;
  if (now - last < 1000 / ((busy ? FPS : IDLE_FPS) + 1)) return;
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  step(now, dt); draw(); placeLabels(); placeText();
}
function draw() {
  updateView();
  const w = canvas.width, h = canvas.height, ty = Math.tan(FOV / 2), tx = ty * w / h, f = 1 / ty, n = clamp(cam.dist * 0.02, 0.004, 4), fa = 60000;
  const proj = new Float32Array([f * h / w, 0, 0, 0, 0, f, 0, 0, -offX, -offY, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]);
  const dpr = w / stageW, px = h / 2 * f, o = view.pos;
  gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  // the ground, then the stars beyond, the other clusters and this cluster's far stars, all added up over it
  gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.BLEND);
  gl.useProgram(P_GROUND.p); gl.uniform1f(P_GROUND.u.uDpr, dpr); gl.bindVertexArray(groundVao); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
  gl.useProgram(P_PT.p); gl.uniformMatrix3fv(P_PT.u.uRot, false, view.rot); gl.uniform3fv(P_PT.u.uCam, o); gl.uniform2f(P_PT.u.uTan, tx, ty);
  gl.uniform1f(P_PT.u.uPx, px); gl.uniform1f(P_PT.u.uDpr, dpr); gl.uniform2f(P_PT.u.uOff, offX, offY);
  gl.uniform1f(P_PT.u.uSky, 1); gl.uniform1f(P_PT.u.uFade, 1); gl.bindVertexArray(skyVao); gl.drawArrays(gl.POINTS, 0, SKY);
  let np = 0;
  const plane = (p, R, u, v, kind, alpha, col, ph) => { planes.set([p[0], p[1], p[2], R, u[0], u[1], u[2], kind, v[0], v[1], v[2], alpha, col[0], col[1], col[2], ph], np * 16); np++; };
  const drawPlanes = () => { if (!np) return; gl.bindVertexArray(planeVao); gl.bindBuffer(gl.ARRAY_BUFFER, bufPlane); gl.bufferSubData(gl.ARRAY_BUFFER, 0, planes.subarray(0, np * 16)); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, np); np = 0; };
  for (const F of fars) plane(F.pos, CLUSTER_R, [1, 0, 0], [0, 0, 1], 1, 1, F.home ? mixc(PALE, LANTERN, 0.45) : PALE, F.phase);
  if (fade < 0.999) plane([0, 0, 0], CLUSTER_R, [1, 0, 0], [0, 0, 1], 1, 1 - fade, C.home ? mixc(PALE, LANTERN, 0.45) : PALE, C.phase);
  gl.useProgram(P_PLANE.p); gl.uniformMatrix4fv(P_PLANE.u.uProj, false, proj); gl.uniformMatrix3fv(P_PLANE.u.uRot, false, view.rot); gl.uniform3fv(P_PLANE.u.uCam, o);
  drawPlanes();
  gl.useProgram(P_PT.p); gl.uniform1f(P_PT.u.uSky, 0); gl.uniform1f(P_PT.u.uFade, fade); gl.bindVertexArray(C.fieldVao); gl.drawArrays(gl.POINTS, 0, FIELD);
  // which systems are in sight, how big each looks, and so how much of its gravel to draw
  const seen = [];
  for (const s of C.sys) {
    const wv = [s.at[0] - o[0], s.at[1] - o[1], s.at[2] - o[2]], z = dot(wv, view.fwd), dc = Math.hypot(...wv), R = s.Rs * 1.25;
    if (z < -R || Math.abs(dot(wv, view.right)) > Math.max(z, 0) * tx * (1 + Math.abs(offX)) + R * 1.5 || Math.abs(dot(wv, view.up)) > Math.max(z, 0) * ty * (1 + Math.abs(offY)) + R * 1.5) continue;
    const spx = s.Rs * px / dc, part = clamp(Math.pow(spx / dpr / 170, 1.1), 0.06, 1), count = Math.round(s.count * part);
    seen.push({ s, dc, n: s.special + count, floor: 0.11 * Math.PI / count, sharp: s.maxSize * px / Math.max(dc - s.Rs, 0.01) >= 1 });
  }
  const stones = (pass, which) => {
    gl.uniform1f(P_STONE.u.uPass, pass);
    for (const q of seen) if (which(q)) { gl.uniform1f(P_STONE.u.uFloor, q.floor); gl.bindVertexArray(q.s.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, q.n); }
    if (C.cairn) { gl.uniform1f(P_STONE.u.uFloor, 0); gl.bindVertexArray(C.cairn.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, C.cairn.count); }
  };
  // the stones, spheres and dark bodies big enough to make out
  gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND);
  gl.useProgram(P_STONE.p); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, C.bokTex); gl.uniform1i(P_STONE.u.uBok, 2);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, C.edgeTex); gl.uniform1i(P_STONE.u.uEdge, 1);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, C.sysTex); gl.uniform1i(P_STONE.u.uSys, 0);
  gl.uniformMatrix4fv(P_STONE.u.uProj, false, proj); gl.uniformMatrix3fv(P_STONE.u.uRot, false, view.rot); gl.uniform3fv(P_STONE.u.uCam, o);
  gl.uniform2f(P_STONE.u.uTan, tx, ty); gl.uniform1f(P_STONE.u.uPx, px); gl.uniform1f(P_STONE.u.uTime, t);
  gl.uniform2f(P_STONE.u.uOff, Math.abs(offX), Math.abs(offY)); gl.uniform1f(P_STONE.u.uFade, fade);
  stones(0, q => q.sharp);
  // the black holes with their discs, over whatever lies behind them and under whatever passes in front
  for (const { s, dc } of seen) if (s.centre === 'hole' && HOLE_R * px / dc > 3) plane(s.at, HOLE_R, s.nrm, s.disc[0], s.seed, fade, s.disc[1], HOLE_RS);
  if (np) {
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(P_HOLE.p); gl.uniformMatrix4fv(P_HOLE.u.uProj, false, proj); gl.uniformMatrix3fv(P_HOLE.u.uRot, false, view.rot); gl.uniform3fv(P_HOLE.u.uCam, o); gl.uniform1f(P_HOLE.u.uTime, t);
    drawPlanes(); gl.blendFunc(gl.ONE, gl.ONE);
  }
  // the stones too small to make out, then the marks and lights
  gl.depthMask(false); gl.enable(gl.BLEND); gl.useProgram(P_STONE.p);
  stones(1, () => true);
  let g = 0;
  const glow = (p, r, c, k, minPx, kind = 0, r0 = 0, seed = 0) => { glows.set([p[0], p[1], p[2], r, c[0] * k, c[1] * k, c[2] * k, minPx, kind, r0, seed, 0], g * 12); g++; };
  for (const s of C.sys) {
    if (s.centre === 'star') glow(s.at, 1.1, s.sc.glint, fade, 2.3);
    else if (s.centre === 'eclipse') glow(s.at, s.bodyR / 0.3, s.sc.eclipse.corona, fade, 3.2, 1, 0.3, s.seed);
    else { const far = 1 - smooth(3, 9, HOLE_R * px / Math.hypot(s.at[0] - o[0], s.at[1] - o[1], s.at[2] - o[2]) / dpr); if (far > 0.01) glow(s.at, s.bodyR / 0.3, s.sc.glint, fade * far, 2.6, 2, 0.3, s.seed); }   // too far for its disc to show: a small ring
  }
  // The constellations of this cluster. The selected figure in red, its systems ringed. Other people's pale and faint, and in full while you point at one of their systems.
  const nodes = figSys(), hot = hover && hover.k === 'sys' ? C.sys[hover.i] : null;
  const lit = hot || (sel >= 0 ? C.sys[sel] : null), theirs = othersHere().map(f => { const q = sysOf(f.codes); return { q, al: lit && q.includes(lit) ? 0.9 : 0.22 }; });
  if (C.home) glow([0, 1.95, 0], 0.22, LANTERN, fade, 3);
  for (const f of theirs) for (const s of f.q) glow(s.at, s.Rs * 1.28, PALE, fade * f.al * 0.8, 10, 3);
  for (const s of nodes) glow(s.at, s.Rs * 1.28, RED, fade, 10, 3);
  const call = smooth(1300, 2800, cam.dist) * (jumping ? 0.3 : 1);                                                    // the rings that call from other clusters
  if (call > 0.01) fars.forEach((F, j) => glow(F.pos, 1300, F.home ? LANTERN : PALE, call * (0.12 + 0.88 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.5 - j * 1.9), 6)), 8.5, 3));
  gl.useProgram(P_GLOW.p); gl.uniformMatrix4fv(P_GLOW.u.uProj, false, proj); gl.uniformMatrix3fv(P_GLOW.u.uRot, false, view.rot); gl.uniform3fv(P_GLOW.u.uCam, o);
  gl.uniform1f(P_GLOW.u.uPx, px); gl.uniform1f(P_GLOW.u.uDpr, dpr);
  gl.bindVertexArray(glowVao); gl.bindBuffer(gl.ARRAY_BUFFER, bufGlow); gl.bufferSubData(gl.ARRAY_BUFFER, 0, glows.subarray(0, g * 12));
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, g);
  // their lines, from ring to ring
  const strips = (figs, col) => {
    let nv = 0;
    const cut = s => { const v = [s.at[0] - o[0], s.at[1] - o[1], s.at[2] - o[2]], z = dot(v, view.fwd); return { p: [dot(v, view.right), dot(v, view.up), z], r: Math.max(1.1 * s.Rs * px / Math.max(z, 0.05), 8.6 * dpr) }; };
    for (const { ends, al, last } of figs) for (let k = 0; k + 1 < ends.length; k++) {
      let a = cut(ends[k]), b = cut(ends[k + 1]); const zn = 0.05, alpha = fade * (k === ends.length - 2 ? last : al);
      if (a.p[2] < zn && b.p[2] < zn) continue;
      if (a.p[2] < zn) a = { p: a.p.map((x, i) => x + (b.p[i] - x) * (zn - a.p[2]) / (b.p[2] - a.p[2])), r: 0 };       // an end behind you: the line starts at the edge of sight
      if (b.p[2] < zn) b = { p: b.p.map((x, i) => x + (a.p[i] - x) * (zn - b.p[2]) / (a.p[2] - b.p[2])), r: 0 };
      let ax = (a.p[0] / (a.p[2] * tx) + offX) * w / 2, ay = (a.p[1] / (a.p[2] * ty) + offY) * h / 2, bx = (b.p[0] / (b.p[2] * tx) + offX) * w / 2, by = (b.p[1] / (b.p[2] * ty) + offY) * h / 2;
      const len = Math.hypot(bx - ax, by - ay); if (len < a.r + b.r + 2) continue;
      const ux = (bx - ax) / len, uy = (by - ay) / len, hw = 0.6 * dpr, nx = -uy * hw, ny = ux * hw;
      ax += ux * a.r; ay += uy * a.r; bx -= ux * b.r; by -= uy * b.r;
      for (const [x, y] of [[ax + nx, ay + ny], [ax - nx, ay - ny], [bx + nx, by + ny], [bx + nx, by + ny], [ax - nx, ay - ny], [bx - nx, by - ny]]) { lines[nv * 3] = x / (w / 2); lines[nv * 3 + 1] = y / (h / 2); lines[nv * 3 + 2] = alpha; nv++; }
    }
    if (!nv) return;
    gl.disable(gl.DEPTH_TEST); gl.useProgram(P_LINE.p); gl.uniform3fv(P_LINE.u.uCol, col);
    gl.bindVertexArray(lineVao); gl.bindBuffer(gl.ARRAY_BUFFER, bufLine); gl.bufferSubData(gl.ARRAY_BUFFER, 0, lines.subarray(0, nv * 3)); gl.drawArrays(gl.TRIANGLES, 0, nv);
  };
  if (theirs.length) strips(theirs.map(f => ({ ends: f.q, al: f.al, last: f.al })), PALE);
  if (nodes.length > 1) strips([{ ends: nodes, al: 0.9, last: 0.9 }], RED);
  gl.bindVertexArray(null);
}

async function begin() {
  $('where').textContent = '正在读取星系种子…';
  try {
    const [scenes, catalog] = await Promise.all([readScenes(CODES), readJSON('clusters.json')]);
    counts = catalog.counts;
    const figures = await figuresOf(0);
    initGL();
    C = HOMEC = makeCluster(CODES, scenes, 0, 0, 77);
    C.figures = figures;
    fars = makeFars(0);
    const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
    $('figCount').textContent = `共 ${total.toLocaleString('zh-CN')} 个星座`;
    $('figCount').hidden = false;
    makeLabels(); renderList(); renderFig();
    ready = true; resize(); wake();
  } catch (e) { $('where').textContent = `星图加载失败：${e.message || e}`; }
  mapLoading.remove();
}
function menu(open) { $('side').classList.toggle('open', open); $('menuBtn').setAttribute('aria-expanded', String(open)); }
$('menuBtn').onclick = e => { e.stopPropagation(); menu(!$('side').classList.contains('open')); };
for (const b of document.querySelectorAll('#side nav > button')) b.addEventListener('click', () => { if (PHONE.matches) menu(false); });
addEventListener('pointerdown', e => { if ($('side').classList.contains('open') && !e.target.closest('#side nav, #menuBtn')) menu(false); });
new ResizeObserver(setOff).observe($('panel')); new ResizeObserver(setOff).observe($('figCard'));
if (PHONE.matches) openPanel(false);                 // (a phone starts with the map alone)
PHONE.addEventListener('change', () => {
  if (PHONE.matches) {
    menu(false);
    if (!$('panel').hidden && !$('figCard').hidden) openPanel(false);
  }
  syncSheets(); wake();
});
$('mintInfo').onclick = e => { e.preventDefault(); $('navMint').click(); };
$('chatBtn').onclick = () => $('navMint').click();
$('spaceHome').onclick = e => { e.preventDefault(); if (ready) atHome(homeView); };
if (gl) begin();
else {
  mapLoading.remove();
  $('where').textContent = '浏览星图需要支持 WebGL2 的浏览器。';
}
