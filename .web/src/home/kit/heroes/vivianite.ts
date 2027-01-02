// The scene of Vivianite: an island of players with one version, a server with another one, and a bridge of crystals
// between them. Both versions stand on signs, and change with the sliders of the page.
import {Group, Mesh} from 'three'
import {geometryOf, type Kind} from '../cast'
import {Mesher} from '../mesh'
import * as P from '../props'
import {colours, Isles, names, spring, type Place} from '../isles'

const seats: Place[] = [[10.4, 0, 3.2], [13.4, 0, 2.2], [8.4, 0, 1.6], [15.6, 0, 0.6]]
const left = -7, right = 6.6, stone = ['#454a6b', '#3f4462', '#4c5276', '#393e5a']
const moss = ['#8f9c4b', '#869344', '#99a655']

export class Scene extends Isles {
  private count = 0
  versions = {player: '1.8', server: '26.4'}
  old = true
  private signs: Record<'player' | 'server', {group: Group; mesh?: Mesh; at: number}>

  constructor(canvas: HTMLCanvasElement, {shadow = 2048} = {}) {
    super(canvas, {shadow, night: 0.35})
    this.high = 20.5; this.wide = 60; this.narrow = 45; this.reach = 30; this.pause = 3
    this.eye = {at: [0.3, 1.8, 0], yaw: 14, pitch: 20}
    this.build((b, m) => {
      P.island(b, -13, 0, 7, 5.8, moss, {spots: '#b9c76a', seed: 2}); P.tree(m, -17.4, 0, -1.4, 0.8, ['#5b8a3c', '#67984a', '#527f36'])
      P.island(b, 12.4, 0, 7.2, 6, stone, {spots: '#6fd6c8', under: ['#33384f', '#2e3247'], below: ['#262a3c', '#212534'], seed: 7})
      P.planks(m, left, right, 0, 0, {wide: 3, colors: ['#35cbb6', '#2bb5a3', '#4fdac8'], sag: 0.25})
      P.rack(m, 15.8, 0, -3.2, 4.2, -0.1); P.rack(m, 17.6, 0, -2.2, 3, -0.2)
      P.island(b, 0, -5.4, 4.6, 3, ['#2c8480', '#277875', '#329089'], {y: -1, spots: '#5fd6c4', deep: 5, under: ['#24605f', '#205655'], below: ['#1b4747', '#183f40'], seed: 17})
      ;[[-1.6, -5.6, 8.4, 1.9], [1.6, -5.2, 6.4, 1.6], [-4, -4.6, 4, 1.1], [3.8, -4.6, 3.8, 1.1]].forEach(([x, z, h, w], i) => P.crystal(m, x, -1.1, z, h, w, 0.4 + i * 0.5))
      // further out, for wide screens
      P.island(b, -29, 5, 4.4, 3.6, ['#d96f4a', '#cf6643', '#e27a55'], {y: -1, deep: 3, seed: 21}); P.sign(m, '1.12', -29.6, -1, 3, {cell: 0.34, post: 1.9})
      P.island(b, 29, -3, 4.4, 3.6, ['#c98ba4', '#c07f9a', '#d297ae'], {y: 0, deep: 3, seed: 23}); P.sign(m, '1.20', 28.4, 0, -5, {cell: 0.34, post: 1.9})
    })
    this.stay('cube', 'green', [-16.6, 0, 1.2], 0.5); this.stay('cube', 'yellow', [-12.8, 0, 3.8], 0.2, {hop: true})
    this.stay('crt', 'coral', [-28, -1, 6.2], 0.4, {hop: true}); this.stay('monitor', 'pink', [29.6, 0, -1.6], 0, {hop: true, size: 1.2})
    const sign = (x: number, z: number) => { const group = new Group(); group.position.set(x, 0, z); this.stage.scene.add(group); return {group, at: -9} }
    this.signs = {player: sign(-13.2, -3.4), server: sign(10.4, -3.6)}
    this.moves.push((t) => Object.values(this.signs).forEach((s) => s.group.scale.setScalar(0.86 + 0.14 * spring(Math.min(1, (t - s.at) / 0.4)))))
    this.write('player'); this.write('server')
  }
  private write(who: 'player' | 'server') {
    const s = this.signs[who], m = new Mesher()
    P.sign(m, this.versions[who], 0, 0, 0, {cell: 0.58, post: 1.5, board: who === 'player' ? '#22283f' : '#0c3a3c'})
    if (s.mesh) { s.mesh.geometry.dispose(); s.group.remove(s.mesh) }
    s.mesh = new Mesh(geometryOf(m.build()), this.stage.solid); s.mesh.castShadow = true; s.group.add(s.mesh); s.at = this.now
  }
  /** another version; who comes next has it */
  set(who: 'player' | 'server', version: string, old: boolean) {
    this.versions[who] = version; if (who === 'player') this.old = old
    this.write(who); this.next = this.now + 0.7
  }
  protected come() {
    const i = this.count++, name = names[(i * 3 + 5) % names.length], kind: Kind = this.old ? 'crt' : 'monitor', {player, server} = this.versions
    const ground = (x: number) => (x > left && x < right ? P.plankAt(left, right, 0, x, 0.25) - 0.02 : 0)
    this.send(kind, colours[(i * 5 + 3) % colours.length], [-12.6, 0, 0], 'server', seats, (_, seat) => [
      this.walk([-12.6, 0.4], [left, 0], ground, {first: true}), this.walk([left, 0], [right + 0.4, 0], ground), this.walk([right + 0.4, 0], [seat[0], seat[2]], () => 0),
    ], () => `<b>${name}</b> <small>${player} on ${server}</small>`)
    this.next = this.now + this.pause
  }
}
