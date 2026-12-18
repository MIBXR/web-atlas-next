import { bind, pass, program, screen, target } from './gl.js'

const sum = `
in vec2 uv;
uniform vec2 strideUV;
uniform sampler2D light;
out vec4 result;
#ifdef BRIGHT
uniform float strength;
#endif
vec3 tap(vec2 p) {
  vec3 rgb=texture(light,p).rgb;
  #ifdef BRIGHT
  float peak = max(rgb.r,max(rgb.g,rgb.b));
  rgb *= max(peak-.1,0.)*strength*strength;
  #endif
  return rgb;
}
vec3 gather() {
  vec2 stepB = strideUV*vec2(1.,-1.);
  return .25*(tap(uv-strideUV)+tap(uv+stepB)+tap(uv-stepB)+tap(uv+strideUV));
}`

const finish =
  sum +
  `
uniform sampler2D scene;
uniform float floorLevel;
vec3 aces(vec3 rgb) {
  const mat3 inputMatrix=mat3(.59719,.076,.0284, .35458,.90834,.13383, .04823,.01566,.83777);
  const mat3 outputMatrix=mat3(1.60475,-.10208,-.00327, -.53108,1.10813,-.07276, -.07367,-.00605,1.07602);
  vec3 x=inputMatrix*rgb;
  vec3 fit=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);
  return clamp(outputMatrix*fit,0.,1.);
}
float grain(vec2 xy) {
  const uint k=1103515245u;
  uvec2 cell=floatBitsToUint(xy);
  uvec2 bits=((cell>>1u)^cell.yx)*k;
  uint a=(bits.x^(bits.y>>3u))*k;
  a ^= (a>>16u);
  vec2 r=vec2(uvec2(a,a*48271u)&0x7fffffffu)/2147483647.;
  return r.x+r.y-1.;
}
void main(){
  vec3 color=aces(texture(scene,uv).rgb+gather());
  vec3 gamma=max(1.055*pow(color,vec3(1./2.4))-.055,vec3(0.));
  float d=dot(uv-.5,uv-.5);
  vec3 exposed=max(gamma*(1.-4.*d*d),vec3(floorLevel*10./255.));
  result=vec4(exposed + .01*grain(gl_FragCoord.xy),1.);
}`

export class Bloom {
  constructor(gl) {
    this.gl = gl
    this.levels = []
    const average = sum + '\nvoid main(){result=vec4(gather(),1.);}'
    this.start = program(gl, screen, '#define BRIGHT\n' + average)
    this.blur = program(gl, screen, average)
    this.finish = program(gl, screen, finish)
  }

  resize(width, height, lite) {
    for (const level of this.levels) level.dispose()
    this.levels = []
    const count = Math.max(2, Math.min(9, Math.floor(Math.log2(Math.min(width, height) / 2))) - Number(lite))
    for (let i = 0; i < count; i++) {
      const scale = 2 ** (i + 1 + Number(lite))
      this.levels.push(
        target(this.gl, Math.max(1, Math.floor(width / scale)), Math.max(1, Math.floor(height / scale))),
      )
    }
    this.lite = lite
  }

  draw(scene, strength, floorLevel, lite) {
    const gl = this.gl
    if (this.lite !== lite) this.resize(scene.width, scene.height, lite)
    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.BLEND)
    let source = scene
    const filter = (dest, draw, step, extra) => {
      bind(gl, dest)
      draw({ light: source.tex, strideUV: [step / source.width, step / source.height], ...extra })
      pass(gl)
      source = dest
    }
    filter(this.levels[0], this.start, lite ? 2 : 1, { strength })
    for (let i = 1; i < this.levels.length; i++) filter(this.levels[i], this.blur, 1)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)
    for (let i = this.levels.length - 2; i > 0; i--) filter(this.levels[i], this.blur, 0.5)
    gl.disable(gl.BLEND)
    filter(null, this.finish, 0.5, { scene: scene.tex, floorLevel })
  }
}
