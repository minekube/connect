// The guests on the letters at the end of a page (components/NightFooter.astro): they arrive with the letters, fall asleep,
// and wake up for a while when the pointer or a finger comes near.
const rest = 3200

export function start(word: HTMLElement) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), letters = [...word.querySelectorAll<HTMLElement>('.letter')], naps = new Map<HTMLElement, number>()
  const wake = (l: HTMLElement, time = rest) => { l.dataset.awake = ''; clearTimeout(naps.get(l)); naps.set(l, window.setTimeout(() => delete l.dataset.awake, time)) }
  const hit = (l: HTMLElement) => {
    wake(l)
    if (calm.matches || 'hit' in l.dataset) return
    l.dataset.hit = ''; setTimeout(() => delete l.dataset.hit, 680)
  }
  letters.forEach((l, at) => {
    l.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hit(l) })
    // a click goes through all of them like a wave
    l.addEventListener('click', () => letters.forEach((other, i) => setTimeout(() => hit(other), Math.abs(i - at) * 75)))
  })
  if (calm.matches || word.getBoundingClientRect().top < innerHeight) return
  word.dataset.wait = ''
  const seen = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return
    seen.disconnect(); delete word.dataset.wait; word.dataset.in = ''
    letters.forEach((l, i) => wake(l, 2600 + ((i * 5) % 8) * 260))
    setTimeout(() => delete word.dataset.in, 1700)
  }, {threshold: 0.45})
  seen.observe(word)
}
