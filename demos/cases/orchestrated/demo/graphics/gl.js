import { request } from '../shared.js'

export function context(canvas, alpha = false, antialias = false) {
  const gl = canvas.getContext('webgl2', { alpha, antialias, powerPreference: 'high-performance' })
  if (!gl) throw new Error('WebGL 2 unavailable')
  gl.getExtension('EXT_color_buffer_float')
  gl.getExtension('OES_texture_float_linear')
  gl.getExtension('EXT_float_blend')
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
  return gl
}

export function program(gl, vertex, fragment) {
  const pipeline = gl.createProgram()
  for (const [type, code] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, '#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler2D;\n' + code)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
    gl.attachShader(pipeline, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(pipeline)
  if (!gl.getProgramParameter(pipeline, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pipeline))
  gl.useProgram(pipeline)
  const set = {}
  let slot = 0
  for (let i = 0; i < gl.getProgramParameter(pipeline, gl.ACTIVE_UNIFORMS); i++) {
    const { name, type } = gl.getActiveUniform(pipeline, i)
    const key = gl.getUniformLocation(pipeline, name)
    switch (type) {
      case gl.FLOAT:
        set[name] = (v) => gl.uniform1f(key, v)
        break
      case gl.FLOAT_VEC2:
        set[name] = (v) => gl.uniform2fv(key, v)
        break
      case gl.FLOAT_VEC3:
        set[name] = (v) => gl.uniform3fv(key, v)
        break
      case gl.FLOAT_VEC4:
        set[name] = (v) => gl.uniform4fv(key, v)
        break
      case gl.INT:
      case gl.BOOL:
        set[name] = (v) => gl.uniform1i(key, v)
        break
      case gl.FLOAT_MAT4:
        set[name] = (v) => gl.uniformMatrix4fv(key, false, v)
        break
      case gl.SAMPLER_2D: {
        const unit = slot++
        gl.uniform1i(key, unit)
        set[name] = (tex) => {
          gl.activeTexture(gl.TEXTURE0 + unit)
          gl.bindTexture(gl.TEXTURE_2D, tex)
        }
      }
    }
  }
  return Object.assign(
    (values) => {
      gl.useProgram(pipeline)
      for (const name in values) set[name]?.(values[name])
    },
    { dispose: () => gl.deleteProgram(pipeline) },
  )
}

export function mesh(gl, attributes, indices) {
  const vao = gl.createVertexArray()
  const buffers = []
  gl.bindVertexArray(vao)
  function upload(type, data) {
    const id = gl.createBuffer()
    gl.bindBuffer(type, id)
    gl.bufferData(type, data, gl.STATIC_DRAW)
    buffers.push(id)
  }
  attributes.forEach(([size, data], i) => {
    upload(gl.ARRAY_BUFFER, data)
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i, size, gl.FLOAT, false, 0, 0)
  })
  const type = indices instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT
  if (indices) upload(gl.ELEMENT_ARRAY_BUFFER, indices)
  gl.bindVertexArray(null)
  return {
    draw() {
      gl.bindVertexArray(vao)
      if (indices) gl.drawElements(gl.TRIANGLES, indices.length, type, 0)
      else gl.drawArrays(gl.POINTS, 0, attributes[0][1].length / attributes[0][0])
      gl.bindVertexArray(null)
    },
    dispose() {
      gl.deleteVertexArray(vao)
      for (const b of buffers) gl.deleteBuffer(b)
    },
  }
}

export function grid(gl, nx, ny, order = 'up') {
  const count = (nx + 1) * (ny + 1)
  const uv = new Float32Array(2 * count)
  const elements = count > 65535 ? new Uint32Array(6 * nx * ny) : new Uint16Array(6 * nx * ny)
  for (let k = 0; k < count; k++) {
    uv[2 * k] = (k % (nx + 1)) / nx
    uv[2 * k + 1] = Math.floor(k / (nx + 1)) / ny
  }
  let at = 0
  for (let y = 0; y < ny; y++) {
    const row = (order === 'down' ? ny - y - 1 : y) * (nx + 1)
    for (let a = row; a < row + nx; a++) {
      const b = a + nx + 1
      if (order === 'xz') elements.set([a, b, a + 1, b, b + 1, a + 1], at)
      else elements.set([a, a + 1, b, a + 1, b + 1, b], at)
      at += 6
    }
  }
  return mesh(gl, [[2, uv]], elements)
}

