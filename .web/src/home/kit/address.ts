// The stage of Connect: the address of a server in letters made of blocks. Players run in and jump up on it.
import {InstancedMesh, Matrix4, Mesh, Object3D, PlaneGeometry, ShadowMaterial, Vector3} from 'three'
import type {Show, Tag} from './play'
import {geometryOf, Mascot, type Colour, type Kind} from './cast'
import {letters} from './letters'
import {Mesher} from './mesh'
import {Stage} from './stage'

const suffix = '.play.minekube.net'
const most = 700
const small = 0.42
type Sign = {sign: string; x: number; to: number; born: number; gone: number; pixels: {x: number; y: number}[]}
type Guest = {m: Mascot; from: number; seat: number; x: number; y: number; state: 'run' | 'jump' | 'stay' | 'leave'; at: number; born: number; look: number; tag?: string}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (t: number) => t * t * (3 - 2 * t)
/** falls, and bounces twice */
const drop = (t: number) => {
  if (t >= 1) return 0
  if (t < 0.5) return 1 - (t / 0.5) ** 2
  if (t < 0.8) { const k = (t - 0.65) / 0.15; return 0.09 * (1 - k * k) }
  const k = (t - 0.9) / 0.1; return 0.02 * (1 - k * k)
}

const colours: Colour[] = ['yellow', 'green', 'coral', 'purple', 'cyan', 'pink']
const kinds: Kind[] = ['phone', 'crt', 'tablet', 'monitor']
export class Address implements Show {
  auto = true
  /** when the next player comes by themselves, and what stands over them when they are there */
  next = 8.5
  hello = (_: Kind) => ''
  private many = 0
  stage: Stage
  private name: Sign[] = []
  private width = 1
  private shownWidth = 0
  private big: InstancedMesh
  /** the second line: cream on dark ground, ink on light */
  private cream: InstancedMesh
  private ink: InstancedMesh
  private guests: Guest[] = []
  private dummy = new Object3D()
  private point = new Vector3()
  tall = false
  private shade = new ShadowMaterial({opacity: 0.3})

  constructor(canvas: HTMLCanvasElement, word: string, {shadow = 2048} = {}) {
    const stage = this.stage = new Stage(canvas, {shadow, fov: 18})
    const block = (color: string) => { const m = new InstancedMesh(geometryOf(new Mesher().box(0, 0, 0, 1, 1, 1.35, color, {r: 0.075}).build()), stage.solid, most); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; stage.scene.add(m); return m }
    this.big = block('#ff9a10')
    this.cream = block('#f4ead4'); this.ink = block('#3a4160')
    const floor = new Mesh(new PlaneGeometry(600, 120), this.shade)
    floor.rotation.x = -Math.PI / 2; floor.position.y = 0; floor.receiveShadow = true; stage.scene.add(floor)
    this.write(word, -10)
    this.suffix()
  }

  paper(light: boolean) { this.ink.visible = light; this.cream.visible = !light; this.shade.opacity = light ? 0.2 : 0.42 }

  /** the second line never changes */
  private suffix() {
    const {width, pixels} = letters(suffix, true), m = new Matrix4()
    pixels.forEach((p, i) => { m.makeScale(small, small, small).setPosition((p.x - (width - 1) / 2) * small, p.y * small, 7); for (const line of [this.cream, this.ink]) line.setMatrixAt(i, m) })
    for (const line of [this.cream, this.ink]) line.count = pixels.length
  }

  /** letters that stay keep their blocks, new ones fall from above */
  write(word: string, now: number) {
    const before = this.name.filter((l) => !l.gone), next: Sign[] = []
    let x = 0
    const widths = [...word].map((c) => letters(c, true).width)
    this.width = Math.max(1, widths.reduce((a, b) => a + b + 1, -1))
    let same = 0; while (same < word.length && before[same]?.sign === word[same]) same++
    let end = 0; while (end < word.length - same && end < before.length - same && before[before.length - 1 - end].sign === word[word.length - 1 - end]) end++
    ;[...word].forEach((sign, i) => {
      const to = x - (this.width - 1) / 2
      const kept = i < same ? before[i] : i >= word.length - end ? before[before.length - (word.length - i)] : undefined
      if (kept) { kept.to = to; next.push(kept) } else next.push({sign, x: to, to, born: now + (i - same) * 0.035, gone: 0, pixels: letters(sign, true).pixels})
      x += widths[i] + 1
    })
    const dropped = before.filter((l) => !next.includes(l)); dropped.forEach((l) => (l.gone = now))
    this.name = [...next, ...dropped, ...this.name.filter((l) => l.gone && !dropped.includes(l))]
    if (!this.shownWidth) this.shownWidth = this.width
  }

