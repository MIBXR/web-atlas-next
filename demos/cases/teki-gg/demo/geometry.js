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
const light = direction.clone().multiplyScalar(13.5).add(vec(0, 2.96))
const paper = new T.ShaderMaterial({
  uniforms: {
    light: { value: light },
    axis: { value: direction },
    right: { value: right },
    up: { value: vec().crossVectors(direction, right) },
  },
  vertexShader: `
    varying vec3 world, surface;
    void main(){
      world=(modelMatrix*vec4(position,1.)).xyz;
      surface=mat3(modelMatrix)*normal;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
  fragmentShader: `
    uniform vec3 light, axis, right, up;
    varying vec3 world, surface;
    void main(){
      vec3 ray=normalize(light-world);
      float dist=length(vec2(dot(ray,right),dot(ray,up))/vec2(.2521,.2653))/max(.001,dot(ray,axis));
      float intensity=mix(dot(normalize(surface),ray),-1.,smoothstep(.59,1.,dist));
      float aa=max(.0001,fwidth(intensity));
      float band=smoothstep(.33-aa,.33+aa,intensity)-smoothstep(.52-aa,.52+aa,intensity);
      gl_FragColor=vec4(mix(vec3(1.),vec3(.90466,.87962,.89627),band),1.);
      #include <colorspace_fragment>
    }`,
})
const ink = new T.MeshBasicMaterial({ color: 0xbcbcbc, side: T.BackSide })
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

export function solid(parent, geometry, material = paper, hull = null, width = 0.008) {
  const node = group(parent)
  const body = mesh(node, geometry, material)
  if (width) {
    if (!hull) {
      hull = geometry.clone()
      const { position, normal } = hull.attributes
      for (let i = 0; i < position.count; i++) {
        const p = vec().fromBufferAttribute(position, i)
        p.addScaledVector(vec().fromBufferAttribute(normal, i), width)
        position.setXYZ(i, p.x, p.y, p.z)
      }
    }
    mesh(node, hull, ink).userData.trim = true
  }
  body.userData.solid = true
  return node
}

// The ink hull shares the plate's contour, including the oblique corners of the arrow.
function extrudeHull(shapes, depth, unit, inflate) {
  const g = new T.ExtrudeGeometry(shapes, {
    depth: depth / unit,
    curveSegments: 16,
    bevelEnabled: inflate > 0,
    bevelSegments: 1,
    bevelSize: inflate / unit,
    bevelThickness: inflate / unit,
  })
  g.rotateX(Math.PI).scale(unit, unit, unit)
  return g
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
        gl_FragColor=vec4(.97647,.97647,.98431,strength*(1.-smoothstep(.08,1.,distanceOut)));
      }`,
  })
  mesh(parent, geometry, material).renderOrder = 30
}

export function plate(parent, shapes, design, art, depth = design.depth, x = 0, y = 0, z = 0, face = null) {
  const { unit, w, h, stroke } = design
  if (design.halo && z === 0) veil(parent, outlineBand(shapes, design, x, y), design)
  const build = (amount) =>
    extrudeHull(shapes, depth, unit, amount).translate((x - w / 2) * unit, (h / 2 - y) * unit, 0)
  const body = build(0),
    hull = build(stroke)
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
  const object = solid(parent, body, [face ?? new T.MeshBasicMaterial({ map: art }), paper], hull, stroke)
  object.position.z = z
  return object.children[0]
}

export function tube(parent, path, radius, material, segments = 48, edge = 0.008) {
  return solid(parent, new T.TubeGeometry(path, segments, radius, 24, false), material, null, edge)
}
export function rod(parent, a, b, r, mat) {
  const axis = b.clone().sub(a)
  const geo = new T.CylinderGeometry(r, r, axis.length(), 32)
  geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0, 1), axis.normalize()))
  geo.translate(...a.clone().lerp(b, 0.5).toArray())
  return solid(parent, geo, mat)
}
export function band(parent, radius, height, y) {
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
  return solid(parent, geo)
}

export function visor(parent, r, edge) {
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
  const { position, normal } = hull.attributes
  for (let i = 0; i < position.count; i++) {
    const pt = vec()
      .fromBufferAttribute(position, i)
      .addScaledVector(vec().fromBufferAttribute(normal, i), edge)
    position.setXYZ(i, ...pt.toArray())
  }
  return solid(parent, toCreasedNormals(shell, rad(50)), paper, hull, edge)
}

export function wireModel(root) {
  const records = []
  root.traverse((obj) => {
    if (obj.isMesh) records.push({ obj, material: obj.material, shown: obj.visible })
  })
  const wires = []
  for (const { obj } of records) {
    if (!obj.userData.solid) continue
    const isPole = obj.geometry.parameters?.height === 16
    const edges = isPole
      ? new T.EdgesGeometry(new T.CylinderGeometry(0.185, 0.185, 16, 18).translate(0, 4, 0), 8)
      : new T.EdgesGeometry(obj.geometry, 9)
    const wire = new T.LineSegments(edges, blueprint)
    obj.add(wire)
    wires.push(wire)
  }
  return (enabled) => {
    for (const { obj, material, shown } of records) {
      obj.visible = enabled ? !!obj.userData.solid : shown
      if (obj.userData.solid) obj.material = enabled ? blank : material
    }
    for (const wire of wires) wire.visible = enabled
  }
}
