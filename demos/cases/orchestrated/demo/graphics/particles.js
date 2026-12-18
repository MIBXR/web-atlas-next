import { bind, mesh, pass, program, screen, target } from './gl.js'
import { approach, smooth } from '../shared.js'

// Simplex 四个顶点各贡献一个三维梯度。梯度索引使用 Ashima 的 289 周期置换。
const field = `
float permute(float i) {
  float p = i*(1.+34.*i);
  return p-289.*floor(p/289.);
}
void corner(inout vec3 sum, vec3 id, vec3 x) {
  float code = permute(id.x+permute(id.y+permute(id.z)));
  float k = code-49.*floor(code/49.);
  float u = floor(k/7.);
  vec2 xy = (2.*vec2(u,k-u*7.)+.5)/7.-1.;
  float h = 1.-abs(xy.x)-abs(xy.y);
  if(h<=0.) xy -= 2.*floor(xy)+1.;
  vec3 g = vec3(xy,h);
  g *= 1.79284291400159-.85373472095314*dot(g,g);
  float t = max(0.,.6-dot(x,x));
  float square = t*t;
  sum += -6.*(square*t)*x*dot(x,g);
  sum += (square*square)*g;
}
vec3 gradient(vec3 p) {
  vec3 base = floor(p+dot(p,vec3(1./3.)));
  vec3 a = p-base+dot(base,vec3(1./6.));
  vec3 order = step(a.yzx,a);
  vec3 lower = min(order,1.-order.zxy);
  vec3 upper = max(order,1.-order.zxy);
  base -= 289.*floor(base/289.);
  vec3 result=vec3(0.);
  corner(result,base,a);
  corner(result,base+lower,a-lower+1./6.);
  corner(result,base+upper,a-upper+1./3.);
  corner(result,base+1.,a-.5);
  return result*42.;
}

vec3 sequence(vec2 cell, vec3 factor, bool vary) {
  vec3 f = fract(cell.xyx*factor);
  f += dot(f,(vary ? f.yxz : f.yzx)+33.33);
  return fract((f.xxy+f.yzz)*f.zyx);
}
vec3 scatter(vec2 cell) {
  return sequence(cell,vec3(.1031,.103,.0973),true);
}
vec3 softUnit(vec3 v) {return v/(.001+length(v));}
`

const integrate =
  field +
  `
in vec2 uv;
out vec4 outputState;
uniform sampler2D last, older, relief;
uniform mat4 terrainWorld, terrainLocal;
uniform float pullForce, inertia, frequency, amplitude, aging;
uniform vec3 pivot, attractor, eye, center;
uniform float index, delta, ageStep, fly, boundary, sink, shift, lastShift;

float ground(vec3 p) {
  vec4 local=terrainLocal*vec4(p,1.);
  local.y=textureLod(relief,.5+.5*local.xz,0.).a+sink;
  return (terrainWorld*local).y;
}
vec4 birth(vec2 seed) {
  vec3 u = scatter(seed);
  float angle = 6.28318530718*u.x;
  float high = 2.*u.y-1.;
  vec3 dir = vec3(vec2(sin(angle),cos(angle))*sqrt(1.-high*high),high);
  float age = index<4. ? sequence(seed,vec3(.1031),false).x : 0.;
  return vec4(pivot + dir*sqrt(u.z)*10.,age);
}
void main() {
  vec2 seed = gl_FragCoord.xy;
  vec4 before = texture(last,uv);
  if(index<4. || before.w>1.) {
    outputState = birth(seed);
    return;
  }
  vec3 p = before.xyz;
  vec3 vel = p-texture(older,uv).xyz;
  if(dot(vel,vel)>.1) vel=vec3(0.);
  float ride = 1.-smoothstep(.1,.6,p.y-(ground(p)-20.*shift));
  p.y += 20.*ride*shift;
  vel.y -= 20.*ride*lastShift;

  vec2 u = sequence(seed,vec3(.1031,.103,.0973),false).xy;
  vec3 q = p*frequency;
  vec3 vortex = cross(gradient(q),gradient(q+vec3(15.3,13.1,17.4)));
  vec3 pull = (attractor-p)*pullForce;
  vec3 force = pull*(u.x+.5)*(1.-fly) + vortex*amplitude*(u.y+.5);
  vel = mix(delta*force,vel,inertia);
  vec3 outwards = p-center;
  float wall = clamp((length(outwards)-2.*boundary)/(boundary-2.*boundary),0.,1.);
  vel += (wall*wall*(3.-2.*wall))*normalize(outwards)*.1;
  if(fly>.001) {
    vec3 axis = softUnit(eye-center);
    vec3 offset = softUnit(2.*scatter(seed+31.7)-1.);
    vec3 dir = softUnit((.8+1.4*u.y)*axis+.6*softUnit(outwards)+.9*offset);
    vel += dir*fly*(.25+1.3*u.x)*delta*30.;
  }
  p += vel;
  if(fly>.5 && length(p-pivot)>40.) p = pivot + (p-pivot)*(40./length(p-pivot));
  p.y = max(p.y, ground(p)+.02);
  outputState = vec4(p,before.a+aging*ageStep*(1.-fly));
}`

const attributes = `
vec3 tint(float y) {
  vec3 amber = vec3(1.,.7,.4);
  vec3 violet = vec3(158.,93.,223.)/255.;
  return mix(amber*amber,violet*violet,y*y);
}
float alive(float age) { return 1.-smoothstep(.4,.5,abs(age-.5)); }
`

