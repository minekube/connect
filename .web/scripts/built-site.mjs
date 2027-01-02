// The built site (dist/) as Cloudflare answers it: worker.mjs in front of Static Assets, without a server. check-links.mjs and
// check-old-urls.mjs send their requests here.
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { buildAssetManifest } from 'miniflare'
import { isWorkerFirst } from '../worker.config.mjs'
import worker from '../worker.mjs'

export const dist = resolve(process.env.DIST ?? join(import.meta.dirname, '../dist'))

const { vars } = JSON.parse(readFileSync(join(dist, 'worker/wrangler.json'), 'utf8'))
/** Whether this build has Minekube Games (games-switch.mjs). */
export const games = vars.MINEKUBE_GAMES === 'on'

// Miniflare applies the same .assetsignore patterns and reserved filenames as Wrangler.
const { assetsReverseMap } = await buildAssetManifest(dist)
/** Every published file, as its path. */
export const assets = new Set(Object.values(assetsReverseMap).map(({ filePath }) => '/' + filePath))

// Static Assets with auto-trailing-slash HTML handling. The body is not needed, so the answer names the file instead.
const ASSETS = {
  fetch(request) {
    const response = find(request)
    // as in the Workers runtime, a request follows a redirect unless it says it doesn't
    const location = response.headers.get('location')
    return location && request.redirect !== 'manual' ? find(new Request(new URL(location, request.url))) : response
  },
}

function find(request) {
  const path = decodeURIComponent(new URL(request.url).pathname)
  if (assets.has(path)) return fileResponse(path)
  const clean = path.replace(/\/$/, '')
  if (path.endsWith('/') && assets.has(`${clean}/index.html`)) {
    return fileResponse(`${clean}/index.html`)
  }
  if (clean.endsWith('/index') && assets.has(`${clean}.html`)) return redirect(clean.slice(0, -5))
  if (assets.has(`${clean}.html`)) {
    return path === clean ? fileResponse(`${clean}.html`) : redirect(clean)
  }
  if (assets.has(`${clean}/index.html`)) return redirect(`${clean}/`)
  return new Response(null, { status: 404 })
}

function fileResponse(file) {
  return new Response(null, { headers: { 'x-asset-path': encodeURI(file) } })
}

function redirect(location) {
  return new Response(null, { status: 307, headers: { location } })
}

// The checks ask nobody: to them the list of servers is empty.
const SERVERS_API = 'data:application/json,{"servers":[]}'

/** The answer to a request for `url` in a stage of the move (worker.config.mjs); a file's path is in its x-asset-path header. */
export async function route(url, stage = 'redirect') {
  const request = new Request(url, { method: 'HEAD', redirect: 'manual' })
  return isWorkerFirst(new URL(url).pathname) ? worker.fetch(request, { ...vars, SERVERS_API, ASSETS, OLD_HOSTS: stage }) : ASSETS.fetch(request)
}
