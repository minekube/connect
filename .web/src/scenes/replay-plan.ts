// Every session is a test (SCRIPT.md, scene 2): you copy the recording and run `bun test`; the replay walks the
// session's messages, faster and faster. Sounds: the recording on the left, the terminal on the right.
import {Script} from './engine/script'
import {replay} from './replay'

const s = new Script()
s.focus('term').wait(0.7)
s.type('cp', replay.commands[0], {pace: 0.35, side: 'right'}).wait(0.3)
s.cue('enter', 'right', 0.6).mark('copied').wait(0.8)
s.type('test', replay.commands[1], {pace: 0.8, side: 'right'}).wait(0.3)
s.cue('enter', 'right', 0.6).mark('run').wait(0.35)
s.mark('header').cue('tick', 'right', 0.6).wait(0.3)
s.mark('t1').cue('tick', 'right', 0.6).wait(0.3)
s.mark('t2').cue('tick', 'right', 0.6).wait(0.45)
// The recorded session: each message replayed through today's rules lights, faster and faster.
s.focus('rec').mark('replay').wait(0.35)
replay.placed.forEach((_, i) => {
  s.mark(`r${i}`).cue('tick', 'left', 0.45).wait(0.5 * 0.84 ** i + 0.06)
})
s.wait(0.25).mark('model').cue('resolve', 'left', 0.6).wait(0.9)
s.focus('term').mark('t3').cue('tick', 'right', 0.6).wait(0.35)
s.mark('summary').cue('chime', 'right', 0.6)

export const replayPlan = s.plan({poster: 'copied', tail: 3})
