// The Minekube mascots: small cubes with a face, and the devices people play on. Each is built from boxes, faces look to +z
// and the feet stand on y = 0. One block of the world is 1 long.
import {BufferAttribute, BufferGeometry, Group, Mesh, MeshBasicMaterial, type Material} from 'three'
import {Mesher, rgb, type Geometry} from './mesh'

export const palette = {
  cyan: '#2ba7e6', coral: '#f0605a', yellow: '#f6c945', pink: '#f29ad2', purple: '#9a63f0', green: '#2fa873', orange: '#ff9800', cream: '#f4ead2',
}
export type Colour = keyof typeof palette
export type Kind = 'cube' | 'hero' | 'phone' | 'tablet' | 'pad' | 'monitor' | 'crt'

export function geometryOf(g: Geometry) {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(g.position, 3))
  geometry.setAttribute('normal', new BufferAttribute(g.normal, 3, true))
  geometry.setAttribute('tint', new BufferAttribute(g.color, 4, true))
  geometry.setAttribute('lamp', new BufferAttribute(g.lamp ?? new Uint8Array(g.color.length / 4), 1, true))
  geometry.setIndex(new BufferAttribute(g.index, 1))
  geometry.computeBoundingSphere()
  return geometry
}

const mix = (hex: string, to: string, t: number) => {
  const a = rgb(hex), b = rgb(to)
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('')
}

/** three.js wants the colours of the faces as light, not as hex values */
const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)

// ---- faces: flat shapes, drawn with the exact colours ----
class Flat {
  p: number[] = []; c: number[] = []; i: number[] = []
  blob(x: number, y: number, rx: number, ry: number, z: number, color: string, from = 0, to = Math.PI * 2, steps = 40) {
    const first = this.p.length / 3
    this.put(x, y, z, color)
    for (let s = 0; s <= steps; s++) { const a = from + ((to - from) * s) / steps; this.put(x + Math.cos(a) * rx, y + Math.sin(a) * ry, z, color) }
    for (let s = 1; s <= steps; s++) this.i.push(first, first + s, first + s + 1)
  }
  /** a line along an arc, with round ends */
  arc(x: number, y: number, rx: number, ry: number, width: number, z: number, color: string, from: number, to: number) {
    const first = this.p.length / 3, steps = 22
    for (let s = 0; s <= steps; s++) {
      const a = from + ((to - from) * s) / steps, cx = Math.cos(a), cy = Math.sin(a)
      const len = Math.hypot(cx * ry, cy * rx) || 1, nx = (cx * ry) / len, ny = (cy * rx) / len
      for (const k of [-1, 1]) this.put(x + cx * rx + (nx * k * width) / 2, y + cy * ry + (ny * k * width) / 2, z, color)
    }
    for (let s = 0; s < steps; s++) { const o = first + s * 2; this.i.push(o, o + 1, o + 2, o + 1, o + 3, o + 2) }
    for (const a of [from, to]) this.blob(x + Math.cos(a) * rx, y + Math.sin(a) * ry, width / 2, width / 2, z, color, 0, Math.PI * 2, 12)
  }
  private put(x: number, y: number, z: number, color: string) { this.p.push(x, y, z); this.c.push(...rgb(color).map((v) => linear(v / 255))) }
  geometry() {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.p), 3))
    g.setAttribute('color', new BufferAttribute(new Float32Array(this.c), 3))
    g.setIndex(this.i)
    return g
  }
}
const ink = '#0d1b2c'
function faceOf(part: 'eyes' | 'closed' | 'mouth', cheek: string) {
  const f = new Flat()
  for (const side of [-1, 1]) {
    const x = side * 0.215
    if (part === 'eyes') {
      f.blob(x, 0, 0.1, 0.113, 0, ink)
      f.blob(x, -0.012, 0.083, 0.092, 0.002, '#0e3547')
      f.blob(x, -0.02, 0.078, 0.078, 0.004, '#1c6c7c', Math.PI, Math.PI * 2)
      f.blob(x - 0.03, 0.045, 0.041, 0.043, 0.006, '#ffffff')
      f.blob(x + 0.04, -0.045, 0.02, 0.021, 0.006, '#e8fbff')
    } else if (part === 'closed') f.arc(x, 0.02, 0.082, 0.07, 0.03, 0.004, ink, Math.PI * 1.08, Math.PI * 1.92)
    else f.blob(side * 0.345, -0.135, 0.062, 0.034, 0, cheek)
  }
  if (part === 'mouth') f.arc(0, -0.1, 0.07, 0.055, 0.024, 0, ink, Math.PI * 1.08, Math.PI * 1.92)
  return f.geometry()
}

