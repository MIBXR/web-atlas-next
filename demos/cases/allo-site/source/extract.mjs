import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.argv[2]
const read = (name) => readFileSync(join(root, name), 'utf8')
const save = (name, data) => writeFileSync(new URL('../assets/' + name, import.meta.url), data)
const home = read('index-Cz8aqXc8.js')
const wall = read('heroCanvas-D62KuPaS.js')
const specimen = read('home.html')

// Only the font data tables, artwork and audio are needed from the page.
const table = (text) => JSON.parse(text.match(/JSON\.parse\('(\{".+?\})'\)/s)[1])
const pairs = Object.fromEntries(
  [...home.match(/sl=\{(Bo:.*?)\}/s)[1].matchAll(/(\w+):\[([^\]]+)\]/g)].map(([, key, numbers]) => [
    key,
    numbers.split(',').map(Number)
  ])
)
const logo = [
  ...specimen
    .split('wl-logo-mark')[1]
    .split('</svg>')[0]
    .matchAll(/data-index="\d"[^>]*><path d="([^"]+)"/g)
].map((match) => match[1])
const sticker = home.match(/"(M114\.85 159\.95[^"]+)"/)[1]
const glyphs = [...specimen.matchAll(/data-c="([^"]+)"[^>]+aria-label="([^"]+)"/g)].map(([, char, label]) => [
  char,
  label
])
for (const [name, value] of Object.entries({
  lettering: { logo, sticker, pairs },
  greetings: table(wall),
  bench: table(home),
  glyphs
})) {
  save(name + '.json', JSON.stringify(value) + '\n')
}
const waves = [...home.matchAll(/data:audio\/wav;base64,([^"]+)/g)]
for (const [i, name] of ['tap', 'tick'].entries()) save(name + '.wav', Buffer.from(waves[i][1], 'base64'))
