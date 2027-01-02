// The living world of the home page. The page tells it where the visitor is (`travel`), it moves the camera there. Players
// walk in from the left on every device, go through the gate of Connect, and on to the house and its network.
import {BoxGeometry, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, ShaderMaterial, Vector3} from 'three'
import {geometryOf, Mascot, type Colour, type Kind} from './cast'
import type {Geometry} from './mesh'
import {plankAt} from './props'
import {Stage, type View} from './stage'
import {places} from './world-build'

export type Stop = {wide: View; tall: View}
const [cx] = places.connect, [hx] = places.home, [ux] = places.hub

/** the stops of the journey: the picture on a wide window and on a phone */
export const stops: Stop[] = [
  // everything starts here
  {wide: {at: [-12, 0, 0], yaw: 27, pitch: 22, size: 38, x: 0.5, y: 0.735}, tall: {at: [-3.5, 1, 1], yaw: 34, pitch: 25, size: 48, x: 0.5, y: 0.76}},
  // Connect: the tunnel between the gate and the house
  {wide: {at: [-11.5, 0, 0], yaw: 33, pitch: 20, size: 33, x: 0.7, y: 0.55}, tall: {at: [-10, 1.6, 0], yaw: 40, pitch: 24, size: 41, x: 0.5, y: 0.32}},
  // Geyserite: the orange arch
  {wide: {at: [-43, 1.5, 12], yaw: 24, pitch: 17, size: 25, x: 0.72, y: 0.6}, tall: {at: [-43, 1.6, 11], yaw: 40, pitch: 24, size: 37, x: 0.5, y: 0.34}},
  // Vivianite: the crystals
  {wide: {at: [-43.4, 2.2, -11], yaw: 10, pitch: 24, size: 24, x: 0.69, y: 0.52}, tall: {at: [-43, 2, -11], yaw: 30, pitch: 25, size: 37, x: 0.5, y: 0.32}},
  // Gate: one entrance and its servers
  {wide: {at: [34, 1.5, -4], yaw: 10, pitch: 31, size: 43, x: 0.69, y: 0.53}, tall: {at: [33, 1, -4], yaw: 14, pitch: 36, size: 72, x: 0.5, y: 0.31}},
  // Cloud
  {wide: {at: [27, 1.6, 23], yaw: 20, pitch: 17, size: 21, x: 0.7, y: 0.56}, tall: {at: [26.5, 1.4, 23], yaw: 28, pitch: 22, size: 36, x: 0.5, y: 0.34}},
  // and everything together
  {wide: {at: [-3, -2, 2], yaw: 24, pitch: 31, size: 66, x: 0.5, y: 0.66}, tall: {at: [-4, 0, 2], yaw: 62, pitch: 34, size: 96, x: 0.5, y: 0.7}},
]

const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
function between(a: View, b: View, t: number): View {
  const k = ease(Math.min(1, Math.max(0, t)))
  // on a long way the camera rises, so that the trip is seen
  const way = Math.hypot(a.at[0] - b.at[0], a.at[2] - b.at[2]), rise = Math.sin(k * Math.PI) * Math.min(1, way / 45)
  return {
    at: [0, 1, 2].map((i) => lerp(a.at[i], b.at[i], k)) as [number, number, number],
    yaw: lerp(a.yaw, b.yaw, k), pitch: lerp(a.pitch, b.pitch, k) + rise * 4, size: lerp(a.size, b.size, k) * (1 + rise * 0.35),
    x: lerp(a.x ?? 0.5, b.x ?? 0.5, k), y: lerp(a.y ?? 0.5, b.y ?? 0.5, k),
  }
}
export function viewAt(travel: number, tall: boolean): View {
  const i = Math.min(stops.length - 2, Math.max(0, Math.floor(travel))), key = tall ? 'tall' : 'wide'
  return between(stops[i][key], stops[i + 1][key], travel - i)
}

