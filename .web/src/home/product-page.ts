// Runs the top of a product page: its scene, and what can be tried out in it.
import {open, play} from './kit/play'

/** as in its picture, so that one takes the place of the other unseen */
const ready = <S extends Parameters<typeof open>[0]>(scene: S, canvas: HTMLCanvasElement) => { const {width, height} = canvas.getBoundingClientRect(); scene.resize(width / height); open(scene); return scene }

const scenes = {
  async gate(hero: HTMLElement, box: HTMLElement, say: (text: string) => void) {
    const pick = hero.querySelector('.pick')!, add = pick.querySelector<HTMLButtonElement>('.main')!, servers = [...pick.querySelectorAll<HTMLButtonElement>('[data-server]')]
    const run = play(box, async (canvas, shadow) => ready(new (await import('./kit/heroes/gate')).Scene(canvas, {shadow}), canvas), {soon: used(pick)})
    pick.addEventListener('click', async (e) => {
      const button = (e.target as Element).closest('button')
      if (!button) return
      const name = button.dataset.server
      if (!name) {
        const next = servers.find((s) => s.hidden)
        if (next) next.hidden = false; else servers.slice(2).forEach((s) => (s.hidden = true))
        add.textContent = servers.some((s) => s.hidden) ? 'Add a server' : 'Start again'
        say(next ? `The server ${next.dataset.server} is there. Gate has ${servers.filter((s) => !s.hidden).length} servers.` : 'Gate has 2 servers.')
      }
      const player = await run
      if (!player) { if (name) say(`A player goes to ${name}`); return }
      player.act((scene) => { if (name) say(`${scene.join(name)} goes to ${name}`); else scene.add() })
    })
  },
  async geyserite(hero: HTMLElement, box: HTMLElement, say: (text: string) => void) {
    const pick = hero.querySelector('.pick')!
    const run = play(box, async (canvas, shadow) => ready(new (await import('./kit/heroes/geyserite')).Scene(canvas, {shadow}), canvas), {soon: used(pick)})
    pick.addEventListener('click', async (e) => {
      const kind = (e.target as Element).closest<HTMLElement>('[data-kind]')
      if (!kind) return
      const player = await run
      if (player) player.act((scene) => say(scene.cross(kind.dataset.kind!))); else say(`A player joined: ${kind.textContent!.trim()}`)
    })
  },
  async vivianite(hero: HTMLElement, box: HTMLElement, say: (text: string) => void) {
    const pair = hero.querySelector<HTMLElement>('.pair')!, versions = pair.dataset.versions!.split(','), ranges = [...pair.querySelectorAll<HTMLInputElement>('input')]
    const now = () => ranges.map((r) => versions[Number(r.value)])
    const turn = (range: HTMLInputElement) => {
      const version = versions[Number(range.value)], min = Number(range.min)
      range.style.setProperty('--at', String(((Number(range.value) - min) / (Number(range.max) - min)) * 100))
      range.setAttribute('aria-valuetext', version); range.closest('label')!.querySelector('output')!.textContent = version
    }
    ranges.forEach(turn)
    const run = play(box, async (canvas, shadow) => ready(new (await import('./kit/heroes/vivianite')).Scene(canvas, {shadow}), canvas), {soon: used(pair)})
    for (const range of ranges) {
      range.addEventListener('input', async () => {
        turn(range)
        const version = versions[Number(range.value)], player = await run
        player?.act((scene) => scene.set(range.name as 'player' | 'server', version, versions.indexOf(version) < versions.indexOf('1.14')))
      })
      range.addEventListener('change', () => { const [player, server] = now(); say(`A player with ${player} can play on a server with ${server}`) })
    }
  },
  async cloud(hero: HTMLElement, box: HTMLElement) {
    const pick = hero.querySelector('.pick')!, buttons = [...pick.querySelectorAll<HTMLButtonElement>('[data-ground]')], texts = [...hero.querySelectorAll<HTMLElement>('[data-text]')]
    const run = play(box, async (canvas, shadow) => ready(new (await import('./kit/heroes/cloud')).Scene(canvas, {shadow}), canvas), {soon: used(pick)})
    buttons.forEach((button) => button.addEventListener('click', async () => {
      const name = button.dataset.ground!
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)))
      texts.forEach((t) => (t.hidden = t.dataset.text !== name))
      ;(await run)?.act((scene) => scene.pick(name))
    }))
  },
}

/** when somebody reaches for the controls, the scene comes at once */
function used(part: Element) {
  return new Promise<void>((done) => { for (const e of ['pointerdown', 'focusin']) part.addEventListener(e, () => done(), {once: true}) })
}

export function start(hero: HTMLElement) {
  const status = hero.querySelector('[role=status]')!
  scenes[hero.dataset.scene as keyof typeof scenes](hero, hero.querySelector('.stage')!, (text) => (status.textContent = text))
}