  /** the height of the letters at a place */
  private top(x: number) {
    let top = 0
    for (const l of this.name) if (!l.gone) for (const p of l.pixels) if (Math.abs(l.x + p.x - x) < 1.25) top = Math.max(top, p.y + 1)
    return top || 1
  }

  /** a player comes; `seated` puts them there at once */
  invite(kind: Kind, colour: Colour, now: number, seated = false, tag = '') {
    const staying = this.guests.filter((g) => g.state !== 'leave')
    if (staying.length >= (this.tall ? 4 : 6)) { const old = staying[0]; old.state = 'leave'; old.at = now; old.from = old.x }
    // the seat with the most room around it
    const taken = this.guests.filter((g) => g.state !== 'leave').map((g) => g.seat)
    let seat = 0.5, best = -1
    for (let i = 0; i <= 20; i++) { const s = 0.04 + (i / 20) * 0.92, room = Math.min(...taken.map((t) => Math.abs(t - s)), 0.5 + Math.abs(s - 0.5) * 0.1); if (room > best + 0.001) { best = room; seat = s } }
    const m = new Mascot(kind, colour, this.stage.solid, this.stage.flat)
    m.root.scale.setScalar(1.75); this.stage.scene.add(m.root)
    const guest: Guest = {m, seat, from: -this.width / 2 - 14, x: 0, y: 0, state: seated ? 'stay' : 'run', at: now, born: now, look: this.guests.length * 1.7, tag}
    guest.x = seated ? this.place(seat) : guest.from
    if (seated) guest.y = this.top(guest.x)
    this.guests.push(guest)
    return guest
  }
  /** who is there when the page opens */
  welcome(now: number) {
    const all: [Kind, Colour][] = [['phone', 'coral'], ['monitor', 'purple'], ['pad', 'pink'], ['crt', 'green'], ['hero', 'cyan']]
    for (const [kind, colour] of all.slice(0, this.tall ? 3 : 5)) this.invite(kind, colour, now, true)
  }
  /** the next player, with the sign they get */
  let(kind: Kind, now: number, tag: string) { this.next = Math.max(this.next, now + 9); this.invite(kind, colours[this.many++ % colours.length], now, false, tag) }
  private place(seat: number) { return (seat - 0.5) * Math.max(4, this.width - 2) }

