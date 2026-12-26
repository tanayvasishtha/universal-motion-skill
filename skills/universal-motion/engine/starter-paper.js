// A paper story: one place that stays, while time goes by. Guide: references/paper.md.
size('square'); tempo(104);
const DAY = { sky: '#bfe3ea', hill: '#7dbb74', sun: '#ffd84f' }, NIGHT = { sky: '#34406e', hill: '#2c5a55', sun: '#f3f0df' }, C = W / 2;
const land = ({ sky, hill, sun }) => bg(sky) + `<g transform="translate(200 350)">${paper.sheet(paper.round(85, 3, 20), sun)}</g>` + paper.sheet(paper.torn(x => 800 - 60 * Math.sin(x / 300), 2), hill);
const house = lit => paper.sheet('M420 830V590L560 470L700 590V830z', '#e4572e', { lift: 10 }) + paper.sheet('M390 610L560 450L730 610L700 636L560 506L420 636z', '#5a3a2e', { lift: 6 }) + paper.sheet('M515 640H605V740H515z', lit ? '#ffe08a' : '#a9cfd8', { lift: 4 });
/** A new time of day slides across like a fresh sheet. The house stays. */
const world = (from, to, lit) => q => { const s = steps(q), over = go(s, 0, .45, ease.both); return land(from) + mask(W * (1 - over), 0, W, H, land(to)) + (lit ? many(26, i => { const k = spring(s, .4 + rnd(i) * .8); return k ? `<g transform="translate(${rnd(i + 5) * W} ${190 + rnd(i + 40) * 400}) scale(${k})">${paper.sheet(paper.round(7, i, 6), '#fff6cf', { lift: 3 })}</g>` : ''; }) : '') + house(lit && s > .9) + paper.grain(); };

film({
  tune: { style: 'folk', bpm: 104, lead: { play: 'flute' } },
  shots: [
    shot('day', beat(0, 4), world(DAY, DAY), { music: { energy: 3, chord: [0, 3], lead: '4 - 5 4 2 - 4 .' }, sound: [['paper', .1, .5], ['birds', .4, .7]] }),
    shot('night', beat(4, 9), world(DAY, NIGHT, true), { music: { style: 'calm', energy: 2, chord: [5, 3] }, sound: [['paper', 0, .7], ['crickets', .4, .8], ['ding', .95, .5]] }),
    shot('the line', 80, q => world(NIGHT, NIGHT, true)(q + 3) + say.rise('Somebody is home.', { y: 180, size: 110, c: WHITE, from: .05 })(q), { music: { style: 'calm', energy: 2, chord: 0, lead: { play: 'flute', line: '7 - 5 4 2 - 4 -' } }, sound: [['crickets', 0, .6]] }),
  ],
});
