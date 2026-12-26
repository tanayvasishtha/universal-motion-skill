// A product film: moving type, a camera over a real screenshot, a button that becomes a window, and a number that is true.
tempo(112);
const YELLOW = '#ffd21f', RED = '#ff3b4f', VIOLET = '#5b35f0', PALE = '#f4efff';

const button = [W / 2 - 290, H / 2 - 85, 580, 170], open = [210, 90, 1500, 900];
film({
  font: 'G, sans-serif',
  fonts: [['G', '../filegizmo/space-grotesk-latin-700-normal.woff2', '700'], ['G', '../filegizmo/space-grotesk-latin-500-normal.woff2', '500']],
  pictures: ['ui/subtitles.png'],
  tune: { style: 'drive', bpm: 112, root: 247, notes: [0, 2, 0, 3, 4, 2, 0] },
  shots: [
    shot('your video', beat(0, 3), q => bg(YELLOW) + say.drop('Your video', { y: 520, size: 270 })(q) + say.drop('is on mute.', { y: 790, size: 270, c: RED, from: .55 })(q)),
    shot('the tool', beat(3, 9), ui.screen('ui/subtitles.png', [[0, { x: -.26, y: .42, near: 2.7, tilt: 4, turn: -10, roll: -3 }], [.8, { x: -.24, y: .42, near: 2.5, tilt: 6, turn: -8, roll: -2 }], [2.1, { x: .62, y: -.32, near: 2.4, tilt: 10, turn: 16, roll: 2 }], [2.5, { x: .62, y: -.28, near: 2.35, tilt: 10, turn: 14, roll: 2 }], [3.3, { near: .98, tilt: 16, turn: -14, roll: 3 }]], { on: ['#1a0b52', VIOLET] }), { enter: 'zoom', thump: true }),
    shot('looks', beat(9, 13), q => bg(PALE) + say.swap('Make them ', ['loud', 'boxed', 'pink', 'yours'], '.', { y: 610, size: 210, c: VIOLET, hot: RED, hold: .45, from: .15 })(q), { enter: 'push' }),
    shot('open it', beat(13, 17), q => bg(RED) + ui.grow(button, open, '#141c1a', () => image('ui/subtitles.png', 0, 0, 1500, 938, 28), { from: .75, r: [85, 28], label: 'Add subtitles' })(q) + (q < 1.15 ? ui.click([1500, 940], [1080, 560], { time: .6, c: YELLOW })(q) : ''), { enter: 'lift' }),
    shot('nothing sent', beat(17, 20), q => bg(INK) + show.count(0, { y: 640, size: 620, c: YELLOW, time: 1 })(q) + say.rise('files uploaded to our servers', { y: 860, size: 92, c: WHITE, from: .35, gap: .05 })(q), { enter: 'slab', enterColour: YELLOW, thump: true }),
    shot('end', 72, q => bg(YELLOW) + say.rise('FileGizmo', { y: 570, size: 260 })(q) + at(960, 700, word(0, 0, 72, 'Add subtitles at filegizmo.com', INK), { fade: go(q, .5, .4) }), { enter: 'iris' }),
  ],
});
