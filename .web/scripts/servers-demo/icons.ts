// The icons of the made-up servers: 16 by 16 pixels, of which the right half mirrors the left one. A server sends its own
// icon as a PNG of 64 by 64 pixels, so this file goes away with the made-up servers.
export type Icon = {ground: string; colours: Record<string, string>; half: string[]}

const art = (ground: string, colours: Record<string, string>, half: string): Icon => ({ground, colours, half: half.trim().split(/\s+/)})

export const icons = {
  lantern: art('#15234f', {a: '#7d8597', b: '#4b5163', y: '#ffc933', w: '#fff3c0', o: '#ff9800'}, `
    ........ .......a ......a. ......a. .......a .....bbb ....bbbb ....boyy ....boyy ....boyw ....boyw ....boyy ....boyy ....bbbb .....bbb ........`),
  berry: art('#123d33', {g: '#5fb85a', d: '#2f7d46', o: '#ff9d2e', y: '#ffd76b', w: '#fff3c0'}, `
    .......g ......gg .....ggd ...ggg.d ..ggd..g ...d...g .......d ....ooog ...oyyoo ..oywyyo ..oyyyoo ..ooyooo ...ooooo ....oooo ........ ........`),
  turnip: art('#ffd25e', {g: '#3f9d4b', d: '#2b7439', w: '#fff8ee', p: '#c14d9a', k: '#93336f'}, `
    ........ ....g..g ...gg.gg ...gd.gd ....gggd .....ggg ...ppppp ..pppppp ..pkpppp ..wwwwww ..wwwwww ...wwwww ....wwww ......ww .......w ........`),
  moon: art('#3a1f78', {w: '#fff6e8', s: '#dccdf5', c: '#c3acea', y: '#ffd25e'}, `
    ........ .y...... .....www ...wwwww ..wwwwss ..wwwsss .wwwwssw .wwwwwww .wwcwwww .wccwwwc ..wwwwww ..wwwwww ...wwwww .y...www ........ ........`),
  kettle: art('#5c2b16', {c: '#e08a4b', h: '#ffc08a', d: '#a3572a', s: '#fff1dd'}, `
    ......s. .....s.. ......s. ........ .....ddd ....d... ...d.... .......d ....cccc ...chccc ..chcccc ..chcccc ..cccccc ..dccccc ...ddddd ........`),
  rivers: art('#bfe6ff', {b: '#1f7fd1', l: '#63b6f2', w: '#ffffff', g: '#4fa35a'}, `
    ........ .......g ......gg .....ggg ...ggggg ..gggggg ........ bbb..bbb bllbblll lwwllwww ........ bbb..bbb bllbblll lwwllwww bbbbbbbb bbbbbbbb`),
  lark: art('#8fd0fb', {w: '#ffffff', n: '#21364f', o: '#ff9800', c: '#ff6a5c'}, `
    ........ ........ .....nnn ....nnnn ....nwnn ....nnnn .....nno n.....no nn..cccc nnnncccc .nnncccc ..nncccc ....wwww .....www ......o. .....oo.`),
  flame: art('#2a0f12', {r: '#d8342b', o: '#ff7a1a', y: '#ffc933', w: '#fff3c0', s: '#5d5560'}, `
    ........ .......r ......rr ......ro .....rro ...r.roo ...rrroo ..rrooyy ..rooyyy ..rooyww ..rooyww ..rrooyy ...rrooo .ssrrrss .sssssss ........`),
  snow: art('#1d6c8c', {w: '#ffffff', l: '#a9e6fb'}, `
    .......w .....l.w ......lw .w.....w .ww....w ...w.l.w ....wl.w .l..lwww wwwwwwww .l..lwww ....wl.w ...w.l.w .ww....w .w.....w ......lw .....l.w`),
  beetle: art('#d7f0c2', {k: '#22302a', r: '#e2443a', d: '#a92b28', w: '#ffffff'}, `
    ........ ....k... .....k.. ......kk .....kkk .k..kwkk ..kkrrrk ...rrrrk .kkrrkrk ...rrrrk ..krrrrk .k.rkrrk ...drrrk ..k.ddrk .k....dd ........`),
  isle: art('#ff9fb0', {g: '#57b04f', d: '#8a5a3b', k: '#60391f', t: '#2f7d46', b: '#7a4b2a'}, `
    ........ ......tt ....tttt ....tttt .....ttt .......b .......b .......b .ggggggg gggggggg .ddddddd ..dddkdd ...ddddk ....dddd ......dd ........`),
} satisfies Record<string, Icon>