type Body = {body: Mesher; arm?: Mesher; foot: Mesher; feet: number; hip: number; depth: number; arms?: number; armY?: number; face: {y: number; z: number; size: number}; cheek: string; height: number}

function bodyOf(kind: Kind, colour: Colour, fine: boolean): Body {
  const c = palette[colour], dark = mix(c, '#101828', 0.28)
  const body = new Mesher(fine), foot = new Mesher(fine), arm = new Mesher(fine)
  const cheek = colour === 'coral' ? '#ffab9f' : colour === 'pink' ? '#ff7f9f' : colour === 'yellow' ? '#ff9a6b' : '#f58aa6'
  const feet = (w: number, d: number, leg = c) => { foot.box(0, 0.12, 0, w * 0.86, 0.16, d * 0.78, leg, {r: 0.03}); foot.box(0, 0, 0.02, w, 0.14, d, '#f3f1ec', {r: 0.045}) }
  if (kind === 'cube' || kind === 'hero') {
    feet(0.34, 0.42)
    body.box(0, 0.22, 0, 1.06, 0.96, 0.9, c, {r: 0.085})
    arm.box(0, -0.42, 0, 0.16, 0.44, 0.4, c, {r: 0.045})
    if (kind === 'hero') { body.box(0, 0.95, 0, 1.15, 0.25, 0.99, '#f6f3ee', {r: 0.06}); body.box(0, 1.1, 0, 1.03, 0.125, 0.87, mix(c, '#ffffff', 0.06), {r: 0.03}) }
    return {body, arm, foot, feet: 0.27, hip: 0.22, depth: 0, arms: 0.6, armY: 0.92, face: {y: 0.68, z: 0.452, size: 1}, cheek, height: 1.2}
  }
  if (kind === 'phone') {
    feet(0.34, 0.36, mix(c, '#101828', 0.15))
    body.box(0, 0.24, 0, 1.12, 1.86, 0.26, '#1c2036', {r: 0.07})
    body.box(0, 0.33, 0.1, 0.96, 1.68, 0.1, c, {r: 0.035})
    body.box(0, 1.84, 0.13, 0.32, 0.05, 0.05, '#1c2036', {r: 0.02})
    body.box(0, 0.41, 0.13, 0.36, 0.045, 0.05, '#fff6ea', {r: 0.02, glow: 0.2})
    // the back: in the colour too, with a camera
    body.box(0, 0.31, -0.11, 1.0, 1.72, 0.08, mix(c, '#ffffff', 0.05), {r: 0.035}); body.box(-0.24, 1.5, -0.15, 0.4, 0.42, 0.08, '#1c2036', {r: 0.05}); body.box(-0.24, 1.6, -0.18, 0.2, 0.2, 0.06, '#7fb6d8', {r: 0.05})
    body.box(0.575, 1.35, 0, 0.05, 0.3, 0.1, '#2b3050', {r: 0.02})
    return {body, foot, feet: 0.28, hip: 0.24, depth: 0, face: {y: 1.1, z: 0.153, size: 0.98}, cheek, height: 2.1}
  }
  if (kind === 'tablet') {
    feet(0.34, 0.36, mix(c, '#101828', 0.15))
    body.box(0, 0.24, 0, 2.06, 1.5, 0.24, '#1c2036', {r: 0.07})
    body.box(0, 0.36, 0.09, 1.82, 1.26, 0.1, c, {r: 0.035})
    // apps on its screen, and the button at its side
    ;['#ff9800', '#2ba7e6', '#f6f3ee', '#2fa873'].forEach((app, i) => body.box((i - 1.5) * 0.27, 0.43, 0.13, 0.17, 0.17, 0.05, app, {r: 0.03}))
    body.box(0.945, 0.9, 0.11, 0.05, 0.2, 0.05, '#3a3f5c', {r: 0.02})
    body.box(0, 0.32, -0.1, 1.9, 1.34, 0.08, mix(c, '#ffffff', 0.05), {r: 0.035}); body.box(0.68, 1.3, -0.14, 0.26, 0.26, 0.06, '#1c2036', {r: 0.04})
    return {body, foot, feet: 0.34, hip: 0.24, depth: 0, face: {y: 1.1, z: 0.143, size: 1.06}, cheek, height: 1.74}
  }
  if (kind === 'pad') {
    feet(0.34, 0.36)
    body.box(0, 0.42, 0, 1.6, 0.72, 0.42, c, {r: 0.1})
    for (const s of [-1, 1]) {
      body.box(s * 0.84, 0.22, 0.02, 0.5, 0.84, 0.46, c, {r: 0.11})
      body.box(s * 0.68, 1.1, -0.03, 0.5, 0.1, 0.28, '#22263c', {r: 0.04})
    }
    body.box(-0.72, 0.62, 0.22, 0.34, 0.11, 0.07, '#22263c', {r: 0.02}); body.box(-0.72, 0.505, 0.22, 0.11, 0.34, 0.07, '#22263c', {r: 0.02})
    for (const [x, y] of [[0, 0.12], [0, -0.12], [0.12, 0], [-0.12, 0]]) body.box(0.72 + x, 0.62 + y, 0.22, 0.115, 0.115, 0.07, '#fbf4ea', {r: 0.03})
    return {body, foot, feet: 0.3, hip: 0.42, depth: 0, face: {y: 0.79, z: 0.213, size: 0.82}, cheek, height: 1.2}
  }
  if (kind === 'monitor') {
    feet(0.34, 0.4, mix(c, '#101828', 0.15))
    body.box(0, 0.24, 0, 0.95, 0.12, 0.5, '#c4c9dd', {r: 0.04})
    body.box(0, 0.34, -0.05, 0.3, 0.3, 0.16, '#8f96b3', {r: 0.03})
    body.box(0, 0.58, 0, 2.1, 1.3, 0.16, '#1c2036', {r: 0.05})
    body.box(0, 0.68, -0.07, 1.96, 1.1, 0.08, mix(c, '#ffffff', 0.05), {r: 0.04}); body.box(0, 1.1, -0.1, 0.34, 0.34, 0.06, '#f6f3ee', {r: 0.04})
    const stripes = 6
    for (let i = 0; i < stripes; i++) body.box(-0.975 + 0.325 * (i + 0.5), 0.66, 0.05, 0.325, 1.14, 0.08, mix(c, '#ffffff', i % 2 ? 0.1 : 0), {r: 0})
    return {body, foot, feet: 0.28, hip: 0.24, depth: 0, face: {y: 1.24, z: 0.094, size: 1.05}, cheek, height: 1.9}
  }
  // an old computer
  feet(0.36, 0.42, '#b9ab8d')
  const shell = '#d9cdb0'
  body.box(0, 0.22, 0, 1.56, 0.36, 1.2, shell, {r: 0.07}); body.box(0.38, 0.36, 0.58, 0.5, 0.06, 0.05, '#2a2a33', {r: 0.015})
  body.box(0, 0.6, -0.06, 1.42, 1.2, 1.06, shell, {r: 0.1})
  body.box(0, 0.72, 0.47, 1.14, 0.94, 0.06, '#978b70', {r: 0.02})
  body.box(0, 0.77, 0.49, 1.02, 0.84, 0.06, c, {r: 0.02})
  for (let i = 0; i < 5; i++) body.box(0, 0.86 + i * 0.155, 0.506, 1.0, 0.018, 0.03, dark, {r: 0})
  return {body, foot, feet: 0.34, hip: 0.22, depth: 0, face: {y: 1.19, z: 0.54, size: 0.86}, cheek, height: 1.8}
}

