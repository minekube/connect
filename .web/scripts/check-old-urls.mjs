// Walks every address of fixtures/old-urls.txt and checks what it answers: the status, for a redirect the one address it
// goes to, and that this address is a page with no further redirect. An anchor must be on that page.
//
//   node scripts/check-old-urls.mjs                       the build in dist/, without a server
//   node scripts/check-old-urls.mjs http://127.0.0.1:4321 a running preview, with each old host in the Host header
//   node scripts/check-old-urls.mjs live                  the real addresses (after the switch)
import { readFileSync } from 'node:fs'
import http from 'node:http'
import { join } from 'node:path'

const target = process.argv[2]
const lines = readFileSync(join(import.meta.dirname, 'fixtures/old-urls.txt'), 'utf8')
  .split('\n')
  .filter((line) => line && !line.startsWith('#'))
  .map((line) => line.split(' '))

/** status, Location and, where the server sends it, the page */
async function ask(url) {
  if (!target) {
    const response = await site.route(url)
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
    return new Response('{}', { status: 200 })
  }
}

const errors = []
async function check([url, status, to]) {
  const answer = await ask(url)
  const fail = (reason) => errors.push(`${url}: ${reason}`)
  if (to === 'proxy') {
    if (answer.location || answer.status >= 500) fail(`must be answered by the Connect service, got ${answer.status} ${answer.location ?? ''}`)
    if (!target && proxied !== 'https://watch-connect.minekube.net' + new URL(url).pathname) fail(`asked ${proxied}`)
    return
  }
  const location = answer.location ? new URL(answer.location, url).href : undefined
  if (answer.status !== Number(status) || location !== to) return fail(`${answer.status} ${location ?? ''}, expected ${status} ${to ?? ''}`)
  if (!to || !to.startsWith('https://minekube.com/')) return
  const { hash } = new URL(to)
  const page = await ask(to.replace(/#.*$/, ''))
  if (page.status !== 200) fail(`goes to ${to}, which answers ${page.status} ${page.location ?? ''}`)
  else if (hash && !page.text().includes(`id="${hash.slice(1)}"`)) fail(`goes to ${to}, which has no such anchor`)
}

// one after the other without a server (the proxied request is read right after it); a server gets a few at a time
const queue = [...lines]
await Promise.all(Array.from({ length: target ? 8 : 1 }, async () => {
  for (let line; (line = queue.shift()); ) await check(line)
}))

if (errors.length) {
  console.error(errors.join('\n'))
  console.error(`\n${errors.length} of ${lines.length} old addresses are wrong.`)
  process.exitCode = 1
} else console.log(`All ${lines.length} old addresses answer as they should.`)