const trail =
  attributes +
  `
layout(location=0) in vec3 cell;
uniform sampler2D now, last;
uniform mat4 vp, previousVP;
uniform float brightness, height;
out vec3 light;
void main() {
  vec4 p = texture(now,cell.xy);
  vec4 a = vp*vec4(p.xyz,1.);
  vec4 b = previousVP*vec4(texture(last,cell.xy).xyz,1.);
  float size = alive(p.a)*cell.x;
  gl_Position = size>0. ? mix(a,b,cell.z) : vec4(2.,2.,2.,1.);
  gl_PointSize = size*.08*height/gl_Position.w;
  light = tint(cell.y)*brightness*.15;
}`

const dot = `
in vec3 light;
out vec4 color;
void main(){
  float r = length(2.*gl_PointCoord-1.);
  float width = length(vec2(dFdx(r),dFdy(r)));
  color = vec4(light,1.)*(1.-smoothstep(min(.8,1.-width),1.,r));
}`

const project =
  attributes +
  `
layout(location=0) in vec2 cell;
uniform sampler2D last;
uniform float amount;
out vec3 source, power;
out float radius;
void main(){
  vec4 p = texture(last,cell);
  source = (p.xyz-vec3(0.,-1.,2.))/20.;
  gl_Position = vec4(source.xz,0.,1.);
  radius = .04*alive(p.a)*cell.x;
  gl_PointSize = radius*2048.;
  power = 2.*tint(cell.y)*amount;
}`

const radiance = `
in vec3 source, power;
in float radius;
uniform float sink;
uniform sampler2D relief;
out vec4 value;
void main(){
  vec2 map = gl_FragCoord.xy/2048.;
  vec4 h = texture(relief,map);
  vec2 plane = map*2.-1.;
  vec3 path = source-vec3(plane.x,h.a+sink,plane.y);
  float d = length(path);
  if (d>=radius) discard;
  float shade = pow(1.-d/radius,4.)*max(dot(normalize(h.rgb),normalize(path)),0.);
  value = vec4(power*shade,1.);
}`

function points(gl, copies, skip) {
  const data = []
  for (let row = 0; row < 32; row++) {
    for (let col = 0; col < 32; col++) {
      if (skip && (row + col) % 2) continue
      const x = (col + 0.5) / 32,
        y = (row + 0.5) / 32
      if (!copies) data.push(x, y)
      for (let k = 0; k < copies; k++) data.push(x, y, k / 16)
    }
  }
  return mesh(gl, [[copies ? 3 : 2, new Float32Array(data)]])
}

export class Particles {
  constructor(gl) {
    this.gl = gl
    this.step = program(gl, screen, integrate)
    this.step({ pullForce: 1.04, inertia: 0.95, frequency: 0.2, amplitude: 0.5, aging: 0.3 })
    this.sprites = program(gl, trail, dot)
    this.radiate = program(gl, project, radiance)
    this.buffers = Array.from({ length: 3 }, () => target(gl, 32, 32, { linear: false, format: gl.RGBA32F }))
    this.field = target(gl, 2048, 2048)
    this.normal = points(gl, 9)
    this.lite = points(gl, 1, true)
    this.lights = points(gl, 0)
    this.index = this.rush = this.returning = this.floor = this.shift = 0
  }

  update(camera, motion, surface, cursor, dt, speed, aging, dispersed, sink) {
    const gl = this.gl
    this.rush = approach(this.rush, +dispersed, dt / (dispersed ? 0.9 : 0.35))
    this.returning = approach(this.returning, +dispersed, dt / (dispersed ? 0.25 : 0.35))
    const floor = sink * (1 - smooth(0, 1, this.returning))
    this.buffers.unshift(this.buffers.pop())
    const [next, last, older] = this.buffers
    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.BLEND)
    gl.disable(gl.CULL_FACE)
    bind(gl, next)
    this.step({
      last: last.tex,
      older: older.tex,
      relief: surface.relief,
      terrainWorld: surface.world,
      terrainLocal: surface.inverse,
      pivot: camera.pivot,
      eye: camera.eye,
      center: motion.pose.center,
      boundary: motion.radius,
      attractor: surface.attract(camera, cursor, floor),
      index: this.index++,
      delta: dt * speed,
      ageStep: dt * aging,
      fly: this.rush * this.rush,
      sink: floor,
      shift: floor - this.floor,
      lastShift: this.shift,
    })
    pass(gl)
    this.shift = floor - this.floor
    this.floor = floor
  }

  draw(camera, surface, brightness, full, amount, sink) {
    const gl = this.gl
    const [now, last] = this.buffers
    gl.enable(gl.DEPTH_TEST)
    gl.depthMask(false)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)
    this.sprites({
      now: now.tex,
      last: last.tex,
      vp: camera.matrices[0],
      previousVP: camera.matrices[1],
      height: gl.drawingBufferHeight,
      brightness: brightness * full,
    })
    if (full > 0) this.normal.draw()
    if (full < 1) {
      this.sprites({ brightness: brightness * (1 - full) * 9 })
      this.lite.draw()
    }
    // 地面本帧读取上一轮的光照，重投影也取前一个位置，避免重写正在采样的目标。
    gl.disable(gl.DEPTH_TEST)
    if (amount > 0 || !this.empty) {
      bind(gl, this.field, true)
      if (amount > 0) {
        this.radiate({ last: last.tex, relief: surface.relief, amount, sink })
        this.lights.draw()
      }
      this.empty = amount <= 0
    }
    gl.disable(gl.BLEND)
  }
}
