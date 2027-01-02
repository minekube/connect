// The HTML of the server list that the Worker puts into the built pages. Names, MOTDs and versions are written by strangers:
// everything goes through escape(), and a colour must look like one.
import {pageOf} from './join.mjs'

export const escape = (value) => String(value).replace(/[&<>"'\\]/g, (c) => `&#${c.charCodeAt(0)};`)

/** A colour of the game on the dark ground of a MOTD. The dark ones get lighter until they can be read. */
export function readable(color) {
  if (!/^#[0-9a-f]{6}$/i.test(color ?? '')) return undefined
  let rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16))
  const light = () => { const [r, g, b] = rgb.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
  while (light() < 0.22) rgb = rgb.map((v) => Math.round(v + (255 - v) * 0.12))
  return `#${rgb.map((v) => v.toString(16).padStart(2, '0')).join('')}`
}

export const plain = (motd) => motd.map((part) => part.text).join('')

/** The two lines of a MOTD, without the spaces that centre it in the game. */
export function motdHtml(motd) {
  const lines = [[]]
  for (const {text, color, bold} of motd) text.split('\n').forEach((piece, i) => { if (i) lines.push([]); if (piece) lines.at(-1).push({text: piece.replace(/\s+/g, ' '), color: readable(color), bold}) })
  const filled = lines.filter((line) => line.some((part) => part.text.trim())).slice(0, 2)
  for (const line of filled) { line[0].text = line[0].text.trimStart(); line.at(-1).text = line.at(-1).text.trimEnd() }
  return filled.map((line) => `<span class="line">${line.map(({text, color, bold}) => {
    const tag = bold ? 'b' : 'span'
    return color || bold ? `<${tag}${color ? ` style="color:${color}"` : ''}>${escape(text)}</${tag}>` : escape(text)
  }).join('')}</span>`).join('')
}

export const iconHtml = ({name, icon}, size, lazy) => icon
  ? `<img class="srv-icon" src="/servers/icons/${icon}.png" width="${size}" height="${size}" alt=""${lazy ? ' loading="lazy"' : ''} decoding="async">`
  : `<span class="srv-icon none" aria-hidden="true">${escape([...name][0].toUpperCase())}</span>`

export const playing = (count) => count ? `<span class="on">${count} playing</span>` : '<span>Nobody on yet</span>'
export const editions = ({version, bedrock}) => `Java${version ? ` ${escape(version)}` : ''}${bedrock ? ' and Bedrock' : ''}`

export const rowHtml = (server, i) => {
  const name = escape(server.name), motd = motdHtml(server.motd)
  return `<li class="srv">${iconHtml(server, 72, i > 7)}<div class="srv-who"><h2><a href="${pageOf(name)}">${name}</a></h2><p>${playing(server.players)}<span>${editions(server)}</span></p></div>${motd ? `<p class="motd">${motd}</p>` : ''}<a class="go" href="${pageOf(name)}#join" data-join="${name}"${server.bedrock ? ' data-bedrock' : ''}>Join<span class="sr"> ${name}</span></a></li>`
}
