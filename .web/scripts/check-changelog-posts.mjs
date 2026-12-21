// Fail-closed guard for the per-entry changelog pages: the built site must carry
// exactly one page per changelog entry at /changelog/post/<YYYY-MM-DD>-<slug>/,
// every slug must be unique, every page must be canonical, titled with its
// headline, link its release and link back to /changelog/, and /changelog.rss
// must carry one item per entry pointing at that same URL.
import assert from 'node:assert/strict'
import {existsSync, readFileSync, readdirSync} from 'node:fs'
import {join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {loadChangelog} from '../src/plugins/changelog-entries.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const dist = resolve(process.argv[2] ?? join(root, 'dist'))
const origin = 'https://connect.minekube.com'

const {batches, entries} = loadChangelog()
assert(entries.length > 0, 'changelog has no entries')

// Slugs are permanent: every entry URL must be unique and well formed.
const urls = entries.map((entry) => entry.url)
assert.equal(new Set(urls).size, entries.length, `duplicate changelog post URL among ${entries.length} entries`)
for (const entry of entries) {
  assert.match(entry.url, /^\/changelog\/post\/\d{4}-\d{2}-\d{2}-[a-z0-9-]+\/$/, `malformed entry URL ${entry.url}`)
  assert(entry.slug.length <= 70, `slug too long for ${entry.url}`)
}

const postDir = join(dist, 'changelog', 'post')
assert.ok(existsSync(postDir), `missing built directory ${postDir}`)
const dirs = readdirSync(postDir, {withFileTypes: true}).filter((d) => d.isDirectory()).map((d) => d.name).sort()
const expected = entries.map((entry) => entry.slugPath).sort()
assert.equal(dirs.length, entries.length, `${dirs.length} post pages for ${entries.length} changelog entries`)
assert.deepEqual(dirs, expected, 'post page directories do not match the changelog entries')

const decode = (html) => html
  .replace(/<[^>]+>/g, '')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'")
  .replace(/&#x2F;/g, '/')
  .replace(/\s+/g, ' ')
  .trim()

for (const entry of entries) {
  const file = join(postDir, entry.slugPath, 'index.html')
  assert.ok(existsSync(file), `${entry.url}: missing ${file}`)
  const html = readFileSync(file, 'utf8')
  assert.ok(
    html.includes(`<link rel="canonical" href="${origin}${entry.url}"`),
    `${entry.url}: canonical link does not point at ${entry.url}`,
  )
  const title = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)
  assert.ok(title, `${entry.url}: missing page title`)
  assert.equal(decode(title[1]), entry.headlineText, `${entry.url}: h1 does not match the headline`)
  const description = /<meta name="description" content="([^"]*)"/.exec(html)
  assert.ok(description && decode(description[1]).length > 20, `${entry.url}: missing meta description`)
  assert.ok(html.includes('href="/changelog/"'), `${entry.url}: missing link back to /changelog/`)
  for (const badge of entry.badges) {
    assert.ok(html.includes(`mk-badge-${badge.type}`) && decode(html).includes(badge.text), `${entry.url}: missing badge ${badge.text}`)
  }
  assert.ok(decode(html).includes(entry.dateLabel), `${entry.url}: missing entry date ${entry.dateLabel}`)
  for (const url of entry.releaseUrls) {
    assert.ok(html.includes(url), `${entry.url}: missing release link ${url}`)
  }
}

// The newest batch's pages must be present in full (covered above, asserted explicitly
// so a batch that fails to generate is named).
const newest = batches[0]
for (const entry of newest.entries) {
  assert.ok(existsSync(join(postDir, entry.slugPath, 'index.html')), `newest batch ${newest.file}: missing post page ${entry.url}`)
}

// /changelog/ links each entry headline to its post page.
const changelogPage = readFileSync(join(dist, 'changelog', 'index.html'), 'utf8')
for (const entry of entries) {
  assert.ok(changelogPage.includes(`href="${entry.url}"`), `/changelog/ does not link ${entry.url}`)
}

// /changelog.rss carries one item per entry, all pointing at the post pages.
const rss = readFileSync(join(dist, 'changelog.rss'), 'utf8')
const itemLinks = [...rss.matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>[\s\S]*?<\/item>/g)].map((m) => m[1])
assert.equal((rss.match(/<item>/g) ?? []).length, entries.length, `changelog.rss item count != ${entries.length} entries`)
for (const entry of entries) {
  const link = `${origin}${entry.url}`
  assert.ok(itemLinks.includes(link), `changelog.rss is missing an item for ${link}`)
}

// The sitemap carries the post pages with their trailing-slash URL.
const sitemapFiles = readdirSync(dist).filter((f) => /^sitemap-\d+\.xml$/.test(f))
assert(sitemapFiles.length > 0, 'no sitemap files in dist')
const sitemap = sitemapFiles.map((f) => readFileSync(join(dist, f), 'utf8')).join('\n')
for (const entry of entries) {
  assert.ok(sitemap.includes(`${origin}${entry.url}<`), `sitemap is missing ${origin}${entry.url}`)
}

console.log(`Changelog post pages passed: ${entries.length} entries, ${dirs.length} pages, ${itemLinks.length} RSS items.`)
