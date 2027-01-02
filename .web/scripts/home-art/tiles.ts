// The moving pictures on the home page: one small loop per product, 6 seconds long, each on the colour of its tile.
import {Mesh, PlaneGeometry} from 'three'
import {geometryOf, Mascot, type Colour, type Kind} from '../../src/home/kit/cast'
import {Blocks, Mesher, shade} from '../../src/home/kit/mesh'
import * as P from '../../src/home/kit/props'
import {Stage, type View} from '../../src/home/kit/stage'
import {portalLight} from '../../src/home/kit/world'

export const length = 6
type Tile = {view: View; night: number; reach: number; make(b: Blocks, m: Mesher, tile: Cast): void}
const ease = (t: number) => t * t * (3 - 2 * t)

/** who is in a loop; everything here repeats after `length` seconds */
class Cast {
  moves: ((t: number) => void)[] = []
  private many = 0
  constructor(readonly stage: Stage) {}
  who(kind: Kind, colour: Colour, size = 1.3) { const m = new Mascot(kind, colour, this.stage.solid, this.stage.flat); m.root.scale.setScalar(size); this.stage.scene.add(m.root); return m }
  private blink(m: Mascot, t: number, seed: number) { const k = (t + seed * 1.3) % 3; m.shut(k > 2.85) }
  stay(kind: Kind, colour: Colour, x: number, y: number, z: number, turn: number, {size = 1.3, hop = false, wave = false} = {}) {
    const m = this.who(kind, colour, size), seed = this.many++
    m.root.position.set(x, y, z); m.root.rotation.y = turn
    this.moves.push((t) => {
      this.blink(m, t, seed)
      const k = ((t + seed * 0.7) % 3) / 0.7, up = hop && k < 1 ? Math.sin(k * Math.PI) : 0
      m.root.position.y = y + up * 1.1; m.arms.forEach((a, j) => (a.rotation.z = (j ? 1 : -1) * up * 1.2))
      m.upper.scale.y = 1 + Math.sin((t / 3) * Math.PI * 2 + seed) * 0.014
      if (wave) { const w = t / 2.6; m.wave((t * Math.PI * 4) / (3 * 9) * 3, w < 1 ? Math.min(1, Math.sin(w * Math.PI) * 2.4) : 0) }
    })
  }
  /** players one behind the other on a straight way; `change` is where a device becomes a cube */
  walk(list: [Kind, Colour][], from: [number, number], to: [number, number], ground: (x: number, z: number) => number, change = -1) {
    const way = Math.hypot(to[0] - from[0], to[1] - from[1]), turn = Math.atan2(to[0] - from[0], to[1] - from[1]), steps = Math.round(way / 1.95 / list.length) * list.length
    list.forEach(([kind, colour], i) => {
      const device = this.who(kind, colour, 1.25), cube = this.who('cube', colour, 1.3), seed = this.many++
      this.moves.push((t) => {
        const k = (t / length + i / list.length) % 1, after = change >= 0 && k > change, m = change < 0 || !after ? device : cube
        device.root.visible = m === device; cube.root.visible = m === cube
        const x = from[0] + (to[0] - from[0]) * k, z = from[1] + (to[1] - from[1]) * k
        const near = Math.min(1, k * way / 1.2, (1 - k) * way / 1.2, change >= 0 ? Math.abs(k - change) * way / 0.7 + 0.1 : 1)
        m.root.position.set(x, ground(x, z), z); m.root.rotation.y = turn; m.root.scale.setScalar(Math.max(0.01, 1.3 * ease(near))); m.walk(k * steps); this.blink(m, t, seed)
      })
    })
  }
}

