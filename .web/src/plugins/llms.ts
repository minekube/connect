import {getCollection, type CollectionEntry} from 'astro:content'
import path from 'node:path'
import {expandIncludes} from './markdown.mjs'
import {gamesLandingMarkdown, heroFlowLabel} from '../games-landing'
import {connector} from '../connector'
import {gate} from '../gate'
import {landing as gateLanding} from '../gate-landing'
import {geyserite} from '../geyserite'
import {landing as geyseriteLanding} from '../geyserite-landing'
import {vivianite} from '../vivianite'
import {landing as vivianiteLanding} from '../vivianite-landing'
import {landingMarkdown} from '../product-landing'
import {agentLabel} from '../scenes/agent'
import {replayLabel} from '../scenes/replay'
import {routeLabel} from '../scenes/route'
import {swapLabel} from '../scenes/swap'
import {directoryListing} from '../sidebars'
import {directoryMarkdown} from '../directory'
import {currentHref, siteOrigin as site} from '../../moved.mjs'

export {site}

/** The id of a feed item: its address on the site's first host, so that no reader of a feed gets the old items again. */
export const feedId = (path: string) => `<guid isPermaLink="false">https://connect.minekube.com${path}</guid>`

// A scene on a page is a short film; its Markdown twin says in words what it shows.
const sceneLabels: Record<string, string> = {SwapScene: swapLabel, ReplayScene: replayLabel, AgentScene: agentLabel, RouteScene: routeLabel}

