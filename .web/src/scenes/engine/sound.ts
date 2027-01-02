// Sound for the scenes, synthesized in the browser: nothing is downloaded and nothing is licensed. On by default,
// but nothing of it exists until the reader presses a scene's play button: that press is the gesture browsers ask
// for before a page may play sound, and a reader who never presses play never pays for an audio system. A reader
// who turns sound off keeps it off on this device.
//
// One master chain: a high-pass at 100 Hz and a low-pass at 6.5 kHz keep every sound small and dry. Each cue is a
// few short voices; different meanings sound different (a low fall for a problem, a bright rise for a fix).

export type CueKind =
  | 'click' // a mouse click
  | 'clack' // a block placed in the world
  | 'tick' // a line in a terminal, a tool call
  | 'chime' // tests pass, an answer arrives
  | 'ping' // a chat message from someone else
  | 'key' // one key
  | 'space' // the space bar, bigger and lower
  | 'save' // Command and S
  | 'enter' // Return, struck with intent
  | 'connect' // a player moving between servers
  | 'warn' // something went wrong
  | 'resolve' // something put right: the game reloaded
export type Side = 'left' | 'right' | 'centre'

const PAN: Record<Side, number> = {left: -0.28, right: 0.28, centre: 0}
const MASTER = 0.6
const STORAGE_KEY = 'minekube-scene-sound'

