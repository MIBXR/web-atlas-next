#version 300 es
precision highp float;
uniform sampler2D tCustomBg;
uniform float uAspect;
uniform float uImgAspect;
uniform vec2 uParallax;
in vec2 vUv;
out vec4 fragColor;

vec3 srgbToLinear(vec3 c) {
  vec3 lo = c / 12.92;
  vec3 hi = pow(max((c + 0.055) / 1.055, vec3(0.0)), vec3(2.4));
  return mix(lo, hi, step(vec3(0.04045), c));
}

void main() {
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0) + uParallax;
  p.y -= (uAspect < 1.0) ? 0.025 : 0.035;
  float boxScale = (uAspect < 1.0) ? (uAspect * 0.90) : 0.88;
  vec2 imgUv = vec2(p.x / (boxScale * uImgAspect), p.y / boxScale) + 0.5;
  vec2 clampedUv = clamp(imgUv, vec2(0.004), vec2(0.996));
  vec3 srgb = texture(tCustomBg, clampedUv).rgb;
  vec3 lin = srgbToLinear(srgb) * 0.82;

  float inside = step(0.0, imgUv.x) * step(imgUv.x, 1.0) * step(0.0, imgUv.y) * step(imgUv.y, 1.0);
  float luma = dot(srgb, vec3(0.2126, 0.7152, 0.0722));
  float chroma = max(max(srgb.r, srgb.g), srgb.b) - min(min(srgb.r, srgb.g), srgb.b);
  float subjectMask = inside * smoothstep(0.14, 0.42, luma + chroma * 0.65);
  float depth = mix(0.54, 0.20, subjectMask);

  fragColor = vec4(lin, depth);
}
