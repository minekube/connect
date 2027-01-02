// The swap's timeline (SCRIPT.md, scene 1), written in the order things happen; the times follow from the text.
// Sounds: the game window is on the right, the editor on the left.
import {Script} from './engine/script'
import {swap} from './swap'

const s = new Script()
s.focus('game').wait(0.9)
// Sam builds; you place a block and see your score.
s.mark('s1').cue('clack', 'right', 0.5).wait(1.0)
s.mark('s2').cue('clack', 'right', 0.5).wait(0.9)
s.mark('a1').cue('clack', 'right', 0.75).wait(0.08).mark('score4').wait(1.2)
// Sam asks; you answer in chat.
s.mark('ask').cue('ping', 'right', 0.9).wait(1.5)
s.mark('chatOpen').wait(0.3)
s.type('reply', swap.chat.reply.text, {pace: 0.9, side: 'right'}).wait(0.3)
s.cue('enter', 'right', 0.6).mark('replied').wait(0.25)
s.mark('score4off').wait(0.6)
// To the editor: double-click the colour, type the new one, save.
s.focus('editor').mark('editor').wait(0.9)
s.cue('click', 'left', 0.5).wait(0.13).cue('click', 'left', 0.5).mark('select').wait(0.7)
s.type('aqua', swap.change.to, {pace: 1.1, side: 'left'}).wait(0.55)
s.cue('save', 'left', 0.7).mark('saved').wait(0.15)
// Sam keeps building while mk dev bundles and installs.
s.mark('s3').cue('clack', 'right', 0.45).wait(0.2)
s.mark('installed').cue('tick', 'left', 0.8)
// The runtime swaps the game on the next tick: the action bar says so for 3 s, and everyone is still there.
s.focus('game').wait(0.1).mark('reloaded').cue('resolve', 'right', 0.85).wait(1.4)
// Sam places a block and sees his own score in aqua. The landing's cuts end here, on the swap itself.
s.mark('s4').cue('clack', 'right', 0.5).wait(0.9)
s.mark('nice').cue('ping', 'right', 0.8).wait(0.7).mark('reloadedOff').wait(0.9).mark('shortEnd').wait(0.3)
// The docs go on: the new revision started from init, so your next block scores 1, and Sam misses his 12.
s.mark('a2').cue('clack', 'right', 0.75).wait(0.08).mark('score1').wait(1.4)
s.mark('points').cue('ping', 'right', 0.9)

export const swapPlan = s.plan({poster: 'ask', tail: 3})
