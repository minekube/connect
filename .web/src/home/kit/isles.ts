// What the scenes at the top of the product pages share: islands side by side, and players who travel between them. Each
// scene (heroes/) says what stands where and which way a player takes.
import {Mesh, Vector3, type Object3D} from 'three'
import {geometryOf, Mascot, type Colour, type Kind} from './cast'
import {Blocks, Mesher, shade} from './mesh'
import type {Show, Tag} from './play'
import {Stage} from './stage'

export const names = ['Mia', 'Leo', 'Noor', 'Kai', 'Ida', 'Tom', 'Zoe', 'Ben', 'Ana', 'Max']
export const colours: Colour[] = ['yellow', 'coral', 'green', 'pink', 'purple', 'cyan']
export const smooth = (t: number) => t * t * (3 - 2 * t)
/** comes a little too far, and back */
export const spring = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2

export type Place = [x: number, y: number, z: number]
type Leg = {time: number; go(k: number, trip: Trip, dt: number): void; then?(): void}
export type Trip = {device: Mascot; cube: Mascot; m: Mascot; legs: Leg[]; start: number; at: Place; turn: number; size: number; home: string; seat: number; seed: number; leaves?: boolean}

export class Isles implements Show {
  stage: Stage
  auto = true
  /** how many blocks the picture shows from top to bottom at least, and from side to side, on wide and on narrow screens */
  high = 20; wide = 62; narrow = 36
  eye: {at: Place; yaw: number; pitch: number} = {at: [0, 2.6, 0], yaw: 14, pitch: 21}
  reach = 32
  tall = false
  protected moves: ((t: number, dt: number) => void)[] = []
  protected trips: Trip[] = []
  protected arrived: Tag[] = []
  protected now = 0
  /** when somebody comes by themselves */
  protected next = 0
  protected pause = 3.4
  private made = 0
  private point = new Vector3()

  constructor(canvas: HTMLCanvasElement, {shadow = 2048, night = 0} = {}) { this.stage = new Stage(canvas, {shadow}); this.stage.setNight(night) }

