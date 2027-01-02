// Runs the page of Connect: the name that is typed in is shown everywhere on the page and stands on the stage in blocks,
// players join by themselves until the visitor lets one in, and the small demos below answer to their controls.
import type {Kind} from './kit/cast'
import {play} from './kit/play'

const names = ['Mia', 'Leo', 'Noor', 'Kai', 'Ida', 'Tom', 'Zoe', 'Ben', 'Ana', 'Max']
const from: Record<string, string> = {crt: 'Java 1.8', monitor: 'Java 26.4', phone: 'Bedrock, phone', tablet: 'Bedrock, tablet', pad: 'Bedrock'}
const clean = (s: string) => s.toLowerCase().replace(/[\s_.]+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/^-+/, '').replace(/-{2,}/g, '-').slice(0, 18)

export function start(root: HTMLElement) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const input = root.querySelector<HTMLInputElement>('.sizer input')!, ghost = root.querySelector<HTMLElement>('.ghost')!
  const status = root.querySelector<HTMLElement>('[role=status]')!
  let word = input.value, onWord = () => {}
  const type = () => {
    const at = input.selectionStart ?? 99, next = clean(input.value)
    if (next !== input.value) { const back = input.value.length - next.length; input.value = next; input.setSelectionRange(at - back, at - back) }
    ghost.textContent = next || ' '
    word = next.replace(/-+$/, '') || 'your-server'
    root.querySelectorAll('[data-name]').forEach((el) => (el.textContent = word))
    onWord()
  }
  input.addEventListener('input', type)
  input.addEventListener('focus', () => input.select(), {once: true})
  root.querySelector('form.ask')!.addEventListener('submit', (e) => { e.preventDefault(); input.blur() })

  // ---- the steps for each platform; the console plays when it comes into view, and again for another platform ----
  const setup = root.querySelector<HTMLElement>('.setup')!, consoleEl = setup.querySelector<HTMLElement>('.console')!, log = consoleEl.querySelector('.log')!
  const platforms: {id: string; folder: string; add: string; log: [string, string][]}[] = JSON.parse(setup.dataset.platforms!), joined = [...log.children].slice(-2)
  const tabs = [...setup.querySelectorAll<HTMLButtonElement>('[data-platform]')]
  const line = ([who, text]: [string, string], i: number) => {
    const p = log.children[0].cloneNode() as HTMLElement, tag = document.createElement('em'), name = Object.assign(document.createElement('span'), {textContent: word})
    name.dataset.name = ''; tag.textContent = `[${who}]`; p.style.setProperty('--i', String(i)); p.className = ''; for (const a of log.children[0].attributes) if (a.name.startsWith('data-astro')) { p.setAttribute(a.name, ''); tag.setAttribute(a.name, '') }
    const [before, after] = text.split('NAME')
    p.append(tag, ' ', before)
    if (after) { const b = document.createElement('b'); b.append(name, after); p.append(b); p.className = 'hit' } else if (after === '') p.append(name)
    return p
  }
  tabs.forEach((tab) => tab.addEventListener('click', () => {
    const p = platforms.find((it) => it.id === tab.dataset.platform)!
    tabs.forEach((t) => t.setAttribute('aria-pressed', String(t === tab)))
    setup.querySelector('[data-add]')!.textContent = p.add; setup.querySelector('[data-folder]')!.textContent = p.folder
    log.replaceChildren(...p.log.map(line), ...joined)
    if (!calm.matches) { consoleEl.classList.remove('wait', 'run'); void consoleEl.offsetWidth; consoleEl.classList.add('run') }
  }))
  if (!calm.matches) {
    consoleEl.classList.add('wait')
    new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); consoleEl.classList.replace('wait', 'run') } }, {threshold: 0.4}).observe(consoleEl)
  }

  // ---- the video from YouTube, which loads only when somebody plays it ----
  root.querySelector('[data-video]')!.addEventListener('click', (e) => {
    const button = e.currentTarget as HTMLElement, frame = document.createElement('iframe')
    frame.src = `https://www.youtube-nocookie.com/embed/${button.dataset.video}?autoplay=1`; frame.allow = 'autoplay; encrypted-media; picture-in-picture'; frame.allowFullscreen = true
    frame.title = button.getAttribute('aria-label')!.replace(/^Play the video from YouTube: /, ''); button.replaceWith(frame); frame.focus()
  })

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

  // ---- the stage ----
  const box = root.querySelector<HTMLElement>('.stage')!, ask = root.querySelector('.ask input')!, buttons = [...root.querySelectorAll<HTMLButtonElement>('.pick button')]
  let next = 0
  const tag = (kind: string) => `<b>${names[next++ % names.length]}</b> <small>${from[kind]}</small>`
  const soon = new Promise<void>((done) => { ask.addEventListener('focus', () => done(), {once: true}); buttons.forEach((b) => b.addEventListener('click', () => done(), {once: true})) })
  const run = play(box, async (canvas, shadow) => {
    const {Address} = await import('./kit/address'), show = new Address(canvas, 'our-world', {shadow}), {width, height} = box.getBoundingClientRect()
    show.hello = tag; show.resize(width / height); show.welcome(0)
    return show
  }, {soon, clock: 5, theme: (show, light) => show.paper(light)})
  let written = 'our-world'
  const named = () => box.toggleAttribute('data-named', word !== 'our-world')
  named()
  onWord = async () => { named(); (await run)?.act((show, now) => { if (written === word) return; written = word; show.next = Math.max(show.next, now + 4); show.write(word, now) }) }
  if (word !== written) onWord()
  buttons.forEach((b) => b.addEventListener('click', async () => {
    const kind = b.dataset.kind!, who = names[next % names.length], sign = tag(kind)
    status.textContent = `${who} joined: ${from[kind]}`
    ;(await run)?.act((show, now) => show.let(kind as Kind, now, sign))
  }))
}
