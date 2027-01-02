// The server list on minekube.com (servers/): what the Worker makes of the data of the dashboard, which strangers write.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {afterEach, test} from 'node:test'
import {escape, motdHtml, readable} from '../servers/html.mjs'
import {addressOf, linksOf} from '../servers/join.mjs'
import {inOrder} from '../servers/worker.mjs'
import worker from '../worker.mjs'

const icon = 'a'.repeat(64)
const server = (name, more = {}) => ({name, motd: [{text: `Hello from ${name}`}], icon: null, players: 0, version: '1.21.4', bedrock: true, ...more})
const templates = {
  '/servers/': '<a>%query%</a><p>%state%</p>%clear%%note%<ul>%rows%</ul>%pages%',
  '/servers/server': '<title>%name%</title><meta content="%about%"><img src="%image%">%icon%%motd%%playing%%editions%<div data-name="%name%" data-editions="%plays%"><code>%address%</code><a href="%lunar%"></a><a href="%prism%"></a><a href="%modrinth%"></a><a href="%bedrock%"></a><a href="%add%"></a>',
  '/servers/offline': '<p>%name% is not online</p>',
  '/404': 'no such page',
}
const ASSETS = {fetch: async (request) => { const html = templates[new URL(request.url).pathname]; return html === undefined ? new Response(null, {status: 404}) : new Response(html, {headers: {'content-type': 'text/html', etag: '"1"'}}) }}

/** Stands in for the dashboard and for Cloudflare's cache, and counts how often the dashboard is asked. */
function world(answer) {
  const kept = new Map(), waiting = [], state = {asked: 0, answer, kept}
  globalThis.fetch = async (url) => {
    state.asked++
    if (String(url).includes('/icons/')) return new Response(new Uint8Array([1, 2, 3]), {headers: {'content-type': 'text/html'}})
    const now = typeof state.answer === 'function' ? state.answer() : state.answer
    return now instanceof Response ? now : Response.json({servers: now})
  }
  globalThis.caches = {default: {match: async (key) => kept.get(key)?.clone(), put: async (key, response) => void kept.set(key, response)}}
  state.ask = async (path, init) => {
    const response = await worker.fetch(new Request(`https://minekube.com${path}`, {redirect: 'manual', ...init}), {ASSETS, OLD_HOSTS: 'redirect'}, {waitUntil: (promise) => waiting.push(promise)})
    await Promise.all(waiting)
    return response
  }
  return state
}
const {fetch} = globalThis
afterEach(() => { globalThis.fetch = fetch; delete globalThis.caches })

test('what strangers write can not become HTML or a link of its own', async () => {
  const evil = '"><script>alert(1)</script>\\'
  const {ask} = world([server('evil-one', {motd: [{text: `${evil} %name%`, color: 'red;background:url(//x)'}], version: evil, icon})])
  for (const path of ['/servers/', '/servers/evil-one', `/servers/?q=${encodeURIComponent(evil)}`]) {
    const html = await (await ask(path)).text()
    assert.ok(!html.includes('<script') && !html.includes('url(') && !html.includes('\\'), html)
  }
  // a word of the template inside a message stays what it is
  assert.match(await (await ask('/servers/evil-one')).text(), / %name%/)
  assert.equal(escape(`<&>"'`), '&#60;&#38;&#62;&#34;&#39;')
})