const cache = new Map<string, unknown>()
const once = <T>(key: string, make: () => T): T => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key) as T }

/** how many there are, so that each blinks at another time */
let made = 0

export class Mascot {
  root = new Group()
  /** everything above the feet */
  upper = new Group()
  face = new Group()
  feet: Mesh[] = []
  arms: Group[] = []
  height: number
  private eyes: Mesh
  private closed: Mesh
  private blinkAt = 21 + (made++ * 1.37) % 4

  constructor(readonly kind: Kind, readonly colour: Colour, material: Material, flat: MeshBasicMaterial, fine = false) {
    const key = `${kind}/${colour}/${fine}`
    const parts = once(key, () => {
      const b = bodyOf(kind, colour, fine)
      return {...b, bodyG: geometryOf(b.body.build()), footG: geometryOf(b.foot.build()), armG: b.arm && geometryOf(b.arm.build()),
        eyes: faceOf('eyes', b.cheek), closedG: faceOf('closed', b.cheek), mouth: faceOf('mouth', b.cheek)}
    })
    this.height = parts.height
    const solid = (g: BufferGeometry) => { const m = new Mesh(g, material); m.castShadow = true; m.receiveShadow = true; return m }
    this.upper.add(solid(parts.bodyG))
    for (const s of [-1, 1]) {
      const foot = solid(parts.footG); foot.position.x = s * parts.feet; this.feet.push(foot); this.root.add(foot)
      if (parts.armG) { const arm = new Group(); arm.add(solid(parts.armG)); arm.position.set(s * (parts.arms ?? 0), parts.armY ?? 0, 0); this.arms.push(arm); this.upper.add(arm) }
    }
    this.eyes = new Mesh(parts.eyes, flat); this.closed = new Mesh(parts.closedG, flat); this.closed.visible = false
    this.face.add(this.eyes, this.closed, new Mesh(parts.mouth, flat))
    this.face.position.set(0, parts.face.y, parts.face.z); this.face.scale.setScalar(parts.face.size)
    this.upper.add(this.face)
    this.root.add(this.upper)
  }

