import rss from '@astrojs/rss'
import type {APIRoute} from 'astro'
import {createMarkdownProcessor} from '@astrojs/markdown-remark'
import {feedId, site} from '../plugins/llms'
import {remarkCompat} from '../plugins/markdown.mjs'
import {loadChangelog} from '../plugins/changelog-entries.mjs'

// One item per changelog entry, linking its permanent post page
// (/changelog/post/<date>-<slug>/), matching the per-entry site pages.
// Feed readers drop unknown markup, which would silently lose the product and
// status markers, so badges are flattened to <strong> in the feed only.
const flatten = (html = '') => html
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/<span class="mk-badge[^"]*">([\s\S]*?)<\/span>/g, '<strong>$1</strong>')

export const GET: APIRoute = async () => {
  const {entries} = loadChangelog()
  const processor = await createMarkdownProcessor({remarkPlugins: [remarkCompat]})
  const items = []
  for (const entry of entries) {
    const body = await processor.render(entry.bodyMarkdown)
    const badges = entry.badges
      .map((badge: {type: string; text: string}) => `<span class="mk-badge mk-badge-${badge.type}">${badge.text}</span>`)
      .join(' ')
    items.push({
      title: entry.headlineText,
      link: `${site}${entry.url}`,
      customData: feedId(entry.url),
      pubDate: entry.date,
      description: entry.summaryText,
      content: flatten(`${badges} ${body.code}`),
      author: 'Minekube',
    })
  }
  return rss({
    title: 'Minekube Changelog',
    // The page explains its coverage under the introduction; a feed has no such place, so it says it here.
    description: "What's new in Connect, Gate, Geyserite, Vivianite and everything else we build. Not every change to Gate and the hosted Connect service is listed.",
    site: `${site}/changelog/`,
    xmlns: {atom: 'http://www.w3.org/2005/Atom'},
    customData: `<atom:link href="${site}/changelog.rss" rel="self" type="application/rss+xml"/><language>en</language>`,
    items,
  })
}
