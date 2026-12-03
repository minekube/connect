import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { parseFrontmatter } from '@astrojs/markdown-remark'
import { XMLParser } from 'fast-xml-parser'
import { slug as githubSlug } from 'github-slugger'
import { buildAssetManifest } from 'miniflare'
import { parse } from 'parse5'
import { workerConfig } from '../worker.config.mjs'
import worker from '../worker.mjs'

const root = resolve(import.meta.dirname, '..')
const dist = resolve(process.argv[2] ?? join(root, 'dist'))
const content = join(root, 'src/content')
const origin = 'https://connect.minekube.com'
const read = (file) => readFileSync(file, 'utf8')
const errors = new Set()
const fail = (source, target, reason) => errors.add(`${source} -> ${target}: ${reason}`)
const internal = (url) => url.origin === origin || url.origin === 'http://connect.minekube.com'

// Miniflare applies the same .assetsignore patterns and reserved filenames as Wrangler.
const { assetsReverseMap } = await buildAssetManifest(dist)
const assets = new Set(Object.values(assetsReverseMap).map(({ filePath }) => '/' + filePath))
const redirects = new Map(
  read(join(dist, '_redirects'))
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => line.split(/\s+/).slice(0, 2)),
)
const dynamicRedirects = [...redirects]
  .filter(([path]) => /[*:]/.test(path))
  .map(([path, destination]) => [new URLPattern({ pathname: path }), destination])
const workerPaths = workerConfig('production').assets.run_worker_first.map(
  (pattern) => new RegExp('^' + pattern.split('*').map(RegExp.escape).join('.*') + '$'),
)

// ASSETS serves files with auto-trailing-slash HTML handling, without _redirects.
const ASSETS = {
  fetch(request) {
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
  },
}

function fileResponse(file) {
  return new Response(null, { headers: { 'x-asset-path': encodeURI(file) } })
}

function redirect(location) {
  return new Response(null, { status: 308, headers: { location } })
}

async function route(url) {
  const request = new Request(url, { method: 'HEAD' })
  if (workerPaths.some((pattern) => pattern.test(url.pathname))) {
    return worker.fetch(request, { ASSETS })
  }
  const destination = redirects.get(url.pathname)
  if (destination) return redirect(destination)
  for (const [pattern, template] of dynamicRedirects) {
    const match = pattern.exec(url)
    if (match) {
      const { groups } = match.pathname
      return redirect(template.replace(/:(\w+)/g, (_, key) => groups[key === 'splat' ? 0 : key]))
    }
  }
  return ASSETS.fetch(request)
}

const pages = new Map()
for (const file of assets) {
  if (!file.endsWith('.html')) continue
  const ids = new Set()
  const links = new Set()
  const base = new URL(file.replace(/\/index\.html$/, '/').replace(/\.html$/, ''), origin)
  function visit(node) {
    const attrs = Object.fromEntries((node.attrs ?? []).map(({ name, value }) => [name, value]))
    if (attrs.id) ids.add(attrs.id)
    for (const value of [attrs.href, attrs.src]) if (value !== undefined) links.add(value)
    if (attrs.srcset) {
      // A URL token may contain commas (notably data: URLs); descriptors end at the next comma.
      let candidates = attrs.srcset.trim()
      while (candidates) {
        const [url] = candidates.match(/^\S+/)
        links.add(url.replace(/,+$/, ''))
        candidates = candidates.slice(url.length)
        if (!url.endsWith(',')) candidates = candidates.replace(/^[^,]*/, '')
        candidates = candidates.replace(/^[,\s]+/, '')
      }
    }
    if (node.tagName === 'meta' && attrs.content) {
      const key = attrs.property ?? attrs.name ?? ''
      if (
        /^(?:https?:\/\/|\/)/i.test(attrs.content) ||
        /^(?:og:(?:url|(?:image|audio|video)(?::(?:secure_)?url)?)|twitter:(?:image(?::src)?|player(?::stream)?))$/i.test(
          key,
        )
      ) {
        links.add(attrs.content)
      }
    }
    node.childNodes?.forEach(visit)
  }
  visit(parse(read(join(dist, file))))
  pages.set(file, { ids, links, base })
}

