// Plays a scene: one clock `t`, and everything on screen is a function of it. Pausing, restarting and holding while
// the reader points at something are only the clock stopping. The markup says what depends on the clock:
//
// - `data-at="from..until"` shows an element during a range of named moments (`data-on` while it holds);
// - `data-typed="id"` shows its text key by key, with a caret while it is being typed; the untyped rest keeps its
//   room, so nothing around it moves while it is typed;
// - `data-words="id"` streams its text word by word;
// - `data-hold` holds the scene while the reader points at it;
// - `data-tail` keeps a stack's newest line at its bottom, like a terminal or a chat: the stack is laid out from the
//   top and moved up by a transform, so lines that leave at the top do not shift the page's layout;
// - the root's `data-focus` names the window in front.
//
// The page is drawn at the scene's end (see `shown`), so readers without scripts, and readers who prefer less
// motion, see the whole story at once. With scripts the scene waits at its poster moment, dimmed under a play
// button; that press is also what starts the sound.
import {holds, type Plan} from './script'
import {sceneSound} from './sound'
import {typedAt} from './typing'

/** The longest step a playing clock takes between two frames; anything longer (a stalled tab) is cut to this. */
const LONGEST_FRAME = 0.1

export function mountScene(root: HTMLElement, plan: Plan): void {
  const moment = (name: string | undefined, fallback: number) => (name !== undefined && name !== '' ? (plan.at[name] ?? fallback) : fallback)
  const from = moment(root.dataset.from, 0)
  const until = moment(root.dataset.until, plan.end)
  const poster = Math.min(Math.max(plan.poster, from), until)

  const ranges = [...root.querySelectorAll<HTMLElement>('[data-at]')].map((el) => ({el, range: el.dataset.at ?? ''}))
  const typed = [...root.querySelectorAll<HTMLElement>('[data-typed]')].map((el) => {
    const keys = plan.keys[el.dataset.typed ?? ''] ?? []
    const text = el.textContent ?? ''
    // What is typed so far, then the rest, unseen but in its place.
    const done = document.createElement('span')
    const rest = document.createElement('span')
    done.className = 'typed'
    rest.className = 'untyped'
    el.replaceChildren(done, rest)
    return {el, done, rest, text, keys, last: -1}
  })
  const tails = [...root.querySelectorAll<HTMLElement>('[data-tail]')].map((el) => ({el, last: NaN}))
  const lits = [...root.querySelectorAll<HTMLElement>('[data-lit]')].map((el) => ({el, range: el.dataset.lit ?? ''}))
  const windows = [...root.querySelectorAll<HTMLElement>('[data-win]')]
  const streamed = [...root.querySelectorAll<HTMLElement>('[data-words]')].map((el) => {
    const flow = plan.words[el.dataset.words ?? ''] ?? {at: 0, rate: 1}
    return {el, words: (el.textContent ?? '').split(' '), flow, last: -1}
  })

  let t = poster
  let started = false
  let paused = false
  let held = false
  let visible = false
  let frame = 0
  let previous = 0
  const run = {}

  function draw(time: number): void {
    for (const {el, range} of ranges) el.toggleAttribute('data-on', holds(plan, range, time))
    for (const {el, range} of lits) el.toggleAttribute('data-lit-on', holds(plan, range, time))
    for (const entry of typed) {
      const count = typedAt(entry.text, entry.keys, time).length
      if (count !== entry.last) {
        entry.done.textContent = entry.text.slice(0, count)
        entry.rest.textContent = entry.text.slice(count)
        entry.last = count
      }
      const first = entry.keys[0] ?? Infinity
      const last = entry.keys.at(-1) ?? -Infinity
      entry.el.toggleAttribute('data-typing', time >= first - 0.4 && time < last + 0.5)
    }
    for (const entry of streamed) {
      const count = Math.max(0, Math.min(entry.words.length, Math.floor((time - entry.flow.at) * entry.flow.rate) + 1))
      const shownCount = time < entry.flow.at ? 0 : count
      if (shownCount !== entry.last) {
        entry.el.textContent = entry.words.slice(0, shownCount).join(' ')
        entry.last = shownCount
      }
    }
    for (const tail of tails) {
      const bottom = Math.max(0, ...[...tail.el.children].map((child) => child instanceof HTMLElement && child.offsetParent !== null ? child.offsetTop + child.offsetHeight : 0))
      const room = tail.el.clientHeight - Number.parseFloat(getComputedStyle(tail.el).paddingBottom)
      const shift = Math.round(bottom - room)
      if (shift !== tail.last) {
        tail.el.style.setProperty('--tail', `${-shift}px`)
        tail.last = shift
      }
    }
    const focus = plan.focus.findLast((f) => time >= f.at)
    if (focus === undefined) return
    root.dataset.focus = focus.on
    for (const win of windows) win.toggleAttribute('data-front', win.dataset.win === focus.on)
  }

  /** How much of the scene is on screen, from 0 to 1; sound follows it. */
  function presence(): number {
    const box = root.getBoundingClientRect()
    const seen = Math.min(box.bottom, innerHeight) - Math.max(box.top, 0)
    return Math.max(0, Math.min(1, seen / Math.min(box.height, innerHeight)))
  }

  /** Plays the clock from `before` to `after`: every sound on the way, the drawing at the end. */
  function advance(before: number, after: number): void {
    const near = presence()
    if (near > 0.001)
      for (const cue of plan.cues)
        if (cue.at > before && cue.at <= after) sceneSound.cue(cue.kind, cue.side, cue.level * near * near)
    t = after
    draw(after)
  }

  const done = () => t >= until
  const running = () => started && !paused && !done()

  function sync(): void {
    root.toggleAttribute('data-idle', !started)
    root.toggleAttribute('data-paused', started && paused)
    root.toggleAttribute('data-done', started && done())
    const toggle = root.querySelector<HTMLButtonElement>('[data-toggle]')
    if (toggle !== null) toggle.setAttribute('aria-label', done() ? 'Play again' : paused ? 'Resume' : 'Pause')
    sceneSound.playing(run, running())
    if (running() && visible && frame === 0) {
      previous = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }

  function tick(now: number): void {
    frame = 0
    const step = Math.min(LONGEST_FRAME, (now - previous) / 1000)
    previous = now
    if (!running() || !visible) return sync()
    if (!held && !document.hidden) advance(t, Math.min(until, t + step))
    if (done()) return sync()
    frame = requestAnimationFrame(tick)
  }

  function restart(): void {
    paused = false
    t = from
    draw(from)
  }

  // Every press may start or wake the sound, since browsers allow it only from a gesture.
  const press = (action: () => void) => () => {
    action()
    sync()
    sceneSound.start()
  }

  // Readers who prefer less motion see the end, which the page was drawn at, with nothing to control.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.setAttribute('data-still', '')
    t = until
    draw(until)
    return
  }

  root.setAttribute('data-live', '')
  draw(t)
  sync()

  root.querySelector('[data-play]')?.addEventListener('click', press(() => {
    started = true
    restart()
  }))
  root.querySelector('[data-toggle]')?.addEventListener('click', press(() => {
    if (done()) restart()
    else paused = !paused
  }))
  root.querySelector('[data-restart]')?.addEventListener('click', press(restart))
  const mute = root.querySelector<HTMLButtonElement>('[data-mute]')
  mute?.addEventListener('click', () => sceneSound.set(!sceneSound.on))
  sceneSound.subscribe((on) => {
    mute?.setAttribute('aria-pressed', String(!on))
    mute?.setAttribute('aria-label', on ? 'Mute' : 'Unmute')
  })

  // What the reader points at holds the scene while they read it. Only a pointer that moves there holds it: text
  // appearing under a mouse that rests over the scene (as it does right after the play press) does not.
  for (const spot of root.querySelectorAll<HTMLElement>('[data-hold]')) {
    spot.addEventListener('pointermove', (event) => {
      if (held || event.pointerType !== 'mouse' || (event.movementX === 0 && event.movementY === 0)) return
      held = true
      root.toggleAttribute('data-held', true)
    })
    spot.addEventListener('pointerleave', () => {
      held = false
      root.toggleAttribute('data-held', false)
    })
  }

  // The clock runs only while the scene is on screen.
  new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting)
    sync()
  }).observe(root)
}