export const screen = `
out vec2 uv;
void main() {
  uv = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.);
  gl_Position = vec4(uv * 2. - 1., 0., 1.);
}`
export function pass(gl) {
  gl.drawArrays(gl.TRIANGLES, 0, 3)
}

export function bind(gl, surface = null, clear = false) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, surface?.frame ?? null)
  gl.viewport(0, 0, surface?.width ?? gl.drawingBufferWidth, surface?.height ?? gl.drawingBufferHeight)
  if (clear) {
    gl.depthMask(true)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
  }
}

export function texture(gl, { linear = true, repeat = false, mips = false } = {}) {
  const id = gl.createTexture()
  const T = gl.TEXTURE_2D
  gl.bindTexture(T, id)
  gl.texParameteri(T, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE)
  gl.texParameteri(T, gl.TEXTURE_WRAP_T, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE)
  gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, linear ? gl.LINEAR : gl.NEAREST)
  gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : linear ? gl.LINEAR : gl.NEAREST)
  return id
}

export function putImage(gl, tex, image, { red = false, mips = false, flip = true } = {}) {
  const T = gl.TEXTURE_2D
  gl.bindTexture(T, tex)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flip)
  gl.texImage2D(T, 0, red ? gl.R8 : gl.RGBA8, red ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, image)
  if (mips) gl.generateMipmap(T)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
}

export async function bitmap(path, size) {
  return createImageBitmap(await request(path, 'blob'), {
    imageOrientation: 'flipY',
    premultiplyAlpha: 'none',
    colorSpaceConversion: 'none',
    ...(size && { resizeWidth: size, resizeHeight: size, resizeQuality: 'high' }),
  })
}

export function stone(gl, image, red = false) {
  const tex = texture(gl, { repeat: true, mips: true })
  putImage(gl, tex, image, { red, mips: true, flip: false })
  image.close()
  return tex
}

export function target(gl, width, height, options = {}) {
  const { format = gl.RGBA16F, depth = false, samples = 0, mips = false } = options
  const tex = texture(gl, options)
  const frame = gl.createFramebuffer()
  const resolved = samples ? gl.createFramebuffer() : frame
  const T = gl.TEXTURE_2D
  gl.bindFramebuffer(gl.FRAMEBUFFER, resolved)
  gl.texStorage2D(T, mips ? 1 + Math.floor(Math.log2(Math.max(width, height))) : 1, format, width, height)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, T, tex, 0)
  const buffers = []
  function attach(type, attachment) {
    const storage = gl.createRenderbuffer()
    gl.bindRenderbuffer(gl.RENDERBUFFER, storage)
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, type, width, height)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, attachment, gl.RENDERBUFFER, storage)
    buffers.push(storage)
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
  if (samples) attach(format, gl.COLOR_ATTACHMENT0)
  if (depth) attach(gl.DEPTH_COMPONENT32F, gl.DEPTH_ATTACHMENT)
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    throw new Error(`Unsupported render target ${format}, ${width} × ${height}`)
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  return {
    width,
    height,
    tex,
    frame,
    resolve() {
      if (samples) {
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, frame)
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, resolved)
        gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.NEAREST)
      }
      if (mips) {
        gl.bindTexture(T, tex)
        gl.generateMipmap(T)
      }
    },
    dispose() {
      gl.deleteTexture(tex)
      gl.deleteFramebuffer(frame)
      if (samples) gl.deleteFramebuffer(resolved)
      for (const storage of buffers) gl.deleteRenderbuffer(storage)
    },
  }
}
