// Runs the scene at the top of a page: it loads after the page itself, takes the place of its picture, follows the
// pointer a little, shows who has just arrived, and rests while nobody sees it, while a film plays and for who asked for
// less motion. Without WebGL the picture stays.
import {graphics, idle, loop} from './loop'
import type {Stage} from './stage'

/** a small sign for three seconds: over the head of somebody, or `under` their feet, where it covers nothing that stands behind them */
export type Tag = {html: string; under?: boolean; spot(): [number, number]}
export type Show = {
  stage: Stage
  /** may somebody come without being asked? */
  auto: boolean
  live(now: number, dt: number): Tag[]
  show(now: number, px: number, py: number): void
  resize(aspect: number): void
}
export type Player<S> = {show: S; /** do something in it, and see it */ act(what: (show: S, now: number) => void): void; now(): number}
const shown = 3.2

/** the moment of the picture: everybody has come as far as in the picture that was made of it (scripts/home-art) */
export const opening = 11
export function open(show: Show) { for (let t = 0; t < opening; t += 1 / 30) show.live(t, 1 / 30) }

export async function play<S extends Show>(box: HTMLElement, load: (canvas: HTMLCanvasElement, shadow: number) => Promise<S>, {soon = new Promise<void>(() => {}), clock = opening, theme = (_: S, _light: boolean) => {}} = {}): Promise<Player<S> | undefined> {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), page = document.documentElement
  const canvas = box.querySelector('canvas')!, tags = box.querySelector<HTMLElement>('.tags')
  if (!graphics()) { box.dataset.plain = ''; return }
  await Promise.race([soon, idle()])
  const show = await load(canvas, Math.min(innerWidth, innerHeight) < 700 ? 1024 : 2048), {stage} = show
  let px = 0, py = 0, sx = 0, sy = 0
  const light = () => page.dataset.theme === 'light'
  const known: {tag: Tag; el: HTMLElement; until: number}[] = []
  const greet = (tag: Tag) => {
    if (!tags) return
    const el = document.createElement('span'); el.innerHTML = tag.html; tags.append(el)
    if (known.length > 2) known.shift()!.el.remove()
    if (stage.width < 640) known.forEach((k) => (k.until = Math.min(k.until, clock + 0.2))) // room for one
    known.push({tag, el, until: clock + shown})
  }
  const draw = (dt: number) => {
    if (!calm.matches) { clock += dt; sx += (px - sx) * (1 - Math.exp(-dt * 4)); sy += (py - sy) * (1 - Math.exp(-dt * 4)); show.live(clock, dt).forEach(greet) }
    show.show(clock, sx, sy)
    for (const k of [...known]) {
      const [x, y] = k.tag.spot(), half = k.el.offsetWidth / 2, high = k.el.offsetHeight, left = k.until - clock
      const top = k.tag.under ? Math.min(y, stage.height - high - 2) : Math.max(34, y) - high
      k.el.style.opacity = String(Math.min(1, Math.max(0, left * 4), Math.max(0.01, (shown - left) * 6)))
      k.el.style.transform = `translate(${Math.min(stage.width - half - 12, Math.max(half + 12, x)).toFixed(1)}px, ${top.toFixed(1)}px) translateX(-50%)`
      if (left < 0) { k.el.remove(); known.splice(known.indexOf(k), 1) }
    }
  }
  show.auto = !calm.matches
  theme(show, light())
  if (calm.matches) show.live(clock, 0) // nothing moves, so everything takes its place here
  const {again} = loop(box, canvas, {
    draw, still: () => calm.matches, rests: () => page.hasAttribute('data-film-plays'), plain: (on) => box.toggleAttribute('data-plain', on),
    fit: (width, height, ratio) => { show.resize(width / height); stage.resize(width, height, ratio) },
  })
  calm.addEventListener('change', () => { show.auto = !calm.matches; again() })
  new MutationObserver(() => { theme(show, light()); again() }).observe(page, {attributeFilter: ['data-theme', 'data-film-plays']})
  if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5 }, {passive: true})
  return {
    show, now: () => clock,
    act(what) {
      what(show, clock)
      // without motion the end of it is there at once
      if (calm.matches) { known.splice(0).forEach((k) => k.el.remove()); for (let i = 0; i < 90; i++) { clock += 0.1; show.live(clock, 0.1).forEach(greet) } known.forEach((k) => (k.until = clock + shown - 1)) }
      again()
    },
  }
}
