// The Minekube Games landing page (/games/): its words in one place. The page (components/GamesHome.astro) renders
// them, and its Markdown twin (/games.md, plugins/llms.ts) is written from the same text, so the two never drift.
// Inline `code` in a line is shown as code on the page.

// the hero picture (components/GamesStage.astro): you save, the dev server swaps the game, every session is recorded
export const heroFlowLabel =
  'You or your coding agent save src/game.ts, and mk dev . installs the new bundle on the Paper dev server at localhost:25569. The Minekube plugin swaps the game on the next tick while players stay connected. Every revision is recorded: the Effect UI devtools at 127.0.0.1:4774 show it live, agents read it through MCP, and bun test replays saved recordings through your rules.'

export const hero = {
  eyebrow: 'Minekube Games',
  title: 'Change your game while you play',
  lede: "Write Minecraft games and networks in TypeScript and Effect, typed from the server's own jars. Save, and the running server swaps in your change while everyone stays connected. You or your coding agent see why each thing happened, and every session you play becomes a test.",
  primary: {text: 'Get started', link: '/games/quick-start'},
  secondary: {text: 'Why Minekube Games', link: '/games/why'},
}

// the first three commands, under the hero (the quick start's steps)
export const start = {
  label: 'Start in three commands',
  // installed once, before the three commands: it puts `mk` on your PATH
  install: 'curl -fsSL https://minekube.com/install | bash',
  // the same on Windows, in PowerShell
  installWindows: 'powershell -c "irm https://minekube.com/install.ps1 | iex"',
  steps: [
    {cmd: 'mk init my-game', text: 'A game, its tests and the agent skill'},
    {cmd: 'mk server --accept-eula', text: 'Paper on localhost:25569, devtools on 4774'},
    {cmd: 'mk dev .', text: 'Install, and reinstall on every save'},
  ],
}

export const features = {
  id: 'features',
  title: 'What you get',
  text: 'The server, the language and the tools you already know, with a loop that never makes you reconnect.',
  cards: [
    {key: 'swap', title: 'Swapped on save', text: 'The Minekube plugin loads each new revision in a fresh context and swaps on the next tick. Nobody disconnects.', link: '/games/quick-start#change-it-while-you-play'},
    {key: 'types', title: "Paper's real API, typed", text: "Call Paper's classes directly, typed from the server's own jars with their names, overloads and nullability.", link: '/games/write/paper-api'},
    {key: 'replay', title: 'Sessions become tests', text: 'Every revision records its messages. Copy a session into your project and `bun test` replays it.', link: '/games/testing/'},
    {key: 'devtools', icon: 'monitor', title: 'Devtools and MCP', text: 'Messages, cause chains and state, live in the browser and for agents.', link: '/games/testing/devtools'},
    {key: 'agents', icon: 'terminal', title: 'Ready for agents', text: 'The Minekube Games skill, `AGENTS.md` and real clients your agent can start.', link: '/games/get-started/coding-agent#the-skill-and-agents-md'},
    {key: 'network', icon: 'network', title: 'Program the proxy', text: '`/lobby`, kicks and routing as a Velocity bundle.', link: '/games/write/proxy-bundles'},
    {key: 'labels', icon: 'layers', title: 'Labels and selectors', text: 'Servers found by `stage=lobby`, like Kubernetes.', link: '/networks/labels'},
  ],
}

export const how = {
  id: 'how-it-works',
  title: 'How it works',
  text: 'Your friend asks for a change while you both play. This is what saving does.',
  steps: [
    {title: 'Save your code', text: '`mk dev .` bundles `src/game.ts` and installs it on the dev server on every save.'},
    {title: 'Keep playing', text: 'The Minekube plugin swaps the game on the next tick. You stay connected, and the world keeps its blocks.'},
    {title: 'See why it happened', text: 'The devtools show each message, the Commands it issued and the Model it changed. Agents ask the same through MCP.'},
  ],
}

export const tests = {
  id: 'tests',
  title: 'Every session is a test',
  text: "The rules import no Java, so they run in Bun in milliseconds. `Story` checks each step, `Story.explore` tries every order of your messages, and every session you play on the server can be replayed through today's rules.",
  link: {text: 'Testing', href: '/games/testing/'},
}

export const networks = {
  id: 'networks',
  title: 'Program your network',
  text: 'The proxy is code too. A proxy bundle runs in Velocity: where players land, `/lobby`, what happens after a kick. Save, and it swaps while players stay connected. Velocity finds its servers by label selectors, so a server can restart or move hosts and stay reachable.',
  link: {text: 'Proxy bundles', href: '/games/write/proxy-bundles'},
  more: {text: 'Labels and selectors', href: '/networks/labels'},
}

export const pair = [
  {id: 'agents', icon: 'terminal', title: 'Built for coding agents', text: 'Your agent works the same loop you do: types generated from the server, the Minekube Games skill and one strict check, the devtools through MCP, and real Minecraft clients it starts with `mk client` to play what it built.', link: {text: 'Devtools and message logs', href: '/games/testing/devtools'}},
  {id: 'hosting', icon: 'server', title: 'Run it for players', text: "Deploy to a Connect network that players join at one address, with no open port, and run the servers on Minekube Cloud, on your machines or ours.", link: {text: 'Minekube Cloud', href: '/cloud/'}},
]

export const closing = {title: 'Build your first game in a few minutes', text: 'Create a project, start the dev server and change the game while you play.'}

/** The landing as Markdown, for /games.md and llms-full.txt. */
export function gamesLandingMarkdown(site: string) {
  const abs = (href: string) => (href.startsWith('/') ? site + href : href)
  const lines = <A>(items: readonly A[], line: (item: A, i: number) => string) => items.map(line).join('\n')
  const section = (s: {title: string; text: string; link: {text: string; href: string}}) => `## ${s.title}\n\n${s.text}\n\n[${s.link.text}](${abs(s.link.href)})`
  return [
    `# ${hero.eyebrow}: ${hero.title}`,
    `> ${hero.lede}`,
    `[${hero.primary.text}](${abs(hero.primary.link)}) · [${hero.secondary.text}](${abs(hero.secondary.link)})`,
    `> Diagram: ${heroFlowLabel}`,
    `## ${start.label}\n\n\`\`\`sh\n${start.install}   # Install the CLI once (Windows: ${start.installWindows})\n${lines(start.steps, (s) => `${s.cmd}   # ${s.text}`)}\n\`\`\``,
    `## ${features.title}\n\n${features.text}\n\n${lines(features.cards, (c) => `- **[${c.title}](${abs(c.link)}).** ${c.text}`)}`,
    `## ${how.title}\n\n${how.text}\n\n${lines(how.steps, (s, i) => `${i + 1}. **${s.title}.** ${s.text}`)}`,
    section(tests),
    `${section(networks)} · [${networks.more.text}](${abs(networks.more.href)})`,
    ...pair.map(section),
    `## ${closing.title}\n\n${closing.text}\n\n[${hero.primary.text}](${abs(hero.primary.link)})`,
  ].join('\n\n') + '\n'
}