// Same exclusions as the old vitepress-plugin-llms config: dated changelog
// partials, and placeholder or duplicate pages (include fragments are _-prefixed,
// so they are no pages at all). MDX pages that
// are only components (the home pages, plans, team, blog index) carry no prose.
const ignore = [/^design\//, /^changelog\/20/, /^changelog\/post\//, /^connect\/downloads$/, /^gate\/(extensions|feedback)$/, /^(index|connect|plans|team|blog|404)$/]

export async function llmsPages() {
  const docs = await getCollection('docs')
  return docs.filter((e) => !e.data.draft && e.id !== '' && !ignore.some((r) => r.test(e.id)))
    .sort((a, b) => a.id.localeCompare(b.id))
}

/** Whether a page has a generated .md route (same rule as llmsPages). */
export const isLlmsPage = (id: string) => id !== '' && !ignore.some((r) => r.test(id))

export const mdPath = (id: string) => `/${id}.md`

const stripTags = (s: string) => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim()

/** The site's HTML blocks in content (diagrams, download cards, setup cards) as plain Markdown. */
function flattenHtml(src: string) {
  return src
    // an address kept on one line is plain inline code in Markdown
    .replace(/<code class="mk-nowrap">([^<]+)<\/code>/g, "`$1`")
    // a badge written as its span (MDX pages)
    .replace(/<span class="mk-badge[^"]*">([^<]+)<\/span>/g, '**$1**')
    // the download picker: one link per platform
    .replace(/<div class="not-content mk-qs-dl"><ConnectorDownload ([^>]*)\/><\/div>/g, (_, props: string) => {
      const {platforms, releaseUrl} = props.includes('product={geyserite}') ? geyserite : props.includes('product={vivianite}') ? vivianite : connector
      return platforms.map((p) => p.file ? `- [${p.name}: ${p.file}](${releaseUrl}/${p.file})` : `- [${p.name}: ${p.action!.text}](${p.action!.href.replace(/^\//, `${site}/`)})`).join('\n')
    })
    // download buttons in a row: a list of links
    .replace(/<div class="mk-dl-bar[^"]*">\n([\s\S]*?)\n<\/div>/g, (_, buttons: string) =>
      [...buttons.matchAll(/<a [^>]*href="([^"]+)"[^>]*>[\s\S]*?<strong>([^<]+)<\/strong>/g)].map((m) => `- [${m[2]}](${m[1]})`).join('\n'))
    // architecture diagrams: their description
    .replace(/<div class="mk-arch-wrap[^"]*">[\s\S]*?aria-label="([^"]+)"[\s\S]*?\n<\/div>\n<\/div>/g, (_, label: string) => `> Diagram: ${label.replace(/’/g, "'")}`)
    // timelines: one list item per dated stop
    .replace(/<ol class="mk-timeline[^"]*"[^>]*aria-label="([^"]+)"[^>]*>\n([\s\S]*?)\n<\/ol>/g, (_, label: string, stops: string) =>
      `> Timeline: ${label}\n\n` + [...stops.matchAll(/<time[^>]*>([^<]+)<\/time><strong>([\s\S]*?)<\/strong><span class="t-note">([\s\S]*?)<\/span>/g)]
        .map((m) => `- ${m[1]}: ${stripTags(m[2])}. ${stripTags(m[3])}`.replace(/[“”]/g, '"').replace(/’/g, "'")).join('\n'))
    // download rows: a list of links
    .replace(/<div class="mk-dl-rows[^"]*">\n([\s\S]*?)\n<\/div>/g, (_, rows: string) =>
      [...rows.matchAll(/<span class="t"><strong>([^<]+)<\/strong><small>([\s\S]*?)<\/small><\/span><a [^>]*href="([^"]+)"/g)].map((m) => `- [${m[1]}: ${stripTags(m[2])}](${m[3]})`).join('\n'))
    // setup cards: a heading per setup with its answers as a list
    .replace(/<div class="mk-setups[^"]*">\n([\s\S]*?)\n<\/div>/g, (_, cards: string) =>
      [...cards.matchAll(/<p class="mk-setup-title">([\s\S]*?)<\/p><dl>([\s\S]*?)<\/dl>/g)].map((m) =>
        `**${stripTags(m[1])}**\n\n` + [...m[2].matchAll(/<dt>([\s\S]*?)<\/dt><dd>([\s\S]*?)<\/dd>/g)].map((d) => `- ${stripTags(d[1])}: ${stripTags(d[2])}`).join('\n')).join('\n\n'))
    // cards: one list item each, with the points of the card under it
    .replace(/<div class="mk-cards[^"]*">\n([\s\S]*?)\n<\/div>/g, (_, cards: string) =>
      [...cards.matchAll(/^<(a|div)(?: href="([^"]+)"[^>]*)?>([\s\S]*?)<\/\1>$/gm)].map(([, , href, card]) => {
        const title = stripTags(card.match(/<strong>([\s\S]*?)<\/strong>/)![1])
        const text = [card.match(/<span>([\s\S]*?)<\/span>/)?.[1], card.match(/<em class="c-tag">([\s\S]*?)<\/em>/)?.[1].replace(/^(.*)$/, '($1)')].filter(Boolean).map((s) => stripTags(s!)).join(' ')
        return [`- **${href ? `[${title}](${href})` : title}${text ? ':' : ''}**${text ? ` ${text}` : ''}`, ...[...card.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => `  - ${stripTags(m[1])}`)].join('\n')
      }).join('\n'))
    // the Games picture and the call-to-action buttons
    .replace(/^<div class="mk-stage not-content"><GamesStage \/><\/div>$/gm, `> Diagram: ${heroFlowLabel}`)
    // a button that says a word out loud
    .replace(/^<div class="mk-say[^"]*">.*<\/div>$/gm, '')
    .replace(/^<(\w+Scene)\b[^>]*\/>$/gm, (line, name: string) => (sceneLabels[name] ? `> Scene: ${sceneLabels[name]}` : line))
    .replace(/<div class="mk-ctas">([\s\S]*?)<\/div>/g, (_, links: string) =>
      [...links.matchAll(/<LinkButton href="([^"]+)"[^>]*>([^<]+)<\/LinkButton>/g)].map((m) => `[${m[2]}](${m[1]})`).join(' · '))
    // layout wrappers around plain markdown keep only their content
    .replace(/<div class="mk-levels[^"]*">\n([\s\S]*?)\n<\/div>/g, '$1')
    .replace(/<p class="mk-legal">([\s\S]*?)<\/p>/g, '$1')
    // inline images in lists (location flags) carry no information
    .replace(/<img [^>]*\/?>\s*/g, '')
}

/** A docs section's pages, as the DirectoryListing component shows them: a link list from the sidebar. */
const listing = (of: string) => (directoryListing(of) ?? []).map((i) => `- [${i.label}](${i.link})${i.badge ? ` (${i.badge.text})` : ''}`).join('\n')

/** Plain markdown for LLM routes: includes expanded, components flattened. */
export function toMarkdown(e: CollectionEntry<'docs'>) {
  // the landings of the products are components; their twins are written from the same words
  if (e.id === 'games') return gamesLandingMarkdown(site)
  if (e.id === 'gate') return landingMarkdown(site, gateLanding)
  if (e.id === 'geyserite') return landingMarkdown(site, geyseriteLanding)
  if (e.id === 'vivianite') return landingMarkdown(site, vivianiteLanding)
  let body = expandIncludes(e.body ?? '', path.resolve(e.filePath ?? ''))
  body = flattenHtml(body)
  body = body
    // a section's listing becomes its link list, the directory of products a heading per group with a link per product
    .replace(/^<DirectoryListing(?:\s+of="([^"]+)")?\s*\/>$/gm, (_, of: string | undefined) => listing(of ?? e.id))
    .replace(/^<ProductDirectory\s*\/>$/gm, () => directoryMarkdown(site))
    // link cards become a link with their description; card grids, tabs and tab items lose their wrappers
    .replace(/^<LinkCard\s+title="([^"]+)"\s+href="([^"]+)"(?:\s+description="([^"]*)")?\s*\/>$/gm, (_, title: string, href: string, text: string | undefined) => `- [${title}](${href})${text ? `: ${text}` : ''}`)
    .replace(/^<TabItem\s+label="([^"]+)"[^>]*>$/gm, '**$1**')
    .replace(/^<\/?(CardGrid|Tabs|TabItem)[^>]*>$/gm, '')
    .replace(/^import .*$/gm, '')
    .replace(/^<[A-Z]\w*[^>]*\/>$/gm, '')
    .replace(/<Badge(?:\s+type="\w+")?\s*>([\s\S]*?)<\/Badge>/g, '**$1**')
    .replace(/<!--[\s\S]*?-->/g, '')
    // empty anchors that keep old #links working carry no content; only the anchor goes, so `## <a id="x"></a>Title`
    // keeps the space after the hashes, and a line that loses one loses its now doubled or trailing spaces too
    .replace(/^.*<a id="[^"]*"><\/a>.*$/gm, (line) => line.replace(/<a id="[^"]*"><\/a>/g, '').replace(/(\S) {2,}/g, '$1 ').trimEnd())
    // asides (:::note[Title] ... :::) become quotes; code-group / details wrappers disappear
    .replace(/^:{3,4}(note|tip|caution|danger|important|warning)(?:\[([^\]]*)\])?\n([\s\S]*?)^:{3,4}$/gm, (_, kind: string, title: string | undefined, inner: string) =>
      `> **${title || kind[0].toUpperCase() + kind.slice(1)}:**\n` + inner.trimEnd().split('\n').map((l) => (l ? `> ${l}` : '>')).join('\n'))
    // details keep their title as a bold line; code-group wrappers disappear
    .replace(/^:{3,4}details\[([^\]]+)\]$/gm, '**$1**')
    // agent prompts keep their title; the prompt itself stays a fenced block
    .replace(/^:{3,4}agent-prompt(?:\[([^\]]*)\])?$/gm, (_, title: string | undefined) => `**${title || 'Give this to your coding agent'}**\n`)
    .replace(/^:{3,4}(code-group|details)(\[[^\]]*\])?$/gm, '')
    // layout-only wrappers (the quick start's numbered steps) carry no content
    .replace(/<div class="mk-qs-steps">\n\n([\s\S]*?)\n\n<\/div>/g, '$1')
    // the decision tree on Forwarding and topologies is a plain nested list inside its wrapper
    .replace(/<div class="mk-tree[^"]*">\n\n([\s\S]*?)\n\n<\/div>/g, '$1')
    .replace(/^:{3,4}$/gm, '')
    // a link to a page that moved goes to its place today
    .replace(/(?<=\]\()(\/|https?:\/\/)[^\s)]+/g, (href) => currentHref(href))
    // site-relative links become absolute, so a page still works when read on its own
    .replace(/\]\(\//g, `](${site}/`)
    .replace(/\n{3,}/g, '\n\n')
  const desc = e.data.description ? `\n> ${e.data.description}\n` : ''
  return `# ${e.data.title}\n${desc}\n${body.trim()}\n`
}
