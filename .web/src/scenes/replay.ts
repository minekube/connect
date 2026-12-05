// Every session is a test (SCRIPT.md, scene 2): the afternoon of the swap, recorded on the server before you saved,
// replayed by `bun test`. The report's lines are bun's own, from a run of the template's tests with a recording.

const recording = '2026-12-05T13-41-07.215Z-a41f09c2.ndjson'

export const replay = {
  recording,
  /** The game's instance in the recording, as the runtime mounts it. */
  path: '/Minekube/Round[0]',
  /** Who placed each block in that session, in order: Sam's 12 and your 4. */
  placed: ['sam', 'sam', 'alex', 'sam', 'sam', 'sam', 'alex', 'sam', 'sam', 'sam', 'alex', 'sam', 'sam', 'sam', 'sam', 'alex'],
  /** The start of each player's offline id, as the Model keys them (the same ids as the template's tests). */
  ids: {sam: '77bfcc1c', alex: 'b2fd8387'},
  /** The first entries: SessionStarted, Mounted, SubscriptionStarted; then three per block (Update, the Command's start and end). */
  firstUpdate: 4,
  perBlock: 3,
  commands: [`cp …/recordings/my-game/${recording} recordings/`, 'bun test'],
  report: {
    header: 'bun test v1.4.4 (38afee6c8)',
    file: 'src/Round.test.ts:',
    tests: [
      'Round rules > each placed block scores a point for its player [1.13ms]',
      'Round rules > scores never mix up players, in any order [4.69ms]',
      `recorded sessions > recordings/${recording} [5.00ms]`,
    ],
    summary: [' 3 pass', ' 0 fail', ' 102 expect() calls', 'Ran 3 tests across 1 file. [146.00ms]'],
  },
  /** The scene slows the replay down to be seen; it says so, with the real time. */
  slowed: 'Slowed down to be seen: the replay took 5 ms.',
} as const

/** What the scene shows, in words: for screen readers, and for the page's Markdown twin. */
export const replayLabel = `You copy the session you played into recordings/ and run bun test. The replay passes through each of its ${replay.placed.length} placed blocks with today's rules, and bun reports 3 pass, 0 fail.`
