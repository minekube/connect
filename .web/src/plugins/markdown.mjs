// Markdown features carried over from the VitePress site.
import fs from 'node:fs'
import path from 'node:path'
import {forGames} from '../../games-switch.mjs'
import {currentHref} from '../../moved.mjs'
import {icon} from '../icons'
import {loadChangelog} from './changelog-entries.mjs'
import {benchmarkMarkdown, memoryFigure, numberRe, oneNumber} from './benchmark.mjs'

const includeRe = /^<!--\s*@include:\s*(.+?)\s*-->$/
const benchmarkRe = /^<!--\s*@benchmark:\s*(.+?)\s*-->$/
const memoryRe = /^<!--\s*@memory:\s*(.+?)\s*-->$/

/** Reads an included markdown file without its frontmatter, expanding nested includes. */
// the build always runs from the .web folder (Astro project root)
const docsRoot = path.resolve(process.cwd(), 'src/content/docs')
// copies of files of the Gate repository under their paths there, made by scripts/sync-gate.ts
const gateRoot = path.resolve(process.cwd(), 'src/gate-files')

function resolveInclude(fromFile, rel) {
  const gate = rel.startsWith('@gate/')
  const root = gate ? gateRoot : docsRoot
  const file = gate ? path.resolve(gateRoot, rel.slice('@gate/'.length)) : path.resolve(path.dirname(fromFile), rel)
  // Includes may only pull in files from these two folders.
  if (path.relative(root, file).startsWith('..') || path.isAbsolute(path.relative(root, file))) {
    throw new Error(`@include outside ${path.relative(process.cwd(), root)}: ${rel} (from ${fromFile})`)
  }
  return file
}

export function readInclude(fromFile, rel) {
  const file = resolveInclude(fromFile, rel)
  const src = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
  // only Markdown has frontmatter; in other files (YAML) such lines belong to the file
  if (!/\.mdx?$/.test(file)) return {file, src: src.trimEnd()}
  return {file, src: namedAnchors(forGames(src).replace(/^---\n[\s\S]*?\n---\n/, ''))}
}

/** The API definition that is generated in the Gate repository marks its places with `<a name="x"></a>`. */
const namedAnchors = (src) => src.replace(/<a name="([^"]+)"(?:><\/a>| \/>)/g, '<a id="$1"></a>')

/** Text-level include expansion, used by the plain-markdown (.md / llms) routes. */
export function expandIncludes(src, fromFile) {
  return src.replace(/^<!--\s*@include:\s*(.+?)\s*-->$/gm, (_, rel) => {
    const inc = readInclude(fromFile, rel)
    return expandIncludes(inc.src, inc.file)
  }).replace(/^<!--\s*@benchmark:\s*(.+?)\s*-->$/gm, (_, rel) => benchmarkMarkdown(resolveInclude(fromFile, rel), {withChart: false}))
    // a picture only, its numbers stand in the text next to it
    .replace(/^<!--\s*@memory:.*?-->\n*/gm, '')
    .replace(numberRe, (_, rel, ...which) => oneNumber(resolveInclude(fromFile, rel), ...which.slice(0, 3)))
}

/**
 * `<!--@include: ./file.md-->` splices another markdown file in place, `<!--@benchmark: ./file.json-->` the
 * numbers of a results file, `<!--@memory: ./file.json-->` only the picture of its memory, `<!--@number: ./file.json metric system-->` one of them in a sentence (benchmark.mjs), and
 * an include inside a code block puts the content of that file there, and `@gate/` at its start stands for the files
 * of the Gate repository (src/gate-files), and
 * `:::code-group` / `:::details[Title]` containers render as tabs / <details>, and
 * `:::agent-prompt[Title]` renders its text fence as a prompt with a Copy button, and
 * `<svg data-icon="name" ...></svg>` gets the drawing of that icon from src/icons.ts.
 */
