import { cp, mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises'
import { registerGames } from '../app/packages/core-shell/registry.js'

const root = new URL('../', import.meta.url)
const gamesPath = new URL('app/games/', root)
const dirs = (await readdir(gamesPath, { withFileTypes: true })).filter((item) => item.isDirectory()).map((item) => item.name).sort()
const requested = process.env.ENABLED_GAMES
const enabled = requested === undefined ? dirs : [...new Set(requested.split(',').map((id) => id.trim()).filter(Boolean))]
if (!enabled.length || enabled.some((id) => !dirs.includes(id))) throw new Error('ENABLED_GAMES must list one or more registered game IDs.')

const entries = await Promise.all(dirs.map(async (id) => {
  const manifest = JSON.parse(await readFile(new URL(`${id}/manifest.json`, gamesPath), 'utf8'))
  if (manifest.id !== id) throw new Error(`Game ID must match its folder name: ${id}`)
  const { game, card } = await import(new URL(`${id}/index.js`, gamesPath))
  return { manifest, game, card }
}))
registerGames(entries)

const target = new URL('dist/', root)
const pending = new URL('dist-build/', root)
await rm(pending, { recursive: true, force: true })
await mkdir(new URL('app/games/', pending), { recursive: true })
await Promise.all([
  cp(new URL('index.html', root), new URL('index.html', pending)),
  cp(new URL('public/', root), pending, { recursive: true }),
  cp(new URL('app/packages/', root), new URL('app/packages/', pending), { recursive: true }),
  ...['main.js', 'styles.css'].map((file) => cp(new URL(`app/${file}`, root), new URL(`app/${file}`, pending))),
  ...enabled.map((id) => cp(new URL(`${id}/`, gamesPath), new URL(`app/games/${id}/`, pending), { recursive: true })),
])
const imports = enabled.map((id, index) => `import { game as game${index}, card as card${index} } from './games/${id}/index.js'`)
const registry = enabled.map((id, index) => {
  const { manifest } = entries.find((entry) => entry.manifest.id === id)
  return `{ manifest: ${JSON.stringify(manifest)}, game: game${index}, card: card${index} }`
})
await writeFile(new URL('app/games.js', pending), `${imports.join('\n')}\nexport const entries = [${registry.join(',\n')}]\n`)
await rm(target, { recursive: true, force: true })
await rename(pending, target)
console.log(`Built ${enabled.length} games in dist/`)
