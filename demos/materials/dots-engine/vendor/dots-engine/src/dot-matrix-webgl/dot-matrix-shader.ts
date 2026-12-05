import { SCALE_MAX } from "../dot-matrix/dot-matrix-track";

export const VERTEX_SHADER = `#version 300 es
void main() {
  vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}
`;

export const MAX_POINTS = 12;

export const MAX_COLORS = 8;

export const FORM_CODES = { box: 0, ring: 1, polygon: 2 } as const;

export const FRAGMENT_SHADER = `#version 300 es
precision highp float;
precision highp int;

uniform highp sampler2D u_track;
uniform highp isampler2D u_places;
uniform highp sampler2D u_hue;
uniform bool u_recolor;
uniform bool u_scaled;
uniform bool u_turned;
uniform bool u_tinted;
uniform int u_frames;
uniform int u_count;
uniform int u_steps;
uniform int u_rows;
uniform float u_input;
uniform float u_at;
uniform bool u_once;
uniform ivec2 u_grid;
uniform bool u_hex;
uniform float u_rowStep;
uniform ivec2 u_reach;
uniform vec2 u_view;
uniform vec2 u_origin;
uniform float u_dpr;
uniform float u_pitch;
uniform float u_bleed;
uniform vec3 u_color;
uniform vec3 u_from;
uniform vec3 u_palette[${MAX_COLORS}];
uniform vec3 u_cores[${MAX_COLORS}];
uniform int u_paletteCount;
uniform float u_floor;
uniform float u_coreFrom;
uniform float u_size;
uniform int u_form;
uniform float u_corner;
uniform float u_ring;
uniform vec2 u_points[${MAX_POINTS}];
uniform int u_pointCount;
uniform float u_polygonRadius;
uniform float u_soften;
uniform vec2 u_tight;
uniform vec2 u_wide;

out vec4 outColor;

const float SCALE = ${SCALE_MAX.toFixed(4)};

vec2 erf2(vec2 x) {
  vec2 s = sign(x);
  vec2 a = abs(x);
  x = 1.0 + (0.278393 + (0.230389 + 0.078108 * (a * a)) * a) * a;
  x *= x;
  return s - s / (x * x);
}

float gaussian(float x, float sigma) {
  return exp(-(x * x) / (2.0 * sigma * sigma)) / (2.5066282746 * sigma);
}

float boxShadowX(float x, float y, float sigma, float corner, float extent) {
  float delta = min(extent - corner - abs(y), 0.0);
  float curved = extent - corner + sqrt(max(0.0, corner * corner - delta * delta));
  vec2 integral = 0.5 + 0.5 * erf2((x + vec2(-curved, curved)) * (0.7071067812 / sigma));
  return integral.y - integral.x;
}

float blurredBox(vec2 point, float extent, float corner, float sigma) {
  sigma = max(sigma, 0.001);
  float low = point.y - extent;
  float high = point.y + extent;
  float start = clamp(-3.0 * sigma, low, high);
  float end = clamp(3.0 * sigma, low, high);
  float stride = (end - start) / 4.0;
  float y = start + stride * 0.5;
  float value = 0.0;
  for (int i = 0; i < 4; i++) {
    value += boxShadowX(point.x, point.y - y, sigma, corner, extent) * gaussian(y, sigma) * stride;
    y += stride;
  }
  return value;
}

float coverage(float edge) {
  return clamp(0.5 - edge * u_dpr, 0.0, 1.0);
}

float boxEdge(vec2 point, float extent, float corner) {
  vec2 q = abs(point) - vec2(extent) + corner;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - corner;
}

float polygonEdge(vec2 point) {
  vec2 first = point - u_points[0];
  float nearest = dot(first, first);
  float side = 1.0;
  int j = u_pointCount - 1;
  for (int i = 0; i < ${MAX_POINTS}; i++) {
    if (i >= u_pointCount) {
      break;
    }
    vec2 a = u_points[i];
    vec2 b = u_points[j];
    vec2 e = b - a;
    vec2 w = point - a;
    vec2 q = w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0);
    nearest = min(nearest, dot(q, q));
    bvec3 turn = bvec3(point.y >= a.y, point.y < b.y, e.x * w.y > e.y * w.x);
    if (all(turn) || all(not(turn))) {
      side = -side;
    }
    j = i;
  }
  return side * sqrt(nearest);
}

float formEdge(vec2 point, float extent) {
  if (u_form == ${FORM_CODES.ring}) {
    return abs(length(point) - (extent - u_ring * 0.5)) - u_ring * 0.5;
  }
  if (u_form == ${FORM_CODES.polygon}) {
    return polygonEdge(point);
  }
  return boxEdge(point, extent, u_corner);
}

float haloOf(vec2 point, float extent, float edge, float sigma) {
  if (u_form == ${FORM_CODES.polygon}) {
    float plane = 0.5 - 0.5 * erf2(vec2(edge * 0.7071067812 / sigma)).x;
    float radius = u_polygonRadius;
    return plane * (1.0 - exp(-(radius * radius) / (2.0 * sigma * sigma)));
  }
  return blurredBox(point, extent, u_form == ${FORM_CODES.ring} ? extent : u_corner, sigma);
}

ivec2 texelOf(int frame, int row) {
  return ivec2(frame + (row / u_rows) * u_frames, row % u_rows);
}

vec4 rowAt(highp sampler2D source, int row) {
  int first = int(floor(u_at));
  float share = u_at - float(first);
  int next = u_once ? min(first + 1, u_frames - 1) : (first + 1) % u_frames;
  vec4 a = texelFetch(source, texelOf(first, row), 0);
  vec4 b = texelFetch(source, texelOf(next, row), 0);
  return mix(a, b, share);
}

vec4 channelsAt(highp sampler2D source, int index) {
  float at = clamp(u_input, 0.0, 1.0) * float(u_steps - 1);
  int low = int(floor(at));
  int high = min(low + 1, u_steps - 1);
  vec4 lower = rowAt(source, low * u_count + index);
  if (high == low) {
    return lower;
  }
  return mix(lower, rowAt(source, high * u_count + index), at - float(low));
}

float weightOf(int index, float place) {
  if (u_paletteCount <= 1) {
    return index == 0 ? 1.0 : 0.0;
  }
  return max(0.0, 1.0 - abs(place * float(u_paletteCount - 1) - float(index)));
}

vec4 over(vec4 below, vec4 above) {
  return above + below * (1.0 - above.a);
}

vec4 tint(vec3 color, float alpha) {
  return vec4(color * alpha, alpha);
}

void main() {
  vec2 pixel = gl_FragCoord.xy - u_origin;
  vec2 point = vec2(pixel.x, u_view.y - pixel.y) / u_dpr - u_bleed;
  vec2 grid = point / u_pitch - 0.5;
  int homeRow = int(floor(grid.y / u_rowStep + 0.5));
  float extent = u_size * 0.5;
  float wideSigma = sqrt(u_wide.x * u_wide.x * 0.25 + u_soften * u_soften);
  float tightSigma = sqrt(u_tight.x * u_tight.x * 0.25 + u_soften * u_soften);
  float reach = (extent * 1.5 + 3.0 * wideSigma) * (u_scaled ? SCALE : 1.0);
  vec4 color = vec4(0.0);
  for (int dy = -u_reach.y; dy <= u_reach.y; dy++) {
    int row = homeRow + dy;
    if (row < 0 || row >= u_grid.y) {
      continue;
    }
    float shift = u_hex && row % 2 == 1 ? 0.5 : 0.0;
    int homeCol = int(floor(grid.x - shift + 0.5));
    for (int dx = -u_reach.x; dx <= u_reach.x; dx++) {
      int col = homeCol + dx;
      if (col < 0 || col >= u_grid.x) {
        continue;
      }
      int index = texelFetch(u_places, ivec2(col, row), 0).r;
      if (index < 0) {
        continue;
      }
      vec2 local = (grid - vec2(float(col) + shift, float(row) * u_rowStep)) * u_pitch;
      if (length(local) > reach) {
        continue;
      }
      float edge = formEdge(local, extent);
      float mask = u_soften > 0.0 ? blurredBox(local, extent, u_corner, u_soften) : coverage(edge);
      color = over(color, tint(u_color, u_floor * mask));
      vec4 channels = channelsAt(u_track, index);
      float light = channels.r;
      float grow = u_scaled ? channels.g * SCALE : 1.0;
      if (light <= 0.0 || grow <= 0.001) {
        continue;
      }
      vec2 own = local;
      if (u_scaled || u_turned) {
        float turn = u_turned ? channels.b * 6.2831853 : 0.0;
        float c = cos(turn);
        float s = sin(turn);
        own = mat2(c, -s, s, c) * local / grow;
        edge = formEdge(own, extent);
        mask = u_soften > 0.0
          ? blurredBox(own, extent, u_corner, u_soften / grow)
          : coverage(edge * grow);
      }
      float place = u_tinted ? channels.a : 0.0;
      float hue = u_recolor ? channelsAt(u_hue, index).r : 1.0;
      float clear = 1.0 - (u_form == ${FORM_CODES.ring} ? coverage((length(own) - extent) * grow) : mask);
      float glow = 0.0;
      if (u_wide.y > 0.0) {
        glow = u_wide.y * clear * haloOf(own, extent, edge, wideSigma / grow);
      }
      if (u_tight.y > 0.0) {
        float tight = u_tight.y * clear * haloOf(own, extent, edge, tightSigma / grow);
        glow = tight + glow * (1.0 - tight);
      }
      glow = mask + glow * (1.0 - mask);
      for (int i = 0; i < ${MAX_COLORS}; i++) {
        if (i >= u_paletteCount) {
          break;
        }
        float weight = weightOf(i, place);
        if (weight > 0.0) {
          color = over(color, tint(u_palette[i], glow * light * hue * weight));
        }
      }
      if (u_recolor) {
        color = over(color, tint(u_from, glow * light * (1.0 - hue)));
      }
      float core = light <= u_coreFrom ? 0.0 : (light - u_coreFrom) / (1.0 - u_coreFrom);
      for (int i = 0; i < ${MAX_COLORS}; i++) {
        if (i >= u_paletteCount || core <= 0.0) {
          break;
        }
        float weight = weightOf(i, place);
        if (weight > 0.0) {
          color = over(color, tint(u_cores[i], mask * core * weight));
        }
      }
    }
  }
  outColor = color;
}
`;

export const UNIFORMS = [
  "u_track",
  "u_places",
  "u_hue",
  "u_recolor",
  "u_scaled",
  "u_turned",
  "u_tinted",
  "u_frames",
  "u_count",
  "u_steps",
  "u_rows",
  "u_input",
  "u_at",
  "u_once",
  "u_grid",
  "u_hex",
  "u_rowStep",
  "u_reach",
  "u_view",
  "u_origin",
  "u_dpr",
  "u_pitch",
  "u_bleed",
  "u_color",
  "u_from",
  "u_palette",
  "u_cores",
  "u_paletteCount",
  "u_floor",
  "u_coreFrom",
  "u_size",
  "u_form",
  "u_corner",
  "u_ring",
  "u_points",
  "u_pointCount",
  "u_polygonRadius",
  "u_soften",
  "u_tight",
  "u_wide",
] as const;

export type UniformName = (typeof UNIFORMS)[number];
