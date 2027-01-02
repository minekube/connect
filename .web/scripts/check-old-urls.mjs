// Walks every address of fixtures/old-urls.txt and checks what it answers: the status, for a redirect the one address it
// goes to, and that this address is a page with no further redirect. An anchor must be on that page.
//
//   node scripts/check-old-urls.mjs                       the build in dist/, without a server, in every stage
//   node scripts/check-old-urls.mjs http://127.0.0.1:4321 a running preview, with each old host in the Host header
//   node scripts/check-old-urls.mjs live                  the real addresses
// The last two take the stage of the move (CONNECT_OLD_HOSTS, see worker.config.mjs) as a second argument: serve, try or
// redirect, which is the default. In the stage "serve" only connect.minekube.com is asked, as the other hosts may still
// belong to the site before. They expect Minekube Games in the position MINEKUBE_GAMES has, off without it; the build
// knows its own (games-switch.mjs).
import { readFileSync } from 'node:fs'
import http from 'node:http'
import { join } from 'node:path'
import { gamesOn, withoutGames } from '../games-switch.mjs'
import { movedPath, oldHosts } from '../moved.mjs'

const [target, only = 'redirect'] = process.argv.slice(2)
const stages = target ? [only] : ['serve', 'try', 'redirect']
if (!['serve', 'try', 'redirect'].includes(only)) throw new Error(`no stage "${only}": serve, try or redirect`)
const lines = readFileSync(join(import.meta.dirname, 'fixtures/old-urls.txt'), 'utf8')
  .split('\n')
  .filter((line) => line && !line.startsWith('#'))
  .map((line) => line.split(' '))

/** status, Location and, where the server sends it, the page */
async function ask(url, stage) {
  if (!target) {
    const response = await site.route(url, stage)
    const file = decodeURI(response.headers.get('x-asset-path') ?? '')
    return { status: response.status, location: response.headers.get('location'), text: () => (/\.html$/.test(file) ? readFileSync(join(site.dist, file), 'utf8') : '') }
  }
  if (target === 'live') {
    const response = await fetch(url, { redirect: 'manual', headers: { 'user-agent': 'check-old-urls' } })
    const text = await response.text()
    return { status: response.status, location: response.headers.get('location'), text: () => text }
  }
  const { host, pathname, search } = new URL(url)
  return new Promise((done, fail) =>
    http
      .get(new URL(pathname + search, target), { headers: { host } }, async (response) => {
        let text = ''
        for await (const chunk of response) text += chunk
        done({ status: response.statusCode, location: response.headers.location, text: () => text })
      })
      .on('error', fail),
  )
}
const site = target ? undefined : await import('./built-site.mjs')
// without a server there is nothing behind the proxied addresses, so the request itself is the answer
let proxied
if (!target) {
  globalThis.fetch = async (request) => {
    proxied = request.url
    return new Response('{"servers":[]}', { status: 200 })
  }
}

const games = site ? site.games : gamesOn()
/** The line of the list while Minekube Games is off: its pages lead to another one, for the moment only. */
function withoutGamesLine([url, status, to]) {
  if (to === 'proxy') return [url, status, to]
  const page = new URL(to ?? url)
  // an old address that answers with the file itself has the file of the page today
  const path = page.pathname.replace(/\.md$/, '')
  const instead = withoutGames(oldHosts[page.hostname]?.pages[path] ?? movedPath(path) ?? path)
  if (!instead) return [url, /^\/(guide\/)?games(\/|$)/.test(new URL(url).pathname) && status === '301' ? '302' : status, to]
  // a program that asked for the Markdown of a page gets that of the other page, or the index of the site for the home page
  const markdown = { '/': '/llms.txt', '/connect/tunnels': '/connect/tunnels.md', '/cloud/': '/cloud.md', '/products': '/products.md' }[instead]
  return [url.replace(/#.*$/, ''), '302', 'https://minekube.com' + ((page.pathname.endsWith('.md') && markdown) || instead) + page.search]
}

const connect = 'https://connect.minekube.com/'
/** What an address answers in a stage: the list says what it answers once the move is accepted. */
function expected(line, stage) {
  let [url, status, to] = games ? line : withoutGamesLine(line)
  if (to === 'proxy' || stage === 'redirect') return [url, status, to]
  if (stage === 'serve' && url.startsWith(connect)) {
    to = to?.replace('https://minekube.com/', connect)
    // an address that stays as it is, but for the host, is the page itself
    if (to === url.replace(/#.*$/, '')) return [url, '200', undefined]
  }
  return [url, status === '301' ? '302' : status, to]
}

const errors = []
async function check(line, stage) {
  const [url, status, to] = expected(line, stage)
  const answer = await ask(url, stage)
  const fail = (reason) => errors.push(`${stage}: ${url}: ${reason}`)
  if (to === 'proxy') {
    if (answer.location || answer.status >= 500) fail(`must be answered by the Connect service, got ${answer.status} ${answer.location ?? ''}`)
    if (!target && proxied !== 'https://watch-connect.minekube.net' + new URL(url).pathname) fail(`asked ${proxied}`)
    return
  }
  const location = answer.location ? new URL(answer.location, url).href : undefined
  if (answer.status !== Number(status) || location !== to) return fail(`${answer.status} ${location ?? ''}, expected ${status} ${to ?? ''}`)
  if (to && !/^https:\/\/(connect\.)?minekube\.com\//.test(to)) return
  // a browser keeps the anchor of the old address when the new one names none
  const hash = new URL(to ?? url).hash || new URL(url).hash
  if (!to && !hash) return
  const page = await ask((to ?? url).replace(/#.*$/, ''), stage)
  if (page.status !== 200) fail(`goes to ${to}, which answers ${page.status} ${page.location ?? ''}`)
  else if (hash && !page.text().includes(`id="${hash.slice(1)}"`)) fail(`goes to ${to}, which has no such anchor`)
}

// one after the other without a server (the proxied request is read right after it); a server gets a few at a time
const queue = stages.flatMap((stage) => lines.filter(([url]) => stage !== 'serve' || !target || url.startsWith(connect)).map((line) => [line, stage]))
const asked = queue.length
await Promise.all(Array.from({ length: target ? 8 : 1 }, async () => {
  for (let next; (next = queue.shift()); ) await check(...next)
}))

if (errors.length) {
  console.error(errors.join('\n'))
  console.error(`\n${errors.length} answers of ${asked} are wrong.`)
  process.exitCode = 1
} else console.log(`All ${asked / stages.length} old addresses answer as they should (${stages.join(', ')}).`)
