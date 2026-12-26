// Your film. Every word does what it says. Open index.html in Chrome to watch it while you edit.
size('square'); tempo(110);
const RED = '#ff3b2f', CREAM = '#f6efe0', C = W / 2;
/** A word stretched or squeezed from its own foot. */
const pull = (text, y, k, c, sx, sy) => `<g transform="translate(${C} ${y}) scale(${sx} ${sy})">${word(0, 0, k, text, c)}</g>`;

film({
  font: 'system-ui, sans-serif',
  tune: { style: 'drive', bpm: 110, root: 208, notes: [0, 3, 1, 0] },
  shots: [
    shot('plain', beat(0, 2), q => bg(CREAM) + say.rise('Make it', { y: 600, size: 240, from: -.1 })(q)),
    shot('tall', beat(2, 4), q => bg(RED) + pull('tall', 1000, 360, CREAM, 1, mix(.3, 2.8, spring(q, .1, { stiff: 130, damp: 12 })))),
    shot('small', beat(4, 6), q => bg(INK) + word(C, 560, mix(300, 60, go(q, .1, .5, ease.both)), 'small', CREAM), { quiet: true }),
    shot('end', 66, q => bg(CREAM) + say.rise('Your line.', { y: 600, size: 230, c: RED, from: -.1 })(q), { thump: true }),
  ],
});