export const tiles: Record<string, Tile> = {
  connect: {
    night: 1, reach: 22, view: {at: [-1.5, 2.4, 0], yaw: 30, pitch: 21, size: 21.5, x: 0.5, y: 0.66},
    make(b, m, cast) {
      P.island(b, 4, 0, 9, 8, P.grass, {spots: '#a8d763', deep: 5, seed: 1})
      for (let x = -4; x <= 4; x++) for (const z of [-1, 0, 1]) if (b.has(x, -1, z)) b.set(x, -1, z, P.pick(['#d8cfc0', '#cfc6b7', '#e0d8ca'], x, 1, z))
      P.house(m, 5.2, 0, -3.4); P.beacon(m, 5.2, 5.9, -3.4); P.tree(m, -1.6, 0, -4, 1); P.tree(m, 10.5, 0, 0.6, 0.7)
      P.planks(m, -26, -3.8, 0, 0, {wide: 3, colors: ['#ffd27a', '#ffc65c', '#ffdc96'], sag: 0.6})
      for (let i = 0; i < 6; i++) { const x = -19.5 + i * 2.9; for (const s of [-1, 1]) m.box(x, -0.7, s * 1.75, 0.34, 3.7, 0.34, '#ff9a10', {r: 0.05}); m.box(x, 2.95, 0, 0.36, 0.36, 3.9, '#ffab2e', {r: 0.05, glow: 0.3}); m.lamps.push([x, 1.8, 0, 4.4]) }
      cast.walk([['phone', 'coral'], ['cube', 'yellow'], ['pad', 'pink'], ['cube', 'green']], [-20, 0], [3.6, 0], (x) => (x < -3.8 ? P.plankAt(-26, -3.8, 0, x, 0.6) : 0))
      cast.stay('hero', 'cyan', 5.8, 0, 3.4, 0.45, {size: 1.9, wave: true}); cast.stay('cube', 'purple', 2.2, 0, 4.6, 0.3, {hop: true})
    },
  },
  geyserite: {
    night: 0, reach: 18, view: {at: [0, 2.6, 0], yaw: 34, pitch: 19, size: 19.5, x: 0.5, y: 0.68},
    make(b, m, cast) {
      P.island(b, -11, 0, 5.6, 5.4, P.slate, {spots: '#6fa4cf', under: ['#3a5674', '#345070'], below: ['#2b4059', '#263a52'], seed: 2})
      P.island(b, 11, 0, 5.6, 5.4, P.grass, {spots: '#a8d763', seed: 4})
      P.planks(m, -6, 6, 0, 0, {wide: 3, rail: '#d9a441'}); P.arch(m, 0, -0.5, 0)
      P.tree(m, 11.6, 0, -2.8, 0.85)
      cast.walk([['phone', 'coral'], ['pad', 'green'], ['phone', 'yellow']], [-11, 0], [11, 0], (x) => (Math.abs(x) < 6 ? P.plankAt(-6, 6, 0, x) : 0), 0.5)
    },
  },
  vivianite: {
    night: 0.35, reach: 18, view: {at: [0, 3, 0], yaw: 24, pitch: 20, size: 19.5, x: 0.5, y: 0.69},
    make(b, m, cast) {
      P.island(b, 0, 0, 8.6, 6.8, ['#2c8480', '#277875', '#329089'], {spots: '#5fd6c4', deep: 4, under: ['#24605f', '#205655'], below: ['#1b4747', '#183f40'], seed: 7})
      ;[[-3.4, -3, 7.4, 1.8], [-0.6, -4, 5, 1.3], [3.8, -3.2, 5.8, 1.5], [6, -0.8, 3, 1], [-6.2, 0.6, 2.8, 1]].forEach(([x, z, h, w], i) => P.crystal(m, x, -0.1, z, h, w, 0.4 + i * 0.5))
      cast.stay('crt', 'yellow', -3, 0, 1.8, 0.5, {size: 1.5}); cast.stay('monitor', 'purple', 2.6, 0, 1.9, 0.15, {size: 1.35, hop: true}); cast.stay('cube', 'coral', 0, 0, 3.4, 0.3, {hop: true})
    },
  },
  gate: {
    night: 1, reach: 26, view: {at: [5.5, 3, 0], yaw: 20, pitch: 25, size: 29, x: 0.5, y: 0.7},
    make(b, m, cast) {
      P.island(b, 0, 0, 9, 7.6, P.violet, {spots: '#8f74c4', under: ['#54407a', '#4b396f'], below: ['#382b55', '#31264b'], deep: 5, seed: 5})
      P.portal(m, 0, 0, -1)
      for (const [x, z] of [[-6.4, 3.6], [6.4, 3.6]]) { m.box(x, 0, z, 0.3, 2, 0.3, '#3a3350', {r: 0.04}); m.box(x, 1.9, z, 0.66, 0.66, 0.66, '#ffe19a', {r: 0.08, glow: 1}); m.lamps.push([x, 2, z, 5]) }
      m.lamps.push([0, 3, 2.5, 7])
      const light = portalLight(), plane = new Mesh(new PlaneGeometry(4.92, 5.5), light)
      plane.position.set(0, 3.68, -1); cast.stage.scene.add(plane); cast.moves.push((t) => (light.uniforms.t.value = t))
      P.island(b, 16, -6, 5.6, 4.8, P.grass, {spots: '#a8d763', seed: 8}); P.sign(m, 'survival', 15, 0, -8.6, {cell: 0.26, post: 2}); P.tree(m, 19.6, 0, -8.8, 0.6)
      P.island(b, 15, 8, 5.4, 4.6, P.snow, {under: ['#b9a58f', '#ad9a85'], below: ['#8c7c6d', '#807163'], spots: '#ffd98a', seed: 9}); P.sign(m, 'lobby', 15, 0, 5.6, {cell: 0.3, post: 1.9})
      cast.stay('cube', 'yellow', 15, 0, -4.4, 0.3, {hop: true}); cast.stay('cube', 'pink', 18.4, 0, -5, 0); cast.stay('cube', 'coral', 13.4, 0, 9, 0.4, {hop: true}); cast.stay('cube', 'green', 16.6, 0, 9.4, 0.1)
      cast.walk([['cube', 'coral'], ['cube', 'cyan'], ['cube', 'yellow']], [-4.2, 9.4], [-0.1, 0], (_, z) => (z < 2.9 ? Math.min(0.96, Math.ceil((2.9 - z) / 0.75) * 0.32) : 0))
      P.planks(m, 7.2, 24, 0, 0, {along: 'z', wide: 3, colors: ['#c6b2ff', '#b7a0f5', '#d6c6ff']})
    },
  },
  cloud: {
    night: 0, reach: 20, view: {at: [0, 2.2, 0], yaw: 20, pitch: 17, size: 14, x: 0.68, y: 0.6},
    make(b, m, cast) {
      P.island(b, 0, 0, 9, 5.8, P.cloud, {under: ['#e6f0fb', '#dfeaf7'], below: ['#cfdff0', '#c6d7ea'], deep: 3, seed: 11})
      for (const [x, z, s, k] of [[-8, 3, 0.9, 2], [8, 2.2, 0.85, 3], [-7, -3.6, 0.8, 4], [7, -3.8, 0.8, 5]]) P.puff(m, x, -1.3, z, s, k)
      P.rack(m, -3.4, 0, -1.8, 3.9, 0.06); P.rack(m, -1, 0, -2.1, 5); P.rack(m, 1.4, 0, -1.9, 3.4, -0.06); P.rack(m, 3.8, 0, -1.6, 4.4, -0.1)
      cast.stay('hero', 'cyan', -2.6, 0, 2, 0.45, {size: 1.7, wave: true}); cast.stay('cube', 'purple', 0.8, 0, 2.6, 0.2, {hop: true}); cast.stay('cube', 'coral', 3.6, 0, 2, 0, {hop: true})
    },
  },
  // the floor of the game turns over while the players hop on it
  games: {
    night: 0, reach: 17, view: {at: [0, 2.2, 0], yaw: 32, pitch: 27, size: 19, x: 0.5, y: 0.69},
    make(b, m, cast) {
      const wide = 11, deep = 9, cell = 1.5, one = ['#7cc25a', '#93d36c'], two = ['#7b5cf0', '#9a80ff'], spots: [number, number][] = [[-6.4, 1], [-1.6, 2.2], [2.8, -2.6], [5.6, 2.6]]
      P.island(b, 0, 0, 10.4, 8.8, P.slate, {spots: '#6fa4cf', under: ['#7b4a5c', '#6f4253'], below: ['#573345', '#4c2c3c'], deep: 4, seed: 3})
      const sides = [0, 1].map((odd) => { const p = new Mesher(); p.box(0, 0, 0, cell - 0.08, 0.3, cell - 0.08, one[odd], {r: 0.06}); p.box(0, -0.3, 0, cell - 0.08, 0.3, cell - 0.08, two[odd], {r: 0.06}); return geometryOf(p.build()) })
      // it goes over from left to right, and back in the second half
      const turned = (x: number, t: number) => { const at = (x / (wide * cell) + 0.5) * 1.2, go = (s: number) => ease(Math.max(0, Math.min(1, (t - s - at) / 0.5))); return go(0.9) + go(3.9) }
      for (let i = 0; i < wide; i++) for (let j = 0; j < deep; j++) {
        const x = (i - (wide - 1) / 2) * cell, z = (j - (deep - 1) / 2) * cell
        if ((x / 9.4) ** 2 + (z / 7.9) ** 2 > 1) continue
        const plate = new Mesh(sides[(i + j) % 2], cast.stage.solid); plate.castShadow = plate.receiveShadow = true; plate.position.set(x, 0.3, z); cast.stage.scene.add(plate)
        cast.moves.push((t) => { const k = turned(x, t); plate.rotation.z = -k * Math.PI; plate.position.y = 0.3 + Math.sin((k % 1) * Math.PI) * 0.75 })
      }
      const who: [Kind, Colour, number][] = [['cube', 'yellow', 1.9], ['hero', 'cyan', 2.6], ['cube', 'coral', 1.9], ['cube', 'pink', 1.9]]
      spots.forEach(([x, z], i) => {
        const p = cast.who(...who[i]); p.root.rotation.y = [0.7, 0.45, 0.1, 0.2][i]
        cast.moves.push((t) => {
          let up = 0
          for (const s of [0.9, 3.9]) { const k = (t - s - (x / (wide * cell) + 0.5) * 1.2 + 0.1) / 0.75; if (k > 0 && k < 1) up = Math.sin(k * Math.PI) }
          p.root.position.set(x, 0.6 + up * 2.3, z); p.arms.forEach((a, j) => (a.rotation.z = (j ? 1 : -1) * up * 1.3)); p.upper.scale.y = 1 + Math.sin((t / 3) * Math.PI * 2 + i) * 0.014; p.shut((t + i * 0.9) % 3 > 2.86)
        })
      })
    },
  },
}

export function play(canvas: HTMLCanvasElement, name: string) {
  const tile = tiles[name], stage = new Stage(canvas, {shadow: 4096}), b = new Blocks(), m = new Mesher(), cast = new Cast(stage)
  stage.resize(innerWidth, innerHeight, 1); stage.setNight(tile.night)
  tile.make(b, m, cast); b.into(m)
  const world = new Mesh(geometryOf(shade(m).build()), stage.solid); world.castShadow = world.receiveShadow = true; stage.scene.add(world)
  return (t: number) => { cast.moves.forEach((move) => move(t)); stage.look(tile.view); stage.light(tile.view.at[0], 0, tile.view.at[2], tile.reach); stage.draw(t) }
}