test('a name that is no name of an endpoint is not listed', async () => {
  const {ask} = world([server('good-one'), server('../bad'), server('a b'), server('x".y'), server('Upper')])
  const html = await (await ask('/servers/')).text()
  assert.deepEqual([...html.matchAll(/data-join="([^"]*)"/g)].map((m) => m[1]).sort(), ['good-one', 'upper'])
})

test('the page of a server says what there is to say, and nothing else', async () => {
  const {ask} = world([server('moon', {players: 1, icon, secret: 'owner@example.com'}), server('java-only', {bedrock: false, version: null, motd: [{text: 'A Minecraft Server'}]})])
  const response = await ask('/servers/moon'), html = await response.text()
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('etag'), null)
  assert.equal(response.headers.get('x-robots-tag'), null)
  for (const part of ['<title>moon</title>', 'Hello from moon - Join moon on Minecraft Java and Bedrock Edition.', '1 playing', 'Java 1.21.4 and Bedrock', 'data-editions="java bedrock"', `servers/icons/${icon}.png`, 'moon.play.minekube.net']) assert.ok(html.includes(part), part)
  assert.ok(!html.includes('owner@example.com') && !/%[a-z]+%/.test(html))
  const plain = await ask('/servers/java-only')
  assert.equal(plain.headers.get('x-robots-tag'), 'noindex')
  assert.match(await plain.text(), /data-editions="java"/)
})

test('unknown, hidden and offline servers look the same', async () => {
  const {ask} = world([server('moon')])
  const response = await ask('/servers/sun')
  assert.equal(response.status, 404)
  assert.match(await response.text(), /sun is not online/)
  // files of the site and odd paths are not the business of the list
  for (const path of ['/servers/moon/other.zip', '/servers/moon/moon.zip/x', '/servers/a.b', '/servers/%3Cb%3E']) assert.match(await (await ask(path)).text(), /no such page/)
  assert.equal((await ask('/servers/MOON')).headers.get('location'), '/servers/moon')
})

test('search finds names and messages, and long lists have pages', async () => {
  const {ask} = world([...Array.from({length: 100}, (_, i) => server(`world-${i}`)), server('moon', {motd: [{text: 'Sky'}, {text: 'Block'}]})])
  const rows = (html) => html.match(/<li /g)?.length ?? 0
  const first = await (await ask('/servers/')).text()
  assert.equal(rows(first), 48)
  assert.match(first, /Page 1 of 3/)
  assert.match(first, /href="\/servers\/\?page=2"/)
  assert.equal(rows(await (await ask('/servers/?page=3')).text()), 5)
  assert.equal(rows(await (await ask('/servers/?page=99')).text()), 5)
  const found = await ask('/servers/?q=skyblock')
  assert.equal(found.headers.get('x-robots-tag'), 'noindex')
  assert.equal(rows(await found.text()), 1)
  assert.match(await (await ask('/servers/?q=world&page=2')).text(), /href="\/servers\/\?q=world&#38;page=3"/)
})

test('the order does not reward many players, and plain servers come last', () => {
  const servers = [server('plain', {motd: [{text: 'A Minecraft Server'}], players: 99}), server('empty'), ...Array.from({length: 20}, (_, i) => server(`s${i}`, {players: i + 1}))]
  const names = (hour) => inOrder(servers, hour * 3_600_000).map(({name}) => name)
  assert.deepEqual(names(1).slice(-2), ['empty', 'plain'])
  assert.deepEqual(names(1), names(1.5))
  assert.notDeepEqual(names(1), names(2))
  assert.ok(new Set(Array.from({length: 48}, (_, hour) => names(hour)[0])).size > 8)
})

test('the dashboard is asked once a minute at most, and not needed for an hour', async (t) => {
  t.mock.timers.enable({apis: ['Date'], now: 1_000_000})
  const state = world([server('moon')]), {ask} = state
  for (let i = 0; i < 5; i++) await ask(i % 2 ? '/servers/' : '/servers/moon')
  assert.equal(state.asked, 1)
  t.mock.timers.tick(61_000)
  state.answer = () => new Response(null, {status: 500})
  const error = t.mock.method(console, 'error', () => {})
  assert.equal((await ask('/servers/moon')).status, 200)
  assert.equal((await ask('/servers/moon')).status, 200)
  assert.ok(error.mock.callCount() > 0)
  t.mock.timers.tick(600_000)
  assert.equal((await ask('/servers/moon')).status, 200)
  // and a server that was taken off is gone for the first one who asks after a while
  state.answer = [server('sun')]
  assert.equal((await ask('/servers/moon')).status, 404)
  assert.equal((await ask('/servers/sun')).status, 200)
})

