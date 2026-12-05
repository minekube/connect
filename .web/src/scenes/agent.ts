// Ask the agent (SCRIPT.md, scene 3): Sam's question from the swap, answered from the devtools. The tools are the
// effect-ui MCP server's; the sessions, entries and Models are the swap's (scene 1) and the replay's (scene 2).

export const agent = {
  title: 'my-game - your coding agent',
  ask: "sam lost his points when i changed the score colour. bug?",
  /** The tool calls, each with the one line the agent shows of its result. */
  calls: [
    {id: 'sessions', tool: 'list_sessions', args: '', result: '2 sessions: Round a41f09c2, ended 14:02:51 · Round 5d2e7b18, live'},
    {id: 'state', tool: 'get_state', args: 'a41f09c2 #51', result: 'scores: { "77bfcc1c…": 12, "b2fd8387…": 4 }'},
    {id: 'entries', tool: 'list_entries', args: '5d2e7b18', result: '#2 Mounted scores: {} · #4 Update PlacedBlock (b2fd8387…) · #5 CommandStarted round/ShowScore'},
  ],
  answer:
    "Not a bug. Saving made a new revision, 5d2e7b18, and a new revision starts with a fresh Model from init, so every score began at 0. The world kept its blocks. Sam's 12 points (player 77bfcc1c…) are in the last state of the previous session, a41f09c2.",
  joke: "tell sam it's a feature",
  honest: "I can read the game through the devtools, but I can't send it anything, chat included. That one is yours.",
  /** The devtools beside it: the two sessions, and the entries each tool call looks at. */
  sessions: [
    {id: 'a41f09c2', state: 'ended 14:02:51'},
    {id: '5d2e7b18', state: 'live'},
  ],
  old: [
    {seq: 49, kind: 'Update', what: 'PlacedBlock'},
    {seq: 50, kind: 'CommandStarted', what: 'round/ShowScore'},
    {seq: 51, kind: 'CommandEnded', what: 'round/ShowScore'},
    {seq: 52, kind: 'Unmounted', what: '/Minekube/Round[0]'},
  ],
  oldModel: ['scores: {', '  "77bfcc1c…": 12,', '  "b2fd8387…": 4', '}'],
  now: [
    {seq: 2, kind: 'Mounted', what: '/Minekube/Round[0]'},
    {seq: 3, kind: 'SubscriptionStarted', what: 'BlockPlaceEvent'},
    {seq: 4, kind: 'Update', what: 'PlacedBlock'},
    {seq: 5, kind: 'CommandStarted', what: 'round/ShowScore'},
    {seq: 6, kind: 'CommandEnded', what: 'round/ShowScore'},
  ],
  nowModel: ['scores: {}'],
  /** The live session's Model at its newest entry, before the agent looks: your one point since the save. */
  latestModel: ['scores: {', '  "b2fd8387…": 1', '}'],
} as const

/** What the scene shows, in words: for screen readers, and for the page's Markdown twin. */
export const agentLabel = `You ask your coding agent: "${agent.ask}" It calls list_sessions, get_state and list_entries on the effect-ui MCP server while the devtools show each session, and answers: "${agent.answer}" You write "${agent.joke}", and it answers: "${agent.honest}"`
