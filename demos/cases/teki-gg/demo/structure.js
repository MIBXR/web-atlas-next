import * as T from 'three'
import { toCreasedNormals } from 'three/addons/BufferGeometryUtils.js'
import {
  vec,
  band,
  group,
  rod,
  solid,
  tube,
  rounded,
  plate,
  createPaperMaterial,
  createSolidMaterial,
  DIM_GLSL,
} from './geometry.js'
import { tower } from './lamps.js'
import { rad } from './common.js'

export const order = ['workAhead', 'status', 'mascot', 'socials']
const plans = {
  workAhead: { w: 2461, h: 2580, x: -0.05, y: 3.34, yaw: -27, size: 0.62, compact: 1.08 },
  status: { w: 941, h: 2620, x: 1.29, y: 3.13, yaw: -25, size: 0.88, compact: 1.07 },
  mascot: { w: 1632, h: 1632, x: -0.01, y: 5.38, yaw: -14, size: 1.23, compact: 1.5 },
  socials: { w: 2416.5, h: 703, x: -1.64, y: 3.8, yaw: 29, size: 0.85, compact: 1.2 },
}

function bracket(node, span, design) {
  const armMat = createPaperMaterial(design.fade, design.dim)
  const armOut = { fadeUniform: design.fade, dimUniform: design.dim }
  const line = new T.CurvePath()
  const right = 1.29,
    r = 0.19
  line.add(new T.LineCurve3(vec(), vec(right - r, 0)))
  line.add(new T.QuadraticBezierCurve3(vec(right - r, 0), vec(right, 0), vec(right, -r)))
  line.add(new T.LineCurve3(vec(right, -r), vec(right, r - span)))
  line.add(new T.QuadraticBezierCurve3(vec(right, r - span), vec(right, -span), vec(right - r, -span)))
  line.add(new T.LineCurve3(vec(right - r, -span), vec(0, -span)))
  tube(node, line, 0.04, armMat, 160, 0.008, armOut)
  for (const y of [0, -span]) band(node, 0.225, 0.12, y, true, armMat, armOut)
  const start = vec(1.06, -span - 0.028),
    end = vec(0.17, -span - 0.18)
  const drop = 0.875 / 3
  const cable = new T.CubicBezierCurve3(start, vec(1.06, end.y - drop), vec(0.6575, end.y - 1.14 * drop), end)
  tube(node, cable, 0.018, createSolidMaterial(0x8c42f3, design.fade, design.dim), 40, 0.005, {
    color: 0x391765,
    fadeUniform: design.fade,
    dimUniform: design.dim,
  })
  for (const p of [start, end]) {
    const socket = solid(node, new T.CylinderGeometry(0.039, 0.034, 0.078, 24), armMat, null, 0.008, armOut)
    socket.position.copy(p)
    if (p === end) socket.rotation.z = 1.04
  }
}

function hangers(node, width, design) {
  const armMat = createPaperMaterial(design.fade, design.dim)
  const armOut = { fadeUniform: design.fade, dimUniform: design.dim }
  band(node, 0.215, 0.09, 0, true, armMat, armOut)
  rod(node, vec(), vec(-1.64 - width / 2, 0), 0.03, armMat, armOut)
  for (const side of [-1, 1]) {
    const x = -1.64 + side * width * 0.29
    const hook = group(node, x)
    band(hook, 0.047, 0.08, 0, false, armMat, armOut).rotation.z = Math.PI / 2
    rod(hook, vec(0, -0.02), vec(0, -0.227), 0.021, armMat, armOut)
    solid(hook, new T.TorusGeometry(0.039, 0.013, 10, 28), armMat, null, 0.008, armOut).position.y = -0.235
  }
  solid(node, new T.SphereGeometry(0.03, 16, 12), armMat, null, 0.008, armOut).position.x = -1.64 - width / 2
}

