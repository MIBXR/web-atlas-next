import { $, read, wait, still, wide, copyName } from './common.js'
import { loadArtwork, artwork } from './artwork.js'
import { weatherAnimation } from './lamps.js'
import { loadStickers } from './stickers.js'
import { street } from './street.js'
import { loader } from './intro.js'
import { setupAbout } from './craft.js'
import { soundEngine } from './ruido.js'
import { tooltips } from './tooltips.js'
import { portfolio } from './work.js'
import { desktop } from './desktop.js'

export async function start({ advance }) {
  const begin = performance.now()
  const showAbout = setupAbout()
  const audio = soundEngine()
  const load = async (task) => {
    const result = await task
    advance()
    return result
  }
  const assets = await load(loadArtwork())
  const stop = loader()
  const pending = Promise.all([
    load(read('assets/api/weather.json')),
    load(read('assets/api/listening.json')),
    load(read('assets/api/discord.json')),
    load(loadStickers()),
    load(read('demo/mascot.json')),
    load(read('demo/work.json')),
    load(
      Promise.all(
        [
          '15px Inter',
          '500 38px GT',
          '400 32px Sign',
          '600 32px Sign',
          '400 10px Bitcount',
          '500 16px Mono',
        ].map((font) => document.fonts.load(font)),
      ),
    ),
  ])
  const [forecast, { track }, { presence }, stickers, portrait, projects] = await pending.catch((error) => {
    stop()
    throw error
  })
  const weather = await load(weatherAnimation(forecast))
  const art = artwork(assets, portrait)
  const tooltip = tooltips({ audio, forecast, track, presence })
  const gallery = portfolio(projects, audio, {
    onOpen: () => showAbout.leaveForWork(),
    onClose: () => showAbout.returnFromWork(),
  })
  const copy = $('#copy')
  copy.onclick = async () => {
    await copyName()
    audio.play('copied', { pan: audio.pan(copy.getBoundingClientRect().left) })
    copy.classList.add('copied')
    await wait(1100)
    copy.classList.remove('copied')
  }
  desktop()
  // Original loader minimum: 2000ms desktop, 900ms compact
  const minLoader = wide.matches ? 2000 : 900
  if (!still.matches) await wait(Math.max(0, minLoader - (performance.now() - begin)))
  stop()
  const scene = street({
    assets,
    art,
    stickers,
    weather,
    track,
    audio,
    tooltip,
    onOpen: (origin) => gallery.open(origin, scene),
    onSwing: showAbout,
  })
  $('#explore').onclick = (e) => {
    const b = e.currentTarget.getBoundingClientRect()
    gallery.open({ x: b.x + b.width / 2, y: b.y + b.height / 2, size: b.height, away: true }, scene)
  }
  await scene.end
  advance()
  await document.fonts.ready
}
