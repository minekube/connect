// The changelog source files are the single source of truth for entries: the
// /changelog/ page, one post page per entry (/changelog/post/<date>-<slug>/),
// /changelog.rss and scripts/check-changelog-posts.mjs all derive from here.
//
// An entry is one source line in a dated batch file:
//   - <Badge type="tip">Gate</Badge> <Badge type="caution">Upgrade</Badge> **Headline.** body ...
// grouped under `## <Month D, YYYY>` headings. Its permalink is defined by the
// headline text (see .web/AGENTS.md): the date and the kebab-case headline are
// permanent URL parts, so renaming a headline moves its page and needs a 301 in
// worker.mjs. Same-day slug collisions get a deterministic -2, -3 suffix.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

export const SLUG_MAX = 60
export const POST_PREFIX = '/changelog/post/'

// The build always runs from the .web folder (see markdown.mjs). import.meta.url
// cannot be used: Astro bundles this module into dist/.prerender, where a relative
// path would point at the built tree instead of the source.
const cwdDocs = path.resolve(process.cwd(), 'src/content/docs')
const docsDir = fs.existsSync(path.join(cwdDocs, 'changelog'))
  ? cwdDocs
  : fileURLToPath(new URL('../content/docs', import.meta.url))
const changelogDir = path.join(docsDir, 'changelog')

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

/** `December 3, 2026` -> 2026-12-03. Throws on anything that is not a real date. */
export function isoDateFromLabel(label) {
  const match = /^([A-Z][a-z]+) (\d{1,2}), (\d{4})$/.exec(label.trim())
  if (!match) throw new Error(`changelog: unexpected date heading "${label}"`)
  const month = MONTHS.indexOf(match[1])
  const day = Number(match[2])
  const year = Number(match[3])
  if (month === -1) throw new Error(`changelog: unknown month in heading "${label}"`)
  const date = new Date(Date.UTC(year, month, day))
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month || date.getUTCDate() !== day) {
    throw new Error(`changelog: invalid date heading "${label}"`)
  }
  return date.toISOString().slice(0, 10)
}

const ENTITIES = {amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", '#x27': "'", nbsp: ' '}

/** Visible text of an inline markdown fragment (links keep their text, code loses its ticks). */
export function markdownToText(markdown) {
  return markdown
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(^|[^\w*])\*([^*\n]+)\*/g, '$1$2')
    .replace(/&(amp|lt|gt|quot|#39|#x27|nbsp);/g, (_, name) => ENTITIES[name])
    .replace(/\s+/g, ' ')
    .trim()
}

/** Deterministic kebab-case of the headline text, capped at a word boundary. */
export function slugifyHeadline(headlineMarkdown) {
  const words = markdownToText(headlineMarkdown)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .split('-')
    .filter(Boolean)
  if (!words.length) return 'entry'
  let slug = ''
  for (const word of words) {
    const next = slug ? `${slug}-${word}` : word
    if (next.length > SLUG_MAX) break
    slug = next
  }
  return slug || words[0].slice(0, SLUG_MAX)
}

function frontmatter(src) {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(src)
  if (!match) throw new Error('changelog: batch file has no frontmatter')
  const read = (key) => {
    const line = new RegExp(`^${key}:\\s*(.*)$`, 'm').exec(match[1])
    if (!line) return undefined
    let value = line[1].trim()
    if ((value.startsWith("'") && value.endsWith("'")) || (value.startsWith('"') && value.endsWith('"'))) {
      value = value.slice(1, -1)
    }
    return value
  }
  return {title: read('title'), description: read('description'), date: read('date')}
}

function parseEntryLine(line, file, lineNumber) {
  const match = /^-\s+((?:<Badge\b[^>]*>[^<]*<\/Badge>\s*)*)\*\*([\s\S]+?)\*\*([\s\S]*)$/.exec(line)
  if (!match) throw new Error(`${file}:${lineNumber}: changelog entry is not one badge-led line with a **headline**`)
  const badges = [...match[1].matchAll(/<Badge\s+type="([\w-]+)"\s*>([^<]*)<\/Badge>/g)]
    .map(([, type, text]) => ({type, text: text.trim()}))
  if (!badges.length) throw new Error(`${file}:${lineNumber}: changelog entry has no product badge`)
  const headlineMarkdown = match[2].trim()
  const bodyMarkdown = match[3].trim()
  return {badges, headlineMarkdown, bodyMarkdown}
}

const descriptionSource = (entry) => {
  const body = entry.bodyText
  return body.length >= 80 ? body : `${entry.headlineText} ${body}`.trim()
}
const excerpt = (text, limit = 155) => {
  if (text.length <= limit) return text
  const cut = text.slice(0, limit - 1)
  const boundary = cut.lastIndexOf(' ')
  return `${(boundary > limit * 0.6 ? cut.slice(0, boundary) : cut).replace(/[,;:.\s]+$/, '')}…`
}

function parseBatch(file) {
  const src = fs.readFileSync(path.join(changelogDir, file), 'utf8').replace(/\r\n/g, '\n')
  const meta = frontmatter(src)
  if (!meta.date || !/^\d{4}-\d{2}-\d{2}$/.test(meta.date)) {
    throw new Error(`changelog: ${file} frontmatter date must be YYYY-MM-DD`)
  }
  const batchTitle = (meta.title ?? '').replace(/^Changelog:\s*/, '')
  const entries = []
  let dateLabel = null
  const lines = src.split('\n')
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]
    const heading = /^## (.+)$/.exec(line)
    if (heading) {
      dateLabel = heading[1].trim()
      continue
    }
    if (!line.startsWith('- <Badge')) continue
    if (!dateLabel) throw new Error(`changelog: ${file}:${i + 1}: entry before any date heading`)
    const parsed = parseEntryLine(line, file, i + 1)
    entries.push({
      file,
      lineNumber: i + 1,
      batchTitle,
      batchDescription: meta.description ?? '',
      batchDate: meta.date,
      dateLabel,
      dateISO: isoDateFromLabel(dateLabel),
      ...parsed,
    })
  }
  return {file, title: batchTitle, description: meta.description ?? '', date: meta.date, entries}
}

