import * as T from 'three'
import { toCreasedNormals } from 'three/addons/BufferGeometryUtils.js'
import { SVGLoader } from 'three/addons/SVGLoader.js'
import { rad, read } from './common.js'

export const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export function group(parent, x = 0, y = 0, z = 0) {
  const node = new T.Group()
  parent.add(node)
  node.position.set(x, y, z)
  return node
}

export async function template(name) {
  const svg = await read('assets/signs/' + name + '.svg', 'text')
  const parsed = new SVGLoader().parse(svg)
  return {
    paths: [...parsed.xml.querySelectorAll('path')].map((p) => p.getAttribute('d')),
    shapes: parsed.paths.flatMap((path) => path.toShapes(true)),
  }
}

export function rounded(x, y, w, h, r) {
  const s = new T.Shape()
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0)
  s.lineTo(x + w, y + h - r)
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2)
  s.lineTo(x + r, y + h)
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI)
  s.lineTo(x, y + r)
  s.absarc(x + r, y + r, r, Math.PI, 1.5 * Math.PI)
  return s
}

const direction = vec(
  Math.sin(rad(-14.8)) * Math.cos(rad(54.7)),
  Math.sin(rad(54.7)),
  Math.cos(rad(-14.8)) * Math.cos(rad(54.7)),
)
const right = vec().crossVectors(vec(0, 1), direction).normalize()
const up = vec().crossVectors(direction, right)
const light = direction.clone().multiplyScalar(13.5).add(vec(0, 2.96))

export const uniformDepth = { value: 10.8 }
export const pageFadeColor = new T.Color(0xf9f9fb)
export const DIM_GLSL = `
  if (uDim > 0.001) {
    float lum = dot(gl_FragColor.rgb, vec3(0.2126, 0.7152, 0.0722));
    gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(vec3(lum), vec3(1.0), 0.25), uDim);
  }`

export function createSolidMaterial(color, fadeUniform = { value: 0 }, dimUniform = { value: 0 }) {
  return new T.ShaderMaterial({
    uniforms: {
      uColor: { value: new T.Color(color) },
      uFade: fadeUniform,
      uFadeColor: { value: pageFadeColor },
      uDim: dimUniform,
    },
    vertexShader: `
      void main(){
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 uColor, uFadeColor;
      uniform float uFade, uDim;
      void main(){
        vec3 col = mix(uColor, uFadeColor, uFade);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
        ${DIM_GLSL}
      }`,
  })
}

