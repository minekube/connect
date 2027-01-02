// What every scene needs around it: it loads when the page itself is done, draws while somebody sees it, takes less detail
// when the device can't keep up, makes room for its picture when that isn't enough, and comes back when the browser took
// the graphics away for a while.

/** is there a graphics chip for it? Without one every picture would be drawn by the processor, a few in a second */
export function graphics() {
  const probe = document.createElement('canvas').getContext('webgl2', {failIfMajorPerformanceCaveat: true})
  if (!probe) return false
  // not every browser counts its software renderer as a caveat, but all of them name it
  const info = probe.getExtension('WEBGL_debug_renderer_info'), chip = String(probe.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : probe.RENDERER))
  probe.getExtension('WEBGL_lose_context')?.loseContext()
  return !/swiftshader|llvmpipe|softpipe|basic render/i.test(chip)
}

/** the page is there, and the browser has time */
export async function idle() {
  if (document.readyState !== 'complete') await new Promise((done) => addEventListener('load', done, {once: true}))
  await new Promise<void>((done) => ('requestIdleCallback' in window ? requestIdleCallback(() => done(), {timeout: 800}) : setTimeout(done, 200)))
}

type Scene = {
  /** draws it; `dt` is the time since the last picture in seconds */
  draw(dt: number): void
  fit(width: number, height: number, ratio: number): void
  /** nothing moves by itself: one picture each time it is woken up */
  still(): boolean
  /** other reasons to rest */
  rests?(): boolean
  /** the picture takes its place, or the scene is back */
  plain?(on: boolean): void
  /** how much of it has to be in view */
  part?: number
}

/** runs the scene on the canvas in `box`, and sets `data-live` on the box while it does */
export function loop(box: HTMLElement, canvas: HTMLCanvasElement, {draw, fit, still, rests = () => false, plain = () => {}, part = 0}: Scene) {
  let ratio = Math.min(2, devicePixelRatio), frame = 0, last = 0, seen = true, lost = false, over = false, poor = 0, times: number[] = []
  const size = () => { const {width, height} = box.getBoundingClientRect(); if (width && height) fit(Math.round(width), Math.round(height), ratio) }
  const live = (on: boolean) => { box.toggleAttribute('data-live', on); plain(!on) }
  const stop = () => { cancelAnimationFrame(frame); frame = 0 }

  /** judged by what passes between two pictures over at least a second: a single long wait means nothing */
  const pace = (passed: number) => {
    if (passed) times.push(passed)
    if (times.length < 2 || times.reduce((a, b) => a + b) < 1000) return
    const usual = times.sort((a, b) => a - b)[times.length >> 1]; times = []
    if (usual < 37) // some phones show 30 in a second to save power
       { poor = 0; return }
    if (ratio > 1) { ratio = usual > 70 ? 1 : Math.max(1, ratio - 0.35); size(); return }
    // at the lowest detail it still stutters: the picture is better than that
    if (usual > 150 || (usual > 60 && ++poor > 1)) { over = true; live(false) }
  }
  const run = (time: number) => {
    frame = 0
    const passed = last ? time - last : 0
    last = time
    draw(Math.min(0.05, passed ? passed / 1000 : 0.016))
    if (still()) { last = 0; return }
    pace(passed)
    wake()
  }
  const wake = () => { if (!frame && !lost && !over && seen && !document.hidden && !rests()) frame = requestAnimationFrame(run) }
  /** after a rest, so that the time of the rest doesn't count */
  const again = () => { last = 0; times = []; wake() }

  new ResizeObserver(() => { if (!over) size(); wake() }).observe(box)
  new IntersectionObserver(([e]) => { seen = part ? e.intersectionRatio > part : e.isIntersecting; again() }, {threshold: part ? [0, part, part + 0.05] : 0}).observe(box)
  document.addEventListener('visibilitychange', again)
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; stop(); live(false) })
  canvas.addEventListener('webglcontextrestored', () => { lost = false; if (over) return; size(); draw(0.016); live(true); again() })

  size(); draw(0.016); live(true); wake()
  return {wake, again}
}
