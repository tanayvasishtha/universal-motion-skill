// Your film. Open index.html in Chrome to watch it while you edit.
// With a screenshot:  pictures: ['app.png']  then
// ui.screen('app.png', [[0, { x: -.3, y: .2, near: 2.4, tilt: 5, turn: -10 }], [2, { near: 1, tilt: 14, turn: -12 }]])
tempo(112);
const LOUD = '#ff5a36', SUNNY = '#ffd21f';

film({
  font: 'system-ui, sans-serif',
  // fonts: [['Brand', 'brand-bold.woff2', '700']],   then font: 'Brand, sans-serif'
  tune: { style: 'drive', bpm: 112, root: 247, notes: [0, 2, 3, 0] },
  shots: [
    shot('problem', beat(0, 3), q => bg(SUNNY) + say.drop('The problem.', { y: 610, size: 250 })(q)),
    shot('type it', beat(3, 6), q => bg('#f4efff') + ui.type('what people ask for')(q), { enter: 'push' }),
    shot('what changes', beat(6, 9), q => bg(LOUD) + say.swap('Now it is ', ['quick', 'simple', 'done'], '.', { y: 610, size: 200, c: WHITE, hold: .4 })(q), { enter: 'lift' }),
    shot('end', 66, q => bg(INK) + say.rise('Your name', { y: 560, size: 240, c: WHITE })(q) + at(W / 2, 690, word(0, 0, 60, 'What it does. example.com', SUNNY), { fade: go(q, .4, .4) }), { enter: 'iris' }),
  ],
});
