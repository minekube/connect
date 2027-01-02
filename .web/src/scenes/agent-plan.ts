// Ask the agent (SCRIPT.md, scene 3): you ask, the agent calls three tools while the devtools follow each call, it
// answers, and it says what it cannot do. Sounds: the agent on the left, the devtools on the right.
import {agent} from './agent'
import {Script} from './engine/script'

const s = new Script()
s.focus('agent').wait(0.7)
s.type('ask', agent.ask, {pace: 0.6, side: 'left'}).wait(0.3)
s.cue('enter', 'left', 0.6).mark('asked').wait(0.9)
for (const call of agent.calls) {
  s.mark(call.id).cue('tick', 'left', 0.7).focus('devtools').wait(0.5)
  s.mark(`${call.id}:result`).cue('tick', 'right', 0.5).wait(1.3)
}
s.focus('agent').mark('thinking').wait(0.5)
s.stream('answer', agent.answer, 13).cue('chime', 'left', 0.45).wait(1.6)
s.type('joke', agent.joke, {pace: 0.7, side: 'left'}).wait(0.3)
s.cue('enter', 'left', 0.6).mark('joked').wait(0.8)
s.stream('honest', agent.honest, 13).cue('chime', 'left', 0.35)

export const agentPlan = s.plan({poster: 'asked', tail: 3})
