import * as T from 'three'
import { DecalGeometry } from 'three/addons/DecalGeometry.js'
import { vec, mesh } from './geometry.js'
import { read, rad } from './common.js'

async function load(file) {
  const bitmap = await createImageBitmap(await read(file, 'blob'), {
    premultiplyAlpha: 'none',
    colorSpaceConversion: 'none',
  })
  const texture = new T.Texture(bitmap)
  texture.flipY = false
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

export async function loadStickers() {
  const data = await read('demo/stickers.json')
  const resolution = matchMedia('(pointer:coarse)').matches ? 384 : 512
  return Promise.all(
    data.map(async (item) => {
      const { file, paper, fold } = item.formats[resolution]
      const texture = await load(file)
      const scale = item.size / resolution
      return {
        ...item,
        texture,
        mask: paper ? await load(paper) : texture,
        fold,
        width: texture.image.width * scale,
        height: texture.image.height * scale,
      }
    }),
  )
}

function stickerMaterial({ width, height, texture, mask, peel, fold }, clock, index) {
  const angle = rad(peel?.direction ?? 0)
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
    uniforms: {
      art: { value: texture },
      paper: { value: mask },
      size: { value: new T.Vector2(width, height) },
      clock,
      axis: { value: new T.Vector2(Math.cos(angle), Math.sin(angle)) },
      fold: { value: fold ?? 10 },
      curl: { value: (peel?.curl ?? 0.1) * Math.max(width, height) },
      lift: { value: rad(peel?.lift ?? 0) },
      phase: { value: index * 2.39996 },
    },
    vertexShader: `
      varying vec2 coord;
      void main(){
        coord=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 coord;
      uniform sampler2D art,paper;
      uniform vec2 axis,size;
      uniform float clock,curl,fold,lift,phase;
      vec4 sampleArt(vec2 q){
        if(max(abs(q.x-.5),abs(q.y-.5))>.5)return vec4(0.);
        return texture2D(art,q);
      }
      void main(){
        vec2 delta=(coord-.5)*size;
        float d=dot(axis,delta)-fold;
        vec4 c=sampleArt(coord);
        float sh=texture2D(paper,coord+vec2(-.0081,.0051)/size).a*.18;
        if(d>0.)c=vec4(0.);
        if(lift>0.){
          float wind=sin(clock*2.15+phase+14.*dot(delta,vec2(-axis.y,axis.x)));
          float turn=clamp(lift+.33*wind*(.7+.3*sin(clock*.6)),.1,3.14);
          float radius=curl*(1.-.07*wind);
          float alpha=asin(clamp(d/radius,-1.,1.));
          float src=-1.;
          if(d>=0.&&d<=radius&&alpha<=turn)src=radius*alpha;
          if(d>=0.&&d<=radius&&3.14159-alpha<turn)src=radius*(3.14159-alpha);
          float extra=(d-radius*sin(turn))/cos(turn);
          if(extra>=0.)src=radius*turn+extra;
          c.rgb*=1.-.09*(1.-smoothstep(0.,radius*.35,abs(d)));
          if(src>=0.){
            vec4 flap=sampleArt(coord+(src-d)*axis/size);
            float slope=min(turn,src/radius);
            if(slope>1.5708)flap.rgb=vec3(.969,.961,.949);
            flap.rgb*=.74+.26*abs(cos(slope));
            c=mix(c,flap,flap.a);
          }
        }
        c.a=max(c.a,sh);
        if(c.a<.004)discard;
        gl_FragColor=c;
      }`,
  })
}

export function attachStickers(model, stickers, compact, clock) {
  const targets = []
  const base = compact ? model.signs.mascot.board : model.root
  base.traverse((node) => {
    if (node.userData.solid) targets.push(node)
  })
  const ray = new T.Raycaster()
  stickers
    .filter((item) => !!item.compact === compact)
    .forEach((item, index) => {
      const { x, y, back, rotation, width, height } = item
      const sign = back ? -1 : 1
      ray.set(vec(x, y, 100 * sign), vec(0, 0, -sign))
      const hit = ray.intersectObjects(targets, false)[0]
      if (!hit) return
      const { object, point, face } = hit
      const normal = face.normal.clone().transformDirection(object.matrixWorld)
      const projector = new T.Object3D()
      projector.position.copy(point)
      projector.lookAt(point.clone().add(normal))
      projector.rotateZ(rad(rotation))
      projector.updateMatrix()
      const geo = new DecalGeometry(
        object,
        point,
        projector.rotation,
        vec(width, height, Math.max(width, height)),
      )
      geo.applyMatrix4(object.matrixWorld.clone().invert())
      if (object.geometry.type === 'CylinderGeometry') {
        // Unroll the pole to keep the print at a constant scale around the seam.
        const { position, uv } = geo.attributes
        const center = point.clone().applyMatrix4(object.matrixWorld.clone().invert())
        const start = Math.atan2(center.x, center.z),
          a = rad(rotation)
        for (let i = 0; i < position.count; i++) {
          const diff = Math.atan2(position.getX(i), position.getZ(i)) - start
          const dx = Math.atan2(Math.sin(diff), Math.cos(diff)) * 0.185
          const dy = position.getY(i) - center.y
          uv.setXY(
            i,
            0.5 + (dx * Math.cos(a) + dy * Math.sin(a)) / width,
            0.5 + (-dx * Math.sin(a) + dy * Math.cos(a)) / height,
          )
        }
      }
      const decal = mesh(object, geo, stickerMaterial(item, clock, index))
      decal.renderOrder = index + 1
      decal.name = item.key
    })
}
