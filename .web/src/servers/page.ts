// The list of servers and the page of one: the dialog of the Join buttons, the tabs, the copy button, and the launcher that
// was used last. The pages also work without it.
import {addressOf, linksOf} from '../../servers/join.mjs'

const memory = 'minekube-launcher'
const remembered = () => { try { return localStorage.getItem(memory) } catch { return null } }
const remember = (id: string) => { try { localStorage.setItem(memory, id) } catch { /* private window */ } }
const phone = () => /Android|iPhone|iPad/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform))

/** Wires a join panel, and returns how to show a server in it. */
function panel(root: HTMLElement) {
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role=tab]')]
  const parts = [...root.querySelectorAll<HTMLElement>('[data-part]')]
  const opened = root.querySelector<HTMLElement>('.opened')!
  const launchers = root.querySelector('.launchers')!

  const pick = (i: number) => {
    tabs.forEach((tab, n) => { tab.setAttribute('aria-selected', String(n === i)); tab.tabIndex = n === i ? 0 : -1; parts[n].hidden = n !== i })
    opened.textContent = ''
  }
  root.querySelector<HTMLElement>('.tabs')!.hidden = false
  parts.forEach((part, i) => { part.setAttribute('role', 'tabpanel'); part.setAttribute('aria-labelledby', tabs[i].id) })
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => pick(i))
    tab.addEventListener('keydown', ({key}) => {
      const to = key === 'ArrowRight' ? i + 1 : key === 'ArrowLeft' ? i - 1 : key === 'Home' ? 0 : key === 'End' ? tabs.length - 1 : undefined
      if (to === undefined) return
      const next = (to + tabs.length) % tabs.length
      pick(next); tabs[next].focus()
    })
  })

  for (const button of root.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
    const label = button.querySelector('span')!, text = label.textContent
    let timer = 0
    button.hidden = false
    button.addEventListener('click', async () => {
      const done = await navigator.clipboard.writeText(button.dataset.copy!).then(() => true, () => false)
      if (!done) getSelection()?.selectAllChildren(button.previousElementSibling!)
      label.textContent = done ? 'Copied' : 'Selected'
      opened.textContent = done ? '' : 'Your browser blocks copying. The address is selected, so copy it with Ctrl+C or Command+C.'
      clearTimeout(timer)
      timer = window.setTimeout(() => { label.textContent = text }, 1800)
    })
  }

  for (const link of root.querySelectorAll<HTMLAnchorElement>('[data-link]')) link.addEventListener('click', () => {
    const {link: id, name} = link.dataset as {link: string; name: string}
    if (link.closest('.launchers')) remember(id)
    // no browser tells a page whether a program took the link
    opened.textContent = id === 'modrinth' ? 'Open the downloaded file with the Modrinth App.' : `Nothing opened? Then ${name} is not installed on this device. Copy the address instead.`
  })

  return (name: string, bedrock: boolean) => {
    const links: Record<string, string> = linksOf(name, location.origin)
    root.dataset.editions = bedrock ? 'java bedrock' : 'java'
    for (const link of root.querySelectorAll<HTMLAnchorElement>('[data-link]')) link.href = links[link.dataset.link!]
    for (const code of root.querySelectorAll('[data-address]')) code.textContent = addressOf(name)
    for (const button of root.querySelectorAll<HTMLElement>('[data-copy]')) button.dataset.copy = addressOf(name)
    // the launcher that was used last comes first
    const last = launchers.querySelector(`[data-launcher="${CSS.escape(remembered() ?? '')}"]`)
    launchers.querySelectorAll('[data-last]').forEach((li) => li.removeAttribute('data-last'))
    if (last) { last.setAttribute('data-last', ''); launchers.prepend(last) }
    // the launchers are programs for a PC
    root.toggleAttribute('data-phone', phone())
    pick(bedrock && phone() ? 1 : 0)
  }
}

export function list(root: HTMLElement) {
  const sheet = root.querySelector('dialog')!
  const show = panel(sheet.querySelector<HTMLElement>('.join')!)
  const close = sheet.querySelector<HTMLButtonElement>('.close')!
  root.addEventListener('click', (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('[data-join]')
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    const name = link.dataset.join!
    sheet.querySelector('h2')!.textContent = `Join ${name}`
    sheet.querySelector('.sheet-icon')!.replaceChildren(link.closest('.srv')!.querySelector('.srv-icon')!.cloneNode(true))
    show(name, 'bedrock' in link.dataset)
    sheet.showModal()
    sheet.scrollTop = 0
  })
  close.addEventListener('click', () => sheet.close())
  // a click next to the sheet closes it, a selection that ends there does not
  let outside = false
  sheet.addEventListener('pointerdown', (event) => { outside = event.target === sheet })
  sheet.addEventListener('click', (event) => { if (outside && event.target === sheet) sheet.close() })
}

export function one(root: HTMLElement) {
  const join = root.querySelector<HTMLElement>('.join')!
  panel(join)(join.dataset.name!, join.dataset.editions!.includes('bedrock'))
}
