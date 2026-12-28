// Your film. Open index.html in Chrome to watch it while you edit.
// With a screenshot:  pictures: ['app.png']  then
// ui.screen('app.png', [[0, { x: -.3, y: .2, near: 2.4, tilt: 5, turn: -10 }], [2, { near: 1, tilt: 14, turn: -12 }]])
tempo(112);
const LOUD = '#ff5a36', SUNNY = '#ffd21f';

film({
  font: 'system-ui, sans-serif',
  // fonts: [['Brand', 'brand-bold.woff2', '700']],   then font: 'Brand, sans-serif'
  tune: { style: 'pulse', bpm: 112, root: 220, follow: 1 },
  shots: [
    shot('problem', beat(0, 3), q => bg(SUNNY) + say.drop('The problem.', { y: 610, size: 250 })(q), { music: { energy: 1, chord: 5 } }),
    shot('type it', beat(3, 6), q => bg('#f4efff') + ui.type('what people ask for')(q), { enter: 'push', music: { energy: 2, chord: 3 }, sound: [['typing', .2, { gain: .7, time: .9 }]] }),
    // Nothing cuts: a word becomes a button, the button an icon, the icon a bar.
    shot('it becomes', beat(6, 11), q => bg('#ffffff') + ui.become([
      [0, { w: 420, h: 190, r: 60, inside: () => word(0, 40, 120, 'Done', INK) }],
      [.45, { line: LOUD }],
      [1.2, { w: 170, h: 170, r: 85, c: LOUD, line: null, inside: () => `<path d="M-38 4l26 26l50-56" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>` }],
      [1.75, { w: 860, h: 190, r: 95, inside: () => word(0, 34, 96, 'Sent to the team', '#fff') }],
    ])(q) + (q < 1.5 ? ui.click([W * .7, H + 60], [W / 2 + 90, H / 2 + 40], { start: .5, time: .6, c: LOUD })(q) : ''), { music: { energy: 2, chord: 5 }, sound: [['pencil', .45, { time: .35, gain: .6 }], ['click', 1.1], ['mallet', 1.2, { note: 7 }], ['mallet', 1.75, { note: [4, 7, 9], gap: .06 }]] }),
    shot('what changes', beat(11, 14), q => bg(LOUD) + say.swap('Now it is ', ['quick', 'simple', 'done'], '.', { y: 610, size: 200, c: WHITE, hold: .4 })(q), { enter: 'lift', music: { energy: 3, chord: 4 }, sound: [['mallet', .1, { note: 4 }], ['mallet', .5, { note: 6 }], ['mallet', .9, { note: [8, 9, 11], gap: .05 }]] }),
    shot('end', 66, q => bg(INK) + say.rise('Your name', { y: 560, size: 240, c: WHITE })(q) + at(W / 2, 690, word(0, 0, 60, 'What it does. example.com', SUNNY), { fade: go(q, .4, .4) }), { enter: 'iris', music: { energy: 3, chord: 0 } }),
  ],
});
