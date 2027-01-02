// minekube.com/servers: the public list of the servers on Connect, a page for each, and the files for the launchers.
//
// The pages are built like all others, with %placeholders% that are filled in here. The data is a public API of the
// dashboard. Each data center of Cloudflare asks it once a minute at most, and only while somebody looks at the pages. If
// it doesn't answer, the last list stays for an hour, and nobody waits for it: it is asked again after 30 seconds.
import {motdHtml, editions, escape, iconHtml, plain, playing, rowHtml} from './html.mjs'
import {addressOf, linksOf, pageOf} from './join.mjs'
import {modrinthPack, prismPack} from './pack.mjs'

const api = 'https://app.minekube.com/api/servers'
const freshFor = 60_000
/** After this nobody gets the old list before the new one was asked for, so that a server taken off the list is gone soon. */
const staleFor = 120_000
const keepFor = 3_600_000
/** How long nobody asks again after no answer. */
const restFor = 30_000
/** A name of an endpoint as Connect lets it in: letters, digits, - and _, also in parts with dots. */
const nameOf = /^[a-z0-9][a-z0-9_-]{0,62}(\.[a-z0-9_][a-z0-9_-]{0,62})*$/i
const perPage = 48
/** For a server that says no single version: the newest one that Connect lets in (content/docs/guide/supported-versions.md). */
const newest = '26.4.1'

const store = () => globalThis.caches?.default
const keyOf = (url) => `https://servers.invalid/?${encodeURIComponent(url)}`

async function load(url) {
  const response = await fetch(url, {signal: AbortSignal.timeout(3000), headers: {accept: 'application/json'}})
  // the list is switched off
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`The server list answered ${response.status}`)
  const {servers} = await response.json()
  // the name is part of addresses and file names here
  return servers.filter(({name}) => nameOf.test(name)).map((server) => ({...server, name: server.name.toLowerCase()}))
}

/** The list that this Worker read last. A long one takes a while to read, so that happens once and not for every page and icon. */
let read = {}

/** The servers, null while the list is switched off, or undefined when nobody knows them. */
async function serversOf(env, ctx) {
  const url = env.SERVERS_API || api, cache = store(), stateKey = keyOf(url)
  const listKey = (id) => keyOf(`${url}#${id}`)
  const save = (key, value) => cache?.put(key, Response.json(value, {headers: {'cache-control': 'public, max-age=3600'}}))
  const get = (key) => cache?.match(key).then((hit) => hit?.json()).catch(() => undefined)
  // {id: of the list, time: when it came, asked: when somebody asked last}; small, because every request reads it
  let known = await get(stateKey)
  const now = Date.now()
  if (known && now - known.time > keepFor) known = {asked: known.asked}
  if (known?.id && read.id !== known.id) {
    const list = await get(listKey(known.id))
    // the cache may drop one and keep the other
    if (list) read = {id: known.id, servers: list.servers}
    else known = undefined
  }
  const servers = known?.id ? read.servers : undefined
  const age = known?.time ? now - known.time : Infinity
  if (age <= freshFor || now - known?.asked < restFor) return servers
  const refresh = async () => {
    try {
      const fresh = {id: crypto.randomUUID(), servers: await load(url)}
      // the list first, so that nobody is sent to one that is not there yet
      await save(listKey(fresh.id), {servers: fresh.servers})
      await save(stateKey, {id: fresh.id, time: Date.now(), asked: now})
      read = fresh
      return fresh.servers
    } catch (error) {
      console.error('[servers]', error instanceof Error ? error.message : error)
      await save(stateKey, {...known, asked: Date.now()})
      return servers
    }
  }
  // whoever comes while one asks gets the list as it is
  if (known?.time !== undefined) await save(stateKey, {...known, asked: now})
  if (age > staleFor) return refresh()
  ctx?.waitUntil(refresh())
  return servers
}