async function checkLink(source, target, base, requirePage = false) {
  try {
    let url = new URL(target, base)
    const seen = new Set()
    while (internal(url)) {
      const path = url.pathname + url.search
      if (seen.has(path)) throw new Error(`redirect loop at ${path}`)
      if (seen.size >= 10) throw new Error(`too many redirects at ${path}`)
      seen.add(path)
      const response = await route(url)
      const location = response.headers.get('location')
      if (response.status >= 300 && response.status < 400 && location) {
        const next = new URL(location, url)
        if (!location.includes('#')) next.hash = url.hash
        url = next
        continue
      }
      const file = decodeURI(response.headers.get('x-asset-path') ?? '')
      if (!response.ok || (requirePage && !pages.has(file))) throw new Error(`missing ${path}`)
      if (
        url.hash &&
        pages.has(file) &&
        !pages.get(file).ids.has(decodeURIComponent(url.hash.slice(1)))
      ) {
        throw new Error(`missing anchor in ${file}`)
      }
      return file
    }
  } catch (error) {
    fail(source, target, error.message)
  }
}

for (const [file, { links, base }] of pages) {
  for (const target of links) await checkLink(file, target, base)
}
for (const path of read(join(import.meta.dirname, 'fixtures/vitepress-paths.txt')).split(/\r?\n/)) {
  if (path && !path.startsWith('#')) await checkLink('vitepress-paths.txt', path, origin, true)
}
// A dynamic rule needs a concrete incoming path to resolve its placeholders.
for (const path of redirects.keys()) {
  if (!/[*:]/.test(path)) await checkLink('_redirects', path, origin)
}

function pageId(path) {
  return path
    .replace(/\/index\.html$/, '/')
    .replace(/\.(md|html)$/, '')
    .replace(/\/$/, '')
}

const drafts = new Map()
const markdown = /\.mdx?$/
for (const entry of readdirSync(content, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !markdown.test(entry.name)) continue
  const file = join(entry.parentPath, entry.name)
  const path = relative(content, file)
  const { frontmatter } = parseFrontmatter(read(file))
  if (frontmatter.draft !== true) continue
  const slug =
    frontmatter.slug ??
    path
      .replace(/^[^/]+\//, '')
      .replace(markdown, '')
      .split('/')
      .map((segment) => githubSlug(segment))
      .join('/')
      .replace(/(^|\/)index$/, '')
  drafts.set(pageId('/' + slug.replace(/^\/+/, '')), `src/content/${path}`)
}

function checkDraft(source, path) {
  const draft = drafts.get(pageId(path))
  if (draft) fail(source, path, `publishes draft ${draft}`)
}
for (const path of assets) if (/\.(html|md)$/.test(path)) checkDraft('dist', path)

const xml = new XMLParser({ isArray: (name) => name === 'url' || name === 'sitemap' })
async function locations(file, entries, visit) {
  if (!entries?.length) throw new Error(`${file}: empty or missing sitemap entries`)
  for (const { loc } of entries) {
    const url = URL.parse(loc)
    const found = url && internal(url) && (await checkLink(file, loc, origin))
    if (found) await visit(found, decodeURIComponent(url.pathname))
    else fail(file, loc, 'missing local sitemap target')
  }
}
const index = '/sitemap-index.xml'
const { sitemapindex } = xml.parse(read(join(dist, index)))
await locations(index, sitemapindex?.sitemap, async (file) => {
  const { urlset } = xml.parse(read(join(dist, file)))
  await locations(file, urlset?.url, (_, path) => checkDraft(file, path))
})

for (const file of ['/llms.txt', '/llms-full.txt']) {
  for (const [target] of read(join(dist, file)).matchAll(
    /(?:https?:\/\/|(?<=\]\()\/)[^\s)<>`]*[^\s).,<>`]/g,
  )) {
    const url = URL.parse(target, origin)
    if (url && internal(url)) checkDraft(file, decodeURIComponent(url.pathname))
  }
}

if (errors.size) {
  console.error([...errors].join('\n'))
  process.exitCode = 1
} else console.log(`Link integrity passed for ${pages.size} HTML pages.`)
