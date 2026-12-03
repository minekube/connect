// Use-case diagrams for the "What you can do with Connect" section.
// Every diagram draws the same mechanism, so the cards read as one system:
// players -> Connect edge -> tunnel (opened outbound by the Connector) -> your server, no open port.
// Based on the visual idea by DarkZmaj in #191. Colours come from the site tokens in global.css,
// so light and dark both work; styles live in connect-visual.css.

export type ConnectVisualKind = 'protect' | 'localhost' | 'domain' | 'bedrock' | 'network' | 'tunnel' | 'browser'

type Box = {title: string; sub?: string; tone?: 'bad'}

type Spec = {
  label: string
  desc: string
  address: string
  players: Box[]
  edge: Box
  zone: string
  server: Box
  foot?: string
}

const ADDRESS = '<name>.play.minekube.net'
const CONNECTOR = '+ Connector'

const specs: Record<ConnectVisualKind, Spec> = {
  tunnel: {
    label: 'Connect Tunnels',
    desc: `Players join ${ADDRESS} on the Connect edge. The Connector on your server opens an outbound tunnel to the edge and players reach your server through it, while direct inbound connections on port 25565 stay blocked by your firewall.`,
    address: ADDRESS,
    players: [{title: 'Players'}],
    edge: {title: 'Connect edge'},
    zone: 'behind NAT',
    server: {title: 'Your server', sub: CONNECTOR},
  },
  protect: {
    label: 'Keep attacks away',
    desc: 'Players and attack traffic both arrive at the Connect edge. Floods stop there; only players continue through the outbound tunnel to your server, whose real IP stays hidden.',
    address: ADDRESS,
    players: [{title: 'Players'}, {title: 'Attack', sub: 'flood', tone: 'bad'}],
    edge: {title: 'Connect edge'},
    zone: 'your network',
    server: {title: 'Your server', sub: CONNECTOR},
    foot: 'real IP hidden',
  },
  localhost: {
    label: 'Host from your own PC',
    desc: `Friends join ${ADDRESS} on the Connect edge. The Connector on your PC opens an outbound tunnel to the edge, so your router needs no port forwarding.`,
    address: ADDRESS,
    players: [{title: 'Friends'}],
    edge: {title: 'Connect edge'},
    zone: 'your PC',
    server: {title: 'Your server', sub: CONNECTOR},
    foot: 'no port forwarding',
  },
  domain: {
    label: 'Free or custom domain',
    desc: `Every endpoint gets the free address ${ADDRESS}. A CNAME or SRV record points your own domain, such as mc.example.com, at it. Players on either address reach the Connect edge, which tunnels them to your server.`,
    address: ADDRESS,
    players: [{title: 'Players'}],
    edge: {title: 'Connect edge'},
    zone: 'your network',
    server: {title: 'Your server', sub: CONNECTOR},
    foot: 'no open port',
  },
  bedrock: {
    label: 'Java and Bedrock',
    desc: `Java players on port 25565 and Bedrock players on port 19132 join the same address, ${ADDRESS}. The Connect edge translates Bedrock and tunnels everyone to your Java server, with no Geyser and no UDP port on your side.`,
    address: ADDRESS,
    players: [{title: 'Java', sub: ':25565'}, {title: 'Bedrock', sub: ':19132'}],
    edge: {title: 'Connect edge', sub: 'Bedrock to Java'},
    zone: 'your network',
    server: {title: 'Your server', sub: 'Java only'},
    foot: 'no Geyser, no UDP port',
  },
  network: {
    label: 'Run a whole network',
    desc: `Players join ${ADDRESS} on the Connect edge, which tunnels them to your proxy, Gate or Velocity. The proxy routes them on to its backend servers, so one address serves the whole network.`,
    address: ADDRESS,
    players: [{title: 'Players'}],
    edge: {title: 'Connect edge'},
    zone: 'your network',
    server: {title: 'Proxy', sub: CONNECTOR},
    foot: 'Gate or Velocity',
  },
  browser: {
    label: 'Browser Hub',
    desc: 'Players who join minekube.net, or use the /browser command, land in the Connect Browser Hub. They pick your server from the list and Connect moves them through the outbound tunnel to your server.',
    address: 'minekube.net',
    players: [{title: 'Players', sub: '/browser'}],
    edge: {title: 'Browser Hub', sub: 'in-game list'},
    zone: 'your network',
    server: {title: 'Your server', sub: CONNECTOR},
    foot: 'picked from the list',
  },
}

