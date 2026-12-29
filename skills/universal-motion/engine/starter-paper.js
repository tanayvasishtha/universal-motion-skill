// A paper story: one place that stays, somebody in it, and time goes by. Guide: references/paper.md. The cast is in engine/actors.js.
size('square'); tempo(104);
const GROUND = 850, EVENING = beat(0, 5) / 30, HOME = beat(0, 10) / 30; // what happens when, in seconds of the film
const DAY = { sky: '#bfe3ea', hill: '#7dbb74', sun: '#ffd84f' }, NIGHT = { sky: '#34406e', hill: '#2c5a55', sun: '#f3f0df' };
const MUM = { hair: 'bun', wears: 'dress', coat: '#2e6fb5' }, KID = { age: 'child', hair: 'curly', wears: 'dungarees', coat: '#ffb02e' };
const land = ({ sky, hill, sun }) => bg(sky) + at(140, 370, paper.sheet(paper.round(72, 3, 20), sun)) + paper.sheet(paper.torn(x => GROUND - 40 - 34 * Math.sin(x / 210), 2), hill);

/** The whole world at one second of the film. The evening slides across like a fresh sheet, and the house stays. */
const street = second => { const s = steps(second), over = go(s, EVENING, .5, ease.both), lit = s > EVENING + .9 ? 1 : 0, gone = go(s, .9, 1.7, ease.line), back = go(s, HOME + .1, 1.1, ease.out);
  return land(DAY) + (over ? mask(W * (1 - over), 0, W, H, land(NIGHT)) : '')
    + many(26, i => { const k = spring(s, EVENING + .6 + rnd(i) * .8); return k ? at(rnd(i + 5) * W, 40 + rnd(i + 40) * 420, paper.sheet(paper.round(6, i, 6), '#fff6cf', { lift: 3 }), { k }) : ''; })
    + at(950, GROUND, actor.tree({ season: 'autumn' })) + at(610, GROUND, actor.house({ lit }), { k: 1.75 })
    + at(500, GROUND + 26, actor.person({ ...MUM, look: back === 1 ? -.3 : -.7, mood: back ? 'happy' : 'smile', left: !back && gone < 1 ? 'wave' : back * .8, right: back * .8 }), { k: .8 }) + at(735, GROUND + 26, actor.dog({ look: -.6, wag: back || gone < 1 ? 1 : 0 }), { k: .62 })
    // The child leaves on the left in the morning, and comes back the same way.
    + (gone < 1 ? at(mix(360, -90, gone), GROUND + 40, actor.person({ ...KID, look: -1, mood: 'happy', walk: gone > 0 ? s * 1.5 : null }), { k: .8 }) : back ? at(mix(-90, 360, back), GROUND + 40, actor.person({ ...KID, look: back < 1 ? 1 : .3, mood: 'laugh', walk: back < 1 ? s * 1.6 : null, left: back * .9, right: back * .9 }), { k: .8 }) : ''); };
const people = [545, GROUND - 120, 560, 300]; // where to look: middle, width, height
const see = moves => q => camera(street, moves, { hero: people })(q) + paper.grain();

film({
  tune: { style: 'folk', bpm: 104, lead: { play: 'flute' }, follow: 1 },
  shots: [
    shot('off to school', beat(0, 5), see([[0, 'whole'], [.9, 'wide']]), { music: { energy: 3, chord: [0, 3], lead: '4 - 5 4 2 - 4 .' }, sound: [['paper', .1, .5], ['birds', .4, .7]] }),
    shot('it gets late', beat(5, 10), see([[0, 'wide'], [1.3, { x: 560, y: GROUND - 130, k: 2.5 }]]), { music: { style: 'calm', energy: 2, chord: [5, 3] }, sound: [['paper', 0, .7], ['crickets', .4, .8], ['ding', .95, .5]] }),
    shot('home', beat(10, 14), see([[0, 'whole']]), { thump: true, music: { energy: 3, chord: [0, 3], lead: '7 - 5 4 2 - 4 -' }, sound: [['crickets', 0, .6], ['step', .3, .4], ['step', .75, .4]] }),
    shot('the line', 84, q => see([[0, 'wide']])(q) + say.rise('Everybody is home.', { y: 150, size: 110, c: WHITE, from: .05 })(q), { music: { energy: 2, chord: 0, lead: { play: 'flute', line: '7 - 5 4 2 - 4 -' } }, sound: [['crickets', 0, .6]] }),
  ],
});