// ---- the ways people walk, as corners; the height follows the bridges ----
type Way = {points: [number, number][]; length: number}
const way = (...points: [number, number][]): Way => ({points, length: points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0)})
const corner = cx - 6.5
const bedrockWay = way([-54, 12], [corner, 12], [corner, 0], [ux, 0.4])
const versionsWay = way([-54, -11], [corner, -11], [corner, 0], [ux, 0.4])
const ground = (x: number, z: number) => {
  if (Math.abs(z) < 2) {
    if (x > cx + 9.2 && x < -7.4) return plankAt(cx + 9.2, -7.4, 0, x, 0.3)
    if (x > 12 && x < 18) return plankAt(12, 18, 0, x)
    if (Math.abs(x - cx - 0.5) < 2.6) return 0.16
    if (x > ux - 4) return Math.min(0.96, Math.ceil((x - ux + 4) / 0.8) * 0.32)
  } else if (x > -42.6 && x < cx - 7.4) return plankAt(-42.6, cx - 7.4, 0, x)
  return 0
}
function along(w: Way, d: number, out: {x: number; z: number; turn: number}) {
  for (let i = 1; i < w.points.length; i++) {
    const [ax, az] = w.points[i - 1], [bx, bz] = w.points[i], len = Math.hypot(bx - ax, bz - az)
    if (d <= len || i === w.points.length - 1) {
      const t = Math.min(1, d / len); out.x = lerp(ax, bx, t); out.z = lerp(az, bz, t); out.turn = Math.atan2(bx - ax, bz - az); return
    }
    d -= len
  }
}

type Walker = {way: Way; start: number; device: Mascot; cube: Mascot; turn: number}
const speed = 2.6, gap = 6

