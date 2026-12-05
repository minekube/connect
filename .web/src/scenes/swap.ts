// The swap (SCRIPT.md, scene 1): what is said, typed and printed, apart from how it is drawn (SwapScene.astro) and
// timed (swap-plan.ts). Every line the product prints is in the form it prints it.

/** A chat line as Minecraft shows it: `<name> text` from a player, or a runtime message. */
export type ChatLine =
  | {readonly id: string; readonly from: string; readonly text: string}
  | {readonly id: string; readonly games: string}

export const swap = {
  you: 'alex',
  friend: 'sam',
  server: 'localhost:25569',
  project: 'my-game',
  file: 'src/game.ts',
  /** The template's src/game.ts from this line on, as the editor shows it. */
  firstLine: 19,
  code: [
    'const Commands = ShowScore.toLayer(Effect.gen(function* () {',
    '  const { server } = yield* Paper;',
    '  return ({ player, score }) =>',
    '    Effect.sync(() => {',
    '      server.getPlayer(toJava("java.util.UUID", player))?.sendActionBar(Component.text(`Score: ${score}`, NamedTextColor.GOLD));',
    '    });',
    '}));',
    '',
    'export default Game.make(Game.mount(RoundGame, {}).pipe(Effect.provide(Commands)));',
  ],
  /** The edit: the word you double-click and what you type over it. */
  change: {from: 'GOLD', to: 'AQUA'},
  /** `mk dev .` in the editor's terminal: its install line (tools/minekube-cli/dev.ts) and what it watches. */
  dev: {
    command: 'mk dev .',
    installed: (ms: number) => `my-game game: installed 618 KB in ${ms} ms (…/plugins/MinekubeGames/games/my-game.js)`,
    watching: 'Watching …/my-game/src and …/@minekube/games/src and …/@minekube/runtime/src. Save a file to reload.',
    first: 41,
    again: 38,
  },
  /** The revision running while you play, and the one saving makes. */
  revisions: {before: 'a41f09c2', after: '5d2e7b18'},
  /** Your score in your action bar before the change (gold) and after it (aqua): a new revision starts from `init`.
   * Sam's own score, 12 before the change, is on his screen, not yours. */
  scores: {before: 4, after: 1},
  /** Minecraft's own colours for NamedTextColor.GOLD and AQUA, and for the runtime's `[games]` prefix and message. */
  colours: {GOLD: '#ffaa00', AQUA: '#55ffff', prefix: '#00aaaa', message: '#55ff55'},
  /** The flat world: a 9 by 9 floor, what Sam built before the scene, the blocks placed during it (by the moment
   * they land), and where the two of you stand. Coordinates are blocks: x to the right, y towards you, z up. */
  world: {
    size: 9,
    built: [
      [5, 1, 0], [6, 1, 0], [7, 1, 0], [5, 1, 1], [7, 1, 1], [5, 1, 2], [6, 1, 2], [7, 1, 2],
      [7, 2, 0], [7, 3, 0], [7, 2, 1], [7, 3, 1],
      [1, 2, 0],
    ],
    placed: [
      {at: 's1', by: 'sam', x: 7, y: 4, z: 0},
      {at: 's2', by: 'sam', x: 7, y: 4, z: 1},
      {at: 'a1', by: 'alex', x: 1, y: 3, z: 0},
      {at: 's3', by: 'sam', x: 7, y: 5, z: 0},
      {at: 's4', by: 'sam', x: 7, y: 5, z: 1},
      {at: 'a2', by: 'alex', x: 1, y: 4, z: 0},
    ],
    players: [
      {name: 'sam', x: 5.6, y: 4.6},
      {name: 'alex', x: 2.2, y: 4.4},
    ],
  },
  chat: {
    ask: {id: 'ask', from: 'sam', text: 'can my score be aqua?'},
    reply: {id: 'reply', from: 'alex', text: 'one sec'},
    reloaded: {id: 'reloaded', games: 'Reloaded my-game (5d2e7b18)'},
    nice: {id: 'nice', from: 'sam', text: 'aqua. nice'},
    points: {id: 'points', from: 'sam', text: 'wait, where did my 12 points go?'},
  },
} as const

/** What the scene shows, in words: for screen readers, and for the page's Markdown twin. */
export const swapLabel = `You (${swap.you}) and ${swap.friend} play on your dev server; the Minecraft window is yours. ${swap.friend} asks for an aqua score; you change NamedTextColor.GOLD to AQUA in src/game.ts and save. mk dev installs the new bundle, the chat says "[games] ${swap.chat.reloaded.games}", nobody is disconnected, and your next score shows in aqua, starting over at 1 because a new revision starts from init.`

/** The landing's cuts, which end on Sam's reply before anyone's score starts over. */
export const swapCutLabel = `You (${swap.you}) and ${swap.friend} play on your dev server. ${swap.friend} asks for an aqua score; you change NamedTextColor.GOLD to AQUA in src/game.ts and save. mk dev installs the new bundle, the chat says "[games] ${swap.chat.reloaded.games}", nobody is disconnected, and ${swap.friend} places a block and says "${swap.chat.nice.text}".`