let cache

/** All published changelog entries in page order (newest batch first), with permanent links. */
export function loadChangelog() {
  if (cache) return cache
  const index = fs.readFileSync(path.join(changelogDir, 'index.md'), 'utf8')
  const includes = [...index.matchAll(/<!--@include:\s*\.\/(20[\w-]+\.md)\s*-->/g)].map((m) => m[1])
  if (!includes.length) throw new Error('changelog: index.md includes no dated batch files')
  const onDisk = fs.readdirSync(changelogDir).filter((f) => /^20\d\d-\d\d-\d\d\.md$/.test(f))
  const unlinked = onDisk.filter((f) => !includes.includes(f))
  if (unlinked.length) {
    throw new Error(`changelog: batch file(s) not included in index.md: ${unlinked.join(', ')}`)
  }
  const batches = includes.map(parseBatch)
  const entries = []
  const used = new Set()
  for (const batch of batches) {
    for (const entry of batch.entries) {
      entry.headlineText = markdownToText(entry.headlineMarkdown)
      entry.bodyText = markdownToText(entry.bodyMarkdown)
      const base = slugifyHeadline(entry.headlineMarkdown)
      let slug = base
      let suffix = 1
      while (used.has(`${entry.dateISO}-${slug}`)) {
        suffix += 1
        slug = `${base}-${suffix}`
      }
      used.add(`${entry.dateISO}-${slug}`)
      entry.slug = slug
      entry.slugPath = `${entry.dateISO}-${slug}`
      entry.url = `${POST_PREFIX}${entry.slugPath}/`
      entry.date = new Date(`${entry.dateISO}T00:00:00Z`)
      entry.metaDescription = excerpt(descriptionSource(entry))
      entry.summaryText = excerpt(descriptionSource(entry), 280)
      entry.releaseUrls = [...new Set(
        `${entry.headlineMarkdown} ${entry.bodyMarkdown}`
          .match(/https:\/\/github\.com\/minekube\/[A-Za-z0-9_.-]+\/releases\/tag\/[^\s)\]]+/g) ?? [],
      )]
      entry.source = `- ${entry.badges.map((b) => `<Badge type="${b.type}">${b.text}</Badge>`).join(' ')} **${entry.headlineMarkdown}**${entry.bodyMarkdown ? ` ${entry.bodyMarkdown}` : ''}`
      entries.push(entry)
    }
  }
  if (new Set(entries.map((e) => e.url)).size !== entries.length) {
    throw new Error('changelog: duplicate changelog post slug (permanent URLs must be unique)')
  }
  cache = {batches, entries}
  return cache
}

export function changelogEntries() {
  return loadChangelog().entries
}
