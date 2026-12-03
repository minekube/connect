// The Minekube Games landing page (/games/): its words in one place. The page (components/GamesHome.astro) renders
// them, and its Markdown twin (/games.md, plugins/llms.ts) is written from the same text, so the two never drift.
// Inline `code` in a line is shown as code on the page.

export const flowLabel =
  'Your cluster runs your lobby, game servers and proxy, with the Connect plugin you add. It reaches Minekube Connect through a tunnel with no open port, and players join through Minekube Connect. You can also share your game by link, and other server owners run their own copy.'

// the hero picture: your agent works on your cluster, the cluster runs what you installed, players join through Connect
export const heroFlowLabel =
  'Your coding agent runs kubectl on your cluster as cluster admin. The cluster runs the lobby, game servers and proxy you installed with akua installs create, with the Connect plugin you add. It reaches Minekube Connect through a tunnel, and players join from Minecraft at <endpoint>.play.minekube.net. You can share your game by link, and other server owners run their own copy.'

export const dashboard = 'https://akua.dev/clusters'

export const hero = {
  eyebrow: 'Minekube Games',
  title: 'Build your Minecraft network on your own cluster',
  lede: 'Akua hosts your Kubernetes cluster, on a free trial server or your own Linux server. Your coding agent gets cluster-admin kubectl. Players join from Minecraft, and other owners get your game by link.',
  primary: {text: 'Build your network', link: '/games/network'},
  secondary: {text: 'Package your game', link: '/games/packaging'},
}

export const benefits = [
  {icon: 'terminal', title: 'Your agent runs kubectl', text: 'Full cluster-admin kubectl, with short-lived tokens from your Akua sign-in.'},
  {icon: 'box', title: 'Install with one command', text: 'Every server, lobby or proxy you package installs with `akua installs create`.'},
  {icon: 'plug', title: 'No port forwarding', text: 'Add the Connect plugin to your server image and players join at `<endpoint>.play.minekube.net`.'},
]

export const build = {
  id: 'games',
  title: 'Build your network',
  text: 'Create a cluster and add a free trial server or your own Linux server. You and your coding agent work on it with kubectl as cluster admin. Install your servers and join them from Minecraft.',
  link: {text: 'Build your network', href: '/games/network'},
}

export const levels = {
  id: 'get-started',
  title: 'Where it runs',
  text: 'Pick how much you run yourself. You keep admin access at every level.',
  cards: [
    {title: 'Free trial server', text: 'Akua runs the server and the control plane. Free for 7 days, 2 vCPU and 4 GiB.'},
    {title: 'Your Linux server', text: 'One join command as root. Akua runs the control plane.'},
    {title: 'Your Kubernetes cluster', text: 'Attach it with one Helm command. You keep operating it.'},
    {title: 'Raw control', text: 'Limit Akua to the namespaces you choose. Run the rest with kubectl and Helm.'},
  ],
  link: {text: 'Compare the levels', href: '/games/hosting'},
}

export const more = [
  {id: 'choose-how-far-your-game-goes', icon: 'package', title: 'Ship your game', text: 'Put your server and plugins in an image, declare what owners may change, and publish versions from your terminal or your own CI. A running world changes only when its owner updates it.', link: {text: 'Package your game', href: '/games/packaging'}},
  {id: 'share-your-game', icon: 'link', title: 'Share by link', text: 'Send one invite link. Every server owner who opens it gets their own copy, on their own server or a free trial server, with the settings you prefilled.', link: {text: 'Share your game', href: '/games/share'}},
  {id: 'bring-the-players', icon: 'users', title: 'Bring the players', text: 'With the Connect plugin, players join your servers by name with no open port, and find them in the in-game Browser Hub at `minekube.net`.', link: {text: 'Get players', href: '/games/get-players'}},
]

/** The landing as Markdown, for /games.md and llms-full.txt. */
export function gamesLandingMarkdown(site: string) {
  const abs = (href: string) => (href.startsWith('/') ? site + href : href)
  const section = (s: {title: string; text: string; link: {text: string; href: string}}) => `## ${s.title}\n\n${s.text}\n\n[${s.link.text}](${abs(s.link.href)})`
  return [
    `# ${hero.title}`,
    `> ${hero.eyebrow}: ${hero.lede}`,
    `[${hero.primary.text}](${abs(hero.primary.link)}) · [${hero.secondary.text}](${abs(hero.secondary.link)}) · [Akua dashboard](${dashboard})`,
    `> Diagram: ${heroFlowLabel}`,
    benefits.map((b) => `- **${b.title}.** ${b.text}`).join('\n'),
    section(build),
    `## ${levels.title}\n\n${levels.text}\n\n${levels.cards.map((c) => `- **${c.title}.** ${c.text}`).join('\n')}\n\n[${levels.link.text}](${abs(levels.link.href)})`,
    ...more.map(section),
  ].join('\n\n') + '\n'
}
