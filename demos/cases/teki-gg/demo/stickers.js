import * as T from 'three'
import { DecalGeometry } from 'three/addons/DecalGeometry.js'
import { vec, mesh, pageFadeColor } from './geometry.js'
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

// Matches original hb sticker peel shader: intermittent gusts, 3-layer roll with satin paper back,
// specular rim/sheen, and 13-tap soft shadow cast onto underlying surface & sticker.
function stickerMaterial({ width, height, texture, mask, peel, fold }, clock, index, fadeUniform, dimUniform) {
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
      uFade: fadeUniform || { value: 0 },
      uFadeColor: { value: pageFadeColor },
      uDim: dimUniform || { value: 0 },
    },
    vertexShader: `
      varying vec2 coord;
      void main(){
        coord=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 coord;
      uniform sampler2D art, paper;
      uniform vec2 axis, size;
      uniform vec3 uFadeColor;
      uniform float clock, curl, fold, lift, phase, uFade, uDim;

      const float PI = 3.14159265;
      const float HALF_PI = 1.57079633;

      vec4 sampleArt(vec2 q){
        if (max(abs(q.x - 0.5), abs(q.y - 0.5)) > 0.5) return vec4(0.0);
        return texture2D(art, q);
      }

      float sampleMask(vec2 q){
        if (max(abs(q.x - 0.5), abs(q.y - 0.5)) > 0.5) return 0.0;
        return texture2D(paper, q).a;
      }

      // Intermittent 13s wind gust cycle (2s gust envelope) + subtle breeze
      float windAt(float t, float across, float ph){
        float cycle = mod(t + ph * 1.7, 13.0);
        float u = clamp(cycle / 2.0, 0.0, 1.0);
        float env = cycle < 2.0 ? sin(PI * u) * sin(PI * u) : 0.0;
        float sway = sin(t * 2.15 + ph + 14.0 * across);
        float tremble = sin(t * 9.5 + ph * 2.1 + 19.0 * across) * 0.28;
        return (0.28 + 0.72 * env) * (sway + tremble * env);
      }

      vec4 shadeFlap(vec2 uv, float slope, float distFromFold, float radCurl, float turn){
        vec4 s = sampleArt(uv);
        if (s.a <= 0.002) return vec4(0.0);
        bool back = slope > HALF_PI;
        if (back) {
          // Warm satin paper back
          s.rgb = vec3(0.969, 0.961, 0.949);
        }
        float c = abs(cos(slope));
        float lit = 0.76 + 0.24 * c;
        // Roll specular sheen near crest
        float crest = exp(-pow((slope - HALF_PI * 0.88) * 2.4, 2.0));
        float sheen = (back ? 0.07 : 0.11) * crest;
        // Crease grounding near fold
        float crease = 1.0 - 0.14 * (1.0 - smoothstep(0.0, radCurl * 0.45, distFromFold));
        s.rgb = clamp(s.rgb * lit * crease + vec3(sheen), 0.0, 1.0);
        return s;
      }

      void main(){
        vec2 delta = (coord - 0.5) * size;
        float d = dot(axis, delta) - fold;
        float across = dot(delta, vec2(-axis.y, axis.x));

        vec4 base = sampleArt(coord);
        // Subtle baked drop-shadow offset
        float dropSh = sampleMask(coord + vec2(-0.0081, 0.0051) / size) * 0.18;

        if (d > 0.0) base = vec4(0.0);

        float peelSh = 0.0;
        vec4 topLayer = vec4(0.0);

        if (lift > 0.001) {
          float w = windAt(clock, across, phase);
          float turn = clamp(lift + 0.34 * w, 0.08, 3.12);
          float r = max(0.004, curl * (1.0 - 0.08 * w));

          // 13-tap soft shadow cast by the lifted flap onto surface & flat sticker
          if (d > -r * 1.4 && d < r * 2.2) {
            vec2 shDir = vec2(-0.62, 0.52) * r * (0.45 + 0.35 * sin(min(turn, HALF_PI)));
            float acc = 0.0;
            float wSum = 0.0;
            for (int k = -6; k <= 6; k++) {
              float fk = float(k) / 6.0;
              float wt = exp(-fk * fk * 2.6);
              vec2 tapUv = coord + (shDir * (0.65 + 0.55 * fk)) / size;
              float dTap = dot(axis, (tapUv - 0.5) * size) - fold;
              if (dTap > 0.0) {
                acc += sampleMask(tapUv) * wt;
              }
              wSum += wt;
            }
            float nearFold = smoothstep(-r * 1.2, 0.0, d) * (1.0 - smoothstep(0.0, r * 2.0, d));
            peelSh = (acc / wSum) * 0.24 * (0.35 + 0.65 * nearFold);
          }

          // Subtle crease ambient occlusion on attached half
          if (base.a > 0.01 && d <= 0.0) {
            float creaseAO = 1.0 - 0.12 * (1.0 - smoothstep(0.0, r * 0.42, -d));
            base.rgb *= creaseAO;
          }

          // Layer 1: rising curve (0 .. min(HALF_PI, turn))
          if (d >= 0.0 && d <= r) {
            float alpha = asin(clamp(d / r, 0.0, 1.0));
            if (alpha <= turn) {
              float src = r * alpha;
              vec4 f1 = shadeFlap(coord + (src - d) * axis / size, alpha, src, r, turn);
              base = mix(base, f1, f1.a);
            }
            // Layer 2: falling back over (PI - alpha < turn)
            float alpha2 = PI - alpha;
            if (alpha2 <= turn) {
              float src2 = r * alpha2;
              vec4 f2 = shadeFlap(coord + (src2 - d) * axis / size, alpha2, src2, r, turn);
              topLayer = mix(topLayer, f2, f2.a);
            }
          }

          // Layer 3: straight tail extending past cylinder tangent
          float cosT = cos(turn);
          if (abs(cosT) > 0.001) {
            float extra = (d - r * sin(turn)) / cosT;
            if (extra >= 0.0) {
              float src3 = r * turn + extra;
              vec4 f3 = shadeFlap(coord + (src3 - d) * axis / size, turn, src3, r, turn);
              topLayer = mix(topLayer, f3, f3.a);
            }
          }
        }

        // Composite peel shadow onto flat surface before overlaying turned-back flap
        if (peelSh > 0.001) {
          base.rgb = mix(base.rgb, vec3(0.0), peelSh * (base.a > 0.01 ? 0.85 : 1.0));
          base.a = max(base.a, peelSh);
        }

        vec4 c = mix(base, topLayer, topLayer.a);
        c.a = max(c.a, dropSh);
        if (c.a < 0.004) discard;
        c.rgb = mix(c.rgb, uFadeColor, uFade);
        if (uDim > 0.001) {
          float lum = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
          c.rgb = mix(c.rgb, mix(vec3(lum), vec3(1.0), 0.25), uDim);
        }
        gl_FragColor = c;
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
      const signKey = object.userData.signKey
      const fadeUniform = signKey && model.signs[signKey] ? model.signs[signKey].fade : null
      const dimUniform = signKey && model.signs[signKey] ? model.signs[signKey].dim : model.poleDim
      const decal = mesh(object, geo, stickerMaterial(item, clock, index, fadeUniform, dimUniform))
      decal.renderOrder = index + 1
      decal.name = item.key
      decal.userData.decal = true
      decal.userData.signKey = signKey
    })
}
