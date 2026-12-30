// The Geyserite landing page (/geyserite/): its words in one place. The page (components/GeyseriteHome.astro) renders
// them, and its Markdown twin (/geyserite.md, plugins/llms.ts) is written from the same text, so the two never drift.
// Inline `code` in a line is shown as code on the page. The numbers are those of the blog post and its results file.
import {platforms, releaseUrl} from './geyserite'

export const hero = {
  eyebrow: 'Geyserite',
  title: 'Bedrock players on your Java server',
  lede: 'Phones, tablets, consoles and Windows PCs join your Java server. Geyserite is GeyserMC\'s Geyser, ported to Rust, in one small program that needs no Java.',
  primary: {text: 'Download', link: '#download'},
  secondary: {text: 'Read the docs', link: '/geyserite/overview'},
}

export const news = {title: 'How we ported Geyser to Rust', link: '/blog/geyserite'}

export const film = {
  src: '/blog/geyserite/launch.mp4',
  label: 'Play video: what Geyserite does',
  alt: 'Two islands of blocks, a blue one with a phone and a purple one with servers. A player crosses the orange bridge between them.',
}

export const start = {
  id: 'up-and-running-in-three-steps',
  title: 'Up and running in three steps',
  steps: [
    {title: 'Install it', text: 'Put the jar into the folder of your server, or run the program next to it. In Gate it is built in.'},
    {title: 'Open port 19132', text: 'For TCP and UDP. Bedrock needs both.'},
    {title: 'Join', text: 'In Bedrock, add a server with your address and port 19132, and play.'},
  ],
}

export const benefits = {
  id: 'why-geyserite',
  title: 'Why Geyserite',
  items: [
    {icon: 'layers', title: 'Small', text: 'As a plugin it adds 36 MiB to a Paper server without players. The plugin of Geyser adds 127 MiB.'},
    {icon: 'shield', title: 'Out of your server\'s way', text: 'It runs as its own process and takes nothing from the Java heap. If it crashes, your server runs on and the plugin starts it again.'},
    {icon: 'copy', title: 'Still Geyser', text: 'Your `config.yml`, Floodgate key, resource packs, mapping files and saved logins work as they are.'},
  ],
}

export const memory = {
  id: 'memory',
  title: '100 players in 40 MB',
  text: 'That is the smallest container that kept 100 simulated players in our benchmark. Geyser needed 1,536 MB for them, with the best settings we found.',
  link: {text: 'See all numbers', href: '/blog/geyserite#the-numbers'},
}

export const same = {
  id: 'the-same-game',
  title: 'The same game, checked packet by packet',
  text: 'The original Geyser and Geyserite run next to each other on the same Paper server. Simulated players do the same things through both, and every packet they get is compared, field by field.',
  facts: [
    {value: '3,500+', text: 'tests before every release'},
    {value: '116', text: 'scenes played on a real Paper server, from trading to the dragon'},
  ],
  link: {text: 'How it stays the same as Geyser', href: '/geyserite/how-it-works'},
  film: {src: '/blog/geyserite/same.mp4', poster: '/blog/geyserite/same.jpeg', label: 'Play video: how Geyserite is compared with Geyser'},
}

export const setups = {
  id: 'which-one-do-i-need',
  title: 'Made for your setup',
  cards: [
    {logo: '/images/logos/paper-96.webp', title: 'Paper, Folia or Fabric', text: 'One jar on that server. It finds your server and Floodgate by itself.', href: '/geyserite/plugin'},
    {logo: '/images/logos/velocity-96.webp', title: 'A network behind Velocity', text: 'The jar goes on Velocity, and not on the servers behind it.', href: '/geyserite/plugin'},
    {icon: 'network', title: 'Gate', text: 'Built in. Set `bedrock: true`, and Gate downloads Geyserite and starts it.', href: 'https://gate.minekube.com/guide/bedrock'},
    {logo: '/images/logos/terminal.svg', title: 'Any other Java server', text: 'Run the program next to it, on Linux, Windows or macOS.', href: '/geyserite/standalone'},
    {logo: '/images/logos/docker.svg', title: 'Docker and Kubernetes', text: 'A small image for x86 and ARM, with health checks.', href: '/geyserite/containers'},
    {logo: '/images/logos/minekube-96.webp', title: 'Minekube Connect', text: 'Nothing to install. Bedrock players already join at your Connect address.', href: '/guide/bedrock'},
  ],
}

export const move = {
  id: 'do-you-run-geyser-or-geyserlite-today',
  title: 'Do you run Geyser today?',
  text: 'Swap the jar or the program, and your settings come along. Your Geyser folder stays as it is, so you can go back at any time. Extensions for Geyser need Java, so the most popular ones are built into Geyserite.',
  links: [
    {text: 'Switch from Geyser', href: '/geyserite/from-geyser'},
    {text: 'Switch from geyserlite', href: '/geyserite/from-geyserlite'},
    {text: 'Extras', href: '/geyserite/extras'},
    {text: 'Extensions', href: '/geyserite/custom-content#extensions'},
  ],
}

export const legal = 'Geyserite is free and open source. It is made by Minekube and is not affiliated with or endorsed by GeyserMC, Mojang or Microsoft.'
export const thanks = {text: 'Finding out how the two games can share a world was the work of GeyserMC.', link: {text: 'Support them', href: 'https://opencollective.com/geysermc'}}

/** The landing as Markdown, for /geyserite.md and llms-full.txt. */
export function geyseriteLandingMarkdown(site: string) {
  const abs = (href: string) => (href.startsWith('/') ? site + href : href)
  const link = (l: {text: string; href: string}) => `[${l.text}](${abs(l.href)})`
  return [
    `# ${hero.eyebrow}: ${hero.title}`,
    `> ${hero.lede}`,
    `[${hero.secondary.text}](${abs(hero.secondary.link)}) · [All downloads](${site}/geyserite/downloads) · [Source code](https://github.com/minekube/geyserite)`,
    platforms.map((p) => (p.file ? `- [${p.name}: ${p.file}](${releaseUrl}/${p.file})` : `- [${p.name}: ${p.action!.text}](${abs(p.action!.href)})`)).join('\n'),
    `## ${start.title}\n\n${start.steps.map((s, i) => `${i + 1}. **${s.title}.** ${s.text}`).join('\n')}`,
    `## ${benefits.title}\n\n${benefits.items.map((b) => `- **${b.title}.** ${b.text}`).join('\n')}`,
    `## ${memory.title}\n\n${memory.text}\n\n${link(memory.link)}`,
    `## ${same.title}\n\n${same.text}\n\n${same.facts.map((f) => `- ${f.value} ${f.text}`).join('\n')}\n\n${link(same.link)}`,
    `## ${setups.title}\n\n${setups.cards.map((c) => `- **[${c.title}](${abs(c.href)}).** ${c.text}`).join('\n')}`,
    `## ${move.title}\n\n${move.text}\n\n${move.links.map(link).join(' · ')}`,
    `${legal} ${thanks.text} ${link(thanks.link)}`,
  ].join('\n\n') + '\n'
}
