// The scene of Gate: the portal in the middle and a server on each island around it. Who goes into the portal lands on the
// server they picked, and an island that is added rises out of the dark.
import {BoxGeometry, Color, Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry} from 'three'
import type {Blocks, Mesher} from '../mesh'
import * as P from '../props'
import {colours, Isles, names, spring, type Place, type Trip} from '../isles'
import {portalLight} from '../world'

type Server = {name: string; wide: [number, number]; narrow: [number, number]; y: number; group: Group; born: number; gone: number; seats: [number, number][]}
const dots = 20
const island = {under: ['#54407a', '#4b396f'], below: ['#382b55', '#31264b']}

const worlds: Record<string, (b: Blocks, m: Mesher) => void> = {
  lobby(b, m) {
    P.island(b, 0, 0, 6, 5, P.sand, {spots: '#ffd98a', deep: 3, seed: 9})
    P.sign(m, 'lobby', 0, 0, -3.2, {cell: 0.38, post: 1.5})
    for (const x of [-4.2, 4.2]) { m.box(x, 0, 0.4, 0.3, 2, 0.3, '#3a3350', {r: 0.04}); m.box(x, 1.9, 0.4, 0.7, 0.7, 0.7, '#ffe19a', {r: 0.08, glow: 1}); m.lamps.push([x, 2, 0.4, 4]) }
  },
  survival(b, m) {
    P.island(b, 0, 0, 6.4, 5.2, P.grass, {spots: '#a8d763', deep: 4, seed: 8})
    P.sign(m, 'survival', 0, 0, -3.4, {cell: 0.34, post: 1.9}); P.tree(m, 5, 0, 1.6, 0.6); P.tree(m, -5, 0, 1.2, 0.5)
  },
  creative(b, m) {
    P.island(b, 0, 0, 5.8, 4.8, P.snow, {under: ['#b9a58f', '#ad9a85'], below: ['#8c7c6d', '#807163'], spots: '#ffd98a', deep: 3, seed: 4})
    P.sign(m, 'creative', 0, 0, -3, {cell: 0.34, post: 1.5})
    ;[['#f0605a', -4, 0, 1.2], ['#f6c945', -4, 1, 1.2], ['#2ba7e6', -3, 0, 1.8], ['#9a63f0', 4, 0, 0.6], ['#2fa873', 4, 1, 0.6], ['#ff9f14', 4, 2, 0.6], ['#f29ad2', 3, 0, 1.4]].forEach(([c, x, y, z]) => m.box(Number(x), Number(y), Number(z), 1, 1, 1, String(c), {r: 0.07}))
  },
  skyblock(b, m) {
    P.island(b, 0, 0, 4.4, 3.9, P.grass, {spots: '#a8d763', deep: 6, seed: 13})
    P.sign(m, 'skyblock', -0.2, 0, -2.4, {cell: 0.3, post: 1.4}); P.tree(m, 2.8, 0, 0, 0.7)
    m.box(-2.6, 0, 0.6, 1, 0.9, 0.8, '#a56a35', {r: 0.06}); m.box(-2.6, 0.5, 1.02, 0.24, 0.3, 0.08, '#ffe19a', {r: 0.02})
  },
}

export class Scene extends Isles {
  servers: Server[]
  private dots: InstancedMesh
  private dummy = new Object3D()
  private count = 0
  /** 1 when there are more than the first two servers: they stand in front, so the camera steps back */
  private back = 0

