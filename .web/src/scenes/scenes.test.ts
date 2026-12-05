// The scenes' timelines, checked without a browser: every sound has its moment, the beats come in the order the
// script tells them, and every moment the markup names exists. `bun test src/scenes`.
import {describe, expect, test} from 'bun:test'
import {readFileSync} from 'node:fs'
import {agent} from './agent'
import {agentPlan} from './agent-plan'
import {holds, type Plan} from './engine/script'
import {replay} from './replay'
import {replayPlan} from './replay-plan'
import {route} from './route'
import {routePlan} from './route-plan'
import {swap} from './swap'
import {swapPlan} from './swap-plan'

const plans: Record<string, {plan: Plan; component: string; typed: Record<string, string>}> = {
  swap: {plan: swapPlan, component: 'SwapScene', typed: {reply: swap.chat.reply.text, aqua: swap.change.to}},
  replay: {plan: replayPlan, component: 'ReplayScene', typed: {cp: replay.commands[0], test: replay.commands[1]}},
  agent: {plan: agentPlan, component: 'AgentScene', typed: {ask: agent.ask, joke: agent.joke}},
  route: {plan: routePlan, component: 'RouteScene', typed: {list: route.list, lobby: route.lobby, back: route.back, again: route.list}},
}

const at = (plan: Plan, name: string) => {
  const time = plan.at[name]
  if (time === undefined) throw new Error(`no moment ${name}`)
  return time
}
const cuesAt = (plan: Plan, time: number) => plan.cues.filter((cue) => Math.abs(cue.at - time) < 1e-9).map((cue) => cue.kind)

for (const [name, {plan, component, typed}] of Object.entries(plans)) {
  describe(name, () => {
    test('every sound plays inside the scene, in order', () => {
      expect(plan.cues.length).toBeGreaterThan(0)
      for (const cue of plan.cues) {
        expect(cue.at).toBeGreaterThan(0)
        expect(cue.at).toBeLessThanOrEqual(plan.end)
        expect(cue.level).toBeGreaterThan(0)
      }
      const times = plan.cues.map((cue) => cue.at)
      expect(times).toEqual([...times].sort((a, b) => a - b))
    })

    test('every typed character has its key, in a human rhythm', () => {
      for (const [id, text] of Object.entries(typed)) {
        const keys = plan.keys[id] ?? []
        expect(keys).toHaveLength(text.length)
        for (const [i, key] of keys.entries()) {
          expect(cuesAt(plan, key)).toContain(text[i] === ' ' ? 'space' : 'key')
          // no machine gun: at least 30 ms between keys, and no stall over a second
          if (i > 0) expect(key - (keys[i - 1] ?? 0)).toBeGreaterThanOrEqual(0.03 * 0.25)
          if (i > 0) expect(key - (keys[i - 1] ?? 0)).toBeLessThan(1)
        }
      }
    })

    test('the poster and the end are moments of the scene', () => {
      expect(plan.poster).toBeGreaterThan(0)
      expect(plan.poster).toBeLessThan(plan.end)
    })

    test('every moment the markup names exists', () => {
      const markup = readFileSync(new URL(`../components/scenes/${component}.astro`, import.meta.url), 'utf8')
      const ranges = [...markup.matchAll(/(?:at\(plan, |at\(|lit\()['`]([^'`$]+)['`]/g)].map((m) => m[1] ?? '')
      expect(ranges.length).toBeGreaterThan(0)
      for (const range of ranges) expect(() => holds(plan, range, 0)).not.toThrow()
    })
  })
}

describe('the swap', () => {
  const p = swapPlan
  test('save, install, reload: in that order, each with its own sound', () => {
    expect(at(p, 'saved')).toBeLessThan(at(p, 'installed'))
    expect(at(p, 'installed')).toBeLessThan(at(p, 'reloaded'))
    expect(cuesAt(p, at(p, 'saved'))).toContain('save')
    expect(cuesAt(p, at(p, 'installed'))).toContain('tick')
    expect(cuesAt(p, at(p, 'reloaded'))).toEqual(['resolve'])
  })
  test('the reload comes one tick after the install, not a moment later', () => {
    expect(at(p, 'reloaded') - at(p, 'installed')).toBeLessThanOrEqual(0.1 + 1e-9)
  })
  test('Sam keeps building while the new bundle installs', () => {
    expect(at(p, 's3')).toBeGreaterThan(at(p, 'saved'))
    expect(at(p, 's3')).toBeLessThan(at(p, 'reloaded'))
  })
  test("each of Sam's messages pings, and each block clacks", () => {
    for (const id of ['ask', 'nice', 'points']) expect(cuesAt(p, at(p, id))).toContain('ping')
    for (const block of swap.world.placed) expect(cuesAt(p, at(p, block.at))).toContain('clack')
  })
  test('the gold score shows before the save and the aqua one after the reload', () => {
    expect(at(p, 'score4off')).toBeLessThan(at(p, 'saved'))
    expect(at(p, 'score1')).toBeGreaterThan(at(p, 'reloaded'))
  })
  test('the short cut starts at the question and ends before the last message', () => {
    expect(at(p, 'ask')).toBeLessThan(at(p, 'shortEnd'))
    expect(at(p, 'shortEnd')).toBeLessThan(at(p, 'points'))
    expect(at(p, 'shortEnd')).toBeGreaterThan(at(p, 'nice'))
  })
  test('the landing cuts end before anyone\'s score starts over', () => {
    expect(at(p, 'shortEnd')).toBeLessThan(at(p, 'a2'))
    expect(at(p, 'shortEnd')).toBeLessThan(at(p, 'score1'))
  })
})

describe('the replay', () => {
  const p = replayPlan
  test('each replayed message ticks, faster and faster, then the run passes with a chime', () => {
    const steps = replay.placed.map((_, i) => at(p, `r${i}`))
    const gaps = steps.slice(1).map((time, i) => time - (steps[i] ?? 0))
    for (const [i, gap] of gaps.entries()) if (i > 0) expect(gap).toBeLessThan(gaps[i - 1] ?? Infinity)
    for (const step of steps) expect(cuesAt(p, step)).toContain('tick')
    expect(at(p, 't3')).toBeGreaterThan(steps.at(-1) ?? 0)
    expect(cuesAt(p, at(p, 'summary'))).toContain('chime')
  })
})

describe('the agent', () => {
  const p = agentPlan
  test('the agent calls its tools in turn, then answers, then says what it cannot do', () => {
    const calls = agent.calls.map((call) => at(p, call.id))
    expect(calls).toEqual([...calls].sort((a, b) => a - b))
    expect(at(p, 'answer')).toBeGreaterThan(calls.at(-1) ?? 0)
    expect(at(p, 'honest')).toBeGreaterThan(at(p, 'joked'))
    for (const call of calls) expect(cuesAt(p, call)).toContain('tick')
  })
})

describe('the route', () => {
  const p = routePlan
  test('a move sounds like a link; the kick warns before Sam lands in the lobby', () => {
    for (const id of ['inLobby', 'inArena', 'caught']) expect(cuesAt(p, at(p, id))).toContain('connect')
    expect(cuesAt(p, at(p, 'kick'))).toEqual(['warn'])
    expect(at(p, 'kick')).toBeLessThan(at(p, 'caught'))
  })
})
