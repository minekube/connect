// Routed by labels (SCRIPT.md, scene 4): you list the servers by label, Sam moves arena -> lobby -> arena, the arena
// closes and the network catches him in the lobby, and you list them again. Sounds: terminal left, network right.
import {Script} from './engine/script'
import {route} from './route'

const s = new Script()
s.focus('term').wait(0.6)
s.type('list', route.list, {pace: 0.4, side: 'left'}).wait(0.3)
s.cue('enter', 'left', 0.6).mark('listed').cue('tick', 'left', 0.6).wait(1.4)
// Sam asks for the lobby: the proxy resolves stage=lobby and moves him over the same connection.
s.focus('net').mark('chat1').wait(0.2)
s.type('lobby', route.lobby, {pace: 0.9, side: 'right'}).wait(0.25)
s.cue('enter', 'right', 0.6).mark('sent1').wait(0.25)
s.mark('sending').cue('ping', 'right', 0.6).wait(0.5)
s.mark('inLobby').cue('connect', 'right', 0.8).wait(1.6)
// Back to the arena by name: Velocity's `arena` is the selector game=arena.
s.mark('chat2').wait(0.2)
s.type('back', route.back, {pace: 0.9, side: 'right'}).wait(0.25)
s.cue('enter', 'right', 0.6).mark('sent2').wait(0.4)
s.mark('inArena').cue('connect', 'right', 0.8).wait(1.6)
// The arena closes: a kick, and the network sends him back to the lobby instead of out.
s.mark('kick').cue('warn', 'right', 0.8).wait(0.6)
s.mark('caught').cue('connect', 'right', 0.8).cue('ping', 'right', 0.6).wait(1.8)
s.focus('term').wait(0.2)
s.type('again', route.list, {pace: 0.25, side: 'left', level: 0.3}).wait(0.3)
s.cue('enter', 'left', 0.6).mark('listedAgain').cue('tick', 'left', 0.6)

export const routePlan = s.plan({poster: 'listed', tail: 3})
