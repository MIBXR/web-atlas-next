import { bind, grid, pass, program, screen, stone, target } from './gl.js'
import { clamp, damp, mix, smooth, unit } from '../shared.js'

export const atmosphere = `
uniform vec3 sky;
const vec3 sun = vec3(.3863822,.4273799,.8173464);
vec3 horizon(vec3 direction) {
  float angle = dot(sun,direction);
  float disc = 2. * smoothstep(.9996,.9997,max(angle,0.));
  float haze = .3 * pow(max(angle,0.),20.);
  return sky * (disc + haze + .095 + .025*angle);
}`

export const lamp = `
vec3 illuminate(vec3 normal, vec3 v, vec3 path, vec3 light,
                vec3 diffuse, float roughness, float radius, float strength) {
  float d = length(path);
  vec3 l = path/max(d,.0001);
  float gloss = pow(max(dot(normal,normalize(l+v)),0.),mix(90.,8.,roughness));
  float falloff = 1. + d*d/(radius*radius);
  vec3 response = max(0.,dot(normal,l))*diffuse + .45*(1.-.75*roughness)*gloss;
  return light * response * (strength/(falloff*falloff));
}`

const position = `
out vec2 uv;
void main(){
  uv=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
  gl_Position=vec4(uv,0.,1.);
}`
const displacement = `
in vec2 uv;
uniform sampler2D rock;
uniform vec3 terrainShape;
out vec4 result;
float terrain(vec2 q) {
  float valley = terrainShape.x * (smoothstep(0.,1.,length(q)) - .5) + terrainShape.y;
  return valley + (texture(rock,2.*q).r - .5)*terrainShape.z;
}
void main(){
  vec2 q = uv;
  vec2 dx = vec2(1./2048.,0.);
  float left = terrain(q-dx), right = terrain(q+dx);
  float down = terrain(q-dx.yx), up = terrain(q+dx.yx);
  result = vec4(normalize(vec3(left-right,2.*dx.x,down-up)),terrain(q));
}`

const displace = `
layout(location=0) in vec2 coord;
uniform sampler2D relief;
uniform float sink;
uniform mat4 vp;
out vec3 point;
out vec2 map;
void main() {
  map = coord;
  float altitude = textureLod(relief,coord,0.).a + sink;
  vec2 xz = 40.*(coord-.5);
  point = vec3(xz.x,20.*altitude-1.,xz.y+2.);
  gl_Position = vp*vec4(point,1.);
}`

const shade =
  atmosphere +
  lamp +
  `
in vec3 point;
in vec2 map;
out vec4 result;
uniform sampler2D relief, stoneColor, glossMap, bake, glow;
uniform vec3 eye, beacon, warmSpot, pointer;
uniform float transition, visibility, thickness, lampPower, lampMix, channel;
const vec3 key = vec3(1.,189./255.,158./255.);
const vec3 warm = vec3(1.,227./255.,214./255.);

vec3 reflected(vec3 normal, vec3 toEye, float r) {
  vec3 path = mix(beacon, pointer, transition) - point;
  float angle = max(dot(normalize(reflect(-toEye,normal)), normalize(path)),0.);
  float power = max(1.,5.*r);
  return key*key * (.25*power*pow(angle,power)/max(1.,dot(path,path)));
}

void main(){
  vec3 n = normalize(texture(relief,map).rgb + .55*texture(relief,map*8.).rgb);
  vec3 albedo = texture(stoneColor,map*4.).rgb;
  float rough = texture(glossMap,map*4.).r;
  vec3 channels = min(texture(bake,map).rgb,1.);
  vec3 ambient = sky*channels.r*channels.r*(1.-.5*transition);
  vec3 luminous = texture(glow,map).rgb;
  float peak = max(luminous.x,max(luminous.y,luminous.z))/2.5;
  luminous *= pow(1. + peak*peak*peak,-1./3.);
  luminous += key*key*mix(channels.g,channels.b,channel);
  vec3 light = albedo*(ambient+(1.-transition)*luminous);
  vec3 v = normalize(eye-point);
  light += reflected(n,v,rough);
  if (lampMix >= .001)
    light += illuminate(n, v, warmSpot-point, warm*warm, albedo, rough, 2., lampPower*lampMix);
  float fog = min(1., distance(eye,point)*thickness);
  result = vec4(visibility*mix(light,horizon(-v),fog),1.);
}`

function profile(gl, data) {
  const size = 256
  const buffer = target(gl, size, size, { format: gl.RGBA32F, linear: false })
  const copy = program(
    gl,
    screen,
    `
    in vec2 uv;
    uniform sampler2D source;
    out vec4 value;
    void main(){ value=texture(source,uv); }`,
  )
  bind(gl, buffer)
  copy({ source: data })
  pass(gl)
  const values = new Float32Array(4 * size * size)
  gl.readPixels(0, 0, size, size, gl.RGBA, gl.FLOAT, values)
  copy.dispose()
  buffer.dispose()
  return values.filter((_, i) => i % 4 === 3)
}

