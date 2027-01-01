// What the landing page of a product says, for its page (components/ProductHome.astro) and for its Markdown twin.
import type {Product} from './release'

type Link = {text: string; href: string}

/** Which versions come together. A row is a bar over the scale that starts at its place `from` and goes to the end. */
export type Range = {id: string; title: string; text: string; scale: string[]; rows: {name: string; first: string; last: string; from: number}[]; link: Link}

export type Landing = {
  product: Product
  /** as in its addresses */
  name: string
  repository: string
  hero: {eyebrow: string; title: string; lede: string; primary: {text: string; link: string}; secondary: {text: string; link: string}}
  news: {title: string; link: string}
  /** `poster` is a picture without its end: -800.webp and -1600.webp are added */
  film: {src: string; poster: string; label: string; alt: string}
  start: {id: string; title: string; steps: {title: string; text: string}[]}
  range?: Range
  benefits: {id: string; title: string; items: {icon: string; title: string; text: string}[]}
  /** `results` are the measured numbers (plugins/benchmark.mjs) */
  memory: {id: string; title: string; results: string; text: string; link: Link}
  /** with a film or a picture */
  same: {
    id: string; title: string; text: string; facts: {value: string; text: string}[]; link: Link
    film?: {src: string; poster: string; label: string}
    picture?: {src: string; alt: string; width: number; height: number}
  }
  setups: {id: string; title: string; cards: {logo?: string; icon?: string; title: string; text: string; href: string}[]}
  move: {id: string; title: string; text: string; links: Link[]}
  legal: string
  thanks: {text: string; link: Link}
}

/** The landing as Markdown, for /geyserite.md, /vivianite.md and llms-full.txt. */
export function landingMarkdown(site: string, landing: Landing) {
  const {product: {platforms, releaseUrl}, name, repository, hero, start, range, benefits, memory, same, setups, move, legal, thanks} = landing
  const abs = (href: string) => (href.startsWith('/') ? site + href : href)
  const link = (l: Link) => `[${l.text}](${abs(l.href)})`
  return [
    `# ${hero.eyebrow}: ${hero.title}`,
    `> ${hero.lede}`,
    `[${hero.secondary.text}](${abs(hero.secondary.link)}) · [All downloads](${site}/${name}/downloads) · [Source code](${repository})`,
    platforms.map((p) => (p.file ? `- [${p.name}: ${p.file}](${releaseUrl}/${p.file})` : `- [${p.name}: ${p.action!.text}](${abs(p.action!.href)})`)).join('\n'),
    `## ${start.title}\n\n${start.steps.map((s, i) => `${i + 1}. **${s.title}.** ${s.text}`).join('\n')}`,
    range && `## ${range.title}\n\n${range.text}\n\n${range.rows.map((r) => `- ${r.name}: ${r.first} to ${r.last}`).join('\n')}\n\n${link(range.link)}`,
    `## ${benefits.title}\n\n${benefits.items.map((b) => `- **${b.title}.** ${b.text}`).join('\n')}`,
    `## ${memory.title}\n\n${memory.text}\n\n${link(memory.link)}`,
    `## ${same.title}\n\n${same.text}\n\n${same.facts.map((f) => `- ${f.value} ${f.text}`).join('\n')}\n\n${link(same.link)}`,
    `## ${setups.title}\n\n${setups.cards.map((c) => `- **[${c.title}](${abs(c.href)}).** ${c.text}`).join('\n')}`,
    `## ${move.title}\n\n${move.text}\n\n${move.links.map(link).join(' · ')}`,
    `${legal} ${thanks.text} ${link(thanks.link)}`,
  ].filter(Boolean).join('\n\n') + '\n'
}
