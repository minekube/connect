// The scene of Geyserite: players with phones and consoles cross the orange bridge, and under its arch they become players
// like all others on the Java server.
import {BoxGeometry, InstancedMesh, MeshBasicMaterial, Object3D} from 'three'
import type {Kind} from '../cast'
import * as P from '../props'
import {colours, Isles, names, type Place} from '../isles'

const from: Record<string, string> = {phone: 'on a phone', pad: 'on a console', monitor: 'on a Windows PC'}
const seats: Place[] = [[12.4, 0, 3.4], [15.4, 0, 1.8], [9.6, 0, 3.2], [13.2, 0, 0.6]]
const left = -6.4, right = 7.2

export class Scene extends Isles {
  private count = 0
  constructor(canvas: HTMLCanvasElement, {shadow = 2048} = {}) {
    super(canvas, {shadow, night: 0})
    this.high = 21.5; this.wide = 58; this.narrow = 40; this.reach = 30; this.pause = 2.9
    this.eye = {at: [0.4, 0.8, 0], yaw: 29, pitch: 20}
    this.build((b, m) => {
      P.island(b, -13, 0, 7.6, 6, P.slate, {spots: '#6fa4cf', under: ['#3a5674', '#345070'], below: ['#2b4059', '#263a52'], seed: 2})
      P.island(b, 13, 0, 7.4, 6, P.grass, {spots: '#a8d763', seed: 4})
      P.planks(m, left, right, 0, 0, {wide: 3.2, colors: ['#ff9a10', '#f58f08', '#ffa92b'], sag: 0.3}); P.arch(m, 0.4, -0.3, 0)
      P.sign(m, 'bedrock', -13.6, 0, -3.6, {cell: 0.42, post: 1.6, turn: 0.3, board: '#1d3247'}); P.sign(m, 'java', 10.6, 0, -3.4, {cell: 0.46, post: 1.6, turn: 0.3})
      P.rack(m, 15.2, 0, -3, 3.6, -0.1); P.rack(m, 17.2, 0, -2.2, 2.8, -0.2); P.tree(m, 18.4, 0, 1.6, 0.7)
      // further out, for wide screens
      P.island(b, -29, 7, 4, 3.4, P.slate, {y: -2, spots: '#6fa4cf', under: ['#3a5674', '#345070'], below: ['#2b4059', '#263a52'], deep: 3, seed: 21}); P.island(b, 29, -6, 4.4, 3.6, P.grass, {y: 1, spots: '#a8d763', deep: 3, seed: 23}); P.tree(m, 29.6, 1, -6.4, 0.95)
      P.island(b, 27, 9, 3, 2.6, P.grass, {y: -3, spots: '#a8d763', deep: 3, seed: 29})
    })
    this.stay('phone', 'green', [-17.4, 0, -0.6], 0.6); this.stay('pad', 'yellow', [-11.4, 0, 3.6], 0.3, {hop: true}); this.stay('monitor', 'purple', [-15, 0, 3.4], 0.35)
    this.stay('pad', 'coral', [-29, -2, 7], 0.5, {hop: true}); this.stay('cube', 'pink', [27, -3, 9.4], 0, {hop: true}); this.stay('hero', 'cyan', [17, 0, 3.6], 0.1, {size: 1.5, wave: true})
    const steam = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial({color: '#fffdf6'}), 16), dummy = new Object3D(); steam.frustumCulled = false; this.stage.scene.add(steam)
    this.moves.push((t) => {
      for (let i = 0; i < 16; i++) {
        const k = (t / 3.4 + i / 16) % 1, side = i % 2 ? 1 : -1
        dummy.position.set(0.4 + Math.sin(i * 7 + k * 3) * 0.5, 4.9 + k * 3.6, side * 1.7 + Math.sin(i * 3 + k * 4) * 0.4); dummy.rotation.set(0, i, 0)
        dummy.scale.setScalar(Math.sin(k * Math.PI) * 0.55 + 0.001); dummy.updateMatrix(); steam.setMatrixAt(i, dummy.matrix)
      }
      steam.instanceMatrix.needsUpdate = true
    })
  }
  /** one of them crosses over */
  cross(kind: string) {
    const i = this.count++, who = names[(i * 3 + 2) % names.length], colour = colours[(i * 5 + 1) % colours.length]
    this.next = Math.max(this.next, this.now + 4)
    const ground = (x: number) => (x > left && x < right ? P.plankAt(left, right, 0, x, 0.3) - 0.02 : 0)
    this.send(kind as Kind, colour, [-13, 0, 0], 'java', seats, (trip, seat) => {
      const change = this.walk([-12.6, 0], [0.4, 0], ground, {first: true})
      change.then = () => this.become(trip, trip.cube)
      return [change, this.walk([0.4, 0], [right + 0.6, 0], ground), this.walk([right + 0.6, 0], [seat[0], seat[2]], () => 0)]
    }, () => `<b>${who}</b> <small>${from[kind]}</small>`)
    return `${who} joined ${from[kind]}`
  }
  protected come() { this.cross(['phone', 'pad', 'phone', 'monitor'][this.count % 4]); this.next = this.now + this.pause }
}
