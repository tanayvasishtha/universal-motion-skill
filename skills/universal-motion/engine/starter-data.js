// Your film. One question, true numbers. Open index.html in Chrome to watch it while you edit.
// SAMPLE NUMBERS. Replace them, and write the source here and on the last shot.
size('tall'); tempo(100);
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], CUPS = [3, 4, 4, 6, 9], HOT = '#ff5a36', CREAM = '#fff4e0', C = W / 2;

film({
  font: 'system-ui, sans-serif',
  tune: { style: 'space', bpm: 100, root: 196, follow: 1 },
  shots: [
    shot('question', beat(0, 3), q => bg(HOT) + say.rise('How much coffee', { y: 860, size: 120, c: WHITE, from: -.1 })(q) + say.rise('is Friday?', { y: 1040, size: 190, c: INK, from: .15 })(q), { music: { energy: 1, chord: 4 } }),
    shot('number', beat(3, 6), q => bg(INK) + show.count(CUPS.at(-1), { y: 1060, size: 700, c: HOT, time: .8 })(q) + at(C, 1260, word(0, 0, 90, 'cups', CREAM), { fade: go(q, .4, .3) }), { thump: true, music: { energy: 3, chord: 0 }, sound: [['box', 0, { note: [0, 2, 4, 7, 9, 11, 14], gap: .11 }]] }),
    shot('all of them', beat(6, 11), q => bg(CREAM) + show.chart(CUPS, DAYS, { x: 100, w: W - 200, y: 520, h: 900, hot: HOT })(q), { music: { energy: 2, chord: [5, 3] }, sound: CUPS.map((n, i) => ['bell', .2 + i * .12, { note: n, gain: 1.2 }]) }),
    shot('end', 72, q => bg(CREAM) + say.rise('Finish early.', { y: 900, size: 170, from: -.1 })(q) + at(C, 1060, word(0, 0, 58, 'Sample numbers', HOT), { fade: go(q, .4, .4) }), { music: { energy: 2, chord: 0 } }),
  ],
});
