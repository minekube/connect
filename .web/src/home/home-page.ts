// Runs the home page: the group of mascots on the poster, and the videos of the products while they are in view.
import type {Giant} from './kit/giant'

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
  videos.forEach((v) => { ahead.observe(v); watch.observe(v) })
  calm.addEventListener('change', () => videos.forEach((v) => { for (const w of [ahead, watch]) { w.unobserve(v); w.observe(v) } }))
  crowd(root.querySelector<HTMLElement>('.crowd')!, calm)
}

async function crowd(box: HTMLElement, calm: MediaQueryList) {
  const probe = document.createElement('canvas').getContext('webgl2')
  if (!probe || calm.matches) return // the picture is enough when nothing may move
  probe.getExtension('WEBGL_lose_context')?.loseContext()
  if (document.readyState !== 'complete') await new Promise((done) => addEventListener('load', done, {once: true}))
  await new Promise<void>((done) => ('requestIdleCallback' in window ? requestIdleCallback(() => done(), {timeout: 800}) : setTimeout(done, 200)))
  const {Giant} = await import('./kit/giant')
  const canvas = box.querySelector('canvas')!, small = Math.min(innerWidth, innerHeight) < 700
  const group: Giant = new Giant(canvas, {shadow: small ? 1024 : 2048})
  let ratio = Math.min(2, devicePixelRatio)
  const fit = () => { group.wide = parseFloat(getComputedStyle(box).getPropertyValue('--wide')) || group.wide; const {width, height} = box.getBoundingClientRect(); group.stage.resize(Math.round(width), Math.round(height), ratio) }
  fit()
  let clock = 6.5, last = 0, frame = 0, seen = true, slow = 0, px = 0, py = 0, sx = 0, sy = 0, moved = -9
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return
    const r = box.getBoundingClientRect()
    px = Math.max(-1, Math.min(1, ((e.clientX - r.left - r.width / 2) / innerWidth) * 1.7)); py = Math.max(-1, Math.min(1, ((e.clientY - r.top - r.height * 0.55) / innerHeight) * 1.7)); moved = clock
  }, {passive: true})
  box.addEventListener('click', () => { group.hop(clock); wake() })
  const draw = (time: number) => {
    frame = 0
    const dt = Math.min(0.05, last ? (time - last) / 1000 : 0.016)
    last = time; clock += dt
    // without a pointer they look around by themselves
    const alone = clock - moved > 4, gx = alone ? Math.sin(clock * 0.5 - 2.5) * 0.45 : px, gy = alone ? 0 : py, k = 1 - Math.exp(-dt * (alone ? 2 : 6))
    sx += (gx - sx) * k; sy += (gy - sy) * k
    group.live(clock, sx, sy); group.show(clock)
    if (dt > 0.03) { if (++slow > 40 && ratio > 1) { ratio = Math.max(1, ratio - 0.35); slow = 0; fit() } } else slow = Math.max(0, slow - 0.5)
    wake()
  }
  const wake = () => { if (!frame && seen && !document.hidden && !calm.matches) frame = requestAnimationFrame(draw) }
  new ResizeObserver(() => { fit(); wake() }).observe(box)
  // it rests as soon as little of it is left, so that the scroll has the computer for itself
  new IntersectionObserver(([e]) => { seen = e.intersectionRatio > 0.3; last = 0; wake() }, {threshold: [0, 0.3, 0.35]}).observe(box)
  document.addEventListener('visibilitychange', () => { last = 0; wake() })
  calm.addEventListener('change', () => { last = 0; wake() })
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); delete box.dataset.live })
  group.live(clock, 0, 0); group.show(clock)
  box.dataset.live = ''
  wake()
}