export function remarkCompat() {
  const processor = this
  return (tree, vfile) => {
    expand(tree, vfile.path)
    vitepressHeadingIds(tree)
    arrows(tree)
    changelogEntryLinks(tree, vfile.path)
    const docsDir = (() => {
      const f = String(vfile.path || '').replace(/\\/g, '/')
      const i = f.indexOf('/src/content/docs/')
      return i === -1 ? null : path.posix.dirname(f.slice(i + '/src/content/docs'.length))
    })()
    pageLinks(tree)
    movedLinks(tree)

    // Links to a page that moved, and to the site's old origin, go to the page's address today (moved.mjs): text that
    // another repository or a bot writes may still use the old ones.
    function movedLinks(node) {
      if (node.type === 'link' || node.type === 'definition') node.url = currentHref(node.url)
      else if (node.type === 'html') node.value = node.value.replace(/(?<=\shref=")[^"]+/g, currentHref)
      node.children?.forEach(movedLinks)
    }

    // Relative links to another doc's file (`gate.md`, `plugin.md#x`) point at its page as an absolute path,
    // not at the raw .md download.
    function pageLinks(node) {
      if ((node.type === 'link' || node.type === 'definition') && !/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(node.url) && /\.mdx?(#|$)/.test(node.url)) {
        const [file, hash] = node.url.split('#')
        let target = file.startsWith('/') || !docsDir ? file : path.posix.join(docsDir, file)
        target = target.replace(/\.mdx?$/, '')
        target = /(^|\/)index$/.test(target) ? target.replace(/index$/, '') : target
        node.url = target + (hash ? '#' + hash : '')
      }
      node.children?.forEach(pageLinks)
    }

    // Prose "->" / "<->" as real arrows and the one VitePress emoji code we use (Inter's ligature isn't in the Fontsource build); code stays literal.
    function arrows(node) {
      if (node.type === 'text') node.value = node.value.replace(/<->/g, '↔').replace(/(^|[^-<])->/g, '$1→').replace(/:point_up_2:/g, '👆')
      else node.children?.forEach(arrows)
    }

    function expand(node, fromFile) {
      if (!node.children) return
      for (let i = 0; i < node.children.length; i++) {
        const child = node.children[i]
        const m = child.type === 'html' && child.value.trim().match(includeRe)
        if (m) {
          const inc = readInclude(fromFile, m[1])
          const sub = processor.parse(inc.src)
          expand(sub, inc.file)
          node.children.splice(i, 1, ...sub.children)
          i += sub.children.length - 1
          continue
        }
        const benchmark = child.type === 'html' && child.value.trim().match(benchmarkRe)
        if (benchmark) {
          const sub = processor.parse(benchmarkMarkdown(resolveInclude(fromFile, benchmark[1]), {withChart: true}))
          expand(sub, fromFile)
          node.children.splice(i, 1, ...sub.children)
          i += sub.children.length - 1
          continue
        }
        const memory = child.type === 'html' && child.value.trim().match(memoryRe)
        if (memory) {
          child.value = memoryFigure(resolveInclude(fromFile, memory[1]))
          continue
        }
        const [one] = child.type === 'html' ? child.value.matchAll(numberRe) : []
        if (one) {
          node.children[i] = {type: 'text', value: oneNumber(resolveInclude(fromFile, one[1]), ...one.slice(2, 5))}
          continue
        }
        if (child.type === 'code' && /^<!--\s*@include:/m.test(child.value)) {
          child.value = child.value.replace(/^<!--\s*@include:\s*(.+?)\s*-->$/gm, (_, rel) => readInclude(fromFile, rel).src)
          // whole files scroll to the side: a favicon in a config would else wrap into hundreds of lines
          child.meta = `${child.meta ?? ''} wrap=false`.trim()
        }
        if (child.type === 'html') child.value = iconHtml(badgeHtml(child.value))
        if (child.type === 'containerDirective' && child.name === 'code-group') codeGroup(child)
        else if (child.type === 'containerDirective' && child.name === 'details') details(child)
        else if (child.type === 'containerDirective' && child.name === 'agent-prompt') agentPrompt(child)
        expand(child, fromFile)
      }
    }
  }
}

/** Visible text of an mdast subtree. */
function nodeText(node) {
  return (node.value ?? '') + (node.children ?? []).map(nodeText).join('')
}

/** Links inside a headline would nest inside the permalink anchor; keep their text only. */
function withoutLinks(nodes) {
  return nodes.flatMap((node) => {
    if (node.type === 'link') return withoutLinks(node.children ?? [])
    if (!node.children) return [node]
    return [{...node, children: withoutLinks(node.children)}]
  })
}

/**
 * On /changelog/, make every entry headline a permalink to its post page
 * (/changelog/post/<date>-<slug>/). Entries are paired with the source files in
 * order and the count must match, so a lost or extra entry fails the build.
 */
function changelogEntryLinks(tree, file) {
  if (!/\/changelog\/index\.md$/.test(String(file ?? '').replace(/\\/g, '/'))) return
  const {entries} = loadChangelog()
  let currentDate = null
  let index = 0
  for (const node of tree.children ?? []) {
    if (node.type === 'heading' && node.depth === 2) {
      currentDate = nodeText(node).trim()
      continue
    }
    if (node.type !== 'list') continue
    for (const item of node.children ?? []) {
      const entry = entries[index]
      if (!entry) throw new Error('changelog: the changelog page has more entries than the source files')
      if (currentDate !== entry.dateLabel) {
        throw new Error(`changelog: page date "${currentDate}" does not match ${entry.file}:${entry.lineNumber} (${entry.dateLabel})`)
      }
      if (item.type !== 'listItem') throw new Error(`changelog: ${entry.file}:${entry.lineNumber}: entry is not a list item`)
      // A single-item loose list wraps the inline content in a paragraph; a tight list does not.
      const container = item.children?.length === 1 && item.children[0].type === 'paragraph' ? item.children[0] : item
      const title = (container.children ?? []).find((child) => child.type === 'strong')
      if (!title) throw new Error(`changelog: ${entry.file}:${entry.lineNumber}: entry has no **headline** (${container.type}: ${(container.children ?? []).map((c) => c.type).join(',')})`)
      title.children = [{
        type: 'link',
        url: entry.url,
        data: {hProperties: {class: 'changelog-entry-title-link'}},
        children: withoutLinks(title.children ?? []),
      }]
      index += 1
    }
  }
  if (index !== entries.length) {
    throw new Error(`changelog: the changelog page has ${index} entries, the source files have ${entries.length}`)
  }
}

let groupId = 0

function codeGroup(node) {
  const id = `cg-${++groupId}`
  const codes = node.children.filter(c => c.type === 'code')
  const labels = codes.map((c, i) => {
    const t = c.meta?.match(/title="([^"]*)"/)
    if (t) c.meta = c.meta.replace(t[0], '').trim()
    // the tab already names the file, so the block gets no extra terminal or editor frame
    c.meta = `${c.meta ?? ''} frame="none"`.trim()
    return t ? t[1] : c.lang || `Tab ${i + 1}`
  })
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
  node.data = {hName: 'div', hProperties: {className: ['code-group'], 'data-code-group': id}}
  // tabs named after a platform show that platform's logo
  const logo = l => [[/bungee/i, '/images/logos/spigot-96.webp'], [/velocity/i, '/images/logos/velocity-96.webp'], [/paper|spigot|bukkit/i, '/images/logos/paper-96.webp'], [/gate/i, '/images/logos/minekube-96.webp']]
    .find(([re]) => re.test(l))?.[1]
  const ico = l => (logo(l) ? `<img src="${logo(l)}" alt="" width="16" height="16" />` : '')
  node.children = [
    {
      type: 'html',
      value: `<div class="code-group-tabs" role="tablist">${labels.map((l, i) =>
        `<button type="button" role="tab" id="${id}-tab-${i}" aria-controls="${id}-panel-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-tab="${i}">${ico(l)}${esc(l)}</button>`).join('')}</div>`,
    },
    ...codes.map((c, i) => ({
      type: 'codeGroupPanel',
      data: {hName: 'div', hProperties: {className: ['code-group-panel'], role: 'tabpanel', id: `${id}-panel-${i}`, 'aria-labelledby': `${id}-tab-${i}`, hidden: i !== 0, 'data-panel': i}},
      children: [c],
    })),
  ]
}

