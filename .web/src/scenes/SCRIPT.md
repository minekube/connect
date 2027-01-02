# Minekube Games scenes: the script

The shooting script for the short films the Games pages play. Each scene says
what the reader sees, hears and reads, and what they should feel. Plan a change
here first, then make it in the scene's content file. `SCENES.md` says how the
scenes are built.

## The film in one breath

You and a friend are building on your dev server. Your friend asks for a small
change. You make it in your editor and save, and the game changes under both of
you while neither of you leaves. Later, the session you played runs as a test,
your coding agent explains what happened from the devtools, and a network moves
a player between servers by their labels without dropping them.

- Challenge: change a Minecraft game without a restart, a reconnect or a guess.
- Outcome: the change is in the game the moment you save, everyone stays
  connected, and every step can be read and replayed.

## Cast

- You, the reader, playing as `alex`. Hands on the keyboard, few words.
- Sam (`sam`), your friend on the same network, playing on your dev server.
  Friendly, curious, a little impatient. The players in the template's tests
  are `alex` and `sam` too, so the scenes and the code use the same people.
- Your coding agent: capable and honest. It reads the game through the
  devtools and says what it cannot do.
- Nobody explains the product. People play, type and save; the product shows
  up in what keeps working.

## How we come across

- Builders showing builders: calm, specific, a little dry.
- Show, then say. The text before a scene sets the question; the scene answers
  it; the text after it names what changed.
- Every line on screen is what the product prints, in the form it prints it:
  `mk dev`'s install line, the action bar's `✔ my-game reloaded · <revision>`, `bun test`'s
  report, `mk instances list`' columns, the lobby bundle's chat lines.
- Honest about the edges: a new revision starts with a fresh Model, so the
  scores start over, and the scenes show it.

## The feeling curve

Recognition (a friend asks for a change while you play) -> suspense (will this
kick us?) -> relief (it just changed, we are still here) -> a laugh (where did
my points go?) -> trust (the session is a test, the agent knows why) ->
confidence (the network does the same for players moving between servers).

## Continuity

One afternoon, one project (`my-game`), one dev server at `localhost:25569`.
Revision `a41f09c2` runs while you play; saving makes `5d2e7b18`. Sam has 12
points and you have 4 when you save. Every scene uses these names, numbers and
times.

## Scenes

### 1. The swap (`SwapScene`, content `swap.ts`)

- Where: the Games landing's "How it works", the quick start's "Change it while
  you play", How it works' "Live swap", and a short cut of it on the minekube.com home.
- On screen: your editor (`src/game.ts`, with `mk dev .` running in its
  terminal panel) beside your Minecraft window: a flat world drawn in the site's
  own lines and colours, you and Sam as two figures with name tags, the action
  bar above the hotbar, the chat in the corner. On a phone the two windows
  stack and the one you work in comes to the front.
- Beats: Sam places blocks. You place one: the action bar says `Score: 4` in
  gold. Sam types `can my score be aqua?`. You answer `one sec`, switch to the
  editor, double-click `GOLD`, type `AQUA` and save. `mk dev` prints its
  install line; one tick later the action bar says `✔ my-game reloaded ·
  5d2e7b18` for 3 s. Sam kept building through it. Sam places a block and sees his
  own score in aqua: `aqua. nice`. You place a block: `Score: 1`, in aqua. Sam:
  `wait, where did my 12 points go?`. The action bar on screen is always yours
  (the window's title says so); Sam's 12 is on his screen.
- Sound: a soft clack per block, a ping for Sam's messages, keys and Return
  for yours, a click per click, two keys for save, a tick for the terminal
  line, a bright rise for the reload.
- Feel: suspense, relief, a laugh at the end.
- The landing cuts end on `aqua. nice`, before anyone's score starts over: next
  to "players stay connected" the reset would read as lost state. The Games
  landing plays from the start (`cut="swap"`), the minekube.com home from Sam's
  question (`cut="short"`). The docs play the whole arc, which the replay and
  agent scenes resolve.

### 2. Every session is a test (`ReplayScene`, content `replay.ts`)

- Where: Testing and recordings.
- On screen: the session Sam and you just played, as the devtools list it
  (Mounted, the subscription, every PlacedBlock and ShowScore), beside a
  terminal. You run `bun test`; each recorded entry lights as the replay passes
  it, faster and faster, then the reporter prints the three tests and
  `3 pass`, `0 fail`.
- Sound: keys and Return, a quiet tick per replayed entry, a chime at the end.
- Feel: "the afternoon I played is now a test I didn't write".

### 3. Ask the agent (`AgentScene`, content `agent.ts`)

- Where: Devtools and agents.
- On screen: your agent's terminal beside the devtools. You type Sam's
  question in your own words. The agent calls `list_sessions`, `get_state` on
  the old session and `list_entries` on the new one; the devtools follow each
  call. It answers: not a bug, a new revision starts from `init`; Sam's 12
  points are in the last state of the previous session. You: `tell sam it's a
  feature`. The agent: it can read the game, not chat in it.
- Sound: keys and Return, a tick per tool call, a soft chime when it answers.
- Feel: trust. The agent looked before it answered, and said what it can't do.

### 4. Routed by labels (`RouteScene`, content `route.ts`)

- Where: Labels and selectors.
- On screen: a terminal with `mk instances list --network dev` (the proxy, the lobby
  with `stage=lobby`, the arena with `game=arena`) beside the dev network:
  Sam's connection comes in at the relay, through the proxy, to the arena.
  Sam types `/lobby`: `Sending you to the lobby.`, the `stage=lobby` selector
  lights and Sam moves. Back to the arena with `/server arena`. The arena
  closes: `arena kicked you (Closing the arena). You are back in the lobby.`
  A counter shows one connection the whole time.
- Sound: keys and Return, a link blip for each move, a low warning for the
  kick, then the blip as Sam lands in the lobby.
- Feel: confidence. Servers come and go by label; the player never notices.

## Still to decide

- Whether the Games landing should also carry the replay scene beside its
  "Every session is a test" section, or keep one scene per page there too.
