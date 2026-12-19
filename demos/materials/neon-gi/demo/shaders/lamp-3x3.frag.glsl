#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 outColor;

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_rays;
uniform float u_range;
uniform float u_left_jitter;
uniform float u_right_jitter;
uniform float u_split_enabled;
uniform float u_split_x;

const float TAU = 6.28318530718;
const float LAMP_RADIUS = 0.112;
const vec3 LAMP_COLOR = vec3(0.14, 0.91, 1.0);

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float ign(vec2 fc) {
  return fract(52.9829189 * fract(dot(fc, vec2(0.06711056, 0.00583715))));
}

float comparisonJitter(vec2 pixel, float mode) {
  if (mode < 0.5) return 0.0;
  if (mode < 1.5) return hash21(pixel);
  return ign(pixel);
}

float sdCircle(vec2 p, float r) { return length(p) - r; }

vec2 lampCenter(float t) {
  return vec2(0.052 * sin(t * 0.38), 0.27);
}

vec3 traceLamp(vec2 ro, vec2 rd, float t) {
  vec2 towardLamp = lampCenter(t) - ro;
  float along = dot(towardLamp, rd);
  float crossDistance = towardLamp.x * rd.y - towardLamp.y * rd.x;
  float discriminant = LAMP_RADIUS * LAMP_RADIUS - crossDistance * crossDistance;
  if (along < 0.0 || discriminant < 0.0) return vec3(0.0);
  float dist = max(0.0, along - sqrt(discriminant));
  float atten = 1.0 / (1.0 + dist * dist * (3.6 / max(u_range * u_range, 0.1)));
  return LAMP_COLOR * atten;
}

vec3 sampleLampGI(vec2 p, float t, vec2 pixel, float mode) {
  int n = int(clamp(u_rays, 6.0, 64.0) + 0.5);
  float jitter = comparisonJitter(pixel, mode);
  vec3 sum = vec3(0.0);
  for (int i = 0; i < 64; i++) {
    if (i >= n) break;
    float ang = TAU * (float(i) + jitter) / float(n);
    sum += traceLamp(p, vec2(cos(ang), sin(ang)), t);
  }
  return sum * (3.2 / float(n));
}

// 3×3 像素邻域融合实验：展示固定 0° 连亮连黑成宽条纹、
// hash21 扎堆成粗雪花、IGN 均匀交错实现人眼自然柔化。
vec3 renderLampNeighborhood(vec2 p, float t, float mode) {
  float cell = max(1.0, u_resolution.y / 146.0);
  vec2 pixel = floor(gl_FragCoord.xy / cell);
  float pixelSize = 2.0 / u_resolution.y;
  vec3 light = vec3(0.0);
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 offset = vec2(float(x), float(y));
      light += sampleLampGI(p + offset * cell * pixelSize, t, pixel + offset, mode);
    }
  }
  float d = sdCircle(p - lampCenter(t), LAMP_RADIUS);
  float core = 1.0 - smoothstep(-pixelSize, pixelSize, d);
  float dash = 1.0 - smoothstep(0.56, 0.67, fract(p.x * 17.0));
  float line = (1.0 - smoothstep(pixelSize, 2.4 * pixelSize, abs(p.y + 0.41)))
    * (1.0 - smoothstep(0.66, 0.83, abs(p.x))) * dash;
  vec3 color = vec3(0.021, 0.032, 0.052) + light * (2.45 / 9.0);
  color = mix(color, vec3(0.30, 0.97, 1.0), core);
  return color + line * vec3(0.065, 0.11, 0.13);
}

void main() {
  vec2 p = (v_uv * 2.0 - 1.0) * vec2(u_resolution.x / u_resolution.y, 1.0);
  float mode = u_right_jitter;
  if (u_split_enabled > 0.5 && v_uv.x < u_split_x) {
    mode = u_left_jitter;
  }
  vec3 col = renderLampNeighborhood(p, u_time, mode);

  if (u_split_enabled > 0.5) {
    float px = 1.0 / u_resolution.x;
    float divider = 1.0 - smoothstep(px * 0.8, px * 2.2, abs(v_uv.x - u_split_x));
    col = mix(col, vec3(0.92, 0.97, 1.0), divider * 0.85);
  }
  outColor = vec4(col, 1.0);
}
