import { $, clamp, coarse, fitViewport, query, state, still, syncTouch } from '../shared.js'
import { Ground } from '../graphics/ground.js'
import { magnet } from '../interaction.js'
import { appendSlot, arrange, featured, heading } from './layout.js'
import { GalleryCanvas } from './canvas.js'
import { detail, titleIn } from './case.js'
import { reveal, replayVisible } from '../words.js'

export class Gallery {
  constructor(work, engine) {
    this.work = work
    this.engine = engine
    this.section = $('#work')
    this.grid = $('[data-gallery-grid]')
    this.more = $('#more')
    this.heading = heading($('[data-featured]'), work.featured, true)
    this.slots = arrange(featured(work))
    this.count = 0
    this.locked = false
    this.content = Array.from(
      document.querySelectorAll('main > :not(#work):not([data-content-veil]),[data-featured],#more'),
    )
    this.canvas = new GalleryCanvas($('#gallery-media'))
    try {
      this.ground = new Ground($('[data-cases-ground]'))
    } catch (error) {
      console.warn(error)
      this.ground = { mix: {}, resize() {}, measure() {}, update() {}, load: async () => {} }
    }
    this.append(Number(query.get('featured')) || 5)
    this.canvas.register($('[data-sound-cloth]'))
    const [client, title, description] = this.heading.children
    const lift = () => (this.parallax() * (innerHeight + this.heading.offsetHeight)) / 2
    reveal(title, {
      leading: [client],
      trigger: $('[data-featured]'),
      offset: lift,
      letters: false,
      animate: (tl, lines) => titleIn(tl, client, lines),
    })
    reveal(description, {
      trigger: $('[data-featured]'),
      offset: lift,
      animate: (tl, lines) => titleIn(tl, null, null, lines),
    })
    const expand = $('button', this.more)
    magnet(expand)
    expand.addEventListener('click', () => {
      if (this.adding) return
      this.adding = true
      gsap.to(expand, {
        opacity: 0,
        y: -12,
        duration: 0.2,
        ease: 'power2.in',
        onComplete: () => {
          this.append(this.count + 4)
          this.measure()
          this.adding = false
          if (!this.more.hidden)
            gsap.fromTo(expand, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 1.1, ease: 'copy' })
        },
      })
    })
    this.observer = new ResizeObserver(() => this.measure())
    this.observer.observe(this.section)
    this.measure()
    window.addEventListener('resize', () => this.measure())
    window.addEventListener('orchestrated:quality', () => this.measure())
    gsap.ticker.add((time, ms) => this.tick(time, clamp(ms / 1000, 1 / 240, 0.1)))
  }

  append(amount) {
    const last = this.slots[Math.max(0, Math.floor(amount) - 1)]?.row ?? Infinity
    const added = []
    while (this.count < this.slots.length && this.slots[this.count].row <= last) {
      const slot = this.slots[this.count]
      const frame = appendSlot(this.grid, slot, this.count++, true)
      const card = this.canvas.register(frame)
      if (card.action)
        $('button', card.action).addEventListener('click', () => {
          if (this.locked || state.modal) return
          this.locked = true
          detail(this, card, slot.media.index)
        })
      added.push(card)
    }
    this.more.hidden = this.count === this.slots.length
    if (this.count > added.length) this.floatIn(added, 0.45, 1.6, 1)
  }

  floatIn(cards, rise, duration, kick) {
    cards
      .sort((a, b) => a.top - b.top)
      .forEach((card, i) => {
        const xf = card.xf
        const delay = 0.1 * i
        const onUpdate = this.canvas.dirty
        gsap.killTweensOf(xf)
        if (still()) {
          gsap.fromTo(xf, { alpha: 0 }, { alpha: 1, duration: 0.3, delay, onUpdate })
          return
        }
        gsap.fromTo(xf, { alpha: 0 }, { alpha: 1, delay, duration: 0.35, ease: 'power2.out', onUpdate })
        gsap.fromTo(xf, { y: rise * innerHeight }, { y: 0, duration, delay, ease: 'power4.out', onUpdate })
        gsap.fromTo(xf, { kick }, { kick: 0, duration, delay, ease: (t) => 1 - (1 - t) ** 2.2, onUpdate })
      })
  }

  parallax() {
    return still() || (coarse && !syncTouch) ? 0 : 0.22
  }

  measure() {
    const { extra } = fitViewport()
    this.extra = extra
    this.heading.style.transform = ''
    const bounds = this.heading.getBoundingClientRect()
    this.range = innerHeight + this.heading.offsetHeight
    this.mid = bounds.top + scrollY + (this.heading.offsetHeight - innerHeight) / 2
    this.canvas.measure()
    this.ground.resize()
    this.engine.resize()
  }

  dim(value) {
    this.canvas.dim = value
    for (const el of this.content) el.style.opacity = String(1 - value)
  }

  restore(card) {
    this.dim(0)
    for (const el of this.content) el.style.opacity = ''
    if (!still()) {
      this.floatIn(
        this.canvas.items.filter((c) => c !== card && c.visible),
        0.08,
        1.2,
        0.3,
      )
      replayVisible()
    }
  }

  tick(t, dt) {
    const y = this.parallax() * clamp(scrollY - this.mid, -this.range, this.range)
    this.heading.style.transform = `translate3d(0,${y.toFixed(2)}px,0)`
    this.ground.update(dt)
    this.canvas.tick(t, dt)
  }
}
