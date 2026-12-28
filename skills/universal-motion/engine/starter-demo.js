// A product demo: one job, done once, by a hand. Guide: references/demo.md.
// With real screenshots, which are always better:  pictures: ['before.png', 'after.png']  then ui.demo('before.png', [... { show: 'after.png' }]).
tempo(100);
const DUSK = air('haze', ['#2a1c4a', '#8a5bd6', '#ff9a76', '#ffffff']), LINE = '#e7e3ee', GREY = '#8b8598', HOT = '#6b3df0';
// The app is drawn here on a page of 1600 by 1000. Sample names: replace them with yours.
const row = (y, name, note, done) => box(520, y, 960, 130, WHITE, 24, `stroke="${LINE}" stroke-width="3"`) + dot(600, y + 65, 26, done ? HOT : '#f1eef7') + (done ? `<path d="M588 ${y + 66}l9 9l16-19" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` : '') + word(660, y + 60, 34, name, INK, 'start') + word(660, y + 100, 26, note, GREY, 'start', 'style="font-weight:500"');
const screen = done => () => box(0, 0, 1600, 1000, '#faf9fc') + box(0, 0, 400, 1000, '#f1eef7') + ['Today', 'This week', 'Done'].map((t, i) => (i === 0 ? box(36, 150, 328, 76, WHITE, 18) : '') + word(76, 200 + i * 92, 32, t, i ? GREY : INK, 'start')).join('') + word(520, 150, 64, done ? 'All done' : 'Three things', INK, 'start') + row(210, 'Send the invoice', 'to the printer', true) + row(364, 'Book the room', 'Thursday at ten', true) + row(518, 'Call the bakery', 'about the cake', done) + box(520, 760, 330, 110, HOT, 55) + word(685, 828, 36, done ? 'Go home' : 'Finish', WHITE);
// seconds, then what the hand and the camera do. Places are shares of the screen, from 0 to 1.
const STEPS = [
  [0, { at: [.78, .9] }],
  [1.9, { at: [.5, .835], near: 2.3, press: true, show: screen(true) }],
  [3, { near: 2.1, spot: [.325, .518, .6, .13], hide: true }],
  [4.4, { near: 1, hide: true }],
];

film({
  font: 'system-ui, sans-serif',
  tune: { style: 'lofi', bpm: 100, root: 196, follow: 1 },
  shots: [
    shot('the wish', beat(0, 3), q => DUSK(q) + say.rise('One thing left.', { y: 600, size: 200, c: WHITE, from: -.1 })(q), { music: { energy: 1, chord: 5 } }),
    shot('the job', beat(3, 13), ui.demo(screen(false), STEPS, { ground: q => DUSK(q + 1.8), dark: .34, veil: '#2a1c4a' }), { enter: 'zoom', music: { energy: 3, chord: [0, 3, 4] }, sound: [...ui.presses(STEPS), ['bell', 2.1, { note: [4, 7, 9], gap: .07 }]] }),
    shot('end', 96, q => air('dawn', ['#1a1030', '#8a5bd6', '#ff9a76', '#ffe9d6'])(q) + say.lit('Your name', { y: 520, size: 280, glow: '#ff9a76', dim: '#a58fc9' })(q) + at(W / 2, 660, word(0, 0, 66, 'What it does. example.com', WHITE), { fade: go(q, .5, .5) }), { thump: true, music: { energy: 3, chord: 0 } }),
  ],
});
