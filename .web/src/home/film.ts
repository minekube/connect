// Puts the player in the place of the picture of a film when somebody wants to see it, with sound. While a film plays the
// scenes of the page rest (`data-film-plays` on the root), so that it gets all of the machine.
let ready = false

export function films() {
  if (ready) return
  ready = true
  document.addEventListener('click', (e) => {
    const button = (e.target as Element).closest<HTMLButtonElement>('button[data-film]')
    if (!button) return
    const video = document.createElement('video')
    video.src = button.dataset.film!
    video.poster = button.querySelector('img')?.currentSrc ?? ''
    video.controls = true
    video.playsInline = true
    video.setAttribute('aria-label', button.dataset.label!)
    const rest = (on: boolean) => () => document.documentElement.toggleAttribute('data-film-plays', on)
    video.addEventListener('play', rest(true))
    for (const end of ['pause', 'ended', 'error']) video.addEventListener(end, rest(false))
    button.replaceWith(video)
    video.focus({preventScroll: true})
    video.play().catch(() => {})
  })
}
