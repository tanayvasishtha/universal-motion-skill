// Your film. Open index.html in Chrome to watch it while you edit.
const MAIN = '#ff5a36', SECOND = '#2b3a67', THIRD = '#f7c843';

film({
  font: 'Georgia, serif',
  // fonts: [['Brand', 'brand-bold.woff2', '700']],   then font: 'Brand, sans-serif'
  // The mark, drawn around 0,0 and about 216 wide. q is null while it must hold still,
  // and counts seconds in a shot marked { alive: true }.
  mark: q => `<circle r="108" fill="${MAIN}"/><circle r="${q === null ? 44 : 44 + Math.sin(q * 6) * 8}" fill="#fff"/>`,
  tune: { root: 262, notes: [0, 2, 4, 5, 4, 2, 3, 5, 7] },   // steps of a five-note scale, one per cut
  shots: [
    shot('open', 18, scene.line('Hold', 'still.', INK, PAPER)),
    shot('photo', 10, scene.photo({ on: THIRD, sky: '#bfe3f2', sun: MAIN, hill: SECOND, near: '#3c7a57' })),
    // Four scenes made of the mark itself. It is one of the crowd, and the one that holds still.
    shot('pattern', 12, scene.pattern(PAPER)),
    shot('contours', 14, scene.contours(THIRD, INK)),
    shot('orbit', 14, scene.orbit(SECOND)),
    shot('wheel', 24, scene.wheel(['see it', 'try it', 'love it', 'keep it'], '#c9c2b2', MAIN, PAPER)),
    shot('wall', 16, scene.wall('Your name', [MAIN, THIRD, SECOND, '#bfe3f2'])),
    shot('lighthouse', 12, scene.lighthouse(SECOND, MAIN)),
    shot('the reason', 40, scene.say('One line for', 'the twist.', INK, THIRD), { thump: true }),
    shot('end', 75, scene.end('Your name', 'What it does, in a few words.', 'example.com', INK, PAPER), { alive: true }),
  ],
});
