// A screen demo: real screenshots of a real tool, used by a hand. The words say it once, and then the tool shows it.
// The three pictures are the same page after each press. The demo video on it is ours.
tempo(96);
const NIGHT = ['#160c2e', '#5b2a9d', '#ff6a4d', '#ffe9c9'], stageLight = air('haze', NIGHT), YELLOW = '#ffdd33';
// Places on the page, as shares of it.
const TILE = { box: [.843, .335], bold: [.926, .335] }, PART = [.1531, .1182, .4313, .69], CLOSE = 1.7;
const STEPS = [
  [0, { at: [.66, .8] }],
  [2, { at: TILE.box, near: 1.75, press: true, show: 'ui/box.webp' }],
  [2.95, { near: 1.45, spot: PART }],
  [4.15, { at: TILE.bold, near: 1.75, press: true, show: 'ui/bold.webp' }],
  [5.1, { near: CLOSE, spot: PART, hide: true }],
];
const JOB = beat(3, 13), tool = ui.demo('ui/plain.webp', STEPS, { ground: q => stageLight(q + 1.9) });
/** The picture grows out of the window until it is the page. It starts in the same place and at the same size as in the last frame of the tool. */
const seat = q => { const was = PART[2] * W * .8 * CLOSE * (1 + (JOB / 30) * .004), p = go(q, 0, .55, ease.both), side = mix(was, 2080 + q * 26, p); return (p < 1 ? tool(JOB / 30 + q) : '') + `<filter id="far"><feGaussianBlur stdDeviation="${4 * p}"/></filter><image href="ui/seat.webp" x="${W / 2 - side / 2}" y="${mix(H / 2 - was / 2, H - side * .93, p)}" width="${side}" height="${side}" filter="url(#far)"/>`; };
/** The line leaves the window and fills the page. It is the same line, in the same look. */
const loud = (text, y, size, q, from) => { const p = spring(q, from, { stiff: 240, damp: 15 }); return p ? at(W / 2, y, word(0, 0, size, text, YELLOW, 'middle', `stroke="#12060a" stroke-width="${size * .17}" stroke-linejoin="round" paint-order="stroke"`), { k: .72 + .28 * p }) : ''; };

film({
  font: 'G, sans-serif', fonts: [['G', '../filegizmo/space-grotesk-latin-700-normal.woff2', '700'], ['G', '../filegizmo/space-grotesk-latin-500-normal.woff2', '500']],
  pictures: ['ui/plain.webp', 'ui/box.webp', 'ui/bold.webp', 'ui/seat.webp'],
  tune: { style: 'lofi', bpm: 96, root: 185, lead: { play: 'vibes' } },
  shots: [
    shot('a question', beat(0, 3), q => stageLight(q) + say.rise('Watching this', { y: 500, size: 190, c: WHITE, from: -.15 })(q) + say.rise('on mute?', { y: 720, size: 190, c: '#ffc7b0', from: .15 })(q), { music: { energy: 1, chord: 5, muffle: 320 } }),
    shot('two presses', JOB, tool, { enter: 'zoom', music: { energy: 3, chord: [0, 3, 5] }, sound: [...ui.presses(STEPS), ['vibes', 2.15, { note: [2, 4], gap: .08 }], ['vibes', 4.3, { note: [4, 7, 9], gap: .08 }]] }),
    shot('the line gets out', beat(13, 16), q => seat(q) + loud('I saved you', 330, 290, q, .3) + loud('a seat.', 610, 290, q, .3 + 60 / 96 / 2), { thump: true, music: { energy: 4, chord: 4 } }),
    shot('and you?', beat(16, 18.5), q => stageLight(q + 9.4) + say.rise('You heard that,', { y: 500, size: 190, c: WHITE, from: -.1 })(q) + say.rise("didn't you?", { y: 720, size: 190, c: '#ffc7b0', from: .3 })(q), { music: 0, sound: [['vibes', .35, { note: [7, 4], gap: .16 }]] }),
    shot('end', 96, q => air('dawn', NIGHT)(q) + say.lit('FileGizmo', { y: 480, size: 300, glow: '#ff6a4d', dim: '#a084c4' })(q) + at(W / 2, 640, word(0, 0, 84, 'Add subtitles in your browser', WHITE), { fade: go(q, .4, .5) }) + at(W / 2, 770, word(0, 0, 72, 'filegizmo.com', '#ffb39c'), { fade: go(q, .7, .5) }), { thump: true, music: { energy: 3, chord: 0 } }),
  ],
});