export function createPaperMaterial(fadeUniform = { value: 0 }, dimUniform = { value: 0 }) {
  return new T.ShaderMaterial({
    uniforms: {
      light: { value: light },
      axis: { value: direction },
      right: { value: right },
      up: { value: up },
      uFade: fadeUniform,
      uFadeColor: { value: pageFadeColor },
      uDim: dimUniform,
    },
    vertexShader: `
      varying vec3 world, surface;
      void main(){
        world=(modelMatrix*vec4(position,1.)).xyz;
        surface=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader: `
      uniform vec3 light, axis, right, up, uFadeColor;
      uniform float uFade, uDim;
      varying vec3 world, surface;
      void main(){
        vec3 ray=normalize(light-world);
        float dist=length(vec2(dot(ray,right),dot(ray,up))/vec2(.2521,.2653))/max(.001,dot(ray,axis));
        float intensity=mix(dot(normalize(surface),ray),-1.,smoothstep(.59,1.,dist));
        float aa=max(.0001,fwidth(intensity));
        float band=smoothstep(.33-aa,.33+aa,intensity)-smoothstep(.52-aa,.52+aa,intensity);
        vec3 col=mix(vec3(1.),vec3(.90466,.87962,.89627),band);
        col=mix(col,uFadeColor,uFade);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
        ${DIM_GLSL}
      }`,
  })
}

export const paper = createPaperMaterial()

// Uniform-depth outline shader matching original rU (scales offset by camera distance)
export function createOutlineMaterial({
  width = 0.008,
  color = 0xbcbcbc,
  fadeUniform = { value: 0 },
  dimUniform = { value: 0 },
  stencilNotPole = false,
  useOffsets = true,
} = {}) {
  const mat = new T.ShaderMaterial({
    side: T.BackSide,
    uniforms: {
      uThickness: { value: width },
      uUniformDepth: uniformDepth,
      uColor: { value: new T.Color(color) },
      uFade: fadeUniform,
      uFadeColor: { value: pageFadeColor },
      uDim: dimUniform,
    },
    vertexShader: `
      ${useOffsets ? 'attribute vec3 outlineOffset;' : ''}
      uniform float uThickness, uUniformDepth;
      void main(){
        vec3 dir = ${useOffsets ? 'outlineOffset' : 'normalize(normal)'};
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float sc = length(vec3(modelMatrix[0].xyz));
        float distScale = uUniformDepth > 0.0 ? (-mv.z / uUniformDepth) / max(sc, 0.001) : 1.0;
        vec3 pushed = position + dir * uThickness * clamp(distScale, 0.35, 2.5);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pushed, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 uColor, uFadeColor;
      uniform float uFade, uDim;
      void main(){
        vec3 col = mix(uColor, uFadeColor, uFade);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
        ${DIM_GLSL}
      }`,
  })
  if (stencilNotPole) {
    mat.stencilWrite = true
    mat.stencilFunc = T.NotEqualStencilFunc
    mat.stencilRef = 1
    mat.stencilFail = T.KeepStencilOp
    mat.stencilZFail = T.KeepStencilOp
    mat.stencilZPass = T.KeepStencilOp
  }
  return mat
}

export function createFaceMaterial(
  art,
  fadeUniform = { value: 0 },
  flashUniform = { value: 0 },
  dimUniform = { value: 0 },
) {
  return new T.ShaderMaterial({
    uniforms: {
      uMap: { value: art },
      uFade: fadeUniform,
      uFadeColor: { value: pageFadeColor },
      uFlash: flashUniform,
      uDim: dimUniform,
    },
    vertexShader: `
      varying vec2 vUv;
      void main(){
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform float uFade, uFlash, uDim;
      uniform vec3 uFadeColor;
      varying vec2 vUv;
      void main(){
        vec4 tex = texture2D(uMap, vUv);
        vec3 col = tex.rgb;
        if (uFlash > 0.001 && uFlash < 0.999) {
          float diag = (vUv.x * 0.72 + (1.0 - vUv.y) * 0.69);
          float band = 1.0 - smoothstep(0.0, 0.24, abs(diag - (uFlash * 1.75 - 0.35)));
          float env = sin(uFlash * 3.14159265);
          col = mix(col, vec3(1.0), clamp(band * env * 0.78, 0.0, 0.85));
        }
        col = mix(col, uFadeColor, uFade);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
        ${DIM_GLSL}
      }`,
  })
}

const defaultInk = createOutlineMaterial({ width: 0.008, useOffsets: false })
const blueprint = new T.LineBasicMaterial({ color: 0x0099ff })
const blank = new T.MeshBasicMaterial({
  color: 0xffffff,
  polygonOffset: true,
  polygonOffsetFactor: 1,
  polygonOffsetUnits: 2,
})

export function mesh(parent, geometry, material = paper) {
  const object = new T.Mesh(geometry, material)
  parent.add(object)
  return object
}

export function solid(
  parent,
  geometry,
  material = paper,
  hull = null,
  width = 0.008,
  outlineOpts = null,
) {
  const node = group(parent)
  const body = mesh(node, geometry, material)
  if (width) {
    const hasOffset = !!hull?.getAttribute?.('outlineOffset')
    const hullGeo = hull || geometry
    let mat
    if (outlineOpts || hasOffset || width !== 0.008) {
      mat = createOutlineMaterial({
        width,
        useOffsets: hasOffset,
        ...(outlineOpts || {}),
      })
    } else {
      mat = defaultInk
    }
    const trim = mesh(node, hullGeo, mat)
    trim.userData.trim = true
  }
  body.userData.solid = true
  return node
}

function extrudeRaw(shapes, depth, unit, inflate) {
  const g = new T.ExtrudeGeometry(shapes, {
    depth: depth / unit,
    curveSegments: 16,
    bevelEnabled: inflate !== undefined,
    bevelSegments: 1,
    bevelSize: (inflate || 0) / unit,
    bevelThickness: (inflate || 0) / unit,
  })
  g.rotateX(Math.PI).scale(unit, unit, unit)
  return g
}

// Compute exact vertex outlineOffset vector matching original extrudeHull (12113)
export function extrudeHull(shapes, depth, unit) {
  const base = extrudeRaw(shapes, depth, unit, 0)
  const inflated = extrudeRaw(shapes, depth, unit, 0.01)
  const p0 = base.getAttribute('position').array
  const p1 = inflated.getAttribute('position').array
  const off = new Float32Array(p0.length)
  for (let i = 0; i < p0.length; i++) off[i] = (p1[i] - p0[i]) / 0.01
  inflated.dispose()
  base.deleteAttribute('uv')
  base.setAttribute('outlineOffset', new T.BufferAttribute(off, 3))
  return base
}

function outlineBand(shapes, design, x, y) {
  const points = [],
    edge = [],
    indices = []
  const { w, h, unit, depth } = design
  for (const shape of shapes) {
    const ring = shape
      .getPoints(24)
      .map((p) => new T.Vector2((p.x + x - w / 2) * unit, (h / 2 - y - p.y) * unit))
    if (ring[0].distanceTo(ring.at(-1)) < 0.00001) ring.pop()
    const side = T.ShapeUtils.isClockWise(ring) ? -1 : 1
    const start = edge.length
    ring.forEach((p, i) => {
      const prev = ring[(i + ring.length - 1) % ring.length],
        next = ring[(i + 1) % ring.length]
      const tangent = next.clone().sub(p).normalize().add(p.clone().sub(prev).normalize()).normalize()
      for (const width of [-0.12, 0.34]) {
        points.push(p.x + side * tangent.y * width, p.y - side * tangent.x * width, -depth - 0.08)
        edge.push(width / 0.34)
      }
      const a = start + i * 2,
        b = start + 2 * ((i + 1) % ring.length)
      indices.push(a, a + 1, b, b, a + 1, b + 1)
    })
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geometry.setAttribute('edge', new T.Float32BufferAttribute(edge, 1))
  geometry.setIndex(indices)
  return geometry
}

function veil(parent, geometry, design) {
  const material = new T.ShaderMaterial({
    uniforms: { strength: design.halo },
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute float edge;
      varying float distanceOut;
      void main(){
        distanceOut=edge;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform float strength;
      varying float distanceOut;
      void main(){
        float a = strength * (1.0 - smoothstep(0.08, 1.0, distanceOut));
        gl_FragColor=vec4(.97647,.97647,.98431, a);
      }`,
  })
  const m = mesh(parent, geometry, material)
  m.renderOrder = 30
  m.userData.halo = true
}

export function plate(parent, shapes, design, art, depth = design.depth, x = 0, y = 0, z = 0, face = null) {
  const { unit, w, h, stroke, fade, flash, dim } = design
  if (design.halo && z === 0) veil(parent, outlineBand(shapes, design, x, y), design)
  const tx = (x - w / 2) * unit
  const ty = (h / 2 - y) * unit
  const body = extrudeRaw(shapes, depth, unit, undefined).translate(tx, ty, 0)
  const hull = extrudeHull(shapes, depth, unit).translate(tx, ty, 0)
  const { position, uv, normal } = body.attributes
  const front = [],
    sides = []
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, 0.5 + position.getX(i) / (w * unit), 0.5 + position.getY(i) / (h * unit))
    if (i % 3 === 0) (normal.getZ(i) > 0.99 ? front : sides).push(i, i + 1, i + 2)
  }
  body.clearGroups()
  body.setIndex([...front, ...sides])
  body.addGroup(0, front.length, 0)
  body.addGroup(front.length, sides.length, 1)
  const sideMat = fade || dim ? createPaperMaterial(fade || { value: 0 }, dim || { value: 0 }) : paper
  const frontMat = face ?? createFaceMaterial(art, fade || { value: 0 }, flash || { value: 0 }, dim || { value: 0 })
  const object = solid(
    parent,
    body,
    [frontMat, sideMat],
    hull,
    stroke,
    fade || dim ? { fadeUniform: fade || { value: 0 }, dimUniform: dim || { value: 0 } } : null,
  )
  object.position.z = z
  return object.children[0]
}