// Storage can be blocked (private windows, site settings); the choice then lasts for this page.
function readChoice(): string | null {
  try { return localStorage.getItem(STORAGE_KEY) } catch { return null }
}
function saveChoice(on: boolean): void {
  try { localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off') } catch { /* not remembered past this page */ }
}

type Tone = {frequency: number; length: number; level: number; drop?: number; wave?: OscillatorType}
type Burst = {frequency: number; q: number; length: number; level: number}

class SceneSound {
  #context: AudioContext | null = null
  #master: GainNode | null = null
  #cues: GainNode | null = null
  #noise: AudioBuffer | null = null
  #on: boolean | undefined
  #listeners = new Set<(on: boolean) => void>()
  /** The scenes the reader started that are playing now. */
  #runs = new Set<object>()

  get on(): boolean {
    this.#on ??= readChoice() !== 'off'
    return this.#on
  }

  subscribe(listener: (on: boolean) => void): () => void {
    this.#listeners.add(listener)
    listener(this.on)
    return () => this.#listeners.delete(listener)
  }

  /** Starts or wakes the audio from the reader's press. With sound off nothing starts. */
  start(): void {
    if (!this.on) return
    const context = this.#graph()
    if (context !== null && context.state !== 'running') context.resume().catch(() => undefined)
  }

  /**
   * A scene the reader started plays (`true`) or has paused, finished or gone (`false`). Web audio on an iPhone
   * follows the ring switch, so while a started scene plays with sound on, the page asks for the `playback` audio
   * session like a video would, and gives the phone back `auto` at every other moment.
   */
  playing(run: object, now: boolean): void {
    if (now) this.#runs.add(run)
    else this.#runs.delete(run)
    const session: unknown = Reflect.get(navigator, 'audioSession')
    if (typeof session !== 'object' || session === null || !('type' in session)) return
    const type = this.on && this.#runs.size > 0 ? 'playback' : 'auto'
    if (Reflect.get(session, 'type') !== type) Reflect.set(session, 'type', type)
  }

  /** Turns sound on or off from the reader's press, and remembers the choice. */
  set(on: boolean): void {
    this.#on = on
    saveChoice(on)
    if (on) this.start()
    const context = this.#context
    if (context !== null && this.#master !== null) this.#master.gain.setTargetAtTime(on ? MASTER : 0, context.currentTime, 0.02)
    for (const listener of this.#listeners) listener(on)
  }

  /** Plays a short cue now, from one side of the scene. */
  cue(kind: CueKind, side: Side = 'centre', level = 1): void {
    const context = this.#context
    const bus = this.#cues
    if (!this.on || context === null || bus === null || context.state !== 'running') return
    const now = context.currentTime
    const out = context.createStereoPanner()
    out.pan.value = PAN[side]
    const gain = context.createGain()
    gain.gain.value = level
    gain.connect(out).connect(bus)
    switch (kind) {
      case 'click':
        this.#burst(gain, now, {frequency: 3200, q: 1.4, length: 0.012, level: 0.5})
        this.#tone(gain, now, {frequency: 1900, length: 0.03, level: 0.12})
        break
      case 'clack':
        // A block set down: a woody knock and a short tap after it.
        this.#tone(gain, now, {frequency: 110, length: 0.08, level: 0.45, drop: 0.6})
        this.#burst(gain, now, {frequency: 1100, q: 2, length: 0.05, level: 0.45})
        this.#burst(gain, now + 0.045, {frequency: 2300, q: 3, length: 0.02, level: 0.25})
        break
      case 'tick':
        this.#tone(gain, now, {frequency: 1760, length: 0.035, level: 0.07})
        break
      case 'ping':
        // A message arriving: two soft, rounded notes a fourth apart.
        this.#tone(gain, now, {frequency: 880, length: 0.22, level: 0.09})
        this.#tone(gain, now + 0.075, {frequency: 1174.66, length: 0.32, level: 0.07})
        break
      case 'key':
        this.#key(gain, now, 1)
        break
      case 'space':
        this.#key(gain, now, 0.72)
        break
      case 'save':
        // Command and S: the modifier goes down, then the letter, a beat apart.
        this.#key(gain, now, 0.8)
        this.#key(gain, now + 0.07, 1.05)
        break
      case 'enter':
        this.#key(gain, now, 0.62)
        this.#tone(gain, now, {frequency: 70, length: 0.07, level: 0.12, drop: 0.7})
        break
      case 'connect':
        // A link coming up: a soft, quick upward blip, glassy, not a chime.
        this.#tone(gain, now, {frequency: 587.33, length: 0.07, level: 0.05, wave: 'triangle'})
        this.#tone(gain, now + 0.045, {frequency: 880, length: 0.12, level: 0.05, wave: 'triangle'})
        break
      case 'warn':
        // Something wrong: a low, dull fall of a semitone, felt more than heard.
        this.#tone(gain, now, {frequency: 174.61, length: 0.18, level: 0.2, wave: 'triangle'})
        this.#tone(gain, now + 0.15, {frequency: 164.81, length: 0.42, level: 0.19, drop: 0.93, wave: 'triangle'})
        this.#tone(gain, now + 0.15, {frequency: 82.41, length: 0.4, level: 0.12, drop: 0.95})
        break
      case 'resolve':
        // Something put right: a quick, bright rise of a major third and a fifth.
        this.#tone(gain, now, {frequency: 1046.5, length: 0.14, level: 0.08})
        this.#tone(gain, now + 0.06, {frequency: 1318.51, length: 0.16, level: 0.07})
        this.#tone(gain, now + 0.12, {frequency: 1567.98, length: 0.34, level: 0.07})
        break
      case 'chime':
        this.#tone(gain, now, {frequency: 659.25, length: 0.9, level: 0.16})
        this.#tone(gain, now + 0.11, {frequency: 987.77, length: 1.1, level: 0.12})
        break
    }
    // Every voice is scheduled to end; drop the nodes once the longest has.
    setTimeout(() => out.disconnect(), 1600)
  }

  /** The audio system, built on first use; `null` where the browser has none, and the scenes play silent. */
  #graph(): AudioContext | null {
    if (this.#context !== null) return this.#context
    let context: AudioContext
    try { context = new AudioContext() } catch { return null }
    const master = context.createGain()
    master.gain.value = MASTER
    const highpass = context.createBiquadFilter()
    highpass.type = 'highpass'
    highpass.frequency.value = 100
    const lowpass = context.createBiquadFilter()
    lowpass.type = 'lowpass'
    lowpass.frequency.value = 6500
    master.connect(highpass).connect(lowpass).connect(context.destination)
    const cues = context.createGain()
    cues.connect(master)
    const noise = context.createBuffer(1, Math.floor(context.sampleRate * 0.25), context.sampleRate)
    const samples = noise.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
    this.#context = context
    this.#master = master
    this.#cues = cues
    this.#noise = noise
    // A hidden tab stops every scene's clock; the audio rests with it and wakes when the page is back.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) context.suspend().catch(() => undefined)
      else if (this.on) context.resume().catch(() => undefined)
    })
    return context
  }

  /** One press on a laptop keyboard: a muffled thump, a soft body, the key coming back up. `size` below 1 is bigger. */
  #key(into: AudioNode, at: number, size: number): void {
    const vary = 0.9 + Math.random() * 0.2
    const press = 0.75 + Math.random() * 0.35
    this.#tone(into, at, {frequency: 128 * size * vary, length: 0.032 / size, level: 0.14 * press, drop: 0.6})
    this.#burst(into, at, {frequency: 1050 * size * vary, q: 0.6, length: 0.018 / size, level: 0.2 * press})
    this.#burst(into, at + 0.07 + Math.random() * 0.04, {frequency: 1500 * vary, q: 0.9, length: 0.008, level: 0.035 * press})
  }

  /** A short band of noise with a fast attack and an exponential decay. */
  #burst(into: AudioNode, at: number, shape: Burst): void {
    const context = this.#context
    if (context === null || this.#noise === null) return
    const source = context.createBufferSource()
    source.buffer = this.#noise
    const band = context.createBiquadFilter()
    band.type = 'bandpass'
    band.frequency.value = shape.frequency
    band.Q.value = shape.q
    const gain = context.createGain()
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(shape.level, at + 0.002)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + shape.length)
    source.connect(band).connect(gain).connect(into)
    source.start(at, Math.random() * 0.2, shape.length + 0.02)
  }

  /** A sine that rings and decays; `drop` bends it down like a knock. */
  #tone(into: AudioNode, at: number, shape: Tone): void {
    const context = this.#context
    if (context === null) return
    const voice = context.createOscillator()
    voice.type = shape.wave ?? 'sine'
    voice.frequency.setValueAtTime(shape.frequency, at)
    if (shape.drop !== undefined) voice.frequency.exponentialRampToValueAtTime(shape.frequency * shape.drop, at + shape.length)
    const gain = context.createGain()
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(shape.level, at + 0.004)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + shape.length)
    voice.connect(gain).connect(into)
    voice.start(at)
    voice.stop(at + shape.length + 0.02)
  }
}

/** One engine per page, shared by every scene on it. */
export const sceneSound = new SceneSound()
