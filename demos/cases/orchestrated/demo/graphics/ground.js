import {
  $,
  anchored,
  clamp,
  coarse,
  compact,
  damp,
  fitViewport,
  html,
  mix,
  reduced,
  smooth,
  state,
  unit,
} from '../shared.js'
import { bind, bitmap, context, pass, program, screen, stone } from './gl.js'
import { lamp } from './surface.js'

const floor =
  lamp +
  `
in vec2 uv;
out vec4 result;
uniform sampler2D uAlbedo, uRough, uHeight;
uniform vec2 uView, uOffset, uLight;
uniform float uSteps, uTile, uTilt, uEye, uCenter, uEdge;
uniform float uLightOn, uLightIntensity, uAmbient, uExposure, uPresence, tint;
const float depth = .025;
const float radius = 1./6.;
const vec3 skyBlue = vec3(.045369,.164025,.342225);
const vec3 peach = vec3(1.,.6337409,.6090119);
vec2 dx,dy;

vec3 project(vec2 p) {
  float c=cos(uTilt), s=sin(uTilt);
  float z=c+s*p.y/uTile;
  if(z<.02) return vec3(0.,0.,-1.);
  return vec3(p.x/uTile, p.y*c/uTile-s, 1.)/z;
}
float rock(vec2 st) {
  return textureGrad(uHeight,st,dx,dy).r;
}
vec2 intersect(vec2 start,vec3 view) {
  vec2 strideMap = depth*view.xy/(view.z*uSteps);
  vec2 p=start;
  float layer=0., end=1.-rock(p);
  for(int i=0;i<32;i++) {
    if(float(i)>=uSteps || layer>=end) break;
    p-=strideMap;
    layer+=1./uSteps;
    end=1.-rock(p);
  }
  float after=end-layer, before=1.-rock(p+strideMap)-layer+1./uSteps;
  return p + strideMap*clamp(after/(after-before+.00001),0.,1.);
}
vec3 surfaceNormal(vec2 st) {
  vec2 d=vec2(1.5/2048.,0.);
  return normalize(vec3(19.*(rock(st-d)-rock(st+d)),19.*(rock(st-d.yx)-rock(st+d.yx)),1.));
}
float shadow(vec3 point,vec3 path) {
  float cover=1.;
  float reach=min(length(path),1.2*radius);
  vec3 ray=normalize(path);
  for(int i=1;i<=12;i++) {
    float travel=reach*pow(float(i)/12.,1.5);
    vec3 probe=point+travel*ray;
    cover=min(cover,clamp(.5+6.5*(probe.z-depth*rock(probe.xy))/travel,0.,1.));
  }
  return mix(1.,cover,.19);
}
float noise() {
  vec2 t=fract((gl_FragCoord.xy+1000.5)*vec2(5.3983,5.4427));
  t+=dot(t.yx,t.xy+vec2(21.5351,14.3137));
  vec2 pair=fract(t.x*t.y*vec2(95.4337,97.597));
  return pair.x+pair.y-1.;
}
void main(){
  vec2 center=.5*uView;
  vec2 point=vec2(uv.x,1.-uv.y)*uView;
  vec2 shift=point-center;
  vec3 p=project(shift), origin=project(vec2(0.));
  vec2 base=uOffset-origin.xy;
  vec2 st=base+p.xy;
  dx=dFdx(st);
  dy=dFdy(st);
  float cutoff=p.z<0. ? 0. : 1.-smoothstep(3.,9.,p.z/origin.z);
  float d=dot(shift,shift);
  float ambient=uAmbient*exp(-d/(uCenter*uCenter));
  float mask=exp(-d/(uEdge*uEdge));
  vec2 offset=uLight-point;
  float reach=mask*uLightOn*exp(-dot(offset,offset)/pow(2.2*uTile*radius,2.));
  vec3 radiance=vec3(0.);
  if (cutoff>0. && max(ambient,reach)>.0015) {
    vec3 eye=normalize(vec3(base-st,uEye));
    vec2 hit=intersect(st,eye);
    float h=rock(hit);
    vec3 rgb=textureGrad(uAlbedo,hit,dx,dy).rgb;
    float rough=textureGrad(uRough,hit,dx,dy).r;
    radiance=ambient*rgb*skyBlue*(.12+.88*h*h);
    if(reach>.0015){
      vec3 lampPoint=vec3(project(uLight-center).xy+base,.14/1.2);
      vec3 surface=vec3(hit,h*depth);
      vec3 toLamp=lampPoint-surface;
      float strength=mask*uLightOn*shadow(surface,toLamp)*uLightIntensity;
      radiance+=illuminate(surfaceNormal(hit),eye,toLamp,peach,rgb,rough,radius,strength);
    }
  }
  vec3 exposed=1.-exp(-radiance*cutoff*uExposure);
  float grain=(2./255.)*noise()*min(1.,dot(exposed,vec3(60.)));
  vec3 color=vec3(10./255.+grain)+exposed;
  result=vec4(color,1.)*uPresence*(1.-tint)+vec4(vec3(59.,69.,90.)/255.,1.)*tint;
}`

export class Ground {
  constructor(canvas) {
    this.canvas = canvas
    this.light = [0, 0]
    this.aim = [0, 0]
    this.mix = { zoom: 0, tilt: 0, light: 0, tint: 0 }
    this.standby = 0
    this.level = 0
    this.presence = 0
    this.dirty = true
    this.inside = coarse
    const gl = (this.gl = context(canvas, true))
    this.paint = program(gl, screen, floor)
    this.resize()
    if (!coarse) {
      window.addEventListener(
        'pointermove',
        (e) => {
          if (e.pointerType !== 'mouse') return
          this.aim = [e.clientX, e.clientY]
          if (!this.inside && this.standby < 0.01) this.light = this.aim.slice()
          this.inside = true
        },
        { passive: true },
      )
      window.addEventListener('blur', () => {
        this.inside = false
      })
      html.addEventListener('mouseleave', () => {
        this.inside = false
      })
    }
    window.addEventListener('orchestrated:quality', () => {
      this.easeUntil = performance.now() + 1200
      this.dirty = true
      if (!state.lite && !this.maps) this.load()
    })
  }

