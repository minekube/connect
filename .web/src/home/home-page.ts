// Runs the home page: the group of mascots on the poster, and the videos of the products while they are in view.
import type {Giant} from './kit/giant'
import {graphics, idle, loop} from './kit/loop'

export function start(root: HTMLElement) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const videos = [...root.querySelectorAll<HTMLVideoElement>('video[data-src]')]
  // loaded and decoded some way ahead, playing only while there is something to see of it
  const ahead = new IntersectionObserver((list) => list.forEach(({target, isIntersecting}) => {
    const v = target as HTMLVideoElement
    if (isIntersecting && !calm.matches && !v.src) { v.preload = 'auto'; v.src = v.dataset.src! }
  }), {rootMargin: '900px'})
  const watch = new IntersectionObserver((list) => list.forEach(({target, intersectionRatio}) => {
    const v = target as HTMLVideoElement
    if (intersectionRatio > 0.2 && !calm.matches) { if (!v.src) v.src = v.dataset.src!; if (v.paused) v.play().catch(() => {}) } else if (!v.paused) v.pause()
  }), {threshold: [0, 0.2, 0.25]})
  videos.forEach((v) => { v.addEventListener('playing', () => (v.dataset.on = ''), {once: true}); ahead.observe(v); watch.observe(v) })
  calm.addEventListener('change', () => videos.forEach((v) => { for (const w of [ahead, watch]) { w.unobserve(v); w.observe(v) } }))
  crowd(root.querySelector<HTMLElement>('.crowd')!, calm)
}

async function crowd(box: HTMLElement, calm: MediaQueryList) {
  if (calm.matches || !graphics()) return // the picture is enough when nothing may move
  await idle()
  const {Giant} = await import('./kit/giant')
  const canvas = box.querySelector('canvas')!, small = Math.min(innerWidth, innerHeight) < 700
  const group: Giant = new Giant(canvas, {shadow: small ? 1024 : 2048})
  let clock = 6.5, px = 0, py = 0, sx = 0, sy = 0, moved = -9
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return
    const r = box.getBoundingClientRect()
    px = Math.max(-1, Math.min(1, ((e.clientX - r.left - r.width / 2) / innerWidth) * 1.7)); py = Math.max(-1, Math.min(1, ((e.clientY - r.top - r.height * 0.55) / innerHeight) * 1.7)); moved = clock
  }, {passive: true})
  box.addEventListener('click', () => { group.hop(clock) })
  const draw = (dt: number) => {
    clock += dt
    // without a pointer they look around by themselves
    const alone = clock - moved > 4, gx = alone ? Math.sin(clock * 0.5 - 2.5) * 0.45 : px, gy = alone ? 0 : py, k = 1 - Math.exp(-dt * (alone ? 2 : 6))
    sx += (gx - sx) * k; sy += (gy - sy) * k
    group.live(clock, sx, sy); group.show(clock)
  }
  // it rests as soon as little of it is left, so that the scroll has the computer for itself
  const {again} = loop(box, canvas, {
    draw, part: 0.3, still: () => false, rests: () => calm.matches,
    fit: (width, height, ratio) => { group.wide = parseFloat(getComputedStyle(box).getPropertyValue('--wide')) || group.wide; group.stage.resize(width, height, ratio) },
  })
  calm.addEventListener('change', again)
}
