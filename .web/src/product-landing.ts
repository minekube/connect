// What the landing page of a product says, for its page (components/ProductHome.astro) and for its Markdown twin.
import type {Product} from './release'

type Link = {text: string; href: string}

/** Which versions come together. A row is a bar over the scale that starts at its place `from` and goes to the end. */
export type Range = {id: string; title: string; text: string; scale: string[]; rows: {name: string; first: string; last: string; from: number}[]; link: Link}

/** A picture of the way from players to servers (components/Flow.astro). Places count along the way: what stands there
 * has the odd ones, the lines between them the even ones. Lanes lie next to each other. Both start at 1, and `2/5` ends before 5. */
export type Flow = {
  /** the picture in words */
  label: string
  lanes: number
  /** the size of each place along the way, for wide screens */
  tracks: string
  nodes: {at: string; lane: string; picture: string; name: string; text?: string; address?: string; main?: boolean}[]
  /** a line goes from one side to the other, in percent of its lanes */
  wires: {at: string; lane: string; paths: {from: number; to: number; color: 'blue' | 'purple' | 'green'}[]}[]
}

type Point = {icon: string; title: string; text: string; href?: string}
type Snippet = {lang: string; title: string; text: string; added?: number[]}

/** The big sections of a product, each with its own design (components/ProductSections.astro) */
export type Section = {id: string; eyebrow: string; title: string; text: string; links: Link[]} & (
  /** the picture, and below it what to write into the config for each part of it */
  | {look: 'ways'; labels: string[]; flow: Flow; note: string; configs: {title: string; text: string; link: Link; code: Snippet}[]}
  /** the picture, and what it can do */
  | {look: 'routes'; flow: Flow; points: Point[]}
  /** the config, and what the program says when it changes */
  | {look: 'config'; points: Point[]; code: Snippet; log: {text: string; note: string}[]}
  | {look: 'languages'; languages: {name: string; logo: string; text: string; href: string; tools: {name: string; logo?: string}[]}[]}
)

export type Landing = {
  product: Product
  /** as in its addresses */
  name: string
  repository: string
  hero: {eyebrow: string; title: string; lede: string; primary: {text: string; link: string}; secondary: {text: string; link: string}}
  news: {title: string; link: string}
  /** the top of the page shows a film, or a picture that has a version for each theme.
   * `poster` is a picture without its end: -800.webp and -1600.webp are added */
  film?: {src: string; poster: string; label: string; alt: string}
  picture?: {dark: string; light: string; alt: string; width: number; height: number}
  start: {id: string; title: string; steps: {title: string; text: string}[]}
  range?: Range
  benefits: {id: string; title: string; items: {icon: string; title: string; text: string}[]}
  sections?: Section[]
  /** `results` are the measured numbers (plugins/benchmark.mjs) */
  memory?: {id: string; title: string; results: string; text: string; link: Link}
  /** with a film or a picture */
  same?: {
    id: string; title: string; text: string; facts: {value: string; text: string}[]; link: Link
    film?: {src: string; poster: string; label: string}
    picture?: {src: string; alt: string; width: number; height: number}
  }
  setups: {id: string; title: string; cards: {logo?: string; icon?: string; title: string; text: string; href: string}[]}
  move: {id: string; title: string; text: string; links: Link[]}
  /** the last words, with the numbers of the community that could be read */
  end?: {id: string; title: string; text: string; numbers: {value: string; text: string; href: string}[]; primary: Link; links: (Link & {icon: 'discord' | 'github' | 'x.com'})[]}
  legal: string
  thanks: {text: string; link: Link}
}

function sectionMarkdown(s: Section, link: (l: Link) => string) {
  const code = (c: Snippet) => `\`\`\`${c.lang}\n${c.text}\n\`\`\``
  const points = (list: Point[]) => list.map((p) => `- **${p.href ? link({text: p.title, href: p.href}) : p.title}.** ${p.text}`).join('\n')
  const parts = s.look === 'ways' ? [s.labels.map((l) => `- ${l}`).join('\n'), `> Diagram: ${s.flow.label}`, s.note, ...s.configs.flatMap((c) => [`### ${c.title}`, c.text, code(c.code), link(c.link)])]
    : s.look === 'routes' ? [`> Diagram: ${s.flow.label}`, points(s.points)]
    : s.look === 'config' ? [points(s.points), code(s.code)]
    : [s.languages.map((l) => `- **${link({text: l.name, href: l.href})}.** ${l.text}, with ${l.tools.map((t) => t.name).join(', ')}.`).join('\n')]
  return [`## ${s.title}`, s.text, ...parts, s.links.map(link).join(' · ')].filter(Boolean).join('\n\n')
}

/** The landing as Markdown, for /gate.md, /geyserite.md, /vivianite.md and llms-full.txt. */
export function landingMarkdown(site: string, landing: Landing) {
  const {product: {platforms, releaseUrl}, name, repository, hero, start, range, benefits, sections = [], memory, same, setups, move, end, legal, thanks} = landing
  const abs = (href: string) => (href.startsWith('/') ? site + href : href)
  const link = (l: Link) => `[${l.text}](${abs(l.href)})`
  return [
    `# ${hero.eyebrow}: ${hero.title}`,
    `> ${hero.lede}`,
    `[${hero.secondary.text}](${abs(hero.secondary.link)}) · ${name === 'gate' ? '' : `[All downloads](${site}/${name}/downloads) · `}[Source code](${repository})`,
    platforms.map((p) => (p.command ? `- ${p.name}: \`${p.command}\`` : p.file ? `- [${p.name}: ${p.file}](${releaseUrl}/${p.file})` : `- [${p.name}: ${p.action!.text}](${abs(p.action!.href)})`)).join('\n'),
    `## ${start.title}\n\n${start.steps.map((s, i) => `${i + 1}. **${s.title}.** ${s.text}`).join('\n')}`,
    range && `## ${range.title}\n\n${range.text}\n\n${range.rows.map((r) => `- ${r.name}: ${r.first} to ${r.last}`).join('\n')}\n\n${link(range.link)}`,
    `## ${benefits.title}\n\n${benefits.items.map((b) => `- **${b.title}.** ${b.text}`).join('\n')}`,
    ...sections.map((s) => sectionMarkdown(s, link)),
    memory && `## ${memory.title}\n\n${memory.text}\n\n${link(memory.link)}`,
    same && `## ${same.title}\n\n${same.text}\n\n${same.facts.map((f) => `- ${f.value} ${f.text}`).join('\n')}\n\n${link(same.link)}`,
    `## ${setups.title}\n\n${setups.cards.map((c) => `- **[${c.title}](${abs(c.href)}).** ${c.text}`).join('\n')}`,
    `## ${move.title}\n\n${move.text}\n\n${move.links.map(link).join(' · ')}`,
    end && `## ${end.title}\n\n${end.text}\n\n${[end.primary, ...end.links].map(link).join(' · ')}`,
    `${legal} ${thanks.text} ${link(thanks.link)}`,
  ].filter(Boolean).join('\n\n') + '\n'
}