function details(node) {
  const label = node.children[0]?.data?.directiveLabel ? node.children.shift() : null
  node.data = {hName: 'details', hProperties: {className: ['details-block']}}
  node.children.unshift({
    type: 'detailsSummary',
    data: {hName: 'summary'},
    children: label ? label.children : [{type: 'text', value: 'Details'}],
  })
}

/** `<svg data-icon="users" ...></svg>` (or `<svg data-icon="users" ... />`) raw HTML -> the same svg with the icon's
 * drawing inside. scripts/check-llms.mjs fails the build output if any data-icon survives (in .mdx, for example). */
export function iconHtml(html) {
  return html.replace(/<svg([^>]*?) data-icon="([\w-]+)"([^>]*?)\s*(?:\/>|><\/svg>)/g, (_, before, name, after) => `<svg${before}${after}>${icon(name)}</svg>`)
}

/** `<Badge type="tip">Text</Badge>` raw HTML (open and close tags arrive as separate nodes) -> styled span. */
export function badgeHtml(html) {
  return html
    .replace(/<Badge(?:\s+type="(\w+)")?\s*>/g, (_, t) => `<span class="mk-badge mk-badge-${t || 'tip'}">`)
    .replace(/<\/Badge>/g, '</span>')
}

// VitePress heading slugs (@mdit-vue/shared slugify), so every existing
// /page#anchor link keeps working. Astro keeps ids that are already set.
const rSpecial = /[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g
export const vitepressSlug = (s) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[\u0000-\u001f]/g, '')
  .replace(rSpecial, '-').replace(/-{2,}/g, '-').replace(/^-+|-+$/g, '').replace(/^(\d)/, '_$1').toLowerCase()