export class Surface {
  constructor(gl, terrainSize, images) {
    this.gl = gl
    this.world = glMatrix.mat4.fromScaling(glMatrix.mat4.create(), [20, 20, 20])
    this.world[13] = -1
    this.world[14] = 2
    this.inverse = glMatrix.mat4.invert(glMatrix.mat4.create(), this.world)
    const shape = target(gl, terrainSize, terrainSize, { mips: true, repeat: true })
    const make = program(gl, position, displacement)
    const raw = stone(gl, images.height, true)
    bind(gl, shape)
    make({ rock: raw, terrainShape: [0.4, 0.05, 0.07] })
    pass(gl)
    shape.resolve()
    gl.deleteTexture(raw)
    make.dispose()
    this.relief = shape.tex
    this.heights = profile(gl, shape.tex)
    this.mesh = grid(gl, 512, 512, 'xz')
    this.drawSurface = program(gl, displace, shade)
    this.maps = {
      relief: this.relief,
      stoneColor: stone(gl, images.albedo),
      glossMap: stone(gl, images.rough, true),
      bake: stone(gl, images.light),
    }
    this.spot = [0, 0, 0]
    this.lampMix = 0
    this.energy = 0
  }

  heightAt(x, z) {
    const col = clamp(0.5 + x / 40) * 255,
      row = clamp(0.5 + (z - 2) / 40) * 255
    const i = Math.min(254, Math.floor(col)),
      j = Math.min(254, Math.floor(row))
    const h = this.heights
    const line = (k) => mix(h[k], h[k + 1], col - i)
    return mix(line(j * 256 + i), line((j + 1) * 256 + i), row - j)
  }

  hit(camera, sink) {
    const [x, y, z] = camera.eye,
      [dx, dy, dz] = camera.ray
    const below = (t) => {
      const a = x + dx * t,
        b = z + dz * t
      return Math.abs(a) <= 20 && Math.abs(b - 2) <= 20 && (y + 1 + t * dy) / 20 <= this.heightAt(a, b) + sink
    }
    for (let d = 0.25; d < 80; d += 0.25) {
      if (!below(d)) continue
      let lo = d - 0.25,
        hi = d
      for (let i = 0; i < 8; i++) {
        const mid = (lo + hi) * 0.5
        if (below(mid)) hi = mid
        else lo = mid
      }
      return hi
    }
    return null
  }

  // 岩面下沉时只带走射线交点附近的吸引中心，天空中的粒子仍跟随相机。
  attract(camera, cursor, sink) {
    let depth = 10 * smooth(-2, 0, 1 - 2 * cursor[1])
    if (sink) {
      const a = this.hit(camera, 0),
        b = a === null ? null : this.hit(camera, sink)
      if (b !== null) depth += (b - a) * smooth(a - 2, a, depth)
    }
    return camera.pointAt(depth)
  }

  draw(camera, motion, sky, cursor, active, h, light, dt, glow) {
    const { spot } = this
    const distance = active ? this.hit(camera, h) : null
    if (distance !== null) {
      const p = camera.pointAt(distance)
      p[1] += 0.5
      for (let i = 0; i < 3; i++) spot[i] = this.lampMix < 0.01 ? p[i] : damp(spot[i], p[i], dt, 0.14)
    }
    this.lampMix = damp(this.lampMix, +(distance !== null && !motion.over), dt, 0.35)
    const travel =
      this.previous && this.lampMix >= 0.01
        ? Math.hypot(cursor[0] - this.previous[0], cursor[1] - this.previous[1])
        : 0
    this.previous = cursor.slice()
    const velocity = clamp(travel / (0.6 * dt))
    this.energy = damp(this.energy, velocity, dt, velocity > this.energy ? 0.15 : 0.9)
    const fade = smooth(4, 14, glMatrix.vec3.distance(camera.eye, spot))
    const pose = motion.pose
    this.drawSurface({
      ...this.maps,
      sky,
      glow,
      sink: h,
      vp: camera.matrices[0],
      eye: camera.eye,
      beacon: pose.center,
      channel: unit(0.05, 0.25, (pose.center[1] + 1) / 20),
      pointer: camera.pointAt(5),
      warmSpot: spot,
      lampMix: this.lampMix,
      lampPower: 2.8 * mix(1, 0.45, fade) * this.energy,
      transition: motion.content,
      visibility: light,
      thickness: pose.fog,
    })
    this.mesh.draw()
  }
}