export function tube(parent, path, radius, material, segments = 48, edge = 0.008, outlineOpts = null) {
  return solid(parent, new T.TubeGeometry(path, segments, radius, 24, false), material, null, edge, outlineOpts)
}
export function rod(parent, a, b, r, mat, outlineOpts = null) {
  const axis = b.clone().sub(a)
  const geo = new T.CylinderGeometry(r, r, axis.length(), 32)
  geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0, 1), axis.normalize()))
  geo.translate(...a.clone().lerp(b, 0.5).toArray())
  return solid(parent, geo, mat, null, 0.008, outlineOpts)
}
export function band(parent, radius, height, y, stencilNotPole = true, material = paper, outlineOpts = null) {
  const profile = [
    [radius - 0.008, 0],
    [radius, 0.01],
    [radius, height - 0.01],
    [radius - 0.008, height],
  ]
  const geo = new T.LatheGeometry(
    profile.map(([r, h]) => new T.Vector2(r, h - height / 2)),
    64,
  )
  geo.translate(0, y, 0)
  return solid(parent, geo, material, null, 0.008, { stencilNotPole, ...(outlineOpts || {}) })
}

export function visor(parent, r, edge, fadeUniform = { value: 0 }, dimUniform = { value: 0 }) {
  const half = rad(103),
    rim = new T.Shape()
  rim.absarc(0, 0, r * 1.03, Math.PI / 2 - half, Math.PI / 2 + half)
  rim.absarc(0, 0, r * 1.02, Math.PI / 2 + half, Math.PI / 2 - half, true)
  rim.closePath()
  const depth = 0.97 * r
  const shell = new T.ExtrudeGeometry(rim, { depth, bevelEnabled: false, curveSegments: 48 })
  const p = shell.attributes.position
  for (let i = 0; i < p.count; i++) {
    const angle = Math.abs(Math.atan2(p.getX(i), p.getY(i)))
    const f = Math.min(1, Math.max(0, (half - angle) / (0.36 * half)))
    p.setZ(i, p.getZ(i) * (0.2 + 0.8 * Math.sqrt(f * (2 - f))))
  }
  const hull = toCreasedNormals(shell.clone(), Math.PI)
  hull.setAttribute('outlineOffset', hull.getAttribute('normal'))
  const body = toCreasedNormals(shell, rad(50))
  const mat = createPaperMaterial(fadeUniform, dimUniform)
  return solid(parent, body, mat, hull, edge, { fadeUniform, dimUniform })
}

export function wireModel(root) {
  const records = []
  root.traverse((obj) => {
    if (obj.isMesh && !obj.userData.halo) {
      records.push({ obj, material: obj.material, shown: obj.visible })
    }
  })
  const wires = []
  for (const { obj } of records) {
    if (!obj.userData.solid) continue
    const isPole = obj.geometry.parameters?.height === 16
    const edges = isPole
      ? new T.EdgesGeometry(new T.CylinderGeometry(0.185, 0.185, 16, 18).translate(0, 4, 0), 8)
      : new T.EdgesGeometry(obj.geometry, 9)
    const wire = new T.LineSegments(edges, blueprint)
    wire.visible = false
    obj.add(wire)
    wires.push(wire)
  }
  return (enabled) => {
    for (const { obj, material, shown } of records) {
      if (obj.userData.decal) {
        obj.visible = !enabled && shown
        continue
      }
      obj.visible = enabled ? !!obj.userData.solid : shown
      if (obj.userData.solid) obj.material = enabled ? blank : material
    }
    for (const wire of wires) wire.visible = enabled
  }
}