  constructor(canvas: HTMLCanvasElement, {shadow = 2048} = {}) {
    super(canvas, {shadow, night: 1})
    this.high = 23; this.wide = 66; this.narrow = 41; this.reach = 36; this.pause = 3
    this.eye = {at: [0, 1.9, 0], yaw: 12, pitch: 24}
    this.build((b, m) => {
      P.island(b, 0, 0, 9, 7.2, P.violet, {spots: '#8f74c4', ...island, deep: 5, seed: 5})
      P.portal(m, 0, 0, -1)
      for (const x of [-6.6, 6.6]) { m.box(x, 0, 2.6, 0.3, 2, 0.3, '#3a3350', {r: 0.04}); m.box(x, 1.9, 2.6, 0.66, 0.66, 0.66, '#ffe19a', {r: 0.08, glow: 1}); m.lamps.push([x, 2, 2.6, 5]) }
      m.lamps.push([0, 3, 2.5, 7])
    })
    const light = portalLight(), plane = new Mesh(new PlaneGeometry(4.92, 5.5), light)
    plane.position.set(0, 3.68, -1); this.stage.scene.add(plane); this.moves.push((t) => (light.uniforms.t.value = t))
    const all: [string, [number, number], [number, number], number, [number, number][]][] = [
      ['lobby', [-20, -3], [-12.5, -7], 1.2, [[-1.8, 1.6], [1.6, 2.2], [0, 0.4]]], ['survival', [20, -4], [12.5, -7.5], 1.6, [[-2, 1.8], [1.6, 2.4], [0, 0.4]]],
      ['creative', [25, 9], [12, 7.5], -1.6, [[-1.2, 1.4], [1.2, 2], [0.6, 0]]], ['skyblock', [-26, 9], [-12.4, 7.5], -1.4, [[-0.8, 1.6], [1.2, 1.8], [0, 0]]],
    ]
    this.servers = all.map(([name, wide, narrow, y, seats], i) => {
      const group = new Group(); this.stage.scene.add(group); this.build(worlds[name], group)
      return {name, wide, narrow, y, group, born: i < 2 ? -9 : Infinity, gone: 0, seats}
    })
    this.dots = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial(), dots * 4); this.dots.frustumCulled = false; this.stage.scene.add(this.dots)
    const a = new Color('#8fd0ff'), b = new Color('#f2a8ff'), c = new Color()
    for (let i = 0; i < dots * 4; i++) this.dots.setColorAt(i, c.copy(a).lerp(b, (i % dots) / dots))
    this.moves.push((t) => this.float(t))
    this.float(0)
  }

  override live(t: number, dt: number) {
    this.back += (Number(this.servers.slice(2).some((s) => this.there(s))) - this.back) * (1 - Math.exp(-dt * 3.5))
    return super.live(t, dt)
  }
  override show(t: number, px = 0, py = 0) { this.high = 23 + this.back * 6.5; this.eye.at[1] = 1.9 - this.back * 2; super.show(t, px, py) }

  private there(s: Server) { return s.born <= this.now && !s.gone }
  private place(s: Server): Place { return s.group.position.toArray() as Place }
  private from(s: Server): Place { return [Math.sign(s.wide[0]) * 2.6, 3.4, -0.4] }

  private float(t: number) {
    const {dummy} = this
    this.servers.forEach((s, j) => {
      const [x, z] = this.tall ? s.narrow : s.wide, grown = s.gone ? 1 - Math.min(1, (t - s.gone) / 0.4) : t < s.born ? 0 : spring(Math.min(1, (t - s.born) / 0.9))
      s.group.visible = grown > 0; s.group.scale.setScalar(Math.max(0.001, 0.6 + 0.4 * grown))
      s.group.position.set(x, s.y - (1 - grown) * 16 + Math.sin(t * 0.7 + j * 2) * 0.22, z)
      const a = this.from(s), b = this.place(s), side = Math.sign(x)
      for (let i = 0; i < dots; i++) {
        const k = (i / dots + t * 0.07) % 1, on = s.gone || grown < 0.9 ? 0 : Math.min(1, (t - s.born - 0.7) * 2)
        dummy.position.set(a[0] + (b[0] - side * 3 - a[0]) * k, a[1] + (b[1] + 0.9 - a[1]) * k + Math.sin(k * Math.PI) * 2.6, a[2] + (b[2] + 0.4 - a[2]) * k)
        dummy.scale.setScalar(Math.max(0.001, 0.34 * on * Math.min(1, Math.sin(k * Math.PI) * 5))); dummy.updateMatrix(); this.dots.setMatrixAt(j * dots + i, dummy.matrix)
      }
    })
    this.dots.instanceMatrix.needsUpdate = true
  }

  /** the next player goes to a server */
  join(name: string) {
    const s = this.servers.find((it) => it.name === name)!, i = this.count++, colour = colours[i % colours.length], who = names[i % names.length]
    this.next = Math.max(this.next, this.now + 4.5)
    const steps = (_: number, z: number) => (z < 2.9 ? Math.min(0.96, Math.ceil((2.9 - z) / 0.75) * 0.32) : 0), x = ((i % 3) - 1) * 1.1
    const seat = (trip: Trip): Place => { const [a, b] = s.seats[trip.seat], [px, py, pz] = this.place(s); return [px + a, py, pz + b] }
    this.send('cube', colour, [x, 0, 6.4], name, s.seats.map(([a, b]) => [a, 0, b]), (trip) => [
      this.walk([x * 1.6, 6.2], [x * 0.6, -0.4], steps, {first: true, last: true, speed: 5.4}),
      this.fly(() => this.from(s), () => seat(trip), 3.4, 1.25, true),
    ], () => `<b>${who}</b> <small>on ${name}</small>`)
    return who
  }
  protected settle(trip: Trip) { const s = this.servers.find((it) => it.name === trip.home)!, [a, b] = s.seats[trip.seat], [x, y, z] = this.place(s); trip.at = [x + a, y, z + b] }

  /** another server, or only the first two again; returns how many there are */
  add() {
    const next = this.servers.find((s) => !this.there(s) )
    if (next) { next.born = this.now; next.gone = 0; this.next = this.now + 1.1 } else for (const s of this.servers.slice(2)) { s.gone = this.now; this.trips.filter((t) => t.home === s.name).forEach((t) => this.leave(t)) }
    return next?.name
  }
  protected come() {
    const on = this.servers.filter((s) => this.there(s)), fresh = on.find((s) => !this.trips.some((t) => t.home === s.name))
    this.join((fresh ?? on[this.count % on.length]).name); this.next = this.now + this.pause
  }
}
