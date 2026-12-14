export const $ = (selector, scope = document) => scope.querySelector(selector)
export const all = (selector, scope = document) => [...scope.querySelectorAll(selector)]
export const clamp = (v, low = 0, high = 1) => Math.min(high, Math.max(low, v))
export const mix = (a, b, t) => a + (b - a) * t
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')
export const mobile = matchMedia('(max-width: 760px)')
export const approach = (value, target, dt, speed) =>
  reduced.matches ? target : mix(value, target, 1 - Math.exp(-dt * speed))
export const asset = (name) => fetch(`./assets/${name}.json`).then((r) => r.json())
export const lettering = asset('lettering')
export const theme = () => document.documentElement.dataset.theme
export const colors = () => {
  const css = getComputedStyle($('.specimens'))
  return ['--ink', '--paper', '--spot'].map((key) => css.getPropertyValue(key).trim())
}

const callbacks = new Map()
const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) callbacks.get(entry.target)?.(entry.isIntersecting)
})
export function visible(el, callback) {
  callbacks.set(el, callback)
  observer.observe(el)
}

export function motion(el, update) {
  let active = false,
    frame,
    last = 0
  function wake() {
    if (active && !document.hidden && !frame) frame = requestAnimationFrame(step)
  }
  function step(now) {
    frame = 0
    if (!active || document.hidden) return
    if (now - last < 12.5) return wake()
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    if (update(now / 1000, dt) !== false) wake()
  }
  visible(el, (shown) => {
    active = shown
    wake()
  })
  document.addEventListener('visibilitychange', wake)
  reduced.addEventListener('change', wake)
  return wake
}

let context,
  output,
  lastPop = -1
const samples = new Map()
function unlock() {
  if (!context) {
    context = new AudioContext()
    output = context.createGain()
    output.gain.value = 0.5
    output.connect(context.destination)
  }
  if (context.state === 'suspended') context.resume()
}
for (const type of ['pointerdown', 'keydown']) addEventListener(type, unlock, { capture: true, once: true })

async function sample(name) {
  if (!samples.has(name))
    samples.set(
      name,
      fetch(`assets/${name}.wav`)
        .then((r) => r.arrayBuffer())
        .then((data) => context.decodeAudioData(data))
    )
  return samples.get(name)
}
export async function sound(name, gain = 0.5, pitch = 0) {
  if (!context || document.hidden) return
  const source = context.createBufferSource()
  source.buffer = await sample(name)
  source.detune.value = pitch * 100
  const volume = context.createGain()
  volume.gain.value = gain
  source.connect(volume).connect(output)
  source.start()
}
export async function pop(up = true, volume = 0.5) {
  if (!context) return
  let i = Math.floor(Math.random() * 4)
  if (i >= lastPop) i++
  lastPop = i
  const source = context.createBufferSource()
  source.buffer = await sample('pop-' + i)
  source.playbackRate.value = 2 ** ((up ? 2 : -3) / 12)
  const tone = context.createOscillator(),
    start = context.currentTime
  const base = 340 * 2 ** (((up ? 5 : -2) + (Math.random() - 0.5) * 1.5) / 12)
  const [first, peak, end] = up ? [0.78, 1.22, 0.88] : [1.22, 0.78, 0.7]
  tone.frequency.setValueAtTime(base * first, start)
  tone.frequency.exponentialRampToValueAtTime(base * peak, start + 0.025)
  tone.frequency.exponentialRampToValueAtTime(base * end, start + 0.13)
  const amplitude = volume * (0.92 + Math.random() * 0.16)
  for (const [node, level, rise, decay, stop] of [
    [source, 0.16, 0.008, 0.11, 0.15],
    [tone, 0.6, 0.009, 0.16, 0.17]
  ]) {
    const gain = context.createGain()
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(amplitude * level, start + rise)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + decay)
    node.connect(gain).connect(output)
    node.start(start)
    node.stop(start + stop)
  }
}