  /** what doesn't move, as one mesh */
  protected build(make: (b: Blocks, m: Mesher) => void, parent: Object3D = this.stage.scene) {
    const b = new Blocks(), m = new Mesher()
    make(b, m); b.into(m)
    const mesh = new Mesh(geometryOf(shade(m).build()), this.stage.solid)
    mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh)
    return mesh
  }
  protected mascot(kind: Kind, colour: Colour, size = 1.3) { const m = new Mascot(kind, colour, this.stage.solid, this.stage.flat); m.root.scale.setScalar(size); return m }

  /** somebody who lives there */
  protected stay(kind: Kind, colour: Colour, [x, y, z]: Place, turn: number, {size = 1.3, hop = false, wave = false, parent = this.stage.scene as Object3D} = {}) {
    const m = this.mascot(kind, colour, size), seed = this.made++ * 1.7
    m.root.position.set(x, y, z); m.root.rotation.y = turn; parent.add(m.root)
    this.moves.push((t) => {
      m.blink(t).breathe(t + seed)
      const k = ((t + seed) % 4.2) / 0.7, up = hop && k < 1 ? Math.sin(k * Math.PI) : 0
      m.root.position.y = y + up; m.arms.forEach((a, j) => (a.rotation.z = (j ? 1 : -1) * up * 1.2))
      if (wave) { const w = ((t + seed) % 6) / 1.9; m.wave(t, w < 1 ? Math.min(1, Math.sin(w * Math.PI) * 2.2) : 0) }
    })
    return m
  }

  // ---- travelling ----
  /** a player sets out; `become` turns the device into a cube on the way */
  protected send(kind: Kind, colour: Colour, at: Place, home: string, seats: Place[], legs: (trip: Trip, seat: Place) => Leg[], tag: (trip: Trip) => string, size = 1.35) {
    const living = this.trips.filter((t) => t.home === home && !t.leaves)
    const free = seats.findIndex((_, i) => !living.some((t) => t.seat === i)), seat = free < 0 ? living[0].seat : free
    if (free < 0) this.leave(living[0])
    const device = this.mascot(kind, colour), cube = kind === 'cube' ? device : this.mascot('cube', colour)
    this.stage.scene.add(device.root); if (cube !== device) { cube.root.visible = false; this.stage.scene.add(cube.root) }
    const trip: Trip = {device, cube, m: device, legs: [], start: this.now, at: [...at], turn: 0, size, home, seat, seed: this.made++ * 1.3}
    trip.legs = legs(trip, seats[seat])
    trip.legs.at(-1)!.then = () => this.arrived.push({html: tag(trip), under: true, spot: () => this.feet(trip.m)})
    this.trips.push(trip)
    return trip
  }
  protected leave(trip: Trip) {
    trip.leaves = true; trip.start = this.now
    trip.legs = [{time: 0.35, go: (k, t) => { t.m.root.scale.setScalar(Math.max(0.001, t.size * (1 - k * k))); t.m.root.position.y = t.at[1] + Math.sin(k * 2) * 0.9 }, then: () => { this.stage.scene.remove(trip.device.root, trip.cube.root); this.trips.splice(this.trips.indexOf(trip), 1) }}]
  }
  protected become(trip: Trip, m: Mascot) { trip.m.root.visible = false; trip.m = m; m.root.visible = true }
  protected walk(from: [number, number], to: [number, number], ground: (x: number, z: number) => number, {first = false, speed = 4.4, last = false} = {}): Leg {
    const way = Math.hypot(to[0] - from[0], to[1] - from[1]), turn = Math.atan2(to[0] - from[0], to[1] - from[1])
    return {time: way / speed, go: (k, trip, dt) => {
      const x = from[0] + (to[0] - from[0]) * k, z = from[1] + (to[1] - from[1]) * k, d = way * k
      if (first && k < 0.02) trip.turn = turn
      trip.turn += (turn - trip.turn) * (1 - Math.exp(-dt * 9)); trip.at = [x, ground(x, z), z]
      trip.m.walk(d / 1.9); trip.m.root.scale.setScalar(Math.max(0.01, trip.size * smooth(Math.min(1, first ? d / 0.9 + 0.02 : 1, last ? (way - d) / 0.9 : 1))))
    }}
  }
  /** through the air, from one place to another */
  protected fly(from: () => Place, to: () => Place, up: number, time: number, grow = false): Leg {
    return {time, go: (k, trip) => {
      const a = from(), b = to(), e = k
      trip.at = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + Math.sin(k * Math.PI) * up, a[2] + (b[2] - a[2]) * e]
      if (k > 0.02) trip.turn = Math.atan2(b[0] - a[0], b[2] - a[2]) * (1 - smooth(Math.max(0, k * 2 - 1)))
      trip.m.walk(0, 0); trip.m.arms.forEach((arm, j) => (arm.rotation.z = (j ? 1 : -1) * Math.sin(k * Math.PI) * 1.9))
      trip.m.root.scale.setScalar(Math.max(0.01, trip.size * (grow ? Math.min(1, k * 5) : 1)))
    }}
  }
  /** somebody comes by themselves */
  protected come(_t: number) {}

  live(t: number, dt: number) {
    this.now = t
    if (this.auto && t > this.next) { this.next = t + this.pause; this.come(t) }
    for (const move of this.moves) move(t, dt)
    for (const trip of [...this.trips]) {
      const leg = trip.legs[0], face = (this.eye.yaw * Math.PI) / 180
      if (leg) {
        const k = Math.min(1, (t - trip.start) / leg.time)
        leg.go(k, trip, dt)
        if (k === 1 && trip.legs[0] === leg) { trip.legs.shift(); trip.start = t; leg.then?.() }
      } else {
        const since = t - trip.start, land = Math.max(0, 1 - since / 0.35), rest = (t + trip.seed) % 5, up = since > 1 && rest < 0.55 ? Math.sin((rest / 0.55) * Math.PI) : 0
        trip.turn += (face + Math.sin(t * 0.6 + trip.seed) * 0.25 - trip.turn) * (1 - Math.exp(-dt * 8))
        trip.m.walk(0, 0); trip.m.upper.position.y = up * 0.9; trip.m.feet.forEach((f) => (f.position.y = up * 0.78)); trip.m.arms.forEach((a, j) => (a.rotation.z = (j ? 1 : -1) * up * 1.2))
        trip.m.upper.scale.set(1 + land * 0.12 * Math.sin(since * 26), 1 - land * 0.2 * Math.cos(since * 26), 1)
        if (!land) trip.m.breathe(t + trip.seed)
        this.settle(trip)
      }
      if (!trip.leaves) trip.m.root.position.set(...trip.at)
      trip.m.root.rotation.y = trip.turn; trip.m.blink(t)
    }
    return this.arrived.splice(0)
  }
  /** for places that move */
  protected settle(_trip: Trip) {}

  /** just below the feet of somebody on the picture, in pixels: the signs of the islands stand behind the players, so nothing is covered there */
  protected feet(m: Mascot): [number, number] {
    const p = m.root.getWorldPosition(this.point); p.y -= 0.5; p.project(this.stage.camera)
    return [(p.x * 0.5 + 0.5) * this.stage.width, (0.5 - p.y * 0.5) * this.stage.height]
  }

  resize(aspect: number) { this.tall = aspect < 2 }
  show(t: number, px = 0, py = 0) {
    const {eye, stage} = this, aspect = stage.width / stage.height
    stage.look({at: eye.at, yaw: eye.yaw - px * 5, pitch: eye.pitch + py * 3, size: Math.max(this.high, (this.tall ? this.narrow : this.wide) / aspect), x: 0.5, y: 0.5})
    stage.light(0, 0, 0, this.reach); stage.draw(t)
  }
}
