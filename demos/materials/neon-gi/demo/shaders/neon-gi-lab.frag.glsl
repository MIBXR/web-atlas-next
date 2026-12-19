#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 outColor;

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_rays;
uniform float u_range;
uniform float u_stage;
uniform float u_ray_angle;
uniform float u_left_jitter;
uniform float u_right_jitter;
uniform float u_split_enabled;
uniform float u_split_x;
uniform float u_aces;
uniform float u_safe_origin;
uniform vec2 u_pointer;
uniform float u_pointer_active;

const float PI = 3.14159265359;
const float TAU = 6.28318530718;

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
  vec2 autoOrb = vec2(0.42 * sin(t * 0.65), 0.28 * cos(t * 0.92) + 0.08);
  vec2 orbPos = u_pointer_active > 0.5 ? u_pointer : autoOrb;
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

float ign(vec2 fc) {
  return fract(52.9829189 * fract(dot(fc, vec2(0.06711056, 0.00583715))));
}

float computeJitter(vec2 fc, float mode) {
  if (mode < 0.5) return 0.0;
  if (mode < 1.5) return hash21(fc);
  return ign(fc);
}

vec3 traceLightsOnly(vec2 ro, vec2 rd, float t) {
  float dist = 0.0;
  for (int s = 0; s < 36; s++) {
    vec2 pos = ro + rd * dist;
    vec4 dl = mapLights(pos, t);
    if (dl.x < 0.004) {
      float atten = 1.0 / (1.0 + dist * dist * (3.6 / max(u_range * u_range, 0.1)));
      return dl.yzw * atten;
    }
    dist += dl.x;
    if (dist > 3.2) break;
  }
  return vec3(0.0);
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

vec3 sampleGI(vec2 p, float t, float jitterMode) {
  int n = int(clamp(u_rays, 6.0, 64.0) + 0.5);
  float jitter = computeJitter(gl_FragCoord.xy, jitterMode);
  vec3 sum = vec3(0.0);
  for (int i = 0; i < 64; i++) {
    if (i >= n) break;
    float ang = TAU * (float(i) + jitter) / float(n);
    sum += traceNeon(p, vec2(cos(ang), sin(ang)), t);
  }
  return sum * (3.2 / float(n));
}

vec3 evalStage(vec2 p, float t, int stage, float jitterMode) {
  float dWall = mapWalls(p);
  vec4 lightHit = mapLights(p, t);

  if (stage == 0) {
    // Stage 0: 双距离场等值线（scene_sdf）
    float rings = 0.5 + 0.5 * cos(min(dWall, lightHit.x) * 42.0);
    vec3 bg = mix(vec3(0.05, 0.10, 0.16), vec3(0.16, 0.40, 0.54), rings * 0.65);
    return lightHit.x < 0.0 ? lightHit.yzw * 0.7 : (dWall < 0.0 ? vec3(0.025, 0.032, 0.048) : bg);
  }

  if (stage == 1) {
    // Stage 1: 单射线无墙追灯（trace_light）
    vec2 rd = vec2(cos(u_ray_angle), sin(u_ray_angle));
    return traceLightsOnly(p, rd, t);
  }

  if (stage == 2) {
    // Stage 2: 单射线双距离场撞墙截断（trace_wall）
    vec2 rd = vec2(cos(u_ray_angle), sin(u_ray_angle));
    return dWall > 0.0 ? traceNeon(p, rd, t) : vec3(0.0);
  }

  if (stage == 3) {
    // Stage 3: 360° 均分多射线循环（gi_loop，无抖动）
    return dWall > 0.0 ? sampleGI(p, t, 0.0) : vec3(0.0);
  }

  if (stage == 4) {
    // Stage 4: 360° 采样 + 抖动策略（gi_jitter）
    return dWall > 0.0 ? sampleGI(p, t, jitterMode) : vec3(0.0);
  }

  if (stage == 5) {
    // Stage 5: safeRayOrigin 墙皮外推与 dWall > -0.02 采样范围（rim_origin）
    vec2 ro = u_safe_origin > 0.5 ? safeRayOrigin(p, dWall) : p;
    return dWall > -0.02 ? sampleGI(ro, t, jitterMode) : vec3(0.0);
  }

  vec2 ro = u_safe_origin > 0.5 ? safeRayOrigin(p, dWall) : p;
  vec3 rad = dWall > -0.02 ? sampleGI(ro, t, jitterMode) : vec3(0.0);
  vec3 col = floorAlbedo(p) * (rad + vec3(0.023, 0.031, 0.047));
  col += rad * 0.18;

  if (stage == 6) {
    // Stage 6: 工业地砖反照率 + 暗部底光 + 体积辉晕（floor_lit）
    return col;
  }

  col = compositeNeonChrome(col, p, dWall, lightHit, rad);

  if (stage == 7) {
    // Stage 7: 墙体倒角与白热灯管（chrome_neon，未做 ACES）
    return pow(clamp(col, 0.0, 1.0), vec3(1.0 / 1.45));
  }

  // Stage 8: 完整终态成品（finish）
  return u_aces > 0.5 ? acesTone(col) : pow(clamp(col, 0.0, 1.0), vec3(1.0 / 1.45));
}

void main() {
  vec2 p = (v_uv * 2.0 - 1.0) * vec2(u_resolution.x / u_resolution.y, 1.0);
  int stage = int(clamp(u_stage + 0.5, 0.0, 8.0));
  vec3 col;

  if (u_split_enabled > 0.5) {
    bool isLeft = v_uv.x < u_split_x;
    float jm = isLeft ? u_left_jitter : u_right_jitter;
    col = evalStage(p, u_time, stage, jm);

    float px = 1.0 / u_resolution.x;
    float line = 1.0 - smoothstep(px * 0.8, px * 2.2, abs(v_uv.x - u_split_x));
    col = mix(col, vec3(0.92, 0.97, 1.0), line * 0.85);
  } else {
    col = evalStage(p, u_time, stage, u_right_jitter);
  }

  outColor = vec4(col, 1.0);
}