  /** moves everything to a moment; returns the signs of the players who arrived just now */
  live(now: number, dt: number) {
    const {dummy, big} = this, arrived: Tag[] = []
    if (this.auto && now > this.next) { this.next = now + 4.2; const kind = kinds[this.many % 4]; this.invite(kind, colours[this.many++ % colours.length], now, false, this.hello(kind)) }
    this.shownWidth += (this.width - this.shownWidth) * (1 - Math.exp(-dt * 6))
    this.name = this.name.filter((l) => !l.gone || now - l.gone < 0.3)
    let i = 0
    for (const l of this.name) {
      l.x += (l.to - l.x) * (1 - Math.exp(-dt * 14))
      for (const p of l.pixels) {
        if (i >= most) break
        const t = (now - l.born - (p.x + p.y * 1.5) * 0.02) / 0.62, out = l.gone ? Math.max(0, 1 - (now - l.gone) / 0.22) : 1
        dummy.position.set(l.x + p.x, p.y + (t < 0 ? 9 : drop(t) * 9), 0)
        dummy.scale.setScalar(Math.max(0.001, (t < 0 ? 0 : Math.min(1, t * 6)) * out)); dummy.updateMatrix(); big.setMatrixAt(i++, dummy.matrix)
      }
    }
    big.count = i; big.instanceMatrix.needsUpdate = true

    const front = 2.9
    for (const g of this.guests) {
      const t = now - g.at, seat = this.place(g.seat)
      let x = g.x, y = 0, z = front, turn = Math.PI / 2
      if (g.state === 'run') {
        const end = seat - 3.4, way = end - g.from, d = t * 15
        x = Math.min(end, g.from + d); g.m.walk(d / 3.4)
        if (d >= way) { g.state = 'jump'; g.at = now; g.from = x }
      } else if (g.state === 'jump') {
        const k = Math.min(1, t / 0.62), high = this.top(seat)
        x = lerp(g.from, seat, smooth(k)); z = lerp(front, 0, smooth(Math.min(1, k * 1.3))); y = lerp(0, high, k) + Math.sin(k * Math.PI) * 3.2
        turn = lerp(Math.PI / 2, 0.12, smooth(k))
        g.m.walk(0, 0); g.m.arms.forEach((a, j) => (a.rotation.z = (j ? 1 : -1) * Math.sin(k * Math.PI) * 1.9))
        if (k === 1) { g.state = 'stay'; g.at = now; g.y = high; if (g.tag) arrived.push({html: g.tag, spot: () => this.head(g)}) }
      } else if (g.state === 'stay') {
        x = g.x + (seat - g.x) * (1 - Math.exp(-dt * 9)); g.y += (this.top(x) - g.y) * (1 - Math.exp(-dt * 12)); z = 0
        const land = Math.max(0, 1 - t / 0.35), rest = (now + g.look) % 5.2, hop = t > 1 && rest < 0.5 ? Math.sin((rest / 0.5) * Math.PI) : 0
        y = g.y + hop * 1.1; turn = 0.12 + Math.sin((now + g.look) * 0.6) * 0.22
        g.m.upper.scale.set(1 + land * 0.12 * Math.sin(t * 26), 1 - land * 0.2 * Math.cos(t * 26), 1)
        if (!land) g.m.breathe(now + g.look)
        g.m.arms.forEach((a, j) => (a.rotation.z = (j ? 1 : -1) * hop * 1.2))
      } else {
        const k = Math.min(1, t / 0.5)
        if (k < 1) { x = g.from + k * 2.4; z = lerp(0, front, k); y = lerp(g.y, 0, k * k) + Math.sin(k * Math.PI) * 1.4; turn = lerp(0.1, Math.PI / 2, k) } else { x = g.from + 2.4 + (t - 0.5) * 15; g.m.walk(t * 4.2) }
      }
      g.x = x
      g.m.root.position.set(x, y, z); g.m.root.rotation.y = turn; g.m.blink(now)
      if (g.state === 'run') g.m.root.scale.setScalar(1.75 * Math.min(1, (now - g.born) * 5 + 0.01))
    }
    for (const g of this.guests.filter((g) => g.state === 'leave' && g.x > this.width / 2 + 16)) { this.stage.scene.remove(g.m.root); this.guests.splice(this.guests.indexOf(g), 1) }
    return arrived
  }

  /** where the head of a player is on the picture, in pixels */
  private head(g: Guest): [number, number] {
    const p = this.point.set(g.x, g.m.root.position.y + (g.m.height + 0.5) * 1.75, g.m.root.position.z).project(this.stage.camera)
    return [(p.x * 0.5 + 0.5) * this.stage.width, (0.5 - p.y * 0.5) * this.stage.height]
  }

  resize(aspect: number) { this.tall = aspect < 2.4 }
  show(now: number, px = 0, py = 0) {
    const {width, height} = this.stage, aspect = width / height
    const fit = Math.max(this.shownWidth + (this.tall ? 3 : 9), 36 * (this.tall ? 0.95 : 1.2)), size = Math.max(fit / aspect, this.tall ? 14 : 15.6)
    this.stage.look({at: [0, 4.2, 1.5], yaw: -8 + px * 7, pitch: 17 + py * 4, size, x: 0.5, y: 0.5})
    this.stage.light(0, 0, 0, Math.min(60, Math.max(22, Math.ceil(fit * 0.62 / 4) * 4)), -32, 56)
    this.stage.draw(now)
  }
}
