// The landing page of Gate (/gate/): its words in one place. The page (components/ProductHome.astro) renders them, and
// its Markdown twin (/gate.md, product-landing.ts) is written from the same text, so the two never drift.
import {community} from './community'
import {gate} from './gate'
import type {Landing} from './product-landing'
import {discordLink} from './shared'

export const landing: Landing = {
  product: gate,
  name: 'gate',
  repository: 'https://github.com/minekube/gate',
  hero: {
    eyebrow: 'Gate',
    title: 'The lightweight Minecraft proxy',
    lede: 'One address for all your servers, for Java players of any version and Bedrock players. Gate takes the place of BungeeCord and Velocity, needs about 10 MB of memory and no Java.',
    primary: {text: 'Install', link: '#download'},
    secondary: {text: 'Read the docs', link: '/gate/overview'},
  },
  news: {title: 'Every Minecraft version, built into Gate', link: '/blog/vivianite'},
  film: {
    src: '/films/gate.mp4',
    poster: '/films/gate',
    label: 'what Gate does',
    length: 42,
    alt: 'A portal of blocks on a stone island. Glowing paths lead from it to four smaller islands with players, each a server behind Gate.',
  },
  start: {
    id: 'get-started-in-minutes',
    title: 'Get started in minutes',
    steps: [
      {title: 'Install it', text: 'With one command. It is a single program, also in a container.'},
      {title: 'Name your servers', text: 'Run `gate config -t simple -w` and put the addresses of your servers into the config.yml it writes.'},
      {title: 'Join', text: 'Start `gate` and join localhost:25565. With /server you go from one server to the next.'},
    ],
  },
  benefits: {
    id: 'why-gate',
    title: 'Why Gate',
    items: [
      {icon: 'rocket', title: 'No Java needed', text: 'A tiny program written in Go that runs practically anywhere. It is fast and handles thousands of players.'},
      {icon: 'shield', title: 'Limits built in', text: 'Gate slows down who connects or logs in too often, and ends connections that send far too much.'},
      {icon: 'plug', title: 'Online with Connect', text: 'Connect is built in. It gives your network a public address, also if it runs at home.'},
    ],
  },
  sections: [
    {
      look: 'ways',
      id: 'bedrock-and-every-version',
      eyebrow: 'Cross-play',
      title: 'Everybody can join',
      text: 'Players on phones, consoles and Windows meet Java players on the same servers, and a server can have another version than its players.',
      labels: ['Cross-play through Geyserite', 'Managed: Gate downloads and starts it', 'No plugins on your servers'],
      flow: {
        label: 'Two ways lead through Gate. A Bedrock player comes through Geyserite to Gate, and from there to your server. A Java player comes to Gate directly, and goes through Vivianite to a server of another version.',
        lanes: 2,
        tracks: '1.15fr 0.7fr 1.15fr 0.7fr 1.5fr 0.7fr 1.15fr 0.7fr 1.15fr',
        nodes: [
          {at: '1', lane: '1', picture: 'px-bedrock-player', name: 'Bedrock player', text: 'Phone, console, Windows'},
          {at: '1', lane: '2', picture: 'px-java-player', name: 'Java player', text: 'Any version'},
          {at: '3', lane: '1', picture: 'px-geyserite', name: 'Geyserite', text: 'Bedrock to Java'},
          {at: '5', lane: '1/3', picture: 'px-gate', name: 'Gate', text: 'One address for all', main: true},
          {at: '7', lane: '2', picture: 'px-vivianite', name: 'Vivianite', text: 'Version to version'},
          {at: '9', lane: '1', picture: 'px-server', name: 'Your server', text: 'Paper, Fabric and more'},
          {at: '9', lane: '2', picture: 'px-server-old', name: 'Another version', text: '1.8 to 26.4.1'},
        ],
        wires: [
          {at: '2', lane: '1', paths: [{from: 50, to: 50, color: 'blue'}]},
          {at: '4', lane: '1', paths: [{from: 50, to: 50, color: 'blue'}]},
          {at: '6/9', lane: '1', paths: [{from: 50, to: 50, color: 'blue'}]},
          {at: '2/5', lane: '2', paths: [{from: 50, to: 50, color: 'purple'}]},
          {at: '6', lane: '2', paths: [{from: 50, to: 50, color: 'purple'}]},
          {at: '8', lane: '2', paths: [{from: 50, to: 50, color: 'purple'}]},
        ],
      },
      note: 'Turn on both, and Bedrock players reach servers of every one of these versions too.',
      configs: [
        {
          title: 'Let Bedrock players in', text: 'Gate has Floodgate built in, so they need no Java account.',
          code: {lang: 'yaml', title: 'config.yml', text: 'config:\n  # on port 19132\n  bedrock: true'}, link: {text: 'Bedrock players', href: '/gate/bedrock'},
        },
        {
          title: 'Mix versions of Java', text: 'Who has the version of the server already goes through as before, without a translation.',
          code: {lang: 'yaml', title: 'config.yml', text: 'config:\n  via:\n    enabled: true'}, link: {text: 'Multi-version support', href: '/gate/multi-version'},
        },
      ],
      links: [],
    },
    {
      look: 'routes',
      id: 'lite-mode',
      eyebrow: 'Lite mode',
      title: 'Many networks behind one port',
      text: 'As an ultra-thin reverse proxy, Gate Lite sends players on by the address they join with. The server or proxy behind it does the login, so whole networks fit behind it.',
      flow: {
        label: 'Alice joins example.com and Gate Lite passes them on to Backend B at 10.0.0.2. Bob joins example.org and gets to Backend A at 10.0.0.1. Carol joins example.net and gets to another proxy at 10.0.0.3, which has its own servers.',
        lanes: 3,
        tracks: '1.25fr 1fr 1.1fr 1fr 1.25fr',
        nodes: [
          {at: '1', lane: '1', picture: 'px-player-blue', name: 'Alice', address: 'example.com'},
          {at: '1', lane: '2', picture: 'px-player-purple', name: 'Bob', address: 'example.org'},
          {at: '1', lane: '3', picture: 'px-player-green', name: 'Carol', address: 'example.net'},
          {at: '3', lane: '1/4', picture: 'px-gate', name: 'Gate Lite', text: 'Port 25565', main: true},
          {at: '5', lane: '1', picture: 'px-server', name: 'Backend A', address: '10.0.0.1'},
          {at: '5', lane: '2', picture: 'px-server', name: 'Backend B', address: '10.0.0.2'},
          {at: '5', lane: '3', picture: 'px-proxy', name: 'Another proxy', address: '10.0.0.3'},
        ],
        wires: [
          {at: '2', lane: '1/4', paths: [{from: 16.67, to: 40, color: 'blue'}, {from: 50, to: 50, color: 'purple'}, {from: 83.33, to: 60, color: 'green'}]},
          {at: '4', lane: '1/4', paths: [{from: 40, to: 16.67, color: 'purple'}, {from: 50, to: 50, color: 'blue'}, {from: 60, to: 83.33, color: 'green'}]},
        ],
      },
      points: [
        {icon: 'route', title: 'Host routing', text: 'A route for each domain, also with wildcards, and to several servers with five strategies to choose from.', href: '/gate/lite#host-based-routing'},
        {icon: 'clock', title: 'Response caching', text: 'Gate keeps the answers for the server list for a while, so your servers are asked less often.', href: '/gate/lite#ping-response-caching'},
        {icon: 'link', title: 'Proxy chaining', text: 'Put Velocity, BungeeCord or another Gate behind it, which can still see the real address of each player.', href: '/gate/lite#proxy-behind-proxy'},
      ],
      links: [{text: 'All about Lite mode', href: '/gate/lite'}],
    },
    {
      look: 'languages',
      id: 'build-with-your-favorite-language',
      eyebrow: 'For developers',
      title: 'Build with your favorite language',
      text: 'Read and steer a running Gate over its HTTP API, with a typed client for each of these languages. Or import Gate into your own Go program.',
      languages: [
        {name: 'TypeScript', logo: 'typescript', text: 'Web panels, bots and tools', href: '/gate/developers/api/typescript/', tools: [{name: 'bun', logo: 'bun'}, {name: 'pnpm', logo: 'pnpm'}, {name: 'npm', logo: 'npm'}, {name: 'yarn', logo: 'yarn'}]},
        {name: 'Python', logo: 'python', text: 'Scripts that do the daily work', href: '/gate/developers/api/python/', tools: [{name: 'uv', logo: 'uv'}, {name: 'pip', logo: 'pip'}, {name: 'poetry', logo: 'poetry'}]},
        {name: 'Go', logo: 'go', text: 'Inside Gate itself, or from outside', href: '/gate/developers/api/go/', tools: [{name: 'go modules', logo: 'go'}]},
        {name: 'Rust', logo: 'rust', text: 'Small and fast services', href: '/gate/developers/api/rust/', tools: [{name: 'cargo', logo: 'rust'}]},
        {name: 'Kotlin', logo: 'kotlin', text: 'Modern code on the JVM', href: '/gate/developers/api/kotlin/', tools: [{name: 'Maven', logo: 'maven'}, {name: 'Gradle', logo: 'gradle'}]},
        {name: 'Java', logo: 'java', text: 'For the programs you have already', href: '/gate/developers/api/java/', tools: [{name: 'Maven', logo: 'maven'}, {name: 'Gradle', logo: 'gradle'}]},
      ],
      links: [{text: 'Explore the API', href: '/gate/developers/api/'}, {text: 'Extend Gate in Go', href: '/gate/developers/'}],
    },
    {
      look: 'config',
      id: 'configure-without-restarts',
      eyebrow: 'Live config',
      title: 'Configure without restarts',
      text: 'Save the file, and a new route of Lite mode is there. Nobody has to leave for it.',
      points: [
        {icon: 'refresh', title: 'Auto reload', text: 'Gate watches its config and applies changed routes and messages of Lite mode at once. Players stay on.', href: '/gate/config/reload'},
        {icon: 'check', title: 'Safe validation', text: 'It checks the file first. With a mistake in it, the last good config keeps running, and nothing is applied by half.', href: '/gate/config/reload#how-it-works'},
        {icon: 'swap', title: 'Switch modes', text: 'A full proxy, Lite mode or Connect: a line in the same file turns them on. This and all other settings need a restart.', href: '/gate/config/reload#switching-to-lite-mode-and-connect'},
      ],
      code: {lang: 'yaml', title: 'config.yml', added: [9, 10, 11], text: "config:\n  lite:\n    enabled: true\n    routes:\n      - host: example.com\n        backend: 10.0.0.2:25566\n      - host: example.org\n        backend: 10.0.0.1:25567\n      - host: example.net\n        backend: [ 10.0.0.3:25565, 10.0.0.4:25565 ]\n        strategy: least-connections"},
      log: [{text: 'config reloaded', note: 'The new route works, all players are still on'}],
      links: [{text: 'All settings', href: '/gate/config/'}],
    },
  ],
  setups: {
    id: 'where-to-next',
    title: 'Where to next',
    cards: [
      {icon: 'server', title: 'A network of servers', text: 'Put your servers behind one address, and let players switch between them.', href: '/gate/quick-start'},
      {icon: 'globe', title: 'A domain for each server', text: 'Lead players to the right server by the address they join with.', href: '/gate/forced-hosts'},
      {icon: 'box', title: 'Modded servers', text: 'Fabric, NeoForge and Forge, with the forwarding that each one needs.', href: '/gate/modded-servers'},
      {icon: 'shield', title: 'Safe from attacks', text: 'What protects a proxy from DDoS attacks, and what it costs.', href: '/gate/security/ddos'},
      {icon: 'dashboard', title: 'See what it does', text: 'Metrics and traces with OpenTelemetry, in Grafana, Honeycomb or Jaeger.', href: '/gate/otel/'},
      {icon: 'package', title: 'Extensions', text: 'What others have built for Gate, and how to add yours to the list.', href: '/gate/extensions'},
    ],
  },
  move: {
    id: 'do-you-run-bungeecord-or-velocity-today',
    title: 'Do you run BungeeCord or Velocity today?',
    text: 'Gate knows the forwarding of both, so your servers can stay as they are. What it doesn\'t run are their Java plugins. If your network depends on those, stay with them, or put Gate Lite in front.',
    links: [
      {text: 'Is Gate for you?', href: '/gate/why'},
      {text: 'Server compatibility', href: '/gate/compatibility'},
      {text: 'Lite mode', href: '/gate/lite'},
    ],
  },
  end: {
    id: 'scale-your-minecraft-network-today',
    title: 'Scale your Minecraft network today',
    text: 'Gate is open source, and its community helps you when you are stuck.',
    numbers: community,
    primary: {text: 'Quick start', href: '/gate/quick-start'},
    links: [
      {text: 'Join Discord', href: discordLink, icon: 'discord'},
      {text: 'GitHub', href: 'https://github.com/minekube/gate', icon: 'github'},
      {text: 'Follow on X', href: 'https://x.com/minekube', icon: 'x.com'},
    ],
  },
  legal: 'Gate is free and open source under the Apache License 2.0. It is made by Minekube and is not affiliated with or endorsed by Mojang or Microsoft.',
  thanks: {text: 'It is inspired by the Velocity project.', link: {text: 'Source code', href: 'https://github.com/minekube/gate'}},
}