/** Sets heading ids in mdast, ahead of the rehype slugger Starlight runs. */
function vitepressHeadingIds(tree) {
  const seen = new Map()
  // VitePress slugged text and inline code, never inline HTML (badges).
  const text = (n) => n.type === 'text' || n.type === 'inlineCode' ? n.value : n.type === 'html' ? '' : (n.children ?? []).map(text).join('')
  ;(function visit(n) {
    if (n.type === 'heading') {
      const base = vitepressSlug(text(n).trim())
      const count = seen.get(base) ?? 0
      seen.set(base, count + 1)
      n.data = {...n.data, hProperties: {...n.data?.hProperties, id: count ? `${base}-${count}` : base}}
    }
    n.children?.forEach(visit)
  })(tree)
}

let promptId = 0

// A prompt to paste into a coding agent, after the Akua dashboard prompt: a window titled with what the prompt
// does, the prompt text collapsed to a few lines with a fade, a "Show all"/"Less" toggle and a "Copy prompt" button,
// then the optional note under the window. The script in astro.config.mjs listens on the document, so it needs no
// per-page setup and keeps working across page navigations.
const chevronSvg = '<svg class="ap-chev" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>'
const copySvg = `<svg class="ap-ico ap-ico-copy" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${icon('copy')}</svg>`
const doneSvg = '<svg class="ap-ico ap-ico-done" viewBox="0 0 16 16" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6.75" pathLength="1"/><path d="m5.25 8.25 1.9 1.9 3.6-3.9" pathLength="1"/></svg>'

function agentPrompt(node) {
  const id = `ap-${++promptId}`
  const label = node.children[0]?.data?.directiveLabel ? node.children.shift() : null
  const text = n => (n.value ?? '') + (n.children ?? []).map(text).join('')
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const code = node.children.find(c => c.type === 'code')
  if (!code) throw new Error(':::agent-prompt needs a fenced block with the prompt text')
  const note = node.children.filter(c => c !== code)
  node.data = {hName: 'figure', hProperties: {className: ['agent-prompt', 'not-content'], 'aria-labelledby': `${id}-title`}}
  node.children = [
    {
      type: 'html',
      value:
        `<div class="ap-window"><div class="ap-bar"><span class="ap-lights" aria-hidden="true"><i></i><i></i><i></i></span>` +
        `<span class="ap-title" id="${id}-title">${esc(label ? text(label) : 'Give this to your coding agent')}</span></div>` +
        `<div class="ap-body"><pre class="ap-text" id="${id}-text" tabindex="0" aria-label="Prompt text"><code>${esc(code.value)}</code></pre>` +
        `<div class="ap-tools"><button type="button" class="ap-more" data-agent-prompt-more aria-expanded="false" aria-controls="${id}-text">` +
        `<span class="ap-show">Show all</span><span class="ap-less">Less</span>${chevronSvg}</button>` +
        `<button type="button" class="ap-copy" data-agent-prompt-copy aria-describedby="${id}-title">` +
        `${copySvg}${doneSvg}<span class="ap-label">Copy prompt</span><span class="ap-done">Copied</span></button></div></div></div>`,
    },
    ...(note.length ? [{type: 'agentPromptNote', data: {hName: 'div', hProperties: {className: ['ap-note']}}, children: note}] : []),
    {type: 'html', value: '<span class="ap-status sr-only" role="status" aria-live="polite"></span>'},
  ]
}
