// The camera, the light and the one material of the voxel scenes. Day and night are two ends of one dial (`night`), so the
// theme switch of the site turns the day into the night.
import {
  AmbientLight, Color, DirectionalLight, HemisphereLight, MeshBasicMaterial, MeshLambertMaterial, NoToneMapping, PCFShadowMap, PerspectiveCamera, Scene, Vector3, WebGLRenderer,
  type IUniform,
} from 'three'

export type View = {
  /** what the camera looks at */
  at: [number, number, number]
  /** around the vertical axis and down, in degrees */
  yaw: number
  pitch: number
  /** how much of the world fits between top and bottom, in blocks */
  size: number
  /** where that point is on the picture: 0 to 1 from the left and the top */
  x?: number
  y?: number
}

const mixColor = (to: Color, a: string, b: string, t: number) => to.set(a).lerp(other.set(b), t)
const other = new Color()

export class Stage {
  renderer: WebGLRenderer
  scene = new Scene()
  camera: PerspectiveCamera
  sun = new DirectionalLight()
  sky = new HemisphereLight()
  fill = new AmbientLight()
  solid: MeshLambertMaterial
  flat = new MeshBasicMaterial({vertexColors: true})
  uniforms: Record<string, IUniform> = {uGlow: {value: 0.3}, uTime: {value: 0}, uNight: {value: 0}, uHaze: {value: new Color()}, uHazeFrom: {value: 1e5}, uHazeTo: {value: 2e5}}
  width = 0
  height = 0
  private target = new Vector3()
  night = -1

  constructor(readonly canvas: HTMLCanvasElement, {shadow = 2048, fov = 20} = {}) {
    this.renderer = new WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'})
    this.renderer.toneMapping = NoToneMapping
    this.renderer.setClearColor(0, 0)
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = PCFShadowMap
    this.camera = new PerspectiveCamera(fov, 1, 10, 600)
    this.sun.castShadow = true
    this.sun.shadow.mapSize.set(shadow, shadow)
    this.sun.shadow.bias = -0.0006
    this.sun.shadow.normalBias = 0.04
    this.sun.shadow.radius = 3
    this.scene.add(this.sun, this.sun.target, this.sky, this.fill)
    this.solid = new MeshLambertMaterial()
    this.solid.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms)
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 tint;\nattribute float lamp;\nvarying float vLamp;\nvarying vec4 vTint;\nvarying vec3 vPlace;\nvarying float vFar;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvTint = tint; vLamp = lamp; vPlace = position; vFar = -mvPosition.z;')
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec4 vTint; varying vec3 vPlace; varying float vFar, vLamp;
          uniform float uGlow, uTime, uNight, uHazeFrom, uHazeTo; uniform vec3 uHaze;
          float grain(vec3 p) { return fract(sin(dot(floor(p), vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
          float soft(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
            return mix(mix(mix(grain(i), grain(i + vec3(1,0,0)), f.x), mix(grain(i + vec3(0,1,0)), grain(i + vec3(1,1,0)), f.x), f.y),
                       mix(mix(grain(i + vec3(0,0,1)), grain(i + vec3(1,0,1)), f.x), mix(grain(i + vec3(0,1,1)), grain(i + vec3(1,1,1)), f.x), f.y), f.z); }
          vec3 toLinear(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }`)
        .replace('#include <color_fragment>', `
          vec3 own = toLinear(vTint.rgb) * (0.93 + 0.14 * soft(vPlace * 3.1));
          diffuseColor.rgb = own;`)
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += own * vTint.a * uGlow + own * vec3(1.0, 0.62, 0.26) * vLamp * uNight * 2.6;')
        .replace('#include <opaque_fragment>', `outgoingLight = mix(outgoingLight, uHaze, smoothstep(uHazeFrom, uHazeTo, vFar));
          #include <opaque_fragment>`)
    }
    this.setNight(0)
  }

  /** 0 is day, 1 is night */
  setNight(t: number) {
    if (t === this.night) return
    this.night = t
    mixColor(this.sun.color, '#fff1d6', '#dfe4ff', t)
    this.sun.intensity = 2.7 + (2.15 - 2.7) * t
    mixColor(this.sky.color, '#dcefff', '#b3c0f0', t); mixColor(this.sky.groundColor, '#c9a183', '#5a4674', t)
    this.sky.intensity = 1.55 + (1.4 - 1.55) * t
    mixColor(this.fill.color, '#fff6ea', '#c3c8ff', t); this.fill.intensity = 0.55 + (0.5 - 0.55) * t
    this.uniforms.uGlow.value = 0.28 + 1.15 * t
    this.uniforms.uNight.value = t
    mixColor(this.uniforms.uHaze.value as Color, '#cfeaff', '#13264d', t)
    this.flat.color.setScalar(1 - 0.05 * t)
  }

  resize(width: number, height: number, ratio: number) {
    this.width = width; this.height = height
    this.renderer.setPixelRatio(ratio)
    this.renderer.setSize(width, height, false)
  }

  look(view: View) {
    const {camera, target} = this, yaw = (view.yaw * Math.PI) / 180, pitch = (view.pitch * Math.PI) / 180
    const far = view.size / 2 / Math.tan((camera.fov * Math.PI) / 360)
    target.set(...view.at)
    camera.position.set(target.x + Math.sin(yaw) * Math.cos(pitch) * far, target.y + Math.sin(pitch) * far, target.z + Math.cos(yaw) * Math.cos(pitch) * far)
    camera.near = Math.max(1, far - 120); camera.far = far + 260
    camera.aspect = this.width / this.height
    camera.lookAt(target)
    camera.setViewOffset(this.width, this.height, (0.5 - (view.x ?? 0.5)) * this.width, (0.5 - (view.y ?? 0.5)) * this.height, this.width, this.height)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }

  /** the light comes from the left behind the camera; shadows are sharp inside `reach` blocks around a place */
  light(x: number, y: number, z: number, reach: number, yaw = -38, pitch = 52) {
    const {sun} = this, a = (yaw * Math.PI) / 180, b = (pitch * Math.PI) / 180
    const step = (reach * 2) / sun.shadow.mapSize.x * 4 // whole steps, so that shadows don't crawl while the camera moves
    x = Math.round(x / step) * step; z = Math.round(z / step) * step
    sun.target.position.set(x, y, z)
    sun.position.set(x + Math.sin(a) * Math.cos(b) * 90, y + Math.sin(b) * 90, z + Math.cos(a) * Math.cos(b) * 90)
    const c = sun.shadow.camera
    if (c.right !== reach) { c.left = c.bottom = -reach; c.right = c.top = reach; c.near = 10; c.far = 180; c.updateProjectionMatrix() }
  }

  draw(time: number) { this.uniforms.uTime.value = time; this.renderer.render(this.scene, this.camera) }

  dispose() { this.renderer.dispose() }
}
