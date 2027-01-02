// The scene of Cloud: the three places where a server can run. The camera goes to the one that is picked, and players
// join there.
import * as P from '../props'
import {colours, Isles, names, type Place} from '../isles'

type Ground = {at: Place; seats: Place[]; text: string}
const grounds: Record<string, Ground> = {
  trial: {at: [-20, 2.6, 0], seats: [[-22.4, 1, 2.2], [-17, 1, 2.4], [-19.6, 1, 3]], text: 'on the trial server'},
  linux: {at: [0, 1.8, 0.5], seats: [[-1.8, 0, 3.4], [1.6, 0, 3.8], [3.8, 0, 2.2]], text: 'on your Linux server'},
  cluster: {at: [20, 2.4, 0], seats: [[17, 1, 2.6], [20, 1, 3.2], [23, 1, 2.4]], text: 'in your cluster'},
}

export class Scene extends Isles {
  private count = 0
  private picked = ''
  private look: Place = [0, 0.9, 0]
  /** 0 shows all three, 1 the one that is picked */
  private near = 0

  constructor(canvas: HTMLCanvasElement, {shadow = 2048} = {}) {
    super(canvas, {shadow, night: 0})
    this.high = 21; this.wide = 64; this.narrow = 27; this.reach = 36; this.pause = 2.6
    this.eye = {at: this.look, yaw: 12, pitch: 18}
    this.build((b, m) => {
      P.island(b, -20, 0, 8, 5, P.cloud, {y: 1, under: ['#e6f0fb', '#dfeaf7'], below: ['#cfdff0', '#c6d7ea'], deep: 3, seed: 11})
      for (const [x, z, s, k] of [[-27.6, 2.4, 0.8, 2], [-13, 2.6, 0.75, 3], [-25.6, -3.4, 0.7, 4], [-14.6, -3.4, 0.7, 5]]) P.puff(m, x, -0.4, z, s, k)
      P.rack(m, -20, 1, -1.4, 4.6)
      P.island(b, 0, 1, 7, 5.2, P.grass, {spots: '#a8d763', seed: 4}); P.rack(m, 0.4, 0, -1.2, 4.2); P.tree(m, -4, 0, -0.8, 0.85); P.tree(m, 5, 0, 0, 0.6)
      P.island(b, 20, 0, 8.4, 5.2, P.stone, {y: 1, under: ['#5b5e70', '#545768'], below: ['#454757', '#3f4150'], spots: '#9ea2b8', seed: 8})
      P.rack(m, 16, 1, -1.6, 3.6, 0.08); P.rack(m, 18.6, 1, -2, 4.8, 0.03); P.rack(m, 21.2, 1, -2, 4.1, -0.03); P.rack(m, 23.8, 1, -1.6, 3.3, -0.08)
    })

    this.stay('hero', 'cyan', [-3.4, 0, 3], 0.45, {size: 1.5, wave: true})
    this.stay('cube', 'green', [25.6, 1, 0.8], 0, {hop: true}); this.stay('cube', 'pink', [-25, 1, 1], 0.4, {hop: true})
  }

  pick(name: string) { this.picked = name; this.next = this.now + 0.5 }

  override live(t: number, dt: number) {
    const on = this.picked || (this.tall ? 'trial' : ''), to = on ? grounds[on].at : [0, 0.9, 0], k = 1 - Math.exp(-dt * 4)
    this.look.forEach((v, i) => (this.look[i] = v + (to[i] - v) * k)); this.near += ((on ? 1 : 0) - this.near) * k
    return super.live(t, dt)
  }
  override show(t: number, px = 0, py = 0) { this.high = 21 - this.near * 4; this.wide = 64 - this.near * 20; super.show(t, px, py) }

  protected come() {
    const i = this.count++, all = Object.keys(grounds), name = this.picked || (this.tall ? 'trial' : all[i % 3]), ground = grounds[name], who = names[(i * 3 + 1) % names.length]
    this.send('cube', colours[(i * 5 + 2) % colours.length], ground.at, name, ground.seats, (_, seat) => [this.fly(() => [seat[0] - 9, seat[1] + 7, seat[2] + 4], () => seat, 2.4, 1.1, true)], () => `<b>${who}</b> <small>${ground.text}</small>`)
    this.next = this.now + this.pause
  }
}