// Curved U-shaped wrap-around clips hugging the mascot triangle edges (matches original ib/iy)
function buildClipGeometry(length, depth, thick, reach, roundness) {
  const halfD = depth / 2
  const r = Math.min(roundness, thick * 0.45)
  const s = new T.Shape()
  const yTop = thick
  const yBot = -reach
  const xOut = halfD + thick
  const xIn = halfD
  s.moveTo(-xOut, yBot)
  s.lineTo(-xIn, yBot)
  s.lineTo(-xIn, 0)
  s.lineTo(xIn, 0)
  s.lineTo(xIn, yBot)
  s.lineTo(xOut, yBot)
  s.lineTo(xOut, yTop - r)
  s.absarc(xOut - r, yTop - r, r, 0, Math.PI / 2)
  s.lineTo(-xOut + r, yTop)
  s.absarc(-xOut + r, yTop - r, r, Math.PI / 2, Math.PI)
  s.closePath()
  const g = new T.ExtrudeGeometry(s, {
    depth: length,
    curveSegments: 10,
    bevelEnabled: true,
    bevelSize: Math.min(0.006, thick * 0.3),
    bevelThickness: Math.min(0.006, thick * 0.3),
    bevelSegments: 2,
  })
  g.translate(0, 0, -length / 2)
  g.rotateY(Math.PI / 2)
  return toCreasedNormals(g, rad(50))
}

function clips(node, { w, h, unit, depth, stroke, fade, dim }) {
  const edges = [
    [716.765, 210.094, 83.587, 1306.29],
    [915.283, 210.094, 1548.46, 1306.29],
    [182.846, 1478.25, 1449.2, 1478.25],
  ]
  const clipLen = 250 * unit
  const thick = 26 * unit
  const reach = 42 * unit
  const geo = buildClipGeometry(clipLen, depth + 0.008, thick, reach, 16 * unit)
  const hull = toCreasedNormals(geo.clone(), Math.PI)
  hull.setAttribute('outlineOffset', hull.getAttribute('normal'))
  const mat = createPaperMaterial(fade || { value: 0 }, dim || { value: 0 })
  for (const [x, y, u, v] of edges) {
    const mx = ((x + u - w) / 2) * unit
    const my = ((h - y - v) / 2) * unit
    const dx = u - x
    const dy = y - v
    const len = Math.hypot(dx, dy)
    // Outward normal of the edge relative to triangle center (0, 0)
    let nx = -dy / len
    let ny = dx / len
    if (nx * mx + ny * my < 0) {
      nx = -nx
      ny = -ny
    }
    const clip = group(node, mx, my, -depth / 2)
    clip.rotation.z = Math.atan2(nx, ny) * -1
    solid(clip, geo, mat, hull, stroke, { fadeUniform: fade || { value: 0 }, dimUniform: dim || { value: 0 } })
  }
}

