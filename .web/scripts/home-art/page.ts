// Draws one picture of the home page art in the browser; scripts/home-art.ts opens it and saves what it shows.
import {Mesh} from 'three'
import {Address} from '../../src/home/kit/address'
import {geometryOf, Mascot, type Colour, type Kind} from '../../src/home/kit/cast'
import {Giant} from '../../src/home/kit/giant'
import {Scene as Cloud} from '../../src/home/kit/heroes/cloud'
import {Scene as Gate} from '../../src/home/kit/heroes/gate'
import {Scene as Geyserite} from '../../src/home/kit/heroes/geyserite'
import {Scene as Vivianite} from '../../src/home/kit/heroes/vivianite'
import {letters} from '../../src/home/kit/letters'
import {Mesher} from '../../src/home/kit/mesh'
import {open, opening} from '../../src/home/kit/play'
import {Stage} from '../../src/home/kit/stage'
import {viewAt, World} from '../../src/home/kit/world'
import {buildClouds, buildWorld} from '../../src/home/kit/world-build'
import {play} from './tiles'

const canvas = document.querySelector('canvas')!, q = new URLSearchParams(location.search)
const num = (name: string, or: number) => Number(q.get(name) ?? or)
const night = num('night', 0), tall = innerWidth < innerHeight

const scenes: Record<string, () => void> = {
  world() {
    const w = new World(canvas, buildWorld(), buildClouds(), {shadow: 4096}), at = num('stop', 0)
    w.stage.resize(innerWidth, innerHeight, 1); w.stage.setNight(night); w.live(20); w.bare = at === 0; w.show(viewAt(at, tall), 20, at === 0 ? 1 : 0)
  },
  address() {
    const a = new Address(canvas, 'our-world', {shadow: 4096})
    a.resize(innerWidth / innerHeight); a.stage.resize(innerWidth, innerHeight, 1); a.paper(!night)
    a.welcome(0); a.live(5, 0.016); a.show(5)
  },
  mascot() {
    const s = new Stage(canvas, {shadow: 2048, fov: 16}), m = new Mascot(q.get('kind') as Kind, q.get('colour') as Colour, s.solid, s.flat)
    s.resize(innerWidth, innerHeight, 1); m.root.rotation.y = num('turn', -0.42); m.walk(num('step', 0.1), num('much', 0.6)); m.upper.rotation.z = 0
    if (q.has('wave')) m.wave(0.1)
    if (q.has('asleep')) m.shut(true)
    s.scene.add(m.root); s.look({at: [0, m.height / 2, 0], yaw: 0, pitch: 13, size: num('size', 2.9)}); s.light(0, 0, 0, 4); s.draw(0)
  },
  /** one letter of the footer, 10 blocks of picture around it */
  letter() {
    const s = new Stage(canvas, {shadow: 2048, fov: 6}), m = new Mesher(), {width, pixels} = letters(q.get('sign')!, true)
    for (const p of pixels) m.box(p.x - (width - 1) / 2, p.y, 0, 1, 1, 1.35, '#ff9a10', {r: 0.075})
    const letter = new Mesh(geometryOf(m.build()), s.solid); letter.castShadow = letter.receiveShadow = true; letter.rotation.y = -0.26; s.scene.add(letter)
    s.resize(innerWidth, innerHeight, 1); s.look({at: [0, 4, 0], yaw: 0, pitch: 12, size: 10}); s.light(0, 0, 0, 9); s.draw(0)
  },
  giant() {
    const g = new Giant(canvas, {shadow: 4096})
    g.wide = num('wide', g.wide); g.stage.resize(innerWidth, innerHeight, 1); g.live(6.5, 0, 0); g.show(6.5)
  },
  hero() {
    const s = new ({gate: Gate, geyserite: Geyserite, vivianite: Vivianite, cloud: Cloud}[q.get('name')!]!)(canvas, {shadow: 4096})
    s.resize(innerWidth / innerHeight); s.stage.resize(innerWidth, innerHeight, 1); open(s)
    const more = num('t', 0); for (let t = 0; t < more; t += 1 / 30) s.live(opening + t, 1 / 30)
    s.show(opening + more, 0, 0)
    if (q.has('ground')) document.body.style.background = `#${q.get('ground')}`
  },
  tile() {
    document.body.style.background = `#${q.get('ground')}`
    const at = play(canvas, q.get('name')!); at(num('t', 0)); (window as any).at = at
  },
}
scenes[q.get('scene')!]()
;(window as any).done = true
