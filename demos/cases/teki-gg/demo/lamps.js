import * as T from 'three'
import { read, still, mod } from './common.js'
import { surface } from './artwork.js'
import { group, mesh, plate, rounded, visor } from './geometry.js'

export const weatherFiles = {
  clear: 'sun',
  cloudy: 'clouds',
  partlyCloudy: 'cloud-sunny',
  rain: 'cloud-rain',
  snow: 'cloud-snow',
  storm: 'cloud-flash',
  windy: 'wind',
  freezing: 'snow',
}
export const localTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Baghdad',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

export async function weatherAnimation(weather) {
  const file = weatherFiles[weather.condition] || 'clouds'
  const data = await read('assets/weather/' + file + '.json')
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 152
  const animation = window.lottie.loadAnimation({
    renderer: 'canvas',
    loop: false,
    autoplay: false,
    animationData: data,
    rendererSettings: { context: canvas.getContext('2d'), clearCanvas: true },
  })
  return (t) => {
    animation.goToAndStop(still.matches ? 0 : mod(t * data.fr, animation.totalFrames), true)
    return canvas
  }
}

function dome(r, bulge) {
  const h = r * bulge,
    s = (r * r + h * h) / (2 * h)
  return new T.SphereGeometry(s, 48, 16, 0, Math.PI * 2, 0, Math.asin(r / s))
    .rotateX(Math.PI / 2)
    .translate(0, 0, h - s)
}

function lampShader(r, map) {
  return new T.ShaderMaterial({
    uniforms: { radius: { value: r }, display: { value: map } },
    vertexShader: `
      uniform float radius;
      varying vec3 coord, ray;
      varying vec3 lens;
      void main(){
        coord=position/radius;
        ray=position-(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
        lens=normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 coord, ray;
      varying vec3 lens;
      uniform sampler2D display;
      float pixel(vec2 xy){
        vec2 uv=(floor(xy)+.5)/38.;
        vec3 seed=texture2D(display,uv).rgb;
        float energy=max(seed.r,max(seed.g,seed.b));
        vec2 cell=abs(fract(xy)-.5);
        float shape=length(max(cell-.125,0.))-.295;
        float a=max(.02,fwidth(shape)*.58);
        return (.05+energy*.95)*(1.-smoothstep(-a,a,shape));
      }
      vec2 refracted(float index){
        vec3 view=normalize(ray);
        vec3 bent=refract(view,normalize(lens),1./index);
        if(bent.z>-.0001)bent=view;
        return 19.*(coord.xy-bent.xy*(coord.z/bent.z)+1.);
      }
      void main(){
        vec2 grid=refracted(1.2);
        vec3 dots=vec3(pixel(refracted(1.14)),pixel(grid),pixel(refracted(1.26)));
        float glow=0.;
        for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)
          glow+=texture2D(display,(floor(grid)+vec2(float(i),float(j))+.5)/38.).r;
        float rim=smoothstep(.84,.88,length(coord.xy));
        vec3 glass=mix(vec3(.128,.081,.196),vec3(.171,.090,.288),rim);
        glass+=dots*mix(vec3(.20,.12,.28),vec3(.905,.875,.94),smoothstep(.04,.10,max(dots.r,max(dots.g,dots.b))));
        glass+=glow*.045*vec3(.96,.83,.69);
        float spec=distance(normalize(lens),normalize(vec3(.44,.5,.952)));
        glass=mix(glass,vec3(.97),.45*(1.-smoothstep(.15,.195,spec)));
        gl_FragColor=vec4(glass,1.);
      }`,
  })
}

export function tower(parent, design) {
  const { unit, stroke } = design
  const violet = new T.MeshBasicMaterial({ color: 0x9a47ff })
  const r = 368 * unit,
    h = 0.24 * r
  plate(parent, [rounded(0, 0, 941, 2620, 173)], design, null, design.depth, 0, 0, 0, violet)
  const screens = []
  for (let i = 0; i < 3; i++) {
    const cy = 471 + 839 * i,
      half = (839 - 0.045 * 368) / 2
    plate(
      parent,
      [rounded(471 - 426.88, cy - half, 853.76, 2 * half, 125.12)],
      design,
      null,
      h,
      0,
      0,
      h,
      violet,
    )
    const node = group(parent, 0.5 * unit, (1310 - cy) * unit, h)
    visor(node, r, stroke)
    for (const x of [-1, 1])
      for (const y of [-1, 1]) {
        const head = group(node, x * r * 0.895, y * (half * unit - 0.265 * r))
        mesh(head, dome(r * 0.07, 0.8), new T.MeshBasicMaterial({ color: 0xffffff }))
        const slot = mesh(
          head,
          new T.BoxGeometry(0.108 * r, 0.024 * r, 0.01 * r),
          new T.MeshBasicMaterial({ color: 0xbcbcbc }),
        )
        slot.rotation.z = x * y * 0.75 + i
        slot.position.z = 0.055 * r
      }
    const led = surface(38, 38, 2)
    led.texture.generateMipmaps = false
    led.texture.minFilter = T.LinearFilter
    mesh(node, dome(r, 0.57), lampShader(r, led.texture))
    screens.push(led)
  }
  return screens
}

export function illuminate(screens, weather, track, levels, t) {
  const [hours, minutes, seconds] = localTime.format(new Date()).split(':')
  screens.forEach(({ ctx, texture }, i) => {
    ctx.fillStyle = 'black'
    ctx.fillRect(0, 0, 38, 38)
    ctx.fillStyle = 'white'
    ctx.font = '10px Bitcount'
    if (i === 0) {
      ctx.textAlign = 'center'
      ctx.fillText(hours, 11, 22)
      ctx.fillText(minutes, 27, 22)
      if (Number(seconds) % 2 === 0) ctx.fillText(':', 19, 22)
    } else if (i === 1) {
      ctx.clearRect(0, 0, 38, 38)
      ctx.drawImage(weather(t), 3.8, 3.8, 30.4, 30.4)
      ctx.globalCompositeOperation = 'source-in'
      ctx.fillRect(0, 0, 38, 38)
      ctx.globalCompositeOperation = 'source-over'
    } else {
      const title = [track.title, track.artists.join(', ')].join(' — ').toUpperCase()
      const distance = Math.round(ctx.measureText(title).width) + 47
      const phase = mod(t, distance / 22 + 11)
      if (levels || phase > distance / 22) {
        for (let j = 0; j < 9; j++) {
          const height = levels
            ? Math.max(1, levels[j] * 25)
            : 1 + Math.abs(Math.sin(t * 3 + j * 4) * Math.cos(t * 3.1 - j) * 12)
          ctx.fillRect(6 + j * 3, Math.round(19 - height / 2), 2, Math.round(height))
        }
      } else ctx.fillText(title + ' →', 38 - Math.round(phase * 22), 22)
    }
    texture.needsUpdate = true
  })
}
