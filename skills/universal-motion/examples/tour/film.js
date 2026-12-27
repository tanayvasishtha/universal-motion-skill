// A product film: moving type, a camera over a real screenshot, a button that becomes a window, and a number that is true.
tempo(112);
const YELLOW = '#ffd21f', RED = '#ff3b4f', VIOLET = '#5b35f0', PALE = '#f4efff';

/** The end is the last subtitle, in the look that was chosen in the tool, over the sunburst from the video. */
const rays = q => bg('#ff3b46') + many(18, i => { const a = (i * 20 + q * 5) * Math.PI / 180, b = a + .175; return path(`M960 470L${960 + Math.cos(a) * 1700} ${470 + Math.sin(a) * 1700}L${960 + Math.cos(b) * 1700} ${470 + Math.sin(b) * 1700}z`, '#ff646b'); }) + `<defs><radialGradient id="lamp" cx=".5" cy=".43" r=".62"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".75"/><stop offset=".45" stop-color="#ff8a5c" stop-opacity=".15"/><stop offset="1" stop-color="#5a0820" stop-opacity=".72"/></radialGradient></defs>` + box(0, 0, W, H, 'url(#lamp)');
const caption = (text, y, size, q, from) => { const p = spring(q, from, { stiff: 260, damp: 17 }); return p ? at(W / 2, y, word(0, 0, size, text, YELLOW, 'middle', `stroke="#1a0509" stroke-width="${size * .17}" stroke-linejoin="round" paint-order="stroke"`), { k: .8 + .2 * p }) : ''; };

const button = [W / 2 - 290, H / 2 - 85, 580, 170], open = [210, 90, 1500, 900];
film({
  font: 'G, sans-serif',
  fonts: [['G', '../filegizmo/space-grotesk-latin-700-normal.woff2', '700'], ['G', '../filegizmo/space-grotesk-latin-500-normal.woff2', '500']],
  pictures: ['ui/subtitles.png'],
  tune: { style: 'pulse', bpm: 112, root: 220 },
  shots: [
    shot('your video', beat(0, 3), q => bg(YELLOW) + say.drop('Your video', { y: 520, size: 270 })(q) + say.drop('is on mute.', { y: 790, size: 270, c: RED, from: .55 })(q), { blur: 1.2, music: { energy: 3, muffle: 200, volume: .6 }, sound: [['click', 1.1, .7]] }),
    shot('the tool', beat(3, 9), ui.screen('ui/subtitles.png', [[0, { x: -.26, y: .42, near: 2.7, tilt: 4, turn: -10, roll: -3 }], [.8, { x: -.24, y: .42, near: 2.5, tilt: 6, turn: -8, roll: -2 }], [2.1, { x: .62, y: -.32, near: 2.4, tilt: 10, turn: 16, roll: 2 }], [2.5, { x: .62, y: -.28, near: 2.35, tilt: 10, turn: 14, roll: 2 }], [3.3, { near: .98, tilt: 16, turn: -14, roll: 3 }]], { on: ['#1a0b52', VIOLET] }), { blur: true, enter: 'zoom', thump: true, music: { energy: 3 }, sound: [['whoosh', 1.6, .5]] }),
    shot('looks', beat(9, 13), q => bg(PALE) + say.swap('Make them ', ['loud', 'boxed', 'pink', 'yours'], '.', { y: 610, size: 210, c: VIOLET, hot: RED, hold: .45, from: .15 })(q), { enter: 'push', music: { energy: 2, chord: 5 }, sound: [['mallet', .15, { note: 5 }], ['mallet', .6, { note: 7 }], ['mallet', 1.05, { note: 9 }], ['mallet', 1.5, { note: [12, 14, 16], gap: .04 }]] }),
    shot('open it', beat(13, 17), q => bg(RED) + ui.grow(button, open, '#141c1a', () => image('ui/subtitles.png', 0, 0, 1500, 938, 28), { from: .75, r: [85, 28], label: 'Add subtitles' })(q) + (q < 1.15 ? ui.click([1500, 940], [1080, 560], { time: .6, c: YELLOW })(q) : ''), { blur: 1.8, enter: 'lift', music: { energy: 3, chord: 3 }, sound: [['click', .7, 1], ['whoosh', .9, .5]] }),
    shot('nothing sent', beat(17, 20), q => bg(INK) + show.count(0, { y: 640, size: 620, c: YELLOW, time: 1 })(q) + say.rise('files uploaded to our servers', { y: 860, size: 92, c: WHITE, from: .35, gap: .05 })(q), { blur: 1.2, enter: 'slab', enterColour: YELLOW, thump: true, music: 0, sound: [['vibes', .1, { note: 4, gain: 1.1 }], ['shimmer', 1, .5]] }),
    shot('end', 72, q => at(W / 2, H / 2, `<g transform="translate(${-W / 2} ${-H / 2})">${rays(q)}</g>`, { k: 1.02 + q * .012 }) + caption('FileGizmo', 590, 330, q, .02) + caption('Add subtitles at filegizmo.com', 900, 88, q, .5), { enter: 'iris', music: { energy: 3, chord: 0 } }),
  ],
});