// Geometry, in viewBox units (360 x 200), with an 8-unit margin on both sides.
const W = 360
const H = 200
const PLAYERS = {x: 8, w: 64}
const EDGE = {x: 96, y: 68, w: 112, h: 68}
const MID = EDGE.y + EDGE.h / 2 // 102: the axis every flow runs on
const ZONE = {x: 266, y: 50, w: 86, h: 100}
const SERVER = {x: 271, y: 78, w: 76, h: 48}
const PIPE = {x1: EDGE.x + EDGE.w, x2: SERVER.x, gap: 6}
const PILL_W = 170

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const f = (n: number) => Math.round(n * 10) / 10

const text = (x: number, y: number, s: string, cls: string, anchor = 'middle') =>
  `<text x="${f(x)}" y="${f(y)}" class="${cls}" text-anchor="${anchor}">${esc(s)}</text>`

const rect = (x: number, y: number, w: number, h: number, cls: string, r = 6) =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" class="${cls}"/>`

// An open chevron head at (x, y) pointing along (ux, uy).
const head = (x: number, y: number, ux: number, uy: number) => {
  const hx = x - ux * 5
  const hy = y - uy * 5
  const px = -uy * 3.5
  const py = ux * 3.5
  return `M${f(hx + px)} ${f(hy + py)}L${f(x)} ${f(y)}L${f(hx - px)} ${f(hy - py)}`
}

// A straight line with a chevron head at (x2, y2).
const arrow = (x1: number, y1: number, x2: number, y2: number, cls: string) => {
  const len = Math.hypot(x2 - x1, y2 - y1)
  return `<path class="${cls}" d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}${head(x2, y2, (x2 - x1) / len, (y2 - y1) / len)}"/>`
}

const box = (x: number, y: number, w: number, h: number, b: Box, extra = '') => {
  const cy = y + h / 2
  const tone = b.tone === 'bad' ? ' cv-bad' : ''
  const small = extra.includes('cv-sm')
  const t = `cv-t${tone}${small ? ' cv-sm' : ''}`
  return [
    rect(x, y, w, h, `cv-box${tone}${extra}`),
    b.sub ? text(x + w / 2, cy - 2.5, b.title, t) : text(x + w / 2, cy + (small ? 3.5 : 4.5), b.title, t),
    b.sub ? text(x + w / 2, cy + 12, b.sub, 'cv-s') : '',
  ].join('')
}

const pill = (x: number, w: number, s: string) => rect(x, 20, w, 22, 'cv-pill', 11) + text(x + w / 2, 35, s, 'cv-m')