/** the light in the portal of Gate; it repeats after 6 seconds */
export const portalLight = () => new ShaderMaterial({
  uniforms: {t: {value: 0}}, side: 2, transparent: true,
  vertexShader: 'varying vec2 p; void main() { p = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec2 p; uniform float t;
    void main() {
      vec2 grid = vec2(15.0, 18.0), q = (floor(p * grid) + 0.5) / grid, c = (q - vec2(0.5, 0.47)) * vec2(1.0, 1.2);
      float r = length(c), a = atan(c.y, c.x), n = fract(sin(dot(q, vec2(12.9, 78.2))) * 43758.5);
      float swirl = sin(a * 1.0 + r * 13.0 - t * 2.0944);
      vec3 base = mix(vec3(0.16, 0.42, 1.0), vec3(0.72, 0.18, 0.98), smoothstep(-0.3, 0.45, -c.y + 0.12 * sin(t * 1.0472 + q.x * 6.0)));
      base += (n - 0.5) * 0.12 + 0.07 * sin(t * 2.0944 + n * 40.0);
      base = mix(base, vec3(0.97, 0.9, 1.0), smoothstep(0.86, 0.96, swirl) * smoothstep(0.52, 0.3, r));
      vec2 e = abs(fract(p * grid) - 0.5); base *= 1.0 - 0.12 * smoothstep(0.42, 0.5, max(e.x, e.y));
      gl_FragColor = vec4(base, 0.97);
    }`,
})

export class World {
  stage: Stage
  private walkers: Walker[] = []
  private idle: {m: Mascot; t: number; hop: number; turn: number; wave?: boolean}[] = []
  private clouds: Mesh[] = []
  /** no clouds up there at all, for a picture that is cut to many shapes */
  bare = false
  private steam: InstancedMesh
  private pulses: InstancedMesh
  private light: ShaderMaterial
  private dummy = new Object3D()
  private place = {x: 0, z: 0, turn: 0}
  private loop = 0
  hero: Mascot
  private point = new Vector3()

  constructor(canvas: HTMLCanvasElement, meshes: Geometry[], clouds: Geometry[], {shadow = 2048} = {}) {
    const stage = this.stage = new Stage(canvas, {shadow})
    const {scene, solid, flat} = stage
    for (const g of meshes) { const m = new Mesh(geometryOf(g), solid); m.castShadow = m.receiveShadow = true; scene.add(m) }

    const bedrock: [Kind, Colour][] = [['phone', 'coral'], ['pad', 'green'], ['phone', 'yellow'], ['pad', 'pink'], ['phone', 'purple'], ['pad', 'cyan'], ['phone', 'pink'], ['pad', 'yellow']]
    const java: [Kind, Colour][] = [['crt', 'green'], ['monitor', 'purple'], ['crt', 'coral'], ['monitor', 'pink'], ['crt', 'yellow'], ['monitor', 'cyan'], ['crt', 'purple'], ['monitor', 'green']]
    this.loop = bedrock.length * gap * 2
    const add = (list: [Kind, Colour][], w: Way, offset: number) => list.forEach(([kind, colour], i) => {
      const device = new Mascot(kind, colour, solid, flat), cube = new Mascot('cube', colour, solid, flat)
            scene.add(device.root, cube.root)
      this.walkers.push({way: w, start: offset + i * gap * 2, device, cube, turn: 0})
    })
    add(bedrock, bedrockWay, 0)
    add(java, versionsWay, gap + (bedrockWay.length - versionsWay.length))

    // who is there already
    const stay = (kind: Kind, colour: Colour, x: number, z: number, turn: number, {y = 0, hop = 0, wave = false, size = 1.25} = {}) => {
      const m = new Mascot(kind, colour, solid, flat)
      m.root.position.set(x, y, z); m.root.rotation.y = turn; m.root.scale.setScalar(size); scene.add(m.root)
      this.idle.push({m, t: this.idle.length * 1.7, hop, turn, wave}); return m
    }
    this.hero = stay('hero', 'cyan', hx - 1.4, 3.9, 0.5, {wave: true, size: 1.6})
    stay('cube', 'yellow', hx - 4.4, -2.4, 0.9, {hop: 1}); stay('cube', 'pink', hx + 2.6, 6.4, 0.2)
    const [lx, lz] = places.lobby, [sx, sz] = places.survival, [gx, gz] = places.creative, [kx, kz] = places.cloud, [bx, bz] = places.bedrock, [vx, vz] = places.versions
    stay('cube', 'coral', lx - 0.4, lz + 1.4, 0.4); stay('cube', 'purple', lx + 2.6, lz + 0.8, -0.3, {hop: 1}); stay('cube', 'green', lx + 1, lz + 2.8, 0.2)
    stay('cube', 'yellow', sx - 2.4, sz + 2.4, 0.5, {hop: 0.7}); stay('cube', 'pink', sx + 2.4, sz + 2.8, -0.2)
    stay('cube', 'cyan', gx + 2.6, gz + 1.2, 0.1, {y: 0.8, hop: 1}); stay('cube', 'coral', gx - 2, gz + 1.8, 0.5); stay('cube', 'yellow', gx, gz + 2.6, 0.3)
    stay('hero', 'cyan', kx - 2, kz + 2, 0.35, {size: 1.5, wave: true}); stay('cube', 'purple', kx + 1.4, kz + 2.2, 0.1, {hop: 0.8}); stay('cube', 'green', kx + 3.6, kz + 0.8, -0.2)
    stay('pad', 'coral', bx + 1.2, bz + 3.9, 0.4, {hop: 0.6}); stay('phone', 'green', bx + 2.2, bz - 3, 0.6, {size: 1.1})
    stay('crt', 'yellow', vx + 1.2, vz + 3.6, 0.3, {hop: 0.5}); stay('cube', 'coral', vx + 3.6, vz + 3.4, 0.2)

    clouds.forEach((g, i) => {
      for (const k of [0, 1]) {
        const m = new Mesh(geometryOf(g), solid)
        m.position.set(-60 + (i + k * 3) * 30, [9, -11, 13][i] - k * 5, [-34, 26, -46][i] - k * 10); m.scale.setScalar(1.1 + i * 0.25)
        this.clouds.push(m); scene.add(m)
      }
    })

    const cube = new BoxGeometry(1, 1, 1)
    this.steam = new InstancedMesh(cube, new MeshBasicMaterial({color: '#fff8ea', transparent: true, opacity: 0.92}), 14)
    this.pulses = new InstancedMesh(cube, new MeshBasicMaterial({color: '#fff3cf'}), 18)
    this.steam.frustumCulled = this.pulses.frustumCulled = false
    scene.add(this.steam, this.pulses)

    this.light = portalLight()
    const portal = new Mesh(new PlaneGeometry(4.92, 5.5), this.light)
    portal.position.set(ux, 0.96 + 2.72, -1); scene.add(portal)
  }

  /** moves everybody to a moment, in seconds */
  live(t: number) {
    const {place, dummy} = this
    const merged = bedrockWay.length, enter = merged - (ux - cx - 0.5)
    for (const w of this.walkers) {
      const extra = w.way === bedrockWay ? 0 : merged - w.way.length
      const d = ((t * speed + w.start) % this.loop + this.loop) % this.loop - extra
      const on = d >= 0 && d <= w.way.length
      w.device.root.visible = w.cube.root.visible = false
      if (!on) continue
      const gate = enter - extra, translated = d > gate
      const m = translated ? w.cube : w.device
      m.root.visible = true
      along(w.way, d, place)
      const turned = ((place.turn - w.turn + Math.PI * 3) % (Math.PI * 2)) - Math.PI
      w.turn = Math.abs(turned) > 2.5 || d < 0.5 ? place.turn : w.turn + turned * 0.12
      m.root.position.set(place.x, ground(place.x, place.z), place.z)
      m.root.rotation.y = w.turn
      // a little pop at the start, in the gate and into the light of the portal
      const near = Math.min(1, d / 1.2, Math.abs(d - gate) / 0.7 + 0.12, (w.way.length - d) / 1.1)
      m.root.scale.setScalar(Math.max(0.01, (translated ? 1.3 : 1.2) * ease(Math.max(0, near))))
      m.walk(d / 1.9).blink(t)
    }
    for (const i of this.idle) {
      const s = t + i.t
      i.m.blink(t).breathe(s)
      if (i.hop) {
        const k = (s * 0.9 * i.hop) % 2.4, up = k < 0.8 ? Math.sin((k / 0.8) * Math.PI) : 0
        i.m.upper.position.y = up * 0.9; i.m.feet.forEach((f) => (f.position.y = up * 0.78))
        i.m.arms.forEach((a, j) => (a.rotation.z = (j ? 1 : -1) * up * 1.1))
      }
      if (i.wave) { const k = (s % 6) / 1.9; i.m.wave(s, k < 1 ? Math.min(1, Math.sin(k * Math.PI) * 2.2) : 0) }
    }
    this.clouds.forEach((c, i) => { c.position.x = ((c.position.x + 90 + 0.012 * (1 + (i % 3) * 0.4)) % 180) - 90 })
    for (let i = 0; i < 14; i++) {
      const k = (t / 3.5 + i / 14) % 1, side = i % 2 ? 1 : -1
      dummy.position.set(-38.2 + Math.sin(i * 7 + k * 3) * 0.5, 4.6 + k * 4.4, 12 + side * 1.9 + Math.sin(i * 3 + k * 4) * 0.4)
      dummy.rotation.set(0, i, 0); dummy.scale.setScalar(Math.sin(k * Math.PI) * 0.5 + 0.001); dummy.updateMatrix(); this.steam.setMatrixAt(i, dummy.matrix)
    }
    this.steam.instanceMatrix.needsUpdate = true
    for (let i = 0; i < 18; i++) {
      const side = i % 2 ? 1 : -1, k = (t * 0.3 + i / 18) % 1, x = lerp(cx + 9.4, -7.6, side > 0 ? k : 1 - k)
      dummy.position.set(x, 3.0, side * 1.72); dummy.rotation.set(0, 0, 0); dummy.scale.set(0.42, 0.15, 0.15).multiplyScalar(Math.min(1, Math.sin(k * Math.PI) * 4) + 0.001); dummy.updateMatrix(); this.pulses.setMatrixAt(i, dummy.matrix)
    }
    this.pulses.instanceMatrix.needsUpdate = true
    this.light.uniforms.t.value = t
  }

  /** where a place of the world is on the picture, in pixels */
  spot(x: number, y: number, z: number) {
    const p = this.point.set(x, y, z).project(this.stage.camera)
    return [(p.x * 0.5 + 0.5) * this.stage.width, (0.5 - p.y * 0.5) * this.stage.height]
  }

  /** `text` is how much of the upper middle belongs to a headline, 0 to 1: clouds stay out of it */
  show(view: View, t: number, text = 0) {
    this.stage.look(view)
    const edge = this.bare || this.stage.width < this.stage.height ? 0.9 : 0.43
    this.clouds.forEach((c, i) => {
      const [x, y] = this.spot(c.position.x, c.position.y, c.position.z), aside = Math.abs(x / this.stage.width - 0.5), low = y / this.stage.height
      const free = Math.max(Math.min(1, Math.max(0, (aside - edge) * 40)), Math.min(1, Math.max(0, (low - 0.62) * 30)))
      c.scale.setScalar(Math.max(0.001, (1.1 + (i % 3) * 0.25) * (1 - text * (1 - free))))
    })
    this.stage.light(view.at[0], 0, view.at[2], Math.min(88, Math.max(26, Math.ceil(view.size * Math.max(1, this.stage.width / this.stage.height) * 0.56 / 6) * 6)))
    this.stage.draw(t)
  }
}
