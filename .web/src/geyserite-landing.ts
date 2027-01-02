// The Geyserite landing page (/geyserite/): its words in one place. The page (components/ProductHome.astro) renders
// them, and its Markdown twin (/geyserite.md, product-landing.ts) is written from the same text, so the two never drift.
// Inline `code` in a line is shown as code on the page. The numbers are those of the blog post and its results file.
import {geyserite} from './geyserite'
import type {Landing} from './product-landing'
import {discordLink} from './shared'

const hero = {
  eyebrow: 'Geyserite',
  title: 'Bedrock players on your Java server',
  lede: 'Phones, tablets and Windows PCs join your Java server, and consoles through the Friends tab. Geyserite is GeyserMC\'s Geyser, ported to Rust, in one small program that needs no Java.',
  primary: {text: 'Download', link: '#download'},
  secondary: {text: 'Read the docs', link: '/geyserite/overview'},
}

const news = {title: 'How we ported Geyser to Rust', link: '/blog/geyserite'}

const film = {
  src: '/blog/geyserite/launch.mp4',
  poster: '/films/geyserite',
  label: 'what Geyserite does',
  length: 68,
  alt: 'Geyserite. The same bridge, rebuilt in Rust. An orange bridge connects a blue island with a phone to a purple one with servers.',
}

const start = {
  id: 'up-and-running-in-three-steps',
  title: 'Up and running in three steps',
  steps: [
    {title: 'Install it', text: 'Put the jar into the folder of your server, or run the program next to it. In Gate it is built in.'},
    {title: 'Open port 19132', text: 'For TCP and UDP. Bedrock needs both.'},
    {title: 'Join', text: 'In Bedrock, add a server with your address and port 19132, and play.'},
  ],
}

const benefits = {
  id: 'why-geyserite',
  title: 'Why Geyserite',
  items: [
    {icon: 'layers', title: 'Small', text: 'As a plugin it adds 36 MiB to a Paper server without players. The plugin of Geyser adds 127 MiB.'},
    {icon: 'shield', title: 'Out of your server\'s way', text: 'It runs as its own process and takes nothing from the Java heap. If it crashes, your server runs on and the plugin starts it again.'},
    {icon: 'copy', title: 'Still Geyser', text: 'Your `config.yml`, Floodgate key, resource packs, mapping files and saved logins work as they are.'},
  ],
}

const memory = {
  id: 'memory',
  title: '100 players in 40 MB',
  results: 'src/content/docs/blog/geyserite-results.json',
  text: 'That is the smallest container that kept 100 simulated players in our benchmark. Geyser needed 1,536 MB for them, with the best settings we found.',
  link: {text: 'See all numbers', href: '/blog/geyserite#the-numbers'},
}

const same = {
  id: 'the-same-game',
  title: 'The same game, checked packet by packet',
  text: 'The original Geyser and Geyserite run next to each other on the same Paper server. Simulated players do the same things through both, and every packet they get is compared, field by field.',
  facts: [
    {value: '3,500+', text: 'tests before every release'},
    {value: '116', text: 'scenes played on a real Paper server, from trading to the dragon'},
  ],
  link: {text: 'How it stays the same as Geyser', href: '/geyserite/how-it-works'},
  film: {src: '/blog/geyserite/same.mp4', poster: '/blog/geyserite/same', label: 'how Geyserite is compared with Geyser', length: 37},
}

const setups = {
  id: 'which-one-do-i-need',
  title: 'Made for your setup',
  cards: [
    {logo: '/images/logos/paper-96.webp', title: 'Paper, Folia or Fabric', text: 'One jar on that server. It finds your server and Floodgate by itself.', href: '/geyserite/plugin'},
    {logo: '/images/logos/velocity-96.webp', title: 'A network behind Velocity', text: 'The jar goes on Velocity, and not on the servers behind it.', href: '/geyserite/plugin'},
    {icon: 'network', title: 'Gate', text: 'Built in. Set `bedrock: true`, and Gate downloads Geyserite and starts it.', href: '/gate/bedrock'},
    {logo: '/images/logos/terminal.svg', title: 'Any other Java server', text: 'Run the program next to it, on Linux, Windows or macOS.', href: '/geyserite/standalone'},
    {logo: '/images/logos/docker.svg', title: 'Docker and Kubernetes', text: 'A small image for x86 and ARM, with health checks.', href: '/geyserite/containers'},
    {logo: '/images/logos/minekube-96.webp', title: 'Minekube Connect', text: 'Nothing to install. Bedrock players already join at your Connect address.', href: '/connect/bedrock'},
  ],
}

const move = {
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

const end = {
  id: 'let-everybody-in',
  title: 'Let everybody in',
  text: 'Geyserite is free and open source. If you are stuck, somebody on Discord helps you.',
  numbers: [],
  primary: {text: 'Get started', href: '/geyserite/overview'},
  links: [{text: 'Join Discord', href: discordLink, icon: 'discord' as const}, {text: 'GitHub', href: 'https://github.com/minekube/geyserite', icon: 'github' as const}],
}

const legal = 'Geyserite is free and open source. It is made by Minekube and is not affiliated with or endorsed by GeyserMC, Mojang or Microsoft.'
const thanks = {text: 'Finding out how the two games can share a world was the work of GeyserMC.', link: {text: 'Support them', href: 'https://opencollective.com/geysermc'}}

export const landing: Landing = {
  product: geyserite, name: 'geyserite', repository: 'https://github.com/minekube/geyserite',
  hero, news, film, start, benefits, memory, same, setups, move, end, legal, thanks,
}
