// The server list with made-up servers: `bun run build`, then `bun run preview:servers`, and open http://localhost:8794/servers/.
// It answers like the API of the dashboard (servers/worker.mjs) and runs the built site in front of it.
import {spawn} from 'node:child_process'
import {createHash} from 'node:crypto'
import {once} from 'node:events'
import {createServer} from 'node:http'
import {deflateSync} from 'node:zlib'
import {crc32} from '../../servers/pack.mjs'
import {icons, type Icon} from './icons.ts'

const port = Number(process.env.PORT ?? 8794), apiPort = port + 1

/** 16 by 16 pixels, mirrored, as the 64 by 64 PNG that a server sends. */
function png({ground, colours, half}: Icon) {
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const rows = half.map((row) => {
    const line = [...row, ...[...row].reverse()].flatMap((c) => Array.from({length: 4}, () => rgb(colours[c] ?? ground)).flat())
    return Buffer.from([0, ...line])
  })
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(body.length + 8)
    out.writeUInt32BE(data.length); body.copy(out, 4); out.writeUInt32BE(crc32(body), body.length + 4)
    return out
  }
  const head = Buffer.from([0, 0, 0, 64, 0, 0, 0, 64, 8, 2, 0, 0, 0])
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', head), chunk('IDAT', deflateSync(Buffer.concat(rows.flatMap((row) => [row, row, row, row])))), chunk('IEND', Buffer.alloc(0))])
}

const pictures = new Map<string, Buffer>()
const picture = (icon?: keyof typeof icons) => {
  if (!icon) return null
  const data = png(icons[icon]), hash = createHash('sha256').update(data).digest('hex')
  pictures.set(hash, data)
  return hash
}
type Part = {text: string; color?: string; bold?: boolean}
const t = (text: string, color?: string, bold?: boolean): Part => ({text, color, bold})
const server = (name: string, icon: keyof typeof icons | undefined, players: number, version: string | null, allowsBedrock: boolean, ...motd: Part[]) =>
  ({name, icon: picture(icon), players, version, allowsBedrock, motd})

// Names of more than 16 characters can't be endpoints, so none of these can be a real server
const servers = [
  server('lantern-bay-example', 'lantern', 34, '26.4.1', true, t('Lantern Bay', '#ffaa00', true), t(' survival, no resets\n', '#aaaaaa'), t('New: ', '#55ff55'), t('boats that go under bridges')),
  server('berry-hollow-example', 'berry', 12, '26.4.1', true, t('Berry Hollow', '#55ff55', true), t(' a small world for farmers\n'), t('Market day is Saturday', '#ffff55')),
  server('turnip-race-example', 'turnip', 7, '1.21.11', false, t('TURNIP RACE', '#ff55ff', true), t('\nFour laps, one turnip, no shortcuts', '#aaaaaa')),
  server('moon-rabbit-example', 'moon', 58, '26.4.1', true, t('Moon Rabbit ', '#aa00aa', true), t('SkyBlock\n', '#5555ff', true), t('Island visits are open to everybody', '#aaaaaa')),
  server('copper-kettle-example', 'kettle', 3, '1.20.4', false, t('Copper Kettle', '#ffaa00'), t(' - roleplay in a mountain town\nTea is served at eight', '#aaaaaa')),
  server('two-rivers-example', 'rivers', 21, '26.4.1', true, t('Two Rivers ', '#55ffff', true), t('towns and trade\n'), t('Found a town with three friends', '#aaaaaa')),
  server('skylark-hill-example', 'lark', 0, '26.4.1', true, t('Skylark Hill', '#55ffff'), t('\nCreative plots, 128 by 128', '#aaaaaa')),
  server('ember-keep-example', 'flame', 16, '1.21.11', false, t('EMBER KEEP', '#ff5555', true), t(' factions\n', '#aaaaaa'), t('Season 4 is on', '#ffaa00')),
  server('snowed-in-with-friends-example', 'snow', 5, '26.4.1', true, t('Snowed in with friends\n', '#ffffff', true), t('Hard winter, warm beds', '#55ffff')),
  server('beetle-parkour-example', 'beetle', 9, '1.8.9', false, t('Beetle Parkour\n', '#55ff55', true), t('90 courses, the last one is mean', '#aaaaaa')),
  server('little-isle-example', 'isle', 1, '26.4.1', true, t('Little Isle', '#ffff55', true), t('\nOne island, one chest, good luck', '#aaaaaa')),
  server('quiet-village-example', undefined, 2, null, true, t('A quiet place to build. Say hi!')),
  server('my-first-server-example', undefined, 0, '26.4.1', true, t('A Minecraft Server')),
  server('test-world-two-example', undefined, 0, '1.21.11', false, t('A Minecraft Server')),
]

const data = createServer((request, response) => {
  const icon = pictures.get(request.url!.replace('/api/servers/icons/', ''))
  if (request.url === '/api/servers') response.writeHead(200, {'content-type': 'application/json'}).end(JSON.stringify({servers}))
  else if (icon) response.writeHead(200, {'content-type': 'image/png'}).end(icon)
  else response.writeHead(404).end()
}).listen(apiPort, '127.0.0.1')
// if the port is taken it ends here, and no site without data is left behind
await once(data, 'listening')

const site = spawn('node_modules/.bin/wrangler', ['dev', '--config', 'dist/worker/wrangler.json', '--ip', '127.0.0.1', '--port', String(port), '--inspector-port', '0', '--var', `SERVERS_API:http://127.0.0.1:${apiPort}/api/servers`], {stdio: 'inherit', env: {...process.env, WRANGLER_SEND_METRICS: 'false'}})
site.on('exit', (code) => process.exit(code ?? 0))
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => site.kill(signal))
