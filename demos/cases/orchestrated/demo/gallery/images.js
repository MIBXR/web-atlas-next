import { coarse } from '../shared.js'
import { texture, putImage } from '../graphics/gl.js'

// 先按 CSS 裁切后的覆盖范围计算所需宽度，再给形变预留一成。
export function dimensions(card, dpr) {
  const { naturalWidth: w, naturalHeight: h } = card.img
  const density = coarse ? Math.min(1.5, dpr) : dpr
  const needed = Math.ceil(1.1 * density * Math.max(card.w, (card.h * w) / h))
  if (needed >= 0.85 * w) return { width: w, height: h }
  const width = Math.max(64, needed)
  return { width, height: Math.max(64, Math.round((width * h) / w)) }
}

export async function decode(card, dpr, signal) {
  const { img } = card
  const { width, height } = dimensions(card, dpr)
  const options = { imageOrientation: 'flipY' }
  if (width < img.naturalWidth)
    Object.assign(options, { resizeWidth: width, resizeHeight: height, resizeQuality: 'high' })
  const response = await fetch(img.currentSrc || img.src, { cache: 'force-cache', signal })
  return createImageBitmap(await response.blob(), options)
}

function immediate(card, dpr) {
  const { width, height } = dimensions(card, dpr)
  if (width === card.img.naturalWidth) return card.img
  const scaled = document.createElement('canvas')
  scaled.width = width
  scaled.height = height
  const ctx = scaled.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(card.img, 0, 0, width, height)
  return scaled
}

export function upload(gl, card, dpr) {
  const source = card.bitmap || immediate(card, dpr)
  card.image ??= texture(gl, { mips: !coarse })
  putImage(gl, card.image, source, { mips: !coarse, flip: !card.bitmap })
  card.uploadWidth = source.naturalWidth || source.width
  card.uploadHeight = source.naturalHeight || source.height
  card.bitmap?.close()
  card.bitmap = null
  card.born ??= performance.now() - (card.evicted ? 600 : 0)
  card.evicted = false
  card.inner.dataset.gl = ''
}
