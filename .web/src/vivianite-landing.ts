// The Vivianite landing page (/vivianite/): its words in one place. The page (components/ProductHome.astro) renders
// them, and its Markdown twin (/vivianite.md, product-landing.ts) is written from the same text, so the two never drift.
// Inline `code` in a line is shown as code on the page. Measured numbers come from the results file of the blog post.
import type {Landing, Range} from './product-landing'
import {oneNumber} from './plugins/benchmark.mjs'
import {film, vivianite} from './vivianite'

const results = 'src/content/docs/blog/vivianite-results.json'
const measured = (metric: string, system: string, players?: number) => oneNumber(results, metric, system, players)

const range: Range = {
  id: 'every-version-with-every-other',
  title: 'Every version with every other one',
  text: 'A new player on an old server, an old player on a new server, and all of them in the same world. What a version doesn\'t know is shown as what comes closest to it.',
  scale: ['1.7', '1.8', '1.9', '1.10', '1.11', '1.12', '1.13', '1.14', '1.15', '1.16', '1.17', '1.18', '1.19', '1.20', '1.21', '26.1', '26.2', '26.3', '26.4'],
  rows: [
    {name: 'Players', first: '1.7.2', last: '26.4.1', from: 0},
    {name: 'Servers', first: '1.8', last: '26.4.1', from: 1},
  ],
  link: {text: 'All versions', href: '/vivianite/versions'},
}

export const landing: Landing = {
  product: vivianite,
  name: 'vivianite',
  repository: 'https://github.com/minekube/vivianite',
  hero: {
    eyebrow: 'Vivianite',
    title: 'Any Minecraft version on your Java server',
    lede: 'Players from 1.7.2 to 26.4.1 join the same server. Vivianite is ViaVersion, ViaBackwards and ViaRewind, ported to Rust, in one small program that needs no Java.',
    primary: {text: 'Download', link: '#download'},
    secondary: {text: 'Read the docs', link: '/vivianite/overview'},
  },
  news: {title: 'How we ported ViaVersion to Rust', link: '/blog/vivianite'},
  film: {
    src: film,
    poster: '/blog/vivianite/preview',
    label: 'Play video: what Vivianite does',
    alt: 'Blue-green crystals on an island of blocks. Paths lead to it from five smaller islands, each with a player of another Minecraft version.',
  },
  start: {
    id: 'up-and-running-in-three-steps',
    title: 'Up and running in three steps',
    steps: [
      {title: 'Start it', text: 'In Gate it is built in. For any other proxy, run the program next to your server.'},
      {title: 'Send your proxy through it', text: 'Give the proxy the address of Vivianite in place of that of the server. Gate does this by itself.'},
      {title: 'Join', text: 'With the version you have. Vivianite asks the server for its own.'},
    ],
  },
  range,
  benefits: {
    id: 'why-vivianite',
    title: 'Why Vivianite',
    items: [
      {icon: 'layers', title: 'Small', text: `It needs ${measured('memory_idle', 'vivianite')} of memory while nobody plays. vialite, which it replaces, needs ${measured('memory_idle', 'vialite')}.`},
      {icon: 'server', title: 'Nothing on your servers', text: 'No plugin, no mod and no Java. It stands in front of the server and speaks its version.'},
      {icon: 'copy', title: 'Still Via', text: 'The same translation, byte by byte. What players see is what ViaVersion, ViaBackwards and ViaRewind make of it.'},
    ],
  },
  memory: {
    id: 'memory',
    title: `100 players in ${measured('memory_playing', 'vivianite', 100)}`,
    results,
    text: `That is all the memory of the program while 100 simulated players are on a server of another version. vialite, the same translation as a native build of the Java code, needs ${measured('memory_playing', 'vialite', 100)}.`,
    link: {text: 'See all numbers', href: '/blog/vivianite#the-numbers'},
  },
  same: {
    id: 'the-same-bytes',
    title: 'The same bytes, compared with Java',
    text: 'The running Java of Via and Vivianite get the same packets, and have to give the same bytes. Then the real game joins, unchanged, and everything that it was sent is compared as well.',
    facts: [
      {value: '102', text: 'steps from one version to the next, each one compared'},
      {value: '19', text: 'versions of the real game joined, from 1.7.10 to 26.4.1'},
    ],
    link: {text: 'How it stays the same as Via', href: '/vivianite/how-it-works'},
    picture: {
      src: '/blog/vivianite/compared.svg', width: 1472, height: 961,
      alt: 'The same packets go through the Via that runs in Java and through Vivianite. What comes out has to be the same, byte by byte.',
    },
  },
  setups: {
    id: 'which-one-do-i-need',
    title: 'Made for your setup',
    cards: [
      {icon: 'network', title: 'Gate', text: 'Built in. Set `via.enabled: true`, and Gate starts it for all of your servers.', href: '/vivianite/gate'},
      {logo: '/images/logos/velocity-96.webp', title: 'Velocity or another proxy', text: 'Run the program between the proxy and each server of another version.', href: '/vivianite/standalone'},
      {logo: '/images/logos/docker.svg', title: 'Docker and Kubernetes', text: 'A small image for x86 and ARM, next to your server.', href: '/vivianite/containers'},
      {logo: '/images/logos/paper-96.webp', title: 'One Paper server without a proxy', text: 'Take the plugin ViaVersion. It is the original and made for this.', href: 'https://github.com/ViaVersion/ViaVersion'},
      {icon: 'phone', title: 'Bedrock players', text: 'They need another translator first: Geyserite.', href: '/geyserite/'},
      {icon: 'box', title: 'A server older than 1.8', text: 'Vivianite doesn\'t speak its version. Gate can still start vialite for it.', href: '/vivianite/from-vialite#servers-older-than-1-8'},
    ],
  },
  move: {
    id: 'do-you-run-vialite-today',
    title: 'Do you run vialite today?',
    text: 'It is retired, and Vivianite takes its place. It is started with the same arguments and the same file, so the swap is one program for another.',
    links: [
      {text: 'Switch from vialite', href: '/vivianite/from-vialite'},
      {text: 'With Gate', href: '/vivianite/gate'},
      {text: 'Configuration', href: '/vivianite/configuration'},
    ],
  },
  legal: 'Vivianite is free and open source under the GPL-3.0. It is made by Minekube and is not affiliated with or endorsed by the ViaVersion team, Mojang or Microsoft.',
  thanks: {text: 'Finding out how all these versions differ was the work of the people behind ViaVersion, ViaBackwards and ViaRewind.', link: {text: 'Visit them', href: 'https://viaversion.com'}},
}