  async load(progress = () => {}) {
    if (state.lite) return
    const path = 'assets/webgl/rocks02/rocks_ground_02_'
    const quality = compact ? '1k' : '2k'
    let done = 0
    const maps = {}
    await Promise.all(
      [
        ['uAlbedo', 'col_' + quality],
        ['uRough', 'rough_' + quality],
        ['uHeight', 'height_2k'],
      ].map(async ([key, id]) => {
        const image = await bitmap(path + id + '.webp', key === 'uHeight' ? 1024 : undefined)
        maps[key] = stone(this.gl, image, key !== 'uAlbedo')
        progress(++done / 3)
      }),
    )
    this.maps = maps
    this.dirty = true
  }

  resize() {
    const { canvas } = this
    const { width, height, pad } = fitViewport()
    const ratio = coarse ? Math.min(devicePixelRatio, 1.5) : 1
    const viewH = anchored ? height + pad : height
    if (anchored) {
      canvas.style.height = viewH + 'px'
      canvas.dataset.anchored = ''
    }
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(viewH * ratio)
    this.view = [width, viewH]
    this.measure()
  }

  measure() {
    const rect = this.canvas.parentNode.getBoundingClientRect()
    this.sectionY = rect.top + scrollY
    const start = Math.min(this.sectionY, $('[data-about-section]').getBoundingClientRect().top + scrollY)
    const end = this.sectionY + this.canvas.parentNode.offsetHeight
    if (this.presence > 0 && (this.start !== start || this.end !== end))
      this.easeUntil = performance.now() + 1200
    this.start = start
    this.end = end
    this.dirty = true
  }

  update(dt) {
    const { canvas, gl, light, aim } = this
    const h = innerHeight,
      y = scrollY
    const position = 1 + (y - this.start) / h
    const goal =
      state.lite || !this.maps
        ? 0
        : smooth(0.15, 1.1, position) * smooth(0.35, 1.25, (this.end - y) / h) * smooth(0.85, 1, state.scroll)
    const easing = performance.now() < this.easeUntil
    this.presence = easing ? damp(this.presence, goal, dt, 0.25) : goal
    if (this.presence < 0.0005 && !easing && this.mix.tint < 0.0005) {
      canvas.style.visibility = 'hidden'
      this.last = null
      return
    }
    if (!this.maps) return
    if (coarse) {
      aim[0] = innerWidth * (0.5 + 0.28 * Math.sin((1.3 * y) / h))
      aim[1] = h * (0.45 + 0.18 * Math.cos((0.9 * y) / h))
    }
    const previous = this.previous ?? aim
    const travel = this.standby > 0.01 ? Math.hypot(aim[0] - previous[0], aim[1] - previous[1]) : 0
    this.previous = aim.slice()
    const energy = clamp(travel / (0.6 * dt * h))
    const on = damp(this.standby, +this.inside, dt, 0.35)
    const level = coarse ? 1 : damp(this.level, energy, dt, energy > this.level ? 0.15 : 0.9)
    const move = Math.abs(on - this.standby) + Math.abs(level - this.level)
    this.standby = on
    this.level = level
    const far = Math.hypot(light[0] - aim[0], light[1] - aim[1])
    for (let i = 0; i < 2; i++) light[i] = damp(light[i], aim[i], dt, 0.14)
    const { zoom, tilt, light: focus, tint } = this.mix
    const key = [y, zoom, tilt, focus, tint].join('|')
    if (!this.dirty && !easing && this.last === key && move < 0.0005 && far < 0.05) return
    this.dirty = false
    this.last = key
    if (anchored) canvas.style.transform = `translateY(${y - this.sectionY}px)`
    const t = reduced.matches ? 1 : unit(0.95, 2.25, position)
    const zoomFactor = (1 + 0.8 * (1 - t) ** 3) / (1 + (reduced.matches ? 0 : 0.6 * zoom))
    // 对拉远段的速度曲线积分，让前后的地面位移连续。
    const from = this.start - 0.05 * h
    const drift = y < from ? from + 5.15 * (y - from) : y + (4.15 * 1.3 * h * (1 - (1 - t) ** 4)) / 4
    const lampOn = smooth(0.8, 1.59, position)
    bind(gl)
    this.paint({
      ...this.maps,
      uSteps: coarse ? 12 : 20,
      uView: this.view,
      uTile: 1.2 * h * zoomFactor,
      uOffset: [0.37, reduced.matches ? 0 : (drift * 0.36) / (1.2 * h)],
      uEye: 0.25 / zoomFactor,
      uTilt: reduced.matches ? 0 : (Math.PI / 180) * (60 * (1 - t) ** 3 + 6 * tilt),
      uLight: light,
      uLightOn: on * lampOn,
      uLightIntensity: 3.2 * mix(0.6, 1.35, level),
      uAmbient: 1.54 * lampOn * (1 + 1.4 * focus),
      uExposure: 0.7 * (1 + 0.35 * focus),
      uCenter: 0.99 * h * (1 + 0.6 * focus),
      uEdge: 0.79 * h * (1 + 0.6 * focus),
      uPresence: this.presence,
      tint: 0.15 * tint,
    })
    pass(gl)
    canvas.style.visibility = 'visible'
  }
}
