# How the scenes are made

`SCRIPT.md` says what happens in each scene. This file says how a scene is built
and why, so whoever changes one next (a person or a coding agent) keeps the
intent.

## The idea

A scene is a short film the reader plays: play, pause, restart and mute, and
pointing at a line to read it holds the scene. It is built from live markup, not
video, and it is done when a reader understands it without the text around it.

- People act; nobody explains the product. The product shows in what keeps
  working: the chat line after a save, Sam still standing there.
- Real interfaces, never screenshots: an editor with the template's own code,
  `mk dev`'s own install line, bun's own report, the devtools' own words, the
  lobby network's own chat lines. A line the product prints is quoted in the form
  it prints it; where a path depends on your machine it is shortened with `…`.
- Continuity: one afternoon, one project, the same revisions (`a41f09c2`, then
  `5d2e7b18`), the same players (`alex` and `sam`, as in the template's tests),
  the same entry numbers in the replay and the devtools.
- Show, then say: the sentence before a scene sets the question, the scene
  answers it, the text after it names what changed.
- The world is drawn in the site's own lines and colours (`engine/draw.ts`):
  no game textures, no game logos. We looked at rendering a real recorded world
  with our own browser renderer: it needs the game's client JAR in the browser
  (tens of megabytes, and the game's own textures), so it is not for a docs page.

## Anatomy of a scene

- Content lives in a typed file per scene (`swap.ts`, `replay.ts`, `agent.ts`,
  `route.ts`): every line, name, number and time. Change words there.
- The timeline is a plan (`swap-plan.ts`, ...), written with `engine/script.ts`
  in the order things happen. Each beat starts where the last one ended, typing
  takes as long as its text does in a human rhythm (`engine/typing.ts`, seeded by
  the text so it types the same way every time), and nothing is hand-timed in
  milliseconds. The plan holds every moment, key, sound and focus change.
- Everything on screen is a function of one clock `t` (`engine/player.ts`). The
  markup says what depends on it: `data-at="from..until"` shows an element during
  a range of moments, `data-lit` lights it, `data-typed` types its text,
  `data-words` streams an answer, `data-hold` holds the clock while a mouse points
  at it, and the root's focus brings a window to the front. Pausing, restarting
  and holding are the clock stopping.
- The page is drawn at the scene's end (`shown` in `engine/script.ts`), so
  readers without scripts and readers who prefer less motion see the whole story.
  With scripts the scene waits at its poster moment, dimmed under a play button.
- Each scene's description (`swapLabel`, ...) is what screen readers hear and
  what the page's Markdown twin says instead of the scene (`plugins/llms.ts`).

## Sound

`engine/sound.ts` synthesises every cue in the browser: nothing is downloaded.
No audio exists until the reader presses play (that press is the gesture
browsers ask for), and one mute switch serves the whole page, remembered on the
device. Different meanings sound different: a clack for a block, a ping for a
message from someone else, keys and a firmer Return for typing, two keys for
save, a tick for a terminal line or a tool call, a bright rise for the reload, a
low fall for the kick, a glassy blip for a player moving, a chime when tests pass
or an answer arrives. Sound follows how much of the scene is on screen and stops
with it; the clock runs only while the scene is visible.

## Rules from review

- A scene fits one screen: from a 1366 by 768 laptop up, and on a 360 px phone.
  On narrow containers (under 40rem) the windows stack and the one in front comes
  to the top, the others peeking out behind it.
- Inside a scene, use only characters the mono font has. Geist Mono has `…` and
  `·`, not `✓` or `●`: bun's `(pass)` form is used, and dots are drawn in CSS.
- Hold only on small reading spots (the chat, an answer), and only for a pointer
  that moves there: text appearing under a resting mouse must not stop the film.
- The site's list spacing (`li + li`) and inline code styles stay out of scenes.
- A terminal's oldest lines leave at the top under a short fade, never cut in
  half.
- Nothing in a scene shifts the page's layout, so playing one adds no layout
  shift: typed text keeps the room of its whole text while it is typed, a word
  that changes keeps one cell for its old and new form, and a stack whose newest
  line sits at its bottom (`data-tail`: terminals and chats) is laid out from the
  top and moved by a transform.
- Everything inside a window is the one mono at regular weight.

## Checking a scene

`bun run test:scenes` checks the timelines: every typed character has its key
sound, every sound plays inside its scene and in order, the beats come in the
script's order (save, install, reload; the kick before the landing), and every
moment the markup names exists. Then play each scene through in Chrome at 1440,
1366 by 768 and 360 px, in both themes, with reduced motion on, and look at every
moment, not only the end. Measure layout shift while it plays; it stays near 0.
