#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 outColor;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_rays;
uniform float u_range;
const float PI = 3.14159265359;
const float TAU = 6.28318530718;

// ===== 模板预设（可自由修改） =====
mat2 rot2(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}
float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
float sdCircle(vec2 p, float r) { return length(p) - r; }
float sdRoundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}
float sdCapsule(vec2 p, vec2 a, vec2 b, float r) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h) - r;
}
float mapWalls(vec2 p) {
  float d = 1e5;
  d = min(d, sdRoundedBox(p - vec2(-0.56,  0.22), vec2(0.055, 0.34), 0.015));
  d = min(d, sdRoundedBox(p - vec2(-0.18,  0.54), vec2(0.32,  0.045), 0.015));
  d = min(d, sdRoundedBox(p - vec2( 0.56, -0.18), vec2(0.055, 0.36), 0.015));
  d = min(d, sdRoundedBox(p - vec2( 0.18, -0.56), vec2(0.32,  0.045), 0.015));
  vec2 q = rot2(0.45) * (p - vec2(0.02, 0.02));
  d = min(d, sdRoundedBox(q, vec2(0.22, 0.036), 0.014));
  d = min(d, sdCircle(p - vec2(-0.98, -0.32), 0.11));
  d = min(d, sdCircle(p - vec2( 0.96,  0.34), 0.11));
  d = min(d, sdCircle(p - vec2(-0.22, -0.32), 0.075));
  d = min(d, sdCircle(p - vec2( 0.28,  0.34), 0.075));
  return d;
}
vec4 mapLights(vec2 p, float t) {
  vec2 orbPos = vec2(0.42 * sin(t * 0.65), 0.28 * cos(t * 0.92) + 0.08);
  vec4 res = vec4(sdCircle(p - orbPos, 0.055), vec3(2.4, 1.85, 0.85));
  float dCyan = sdCapsule(p, vec2(-1.05, 0.55), vec2(-0.78, 0.26), 0.028);
  if (dCyan < res.x) res = vec4(dCyan, vec3(0.18, 1.95, 2.55));
  float dMag = sdCapsule(p, vec2(0.82, -0.22), vec2(1.12, -0.56), 0.028);
  if (dMag < res.x) res = vec4(dMag, vec3(2.55, 0.26, 0.92));
  vec2 bPos = vec2(-0.82 * cos(t * 0.45), -0.62 + 0.16 * sin(t * 0.9));
  float dMint = sdCircle(p - bPos, 0.036);
  if (dMint < res.x) res = vec4(dMint, vec3(0.30, 2.15, 1.25));
  return res;
}
vec2 wallNormal(vec2 p) {
  float e = 0.002;
  return normalize(vec2(
    mapWalls(p + vec2(e, 0.0)) - mapWalls(p - vec2(e, 0.0)),
    mapWalls(p + vec2(0.0, e)) - mapWalls(p - vec2(0.0, e))
  ) + 1e-6);
}
vec2 safeRayOrigin(vec2 p, float dWall) {
  return (dWall < 0.002) ? (p + wallNormal(p) * (0.004 - dWall)) : p;
}
vec3 floorAlbedo(vec2 p) {
  float px = 2.0 / u_resolution.y;
  vec2 tile = abs(fract(p * 5.0 + 0.5) - 0.5) / 5.0;
  float grid = 1.0 - smoothstep(px * 0.5, px * 1.6, min(tile.x, tile.y));
  float grain = 0.90 + 0.10 * vnoise(p * 18.0);
  return (vec3(0.24, 0.27, 0.32) + vec3(0.06, 0.08, 0.10) * grid) * grain;
}
vec3 compositeNeonChrome(vec3 col, vec2 p, float dWall, vec4 lightHit, vec3 rad) {
  float px = 2.0 / u_resolution.y;
  if (dWall < px * 2.0) {
    float wallMask = 1.0 - smoothstep(-px, px, dWall);
    vec3 wallBody = vec3(0.032, 0.038, 0.052) * (0.85 + 0.15 * vnoise(p * 24.0));
    float bevel = exp(-max(-dWall, 0.0) * 65.0);
    vec3 wallCol = wallBody + (rad * 0.55 + vec3(0.08, 0.10, 0.14)) * bevel;
    col = mix(col, wallCol, wallMask);
  }
  if (lightHit.x < 0.06) {
    float core = 1.0 - smoothstep(-px, px, lightHit.x);
    float halo = exp(-max(lightHit.x, 0.0) * 32.0);
    col += lightHit.yzw * halo * 0.42;
    col = mix(col, mix(lightHit.yzw, vec3(1.0, 0.99, 0.96), 0.72), core);
  }
  return col;
}
vec3 acesTone(vec3 col) {
  col = max(col, 0.0);
  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 1.45));
  return col;
}

// ===== 本集核心算法（课件主线） =====
float ign(vec2 fc) {
  return fract(52.9829189 * fract(dot(fc, vec2(0.06711056, 0.00583715))));
}

vec3 traceNeon(vec2 ro, vec2 rd, float t) {
  float dist = 0.0;
  for (int s = 0; s < 36; s++) {
    vec2 pos = ro + rd * dist;
    float dw = mapWalls(pos);
    vec4 dl = mapLights(pos, t);
    if (dl.x < 0.004) {
      float atten = 1.0 / (1.0 + dist * dist * (3.6 / max(u_range * u_range, 0.1)));
      return dl.yzw * atten;
    }
    if (dw < 0.002) return vec3(0.0);
    dist += min(dw, dl.x);
    if (dist > 3.2) break;
  }
  return vec3(0.0);
}

vec3 sampleGI(vec2 p, float t) {
  int n = int(clamp(u_rays, 6.0, 64.0) + 0.5);
  float jitter = ign(gl_FragCoord.xy);
  vec3 sum = vec3(0.0);
  for (int i = 0; i < 64; i++) {
    if (i >= n) break;
    float ang = TAU * (float(i) + jitter) / float(n);
    sum += traceNeon(p, vec2(cos(ang), sin(ang)), t);
  }
  return sum * (3.2 / float(n));
}

vec3 neonScene(vec2 p, float t) {
  float dWall = mapWalls(p);
  vec4 lightHit = mapLights(p, t);
  vec2 ro = safeRayOrigin(p, dWall);
  vec3 rad = dWall > -0.02 ? sampleGI(ro, t) : vec3(0.0);
  vec3 col = floorAlbedo(p) * (rad + vec3(0.023, 0.031, 0.047));
  col += rad * 0.18;
  col = compositeNeonChrome(col, p, dWall, lightHit, rad);
  return acesTone(col);
}

// ===== 渲染入口 =====
void main() {
  vec2 p = (v_uv * 2.0 - 1.0) * vec2(u_resolution.x / u_resolution.y, 1.0);
  outColor = vec4(neonScene(p, u_time), 1.0);
}
