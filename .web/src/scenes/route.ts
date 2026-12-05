// Routed by labels (SCRIPT.md, scene 4): the dev network of `mk server --network`, with the template's lobby
// bundle. The chat lines are the lobby network's own (template network/Lobby.ts, checked by the lobby-network
// example's end-to-end test), and `mk instances` prints its columns as tools/minekube-cli/registry.ts does.

export const route = {
  player: 'sam',
  /** The dev network: the relay players join, the proxy, and Velocity's server names with their selectors. */
  relay: 'relay :25577',
  proxy: {name: 'proxy', label: 'minekube.com/entry=true'},
  servers: [
    {name: 'lobby', selector: 'stage=lobby'},
    {name: 'arena', selector: 'game=arena'},
  ],
  /** Paper instances only: their system labels are the platform and its Minecraft version. */
  list: 'mk instances --network dev -l minekube.com/platform=paper',
  instances: (lobby: number, arena: number) => [
    `8b41e0c7a9f2  online   ${`${lobby}/20`.padEnd(7)}  minekube.com/platform=paper,minekube.com/version=26.3,stage=lobby`,
    `c07d5e93b1a8  online   ${`${arena}/20`.padEnd(7)}  game=arena,minekube.com/platform=paper,minekube.com/version=26.3`,
  ],
  /** What Sam types, and what the network says back. */
  lobby: '/lobby',
  sending: 'Sending you to the lobby.',
  back: '/server arena',
  /** The arena closes (an operator's `kick sam Closing the arena` on its console). */
  kicked: 'arena kicked you (Closing the arena). You are back in the lobby.',
  /** Sam's connection to the network: one, all the way through. */
  connection: '1 connection',
} as const

/** What the scene shows, in words: for screen readers, and for the page's Markdown twin. */
export const routeLabel = `The dev network: ${route.player} joins at the relay, and the proxy sends him to the arena, the server whose labels match game=arena. He types /lobby and the proxy moves him to the server matching stage=lobby; /server arena moves him back. When the arena kicks him, the network sends him to the lobby instead of disconnecting him: one connection the whole time. mk instances lists the Paper servers with their labels before and after.`
