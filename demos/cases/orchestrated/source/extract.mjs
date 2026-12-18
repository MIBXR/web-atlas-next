import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../assets/', import.meta.url))
const origin = 'https://orchestrated.nl/'
const input = process.argv[2]
const chunks = '_next/static/chunks/'

async function read(path, name = path.split('/').pop()) {
  if (input) return readFile(resolve(input, name), 'utf8')
  const response = await fetch(new URL(path, origin))
  if (!response.ok) throw new Error(`${path} · HTTP ${response.status}`)
  return response.text()
}

// 仅解出静态数据，采集过程不执行第三方脚本。
async function objects(path) {
  const source = await read(chunks + path)
  return [...source.matchAll(/JSON\.parse\('(\{.*?\})'\)/g)].map(([, text]) =>
    JSON.parse(
      text
        .replace(/\\x([\da-fA-F]{2})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
        .replaceAll("\\'", "'"),
    ),
  )
}

const [html, [profile, work], [credits], [logos], [sound]] = await Promise.all([
  read('', 'start.html'),
  objects('pages/index-e4157458be781870.js'),
  objects('pages/_app-bb1228f0ad37fcd1.js'),
  objects('845-05bac3fe33fe6d34.js'),
  objects('781.c22ba34e14583626.js'),
])

await mkdir(root, { recursive: true })
for (const [name, value] of Object.entries({ profile, work, credits, logos, sound })) {
  await writeFile(resolve(root, name + '.json'), JSON.stringify(value, null, 2) + '\n')
}
const [mark, wordmark] = html.match(/<svg\b.*?<\/svg>/gs)
await writeFile(resolve(root, 'mark.svg'), mark)
await writeFile(resolve(root, 'wordmark.svg'), wordmark)