  /** one step is a phase of 1; `much` fades the walk in and out */
  walk(phase: number, much = 1) {
    const a = phase * Math.PI * 2
    this.feet.forEach((foot, i) => {
      const s = i ? a + Math.PI : a
      foot.position.z = Math.cos(s) * 0.2 * much
      foot.position.y = Math.max(0, Math.sin(s)) * 0.17 * much
    })
    this.upper.position.y = Math.abs(Math.sin(a)) * 0.07 * much
    this.upper.rotation.z = Math.sin(a) * 0.045 * much
    this.arms.forEach((arm, i) => { arm.rotation.x = Math.cos(i ? a : a + Math.PI) * 0.5 * much; arm.rotation.z = 0 })
    return this
  }
  /** raise the right arm and wave */
  wave(t: number, much = 1) {
    const arm = this.arms[0]
    if (arm) { arm.rotation.x = 0; arm.rotation.z = -(2.5 + Math.sin(t * 9) * 0.28) * much }
    return this
  }
  breathe(t: number) { this.upper.scale.y = 1 + Math.sin(t * 2.1) * 0.012; return this }
  shut(on: boolean) { this.eyes.visible = !on; this.closed.visible = on; return this }
  blink(t: number) {
    if (t > this.blinkAt) { this.shut(true); if (t > this.blinkAt + 0.13 || t > this.blinkAt + 9) { this.shut(false); this.blinkAt = t + 2 + Math.random() * 4 } }
    return this
  }
  /** move the eyes a little: -1 to 1 */
  look(x: number, y: number) { this.eyes.position.set(x * 0.035, y * 0.03, 0); return this }
}
