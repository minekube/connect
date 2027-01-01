// The landing page of Gate (/gate/): its words in one place. The page (components/ProductHome.astro) renders them, and
// its Markdown twin (/gate.md, product-landing.ts) is written from the same text, so the two never drift.
import {gate} from './gate'
import type {Landing} from './product-landing'

export const landing: Landing = {
  product: gate,
  name: 'gate',
  repository: 'https://github.com/minekube/gate',
  hero: {
    eyebrow: 'Gate',
    title: 'The lightweight Minecraft proxy',
    lede: 'One address for all your servers, for Java and Bedrock players of any version. Gate takes the place of BungeeCord and Velocity, needs about 10 MB of memory and no Java.',
    primary: {text: 'Install', link: '#download'},
    secondary: {text: 'Read the docs', link: '/gate/overview'},
  },
  news: {title: 'Every Minecraft version, built into Gate', link: '/blog/vivianite'},
  picture: {
    dark: '/images/gate/portal-dark.svg', light: '/images/gate/portal-light.svg', width: 420, height: 340,
    alt: 'A portal of blocks in a stone gate. A blue and a purple player stand on both sides of it.',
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
      {icon: 'layers', title: 'Changes without a restart', text: 'In Lite mode, Gate applies changed routes of the config while players stay on. It checks them first.'},
      {icon: 'plug', title: 'Online with Connect', text: 'Connect is built in. It gives your network a public address, also if it runs at home.'},
    ],
  },
  sections: [
    {
      id: 'bedrock-and-every-version',
      title: 'Bedrock and every version, built in',
      text: 'Players on phones, consoles and Windows join the same servers as Java players, and a server can have another version than its players. It takes a few lines of config and no plugin on your servers.',
      points: [
        'Geyserite translates Bedrock for Gate. Gate has Floodgate built in.',
        'Vivianite translates between the versions of Java. Servers from 1.8 to 26.4.1 work.',
        'Gate downloads both and starts them for you.',
      ],
      code: {lang: 'yaml', title: 'config.yml', text: 'config:\n  servers:\n    lobby: localhost:25566\n  try:\n    - lobby\n\n  # Bedrock players join on port 19132\n  bedrock: true\n\n  # players and servers of different versions\n  via:\n    enabled: true'},
      links: [{text: 'Bedrock players', href: '/gate/bedrock'}, {text: 'Multi-version support', href: '/gate/multi-version'}],
    },
    {
      id: 'lite-mode',
      title: 'Lite mode: many networks behind one port',
      text: 'As an ultra-thin reverse proxy, Gate Lite sends players on by the address they join with. The server or proxy behind it does the login, so you can put whole networks behind it.',
      points: [
        'Routes by domain, also with wildcards.',
        'Spreads players over several servers, with five strategies to choose from.',
        'Keeps the answers for the server list, so your servers are asked less often.',
      ],
      code: {lang: 'yaml', title: 'config.yml', text: "config:\n  lite:\n    enabled: true\n    routes:\n      - host: '*.example.com'\n        backend: 10.0.0.1:25567\n      - host: [ example.com, localhost ]\n        backend: [ 10.0.0.2:25566 ]\n        cachePingTTL: 3m"},
      links: [{text: 'Lite mode', href: '/gate/lite'}, {text: 'Load balancing', href: '/gate/lite#load-balancing-strategies'}],
    },
    {
      id: 'extend-it-in-go',
      title: 'Extend it in Go, or in any language',
      text: 'Import Gate into your own Go program and add commands, events and everything else a network needs. Or talk to a running Gate over its HTTP API.',
      code: {lang: 'go', title: 'mcproxy.go', text: 'func main() {\n    // Add our "plug-in" to be initialized on Gate start.\n    proxy.Plugins = append(proxy.Plugins, proxy.Plugin{\n        Name: "SimpleProxy",\n        Init: func(ctx context.Context, proxy *proxy.Proxy) error {\n            return newSimpleProxy(proxy).init()\n        },\n    })\n\n    // Execute Gate entrypoint and block until shutdown.\n    gate.Execute()\n}'},
      logos: [
        {name: 'Go', logo: 'go', href: '/gate/developers/api/go/'},
        {name: 'TypeScript', logo: 'typescript', href: '/gate/developers/api/typescript/'},
        {name: 'Python', logo: 'python', href: '/gate/developers/api/python/'},
        {name: 'Rust', logo: 'rust', href: '/gate/developers/api/rust/'},
        {name: 'Kotlin', logo: 'kotlin', href: '/gate/developers/api/kotlin/'},
        {name: 'Java', logo: 'java', href: '/gate/developers/api/java/'},
      ],
      links: [{text: 'Developers guide', href: '/gate/developers/'}, {text: 'HTTP API', href: '/gate/developers/api/'}],
    },
    {
      id: 'made-for-kubernetes',
      title: 'At home in Kubernetes',
      text: 'Gate comes as a small container image. One manifest starts an example network with Gate and two Minecraft servers. Delete one of the servers, and Gate brings its player to the other.',
      code: {lang: 'sh', title: 'Terminal', text: '# The example, as it is\nkubectl apply -f https://raw.githubusercontent.com/minekube/gate/master/.examples/kubernetes/bundle.yaml\n\n# Or your own version of it, with Kustomize\ngit clone https://github.com/minekube/gate.git\ncd gate/.examples/kubernetes # Edit to your needs\nkustomize build # Preview generated manifest\nkubectl apply -k . # Generate and deploy to Kubernetes'},
      links: [{text: 'Gate in Kubernetes', href: '/gate/install/kubernetes'}, {text: 'Metrics and traces', href: '/gate/otel/'}],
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
  legal: 'Gate is free and open source under the Apache License 2.0. It is made by Minekube and is not affiliated with or endorsed by Mojang or Microsoft.',
  thanks: {text: 'It is inspired by the Velocity project.', link: {text: 'Source code', href: 'https://github.com/minekube/gate'}},
}
