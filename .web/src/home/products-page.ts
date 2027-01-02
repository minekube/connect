// Connects the page of all products with its world: loads it after the page is there, moves the camera with the scroll position,
// turns day into night with the theme, and rests while nobody looks.
import type {World} from './kit/world'

export async function start(root: HTMLElement) {
  const view = root.querySelector<HTMLElement>('.view')!, canvas = view.querySelector('canvas')!
  const sections = [...root.querySelectorAll<HTMLElement>('.start, .stop, .finish')]
  const links = [...root.querySelectorAll<HTMLAnchorElement>('.rail a')]
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const light = () => document.documentElement.dataset.theme === 'light'

  // ---- where the visitor is: 0 is the start, 1 the first stop, with everything in between ----
  let goal = 0, now = 0, middles: number[] = []
  const measure = () => { middles = sections.map((s) => { const r = s.getBoundingClientRect(); return r.top + scrollY + r.height / 2 }); track() }
  const track = () => {
    const middle = scrollY + innerHeight / 2 + 28
    let i = 0
    while (i < middles.length - 2 && middle > middles[i + 1]) i++
    goal = Math.min(middles.length - 1, Math.max(0, i + (middle - middles[i]) / (middles[i + 1] - middles[i])))
    const here = Math.round(goal)
    links.forEach((a, j) => (j === Math.min(here, links.length - 1) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')))
    // the text of a stop needs a calm ground, the start and the end don't
    const inside = Math.min(1, Math.max(0, Math.min(goal - 0.35, middles.length - 1.4 - goal) * 2.6))
    view.style.setProperty('--veil', String(inside))
    view.style.setProperty('--labels', goal < 0.28 && view.hasAttribute('data-live') ? '1' : '0')
    wake()
  }
  let wake = () => {}
  addEventListener('scroll', track, {passive: true}); addEventListener('resize', measure)
  measure()

  // ---- the world, as soon as the page itself is done ----
  const probe = document.createElement('canvas').getContext('webgl2')
  if (!probe) return
  probe.getExtension('WEBGL_lose_context')?.loseContext()
  if (document.readyState !== 'complete') await new Promise((done) => addEventListener('load', done, {once: true}))
  await new Promise<void>((done) => ('requestIdleCallback' in window ? requestIdleCallback(() => done(), {timeout: 800}) : setTimeout(done, 200)))
  const worker = new Worker(new URL('./kit/world.worker.ts', import.meta.url), {type: 'module'})
  const built = new Promise<any>((done, fail) => { worker.onmessage = (e) => done(e.data); worker.onerror = fail })
  const [kit, parts] = await Promise.all([import('./kit/world'), built])
  worker.terminate()
  const small = Math.min(innerWidth, innerHeight) < 700
  const world: World = new kit.World(canvas, parts.world, parts.clouds, {shadow: small ? 1536 : 3072})

  let ratio = Math.min(devicePixelRatio, small ? 2 : 2), tall = false
  const fit = () => {
    const {width, height} = view.getBoundingClientRect()
    tall = width / height < 0.8
    world.stage.resize(Math.round(width), Math.round(height), ratio)
  }
  fit()
  new ResizeObserver(() => { fit(); wake() }).observe(view)

  let night = light() ? 0 : 1
  new MutationObserver(() => wake()).observe(document.documentElement, {attributeFilter: ['data-theme']})

  const labels = [...view.querySelectorAll<HTMLElement>('.labels span')].map((el) => ({el, at: el.dataset.spot!.split(',').map(Number) as [number, number, number]}))
  let px = 0, py = 0, sx = 0, sy = 0
  if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5 }, {passive: true})

  let clock = 20, last = 0, frame = 0, seen = true, slow = 0
  now = goal
  const draw = (time: number) => {
    frame = 0
    const dt = Math.min(0.05, last ? (time - last) / 1000 : 0.016)
    last = time
    const still = calm.matches, to = light() ? 0 : 1
    if (still) { now = Math.round(goal); night = to } else {
      clock += dt
      now += (goal - now) * (1 - Math.exp(-dt * 7))
      night = Math.abs(to - night) < 0.01 ? to : night + Math.sign(to - night) * Math.min(Math.abs(to - night), dt * 1.5)
      sx += (px - sx) * (1 - Math.exp(-dt * 4)); sy += (py - sy) * (1 - Math.exp(-dt * 4))
    }
    root.style.setProperty('--night', String(night))
    world.stage.setNight(night)
    world.live(clock)
    const look = kit.viewAt(now, tall)
    look.yaw -= sx * 3.2; look.pitch += sy * 1.6
    world.show(look, clock, Math.max(0, 1 - now * 2.5, 1 - (sections.length - 1 - now) * 2.5))
    if (now < 0.5) for (const {el, at} of labels) { const [x, y] = world.spot(...at), half = el.offsetWidth / 2 + 8; el.style.visibility = x < half || x > world.stage.width - half ? 'hidden' : ''; el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -135%)` }
    // a device that can't keep up gets a little less detail
    if (!still && dt > 0.03) { if (++slow > 40 && ratio > 1) { ratio = Math.max(1, ratio - 0.35); slow = 0; fit() } } else slow = Math.max(0, slow - 0.5)
    if (!still) wake()
  }
  wake = () => { if (!frame && seen && !document.hidden) frame = requestAnimationFrame(draw) }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; last = 0; wake() }).observe(view)
  document.addEventListener('visibilitychange', () => { last = 0; wake() })
  calm.addEventListener('change', () => wake())
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); delete view.dataset.live })
  canvas.addEventListener('webglcontextrestored', () => { view.dataset.live = ''; wake() })
  draw(performance.now())
  view.dataset.live = ''
  track()
}
