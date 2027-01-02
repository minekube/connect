// The big group on the home page: the mascot and its friends, larger than life. They look at the pointer and hop.
import {Group, Mesh, PlaneGeometry, ShadowMaterial} from 'three'
import {Mascot, type Colour, type Kind} from './cast'
import {Stage} from './stage'

type Friend = {m: Mascot; x: number; z: number; y: number; size: number; turn: number; at: number; root: Group}
const group: [Kind, Colour, number, number, number, number, number][] = [
  // kind, colour, x, height, z, size, turned
  ['hero', 'cyan', -0.35, 0, 0.5, 2.25, -0.1], ['monitor', 'purple', -3.3, 0, -1.5, 1.55, 0.14], ['crt', 'green', 3.95, 0, -0.9, 1.55, -0.42],
  ['phone', 'coral', 1.95, 0, 1.5, 1.1, -0.3], ['pad', 'pink', -2.75, 0, 1.9, 1.12, 0.16], ['cube', 'yellow', -0.15, 2.74, 0.4, 0.92, -0.24],
]

export class Giant {
  stage: Stage
  private friends: Friend[] = []
  private jump = -9
  /** how many blocks must fit into the width */
  wide = 10.6

  constructor(canvas: HTMLCanvasElement, {shadow = 2048} = {}) {
    const stage = this.stage = new Stage(canvas, {shadow, fov: 15})
    for (const [kind, colour, x, y, z, size, turn] of group) {
      const m = new Mascot(kind, colour, stage.solid, stage.flat, true), root = new Group()
      m.root.scale.setScalar(size); root.position.set(x, y, z); root.add(m.root); stage.scene.add(root)
      this.friends.push({m, x, y, z, size, turn, at: this.friends.length, root})
    }
    const floor = new Mesh(new PlaneGeometry(80, 40), new ShadowMaterial({opacity: 0.22, color: '#5a2400'}))
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; stage.scene.add(floor)
  }

  hop(t: number) { if (t - this.jump > 1.2) this.jump = t }

  /** px and py are where the pointer is, -1 to 1, seen from the group */
  live(t: number, px = 0, py = 0) {
    for (const f of this.friends) {
      // one after the other, every few seconds; all in a wave after a click
      const own = ((t + f.at * 2.3) % 13.8) / 0.62, wave = (t - this.jump - f.at * 0.07) / 0.62
      const k = wave > 0 && wave < 1 ? wave : f.at && own < 1 ? own : 0, up = k ? Math.sin(k * Math.PI) : 0
      const since = wave > 1 && wave < 1.5 ? wave - 1 : f.at && own > 1 && own < 1.5 ? own - 1 : 0, squash = since ? Math.sin(since * 2 * Math.PI) : 0
      f.root.position.y = f.y + up * (f.y ? 0.9 : 0.75) * (f.at ? 1 : 0.55)
      // who sits on a head goes along with it
      if (f.y) f.root.position.y += this.friends[0].root.position.y * 1.0 + this.friends[0].m.upper.position.y * 2.25
      f.m.upper.scale.set(1 + squash * 0.05, 1 - squash * 0.09 + Math.sin(t * 2 + f.at) * 0.008, 1 + squash * 0.05)
      f.m.arms.forEach((a, j) => (a.rotation.z = (j ? 1 : -1) * up * 1.3))
      f.m.root.rotation.set(py * 0.1, f.turn + px * 0.42, 0)
      f.m.look(px, -py).blink(t)
    }
    const hero = this.friends[0].m, k = (t % 9) / 2.2
    if (k < 1 && t - this.jump > 1) hero.wave(t, Math.min(1, Math.sin(k * Math.PI) * 2.4))
  }

  show(t: number) {
    const aspect = this.stage.width / this.stage.height
    this.stage.look({at: [0.2, 2.05, 0], yaw: 0, pitch: 9, size: Math.max(6, this.wide / aspect), x: 0.5, y: 0.58})
    this.stage.light(0, 0, 0, 9, -34, 46)
    this.stage.draw(t)
  }
}