const hash = (value) => { let h = 2166136261; for (let i = 0; i < value.length; i++) h = Math.imul(h ^ value.charCodeAt(i), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822507); return (h ^ (h >>> 13)) >>> 0 }
const standard = /^\s*(a minecraft server|a velocity server|(just )?another (bungeecord|velocity).*|a gate proxy.*)?\s*$/i
/** Whether its owner gave the server a look of its own. */
export const ownLook = ({icon, motd}) => !!icon || !standard.test(plain(motd))

/**
 * Servers with a look of their own and somebody on them come first, then the others with a look, then the rest. Inside each
 * group the order changes every hour. How many players a server has does not matter, so a small one is as far up as a big one.
 */
export function inOrder(servers, now = Date.now()) {
  const hour = Math.floor(now / 3_600_000)
  return servers
    .map((server) => ({server, group: ownLook(server) ? (server.players ? 0 : 1) : 2, place: hash(`${hour} ${server.name}`)}))
    .sort((a, b) => a.group - b.group || a.place - b.place)
    .map(({server}) => server)
}

const count = (number, one, many) => `${number.toLocaleString('en')} ${number === 1 ? one : many}`

async function page(request, env, path, values, {status = 200, index = true} = {}) {
  const built = await env.ASSETS.fetch(new Request(new URL(path, request.url)))
  const html = (await built.text()).replace(/%([a-z]+)%/g, (all, key) => values[key] ?? all)
  const headers = new Headers(built.headers)
  for (const name of ['etag', 'last-modified', 'content-length']) headers.delete(name)
  headers.set('content-type', 'text/html; charset=utf-8')
  headers.set('cache-control', status === 200 ? 'public, max-age=0, must-revalidate' : 'no-store')
  if (!index) headers.set('x-robots-tag', 'noindex')
  return new Response(request.method === 'HEAD' ? null : html, {status, headers})
}

function listPage(request, env, servers) {
  const {searchParams} = new URL(request.url)
  const q = (searchParams.get('q') ?? '').trim().slice(0, 64), word = q.toLowerCase()
  const found = inOrder(servers ?? []).filter((server) => server.name.includes(word) || plain(server.motd).toLowerCase().includes(word))
  const pages = Math.max(1, Math.ceil(found.length / perPage))
  const at = Math.min(pages, Math.max(1, Math.floor(Number(searchParams.get('page'))) || 1))
  const to = (number) => escape(`/servers/?${new URLSearchParams({...(q && {q}), ...(number > 1 && {page: number})})}`.replace(/\?$/, ''))
  const players = (servers ?? []).reduce((sum, server) => sum + server.players, 0)
  const say = !servers ? 'The list is taking a break. Try again in a minute.'
    : q ? `${count(found.length, 'server', 'servers')} for “${escape(q)}”`
      : servers.length ? `${count(servers.length, 'server', 'servers')} online, ${count(players, 'player', 'players')}` : 'No server is online right now.'
  return page(request, env, '/servers/', {
    query: escape(q),
    state: say,
    note: env.SERVERS_API ? '<strong>Preview: these servers are made up.</strong>' : '',
    clear: q ? '<a href="/servers/">Show all servers</a>' : '',
    rows: found.slice((at - 1) * perPage, at * perPage).map(rowHtml).join(''),
    pages: pages > 1 ? `<nav class="pages" aria-label="Pages">${at > 1 ? `<a class="way" rel="prev" href="${to(at - 1)}">Back</a>` : ''}<span>Page ${at} of ${pages}</span>${at < pages ? `<a class="way" rel="next" href="${to(at + 1)}">More servers</a>` : ''}</nav>` : '',
  }, {status: servers ? 200 : 503, index: !q && at === 1})
}

function serverPage(request, env, server) {
  const name = escape(server.name), motd = plain(server.motd).replace(/\s+/g, ' ').trim()
  return page(request, env, '/servers/server', {
    name,
    address: escape(addressOf(server.name)),
    about: escape(`${motd ? `${motd} - ` : ''}Join ${server.name} on Minecraft.`),
    icon: iconHtml(server, 128),
    image: server.icon ? `servers/icons/${server.icon}.png` : 'og-image.png',
    motd: motdHtml(server.motd),
    playing: playing(server.players),
    editions: editions(server),
    plays: server.allowsBedrock ? 'java bedrock' : 'java',
    ...Object.fromEntries(Object.entries(linksOf(server.name, new URL(request.url).origin)).map(([id, link]) => [id, escape(link)])),
  }, {index: ownLook(server)})
}

