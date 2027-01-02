import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { parseFrontmatter } from '@astrojs/markdown-remark'
import { XMLParser } from 'fast-xml-parser'
import { slug as githubSlug } from 'github-slugger'
import { parse } from 'parse5'
import { siteOrigin as origin } from '../moved.mjs'
import { assets, dist, route } from './built-site.mjs'

const root = resolve(import.meta.dirname, '..')
const content = join(root, 'src/content')
const read = (file) => readFileSync(file, 'utf8')
const errors = new Set()
const fail = (source, target, reason) => errors.add(`${source} -> ${target}: ${reason}`)
const internal = (url) => url.origin === origin || url.origin === 'https://connect.minekube.com'

// search results show the title, so each page has one of its own
const titles = new Map()
const pages = new Map()
for (const file of assets) {
  if (!file.endsWith('.html')) continue
  // no pages of their own: the Worker answers with them for the servers (servers/worker.mjs, scripts/servers.test.mjs)
  if (['/servers/server.html', '/servers/offline.html'].includes(file)) continue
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
    if (node.tagName === 'title' && node.parentNode.tagName === 'head') {
      const title = node.childNodes.map(({ value }) => value).join('')
      if (titles.has(title)) fail(file, title, `is the title of ${titles.get(title)} too`)
      titles.set(title, file)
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
