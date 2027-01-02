// Runs draft B: the name that is typed in is shown everywhere on the page and stands on the stage in blocks, players join
// by themselves until the visitor lets one in, and the small demos below answer to their controls.
import type {Guest} from './kit/address'
import type {Colour, Kind} from './kit/cast'

const names = ['Mia', 'Leo', 'Noor', 'Kai', 'Ida', 'Tom', 'Zoe', 'Ben', 'Ana', 'Max']
const from: Record<string, string> = {crt: 'Java 1.8', monitor: 'Java 26.4', phone: 'Bedrock, phone', pad: 'Bedrock, console'}
const colours: Colour[] = ['yellow', 'green', 'coral', 'purple', 'cyan', 'pink']
const clean = (s: string) => s.toLowerCase().replace(/[\s_.]+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/^-+/, '').replace(/-{2,}/g, '-').slice(0, 18)

export function start(root: HTMLElement) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const input = root.querySelector<HTMLInputElement>('.sizer input')!, ghost = root.querySelector<HTMLElement>('.ghost')!
  const status = root.querySelector<HTMLElement>('[role=status]')!
  const shown = [...root.querySelectorAll<HTMLElement>('[data-name]')]
  let word = input.value, onWord = (_: string) => {}
  const type = () => {
    const at = input.selectionStart ?? 99, next = clean(input.value)
    if (next !== input.value) { const back = input.value.length - next.length; input.value = next; input.setSelectionRange(at - back, at - back) }
    ghost.textContent = next || ' '
    word = next.replace(/-+$/, '') || 'your-server'
    shown.forEach((el) => (el.textContent = word))
    onWord(word)
  }
  input.addEventListener('input', type)
  input.addEventListener('focus', () => input.select(), {once: true})
  root.querySelector('form')!.addEventListener('submit', (e) => { e.preventDefault(); input.blur() })

  // ---- the console plays when it comes into view ----
  const consoleEl = root.querySelector<HTMLElement>('.console')!
  if (!calm.matches) {
    consoleEl.classList.add('wait')
    new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); consoleEl.classList.replace('wait', 'run') } }, {threshold: 0.4}).observe(consoleEl)
  }

  // ---- the versions ----
  const range = root.querySelector<HTMLInputElement>('#version')!, versions = range.dataset.versions!.split(',')
  const dial = root.querySelector<HTMLElement>('.dial')!, number = root.querySelector<HTMLElement>('.number')!, said = root.querySelector<HTMLElement>('[data-version]')!
  const turn = () => {
    const i = Number(range.value), v = versions[i]
    number.textContent = said.textContent = v
    range.setAttribute('aria-valuetext', `Java ${v}`)
    range.style.setProperty('--at', String((i / (versions.length - 1)) * 100))
    dial.dataset.age = i >= 7 ? 'new' : 'old'
  }
  range.addEventListener('input', turn); turn()

  // ---- a network that grows ----
  const servers = [...root.querySelectorAll<HTMLElement>('.servers li')], lines = [...root.querySelectorAll<HTMLElement>('.file [data-line]')], add = root.querySelector<HTMLButtonElement>('.add')!
  add.addEventListener('click', () => {
    let i = servers.findIndex((s) => s.hidden)
    if (i < 0) { for (const el of [...servers.slice(2), ...lines.slice(2)]) { el.hidden = true; el.classList.remove('fresh') } } else for (const el of [servers[i], lines[i]]) { el.hidden = false; el.classList.add('fresh') }
    i = servers.findIndex((s) => s.hidden)
    add.textContent = i < 0 ? 'Start again' : 'Add a server'
    status.textContent = `Gate has ${servers.filter((s) => !s.hidden).length} servers`
  })

  stage(root, calm, () => word, (f) => (onWord = f), status)
}