function shadowBands(pole, assets, poleDim) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = 'white'
  ctx.save()
  ctx.scale(512 / 1632, 512 / 1632)
  ctx.fill(new Path2D(assets['mascot-plate'].paths[0]))
  ctx.restore()
  ctx.translate(512, 0)
  ctx.scale(512 / 2461, 512 / 2580)
  ctx.save()
  ctx.translate(73.76, 0)
  ctx.fill(new Path2D(assets['work-ahead-plate'].paths[0]))
  ctx.restore()
  ctx.beginPath()
  ctx.roundRect(0, 2081, 2461, 499, 95)
  ctx.fill()
  const masks = new T.CanvasTexture(canvas)
  const worldToPlate = [new T.Matrix4(), new T.Matrix4()]
  const geometry = new T.CylinderGeometry(0.185, 0.185, 16, 96, 1)
  geometry.translate(0, 4, 0)
  const shade = new T.ShaderMaterial({
    uniforms: { masks: { value: masks }, plates: { value: worldToPlate }, uDim: poleDim },
    stencilWrite: true,
    stencilRef: 1,
    stencilFunc: T.AlwaysStencilFunc,
    stencilZPass: T.ReplaceStencilOp,
    vertexShader: `
      varying vec3 p,world;
      void main(){ p=position;world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: `
      varying vec3 p,world;
      uniform sampler2D masks;
      uniform mat4 plates[2];
      uniform float uDim;
      float shadow(int index, vec2 size){
        vec3 ray=vec3(-1.989,13.98,7.546)-world;
        vec3 start=(plates[index]*vec4(world,1.)).xyz;
        vec3 dir=mat3(plates[index])*ray;
        float t=(-.0575-start.z)/dir.z;
        vec2 st=(start.xy+t*dir.xy)/size+.5;
        if(t<=0.||t>1.||max(abs(st.x-.5),abs(st.y-.5))>.5)return 0.;
        float occluded=textureLod(masks,vec2((st.x+float(index))*.5,st.y),0.).r;
        return occluded*(1.-smoothstep(.96,1.6,t*length(ray)));
      }
      float contact(float h){return 1.-smoothstep(.015,.19,abs(p.y-h+.052));}
      void main(){
        float x=atan(p.x,p.z);
        vec3 paint=mix(vec3(1.),vec3(.95686,.9451,.95294),smoothstep(.41,.46,abs(x+.18))*(1.-smoothstep(.69,.74,abs(x+.18))));
        float shade=max(contact(4.27),max(contact(4.305),contact(1.955)));
        paint=mix(paint,vec3(.839),shade*.48);
        float blocked=max(shadow(0,vec2(1.7504)),shadow(1,vec2(1.3305,1.3948)));
        gl_FragColor=vec4(mix(paint,vec3(.737),smoothstep(.42,.58,blocked)),1.);
        ${DIM_GLSL}
      }`,
  })
  solid(pole, geometry, shade, null, 0.008, { dimUniform: poleDim })
  return (signs) =>
    [signs.mascot, signs.workAhead].forEach((piece, i) =>
      worldToPlate[i].copy(piece.board.matrixWorld).invert(),
    )
}

export function assemble(assets, art, compact) {
  const root = new T.Group()
  const pole = group(root)
  const poleDim = { value: 0 }
  const shadow = compact ? null : shadowBands(pole, assets, poleDim)
  const signs = {}
  for (const key of order) {
    const plan = plans[key]
    const unit = 0.0008 * 1.09 * (compact ? plan.compact : plan.size)
    const depth = compact ? 0.21 : 0.115,
      stroke = compact ? 0.0112 : 0.008
    const w = plan.w * unit,
      h = plan.h * unit
    const anchor = group(root),
      pivot = group(anchor),
      swing = group(pivot),
      board = group(swing)
    const fade = { value: 0 }
    const flash = { value: 0 }
    const dim = { value: 0 }
    const design = { ...plan, unit, depth, stroke, fade, flash, dim, halo: compact ? { value: 0 } : null }
    if (compact) board.position.z = depth / 2
    else {
      pivot.rotation.y = rad(plan.yaw)
      if (key === 'status' || key === 'socials') {
        const drop = key === 'socials' ? 0.21 : 0.17
        pivot.position.y = plan.y + h / 2 + drop
        board.position.set(plan.x, -h / 2 - drop, key === 'socials' ? depth / 2 : 0.04 + depth)
        if (key === 'status') bracket(pivot, h + drop * 2, design)
        else hangers(pivot, w, design)
      } else pivot.position.set(plan.x, plan.y, 0.185 + depth)
    }
    const piece = { anchor, pivot, swing, board, w, h, design, key, fade, flash, dim }
    signs[key] = piece
    if (key === 'status') {
      const built = tower(board, design)
      piece.screens = built.screens
      piece.lampMaterials = built.materials
    } else if (key === 'mascot') {
      plate(board, assets['mascot-plate'].shapes, design, art.mascot)
      clips(board, design)
    } else if (key === 'socials') {
      plate(board, assets['socials-plate'].shapes, design, art.socials, depth, 61.15)
    } else {
      plate(board, assets['work-ahead-plate'].shapes, design, art.workAhead, depth, 73.76)
      plate(board, [rounded(0, 2081, 2461, 499, 95)], design, art.workAhead)
    }
    anchor.traverse((obj) => {
      obj.userData.signKey = key
    })
  }
  root.updateMatrixWorld(true)
  return { root, pole, signs, shadow, poleDim }
}