export function renderConnectVisual(kind: ConnectVisualKind, id = `cv-${kind}`): string {
  const s = specs[kind]
  const parts: string[] = []
  const edgeCx = EDGE.x + EDGE.w / 2
  const pRight = PLAYERS.x + PLAYERS.w

  // Address row: what players type. It resolves to the edge.
  if (kind === 'domain') {
    parts.push(pill(8, 104, 'mc.example.com'))
    parts.push(arrow(114, 31, 134, 31, 'cv-ln'), text(124, 13, 'CNAME / SRV', 'cv-s'))
    parts.push(pill(136, PILL_W, s.address))
    parts.push(`<path class="cv-ln" d="M${edgeCx} 42V${EDGE.y}"/>`)
  } else {
    const w = s.address.length > 14 ? PILL_W : 100
    parts.push(pill(edgeCx - w / 2, w, s.address))
    parts.push(`<path class="cv-ln" d="M${edgeCx} 42V${EDGE.y}"/>`)
  }

  // Players, one or two sources, each with an arrow into the edge.
  if (s.players.length === 1) {
    parts.push(box(PLAYERS.x, MID - 22, PLAYERS.w, 44, s.players[0]))
    parts.push(arrow(pRight, MID, EDGE.x - 2, MID, 'cv-ln'))
  } else {
    s.players.forEach((p, i) => {
      const y = i === 0 ? 58 : 110
      parts.push(box(PLAYERS.x, y, PLAYERS.w, 36, p))
      const cy = y + 18
      if (p.tone === 'bad') {
        parts.push(`<path class="cv-ln cv-bad-ln" d="M${pRight} ${cy}H${EDGE.x - 4}"/>`)
        parts.push(`<path class="cv-bad-stop" d="M${EDGE.x - 4} ${cy - 6}V${cy + 6}"/>`)
      } else {
        parts.push(arrow(pRight, cy, EDGE.x - 2, cy, 'cv-ln'))
      }
    })
    if (kind === 'protect') parts.push(text(edgeCx, 154, 'floods stop here', 'cv-s cv-bad-t'))
  }

  // Your side: a dashed zone with no inbound opening.
  const zoneH = kind === 'tunnel' ? 136 : kind === 'network' ? 108 : ZONE.h
  parts.push(rect(ZONE.x, ZONE.y, ZONE.w, zoneH, 'cv-zone', 8))
  parts.push(text(ZONE.x + ZONE.w / 2, ZONE.y + 15, s.zone, 'cv-s'))

  // The edge itself.
  parts.push(box(EDGE.x, EDGE.y, EDGE.w, EDGE.h, s.edge, ' cv-edge'))

  // The tunnel: opened outbound by the Connector (arrow below), it carries players in (chevron inside).
  parts.push(`<path class="cv-pipe" d="M${PIPE.x1} ${MID - PIPE.gap}H${PIPE.x2}M${PIPE.x1} ${MID + PIPE.gap}H${PIPE.x2}"/>`)
  parts.push(`<path class="cv-ln cv-a-ln" d="${head(SERVER.x - 2, MID, 1, 0)}"/>`)
  parts.push(`<g class="cv-flow"><circle cx="${PIPE.x1 + 4}" cy="${MID}" r="2"/><circle cx="${PIPE.x1 + 4}" cy="${MID}" r="2"/></g>`)
  const pipeCx = (PIPE.x1 + ZONE.x) / 2
  parts.push(text(pipeCx, MID - 12, 'tunnel', 'cv-s cv-a'))
  parts.push(arrow(SERVER.x - 2, MID + 19, PIPE.x1 + 3, MID + 19, 'cv-ln cv-a-ln'))
  parts.push(text(pipeCx, MID + 37, 'outbound', 'cv-s cv-a'))

  // The server, or the proxy with its backends.
  if (kind === 'network') {
    parts.push(box(SERVER.x, MID - 22, SERVER.w, 44, s.server))
    const by = 136
    const bw = 36
    const l = SERVER.x + bw / 2
    const r = SERVER.x + SERVER.w - bw / 2
    parts.push(`<path class="cv-ln" d="M${l} ${MID + 22}V${by}M${r} ${MID + 22}V${by}"/>`)
    parts.push(box(SERVER.x, by, bw, 16, {title: 'lobby'}, ' cv-sm'))
    parts.push(box(SERVER.x + SERVER.w - bw, by, bw, 16, {title: 'games'}, ' cv-sm'))
  } else {
    parts.push(box(SERVER.x, SERVER.y, SERVER.w, SERVER.h, s.server))
  }

  if (kind === 'tunnel') {
    // A direct inbound attempt ends at your firewall.
    const y = 170
    parts.push(box(PLAYERS.x, y - 17, PLAYERS.w, 34, {title: 'Direct', sub: ':25565'}))
    parts.push(`<path class="cv-ln cv-dash" d="M${pRight} ${y}H${ZONE.x - 4}"/>`)
    parts.push(`<path class="cv-bad-stop" d="M${ZONE.x - 4} ${y - 6}V${y + 6}"/>`)
    parts.push(text((pRight + ZONE.x) / 2, y - 7, 'inbound: blocked', 'cv-s'))
  }

  if (s.foot) {
    const fy = ZONE.y + (kind === 'network' ? 108 : ZONE.h) + 17
    parts.push(text(ZONE.x + ZONE.w, fy, s.foot, 'cv-s cv-a', 'end'))
  }

  return `<svg class="cv-svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${id}-t" aria-describedby="${id}-d" xmlns="http://www.w3.org/2000/svg"><title id="${id}-t">${esc(s.label)}</title><desc id="${id}-d">${esc(s.desc)}</desc>${parts.join('')}</svg>`
}