async function stage(root: HTMLElement, calm: MediaQueryList, word: () => string, watch: (f: (w: string) => void) => void, status: HTMLElement) {
  const box = root.querySelector<HTMLElement>('.stage')!, canvas = box.querySelector('canvas')!, tags = box.querySelector<HTMLElement>('.tags')!
  const light = () => document.documentElement.dataset.theme === 'light'
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('.invite button')]
  let next = 0
  const say = (kind: string) => { const name = names[next++ % names.length]; status.textContent = `${name} joined: ${from[kind]}`; return name }

  const probe = document.createElement('canvas').getContext('webgl2')
  if (!probe) { box.dataset.plain = ''; buttons.forEach((b) => b.addEventListener('click', () => say(b.dataset.kind!))); return }
  probe.getExtension('WEBGL_lose_context')?.loseContext()
  // the stage comes after the page, or at once when somebody wants to use it
  const touched = new Promise<void>((done) => { const go = () => done(); watch(go); buttons.forEach((b) => b.addEventListener('click', go, {once: true})); root.querySelector('.ask input')!.addEventListener('focus', go, {once: true}) })
  const waiting: string[] = [], keep = (e: Event) => { waiting.push((e.currentTarget as HTMLElement).dataset.kind!) }
  buttons.forEach((b) => b.addEventListener('click', keep))
  const idle = async () => {
    if (document.readyState !== 'complete') await new Promise((done) => addEventListener('load', done, {once: true}))
    await new Promise<void>((done) => ('requestIdleCallback' in window ? requestIdleCallback(() => done(), {timeout: 800}) : setTimeout(done, 200)))
  }
  await Promise.race([touched, idle()])
  const {Address} = await import('./kit/address')
  const small = Math.min(innerWidth, innerHeight) < 700
  const show = new Address(canvas, 'our-world', {shadow: small ? 1024 : 2048})
  let ratio = Math.min(2, devicePixelRatio)
  const fit = () => { const {width, height} = box.getBoundingClientRect(); show.tall = width < 640; show.stage.resize(Math.round(width), Math.round(height), ratio) }
  fit(); show.paper(light()); show.welcome(0)
  let clock = 5, last = 0, frame = 0, seen = true, slow = 0, px = 0, py = 0, sx = 0, sy = 0, auto = clock + 3.5, count = 0
  const known = new Map<Guest, {el: HTMLElement; until: number}>(), names2 = new Map<Guest, {name: string; kind: string}>()
  const invite = (kind: string, byHand: boolean) => {
    const g = show.invite(kind as Kind, colours[count++ % colours.length], clock, calm.matches)
    names2.set(g, {name: byHand ? say(kind) : names[next++ % names.length], kind})
    if (calm.matches) tag(g)
  }
  const tag = (g: Guest) => {
    const who = names2.get(g)
    if (!who) return
    const el = document.createElement('span'); el.innerHTML = `<b>${who.name}</b> <small>${from[who.kind]}</small>`
    tags.append(el); known.set(g, {el, until: clock + 3.2})
  }
  buttons.forEach((b) => { b.removeEventListener('click', keep); b.addEventListener('click', () => { auto = clock + 14; invite(b.dataset.kind!, true); wake() }) })
  watch((w) => { auto = Math.max(auto, clock + 4); show.write(w, calm.matches ? clock - 9 : clock); wake() })
  if (word() !== 'our-world') show.write(word(), clock)

  const draw = (time: number) => {
    frame = 0
    const dt = Math.min(0.05, last ? (time - last) / 1000 : 0.016), still = calm.matches
    last = time
    if (!still) { clock += dt; sx += (px - sx) * (1 - Math.exp(-dt * 4)); sy += (py - sy) * (1 - Math.exp(-dt * 4)) }
    if (!still && clock > auto) { auto = clock + 4.2; invite(['phone', 'crt', 'pad', 'monitor'][count % 4], false) }
    for (const g of show.live(clock, still ? 9 : dt)) tag(g)
    show.show(clock, sx, sy)
    for (const [g, t] of known) {
      const [x, y] = show.head(g), half = t.el.offsetWidth / 2, at = Math.min(show.stage.width - half - 12, Math.max(half + 12, x))
      const left = t.until - clock
      t.el.style.opacity = String(Math.min(1, Math.max(0, left * 4), Math.max(0.01, (3.2 - left) * 6)))
      t.el.style.transform = `translate(${at.toFixed(1)}px, ${Math.max(34, y).toFixed(1)}px) translate(-50%, -100%)`
      if (left < 0) { t.el.remove(); known.delete(g); names2.delete(g) }
    }
    if (!still && dt > 0.03) { if (++slow > 40 && ratio > 1) { ratio = Math.max(1, ratio - 0.35); slow = 0; fit() } } else slow = Math.max(0, slow - 0.5)
    if (!still) wake()
  }
  const wake = () => { if (!frame && seen && !document.hidden) frame = requestAnimationFrame(draw) }
  new ResizeObserver(() => { fit(); wake() }).observe(box)
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; last = 0; wake() }).observe(box)
  new MutationObserver(() => { show.paper(light()); wake() }).observe(document.documentElement, {attributeFilter: ['data-theme']})
  document.addEventListener('visibilitychange', () => { last = 0; wake() })
  if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5 }, {passive: true})
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); delete box.dataset.live; box.dataset.plain = '' })
  draw(performance.now())
  box.dataset.live = ''
  waiting.forEach((kind) => invite(kind, true))
}