/** The newest of its versions, such as 26.4.1 for 1.7.2-26.4.1, and 1.8 for 1.8.x, which the launchers know as well. */
export const versionFor = (version) => /^\d+(\.\d+){1,2}$/.exec(version?.split('-').at(-1).replace(/\.x$/, '') ?? '')?.[0] ?? newest

async function file(server, type, env) {
  const icon = server.icon && await iconOf(server.icon, env)
  const data = {name: server.name, ip: addressOf(server.name), version: versionFor(server.version), icon: icon?.ok ? new Uint8Array(await icon.arrayBuffer()) : undefined}
  return new Response(type === 'zip' ? prismPack(data) : modrinthPack(data), {headers: {
    'content-type': type === 'zip' ? 'application/zip' : 'application/x-modrinth-modpack+zip',
    'content-disposition': `attachment; filename="${server.name}.${type}"`,
    'cache-control': 'public, max-age=300',
    'x-content-type-options': 'nosniff',
  }})
}

/** The icon of a server on the list. Whoever asks for another one has to be stopped before this. */
async function iconOf(hash, env, ctx) {
  const url = `${env.SERVERS_API || api}/icons/${hash}`, cache = store(), key = keyOf(url)
  const hit = await cache?.match(key)
  if (hit) return hit
  const answer = await fetch(url, {signal: AbortSignal.timeout(3000)}).catch(() => undefined)
  if (!answer?.ok) return new Response(null, {status: 404, headers: {'cache-control': 'no-store'}})
  // only a picture, whatever the answer says it is
  const icon = new Response(await answer.arrayBuffer(), {headers: {'content-type': 'image/png', 'cache-control': 'public, max-age=86400', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'"}})
  const put = cache?.put(key, icon.clone())
  if (ctx) ctx.waitUntil(put); else await put
  return icon
}

/** The answer for a path under /servers, or undefined when it has none. */
export async function handleServers(request, env, ctx) {
  const url = new URL(request.url)
  const [name, rest, ...more] = url.pathname.replace(/^\/servers\/?/, '').split('/')
  if (more.length || !['GET', 'HEAD'].includes(request.method)) return undefined
  // one address for each server
  if (rest === '' && nameOf.test(name)) return new Response(null, {status: 301, headers: {location: pageOf(name.toLowerCase()) + url.search}})
  const picture = name === 'icons' && /^([0-9a-f]{64})\.png$/.exec(rest ?? '')
  const servers = await serversOf(env, ctx)
  // only what the list shows, so that the icon of a server is gone with it, and nobody can make us ask for others
  if (picture) return servers?.some(({icon}) => icon === picture[1]) ? iconOf(picture[1], env, ctx) : new Response(null, {status: 404, headers: {'cache-control': 'no-store'}})
  // off: the page about the list in the game is the next best, and nobody keeps the redirect
  if (servers === null) return new Response(null, {status: 302, headers: {location: '/connect/advertising#browser-hub', 'cache-control': 'no-store'}})
  if (!name) return url.pathname === '/servers' ? undefined : listPage(request, env, servers)

  const server = servers?.find((one) => one.name === name.toLowerCase())
  if (!server) {
    // a file that is not there is a page that is not there, and no server that is offline
    if (rest || !nameOf.test(name) || /\.(html|md|txt|xml|png|ico|zip|mrpack)$/i.test(name)) return undefined
    return page(request, env, '/servers/offline', {name: escape(name.toLowerCase())}, {status: servers ? 404 : 503, index: false})
  }
  if (rest === undefined) return name === server.name ? serverPage(request, env, server) : new Response(null, {status: 301, headers: {location: pageOf(server.name)}})
  const type = {[`${server.name}.zip`]: 'zip', [`${server.name}.mrpack`]: 'mrpack'}[rest]
  return type && file(server, type, env)
}