test('without an answer the list says so, and a server is not reported as gone', async (t) => {
  t.mock.method(console, 'error', () => {})
  const {ask} = world(() => { throw new TypeError('down') })
  const list = await ask('/servers/')
  assert.equal(list.status, 503)
  assert.equal(list.headers.get('cache-control'), 'no-store')
  assert.match(await list.text(), /taking a break/)
  assert.equal((await ask('/servers/moon')).status, 503)
})

test('a list that is switched off leads to the page about the Browser Hub', async () => {
  const {ask} = world(() => new Response(null, {status: 404}))
  for (const path of ['/servers/', '/servers/moon', '/servers/moon/moon.zip']) {
    const response = await ask(path)
    assert.equal(response.status, 302)
    assert.equal(response.headers.get('location'), '/connect/advertising#browser-hub')
    assert.equal(response.headers.get('cache-control'), 'no-store')
  }
})

test('icons are pictures of our own address, whatever the answer calls them', async () => {
  const {ask} = world([])
  const response = await ask(`/servers/icons/${icon}.png`)
  assert.equal(response.headers.get('content-type'), 'image/png')
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff')
  assert.match(await (await ask('/servers/icons/nothing.png')).text(), /no such page|not online/)
})

test('the files for the launchers can be unpacked and know the server', async () => {
  const {ask} = world([server('moon', {icon}), server('many', {version: 'Paper 1.20, 1.21'})])
  const folder = mkdtempSync(join(tmpdir(), 'servers-'))
  const read = async (path, file) => {
    const response = await ask(path), to = join(folder, 'pack.zip')
    assert.equal(response.status, 200)
    assert.match(response.headers.get('content-disposition'), /^attachment; filename="[a-z]+\.(zip|mrpack)"$/)
    writeFileSync(to, new Uint8Array(await response.arrayBuffer()))
    execFileSync('unzip', ['-tq', to])
    return execFileSync('unzip', ['-p', to, file])
  }
  try {
    assert.match(String(await read('/servers/moon/moon.zip', 'instance.cfg')), /JoinServerOnLaunch=true\nJoinServerOnLaunchAddress=moon\.play\.minekube\.net\n/)
    assert.equal(JSON.parse(await read('/servers/moon/moon.zip', 'mmc-pack.json')).components[0].version, '1.21.4')
    assert.ok((await read('/servers/moon/moon.zip', '.minecraft/servers.dat')).includes('moon.play.minekube.net'))
    assert.deepEqual([...await read('/servers/moon/moon.zip', 'moon.png')], [1, 2, 3])
    // a server that names no single version gets the newest one
    assert.match(JSON.parse(await read('/servers/many/many.mrpack', 'modrinth.index.json')).dependencies.minecraft, /^\d+\.\d+(\.\d+)?$/)
  } finally { rmSync(folder, {recursive: true}) }
})

test('links and colours', () => {
  const links = linksOf('moon', 'https://minekube.com')
  assert.equal(addressOf('moon'), 'moon.play.minekube.net')
  assert.equal(new URL(links.lunar).searchParams.get('serverAddress'), 'moon.play.minekube.net')
  assert.equal(new URL(links.prism).searchParams.get('url'), 'https://minekube.com/servers/moon/moon.zip')
  assert.equal(links.bedrock, 'minecraft://connect?serverUrl=moon.play.minekube.net&serverPort=19132')
  assert.equal(decodeURIComponent(links.add), 'minecraft://?addExternalServer=moon|moon.play.minekube.net:19132')
  assert.equal(readable('#ffffff'), '#ffffff')
  assert.notEqual(readable('#000000'), '#000000')
  assert.equal(readable('blue'), undefined)
  assert.equal(motdHtml([{text: '   Hi  ', bold: true}, {text: ' there\n\n'}, {text: '  you '}]), '<span class="line"><b>Hi </b> there</span><span class="line">you</span>')
})
