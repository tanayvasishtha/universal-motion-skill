// One small world, and a camera in it. A good beginning for almost anything: a product, an app, a place, a feeling.
// Keep how it is built: one hero, one room, everything alive by the second of the film, close and far taking turns. Replace what is in it.
// The lamp, the room and the words are an example. If your film has a lamp on a table, it is not your film yet.
size('wide'); tempo(84);
const NIGHT = '#120e26', PLUM = '#3b2766', AMBER = '#ffab5e', CREAM = '#fff1da', WOOD = '#4a2f3f';
const LAMP_X = W * .7, TABLE_Y = H * .8, BIG = 1.7, LAMP = [LAMP_X, TABLE_Y - 250, 330, 520],   // its middle, how wide, how high
  ON = 2.2, YAWN = 6.6;            // seconds of the whole film

// How bright the lamp is. It depends on t, the second of the film, so it never starts again in a new shot.
// It tries twice, and then it catches: so something happens from the first moment.
const flick = (t, at_) => .45 * Math.exp(-(((t - at_) * 9) ** 2));
const bright = t => flick(t, .35) + flick(t, 1.2) + ease.snap(clamp((t - ON) / .5)) * mix(1, .3, go(t, YAWN, 1.6, ease.both));

// The hero, round 0,0 and about 300 high. The same drawing is used in every shot and at the end.
const lamp = b => form.glow(0, -60, 520, AMBER, b * .75) + form.block(-9, 10, 18, 130, '#c9a37a', 9) + form.block(-80, 132, 160, 20, '#c9a37a', 10)
  + form.ball(0, -60, 92, b > .02 ? mixed(b) : '#584a6e', { deep: mix(.6, .12, b) });
const mixed = b => `rgb(${mix(88, 255, b) | 0} ${mix(74, 214, b) | 0} ${mix(110, 160, b) | 0})`;

// One room for the whole film.
const room = t => { const b = bright(t); return bg(NIGHT) + form.glow(LAMP_X, TABLE_Y - 200, 1500, AMBER, b * .5)
  + form.block(W * .08, H * .09, W * .24, H * .4, '#1d1840', 10, { deep: .3 }) + form.ball(W * .26, H * .2, 34, CREAM) + many(14, i => dot(W * (.095 + .21 * rnd(i)), H * (.12 + .34 * rnd(i + 40)), 1.5 + rnd(i + 9) * 2, CREAM, `opacity="${.5 + .4 * Math.sin(t * 2 + i)}"`))
  + form.block(-20, TABLE_Y, W + 40, H, WOOD, 0, { light: [0, -1], deep: .75 }) + form.glow(LAMP_X, TABLE_Y + 30, 760, AMBER, b * .45)
  + form.shadow(LAMP_X, TABLE_Y + 12, 300) + at(LAMP_X, TABLE_Y - 152 * BIG + 12, lamp(b), { k: BIG })
  + form.shadow(W * .36, TABLE_Y + 62, 400) + form.block(W * .27, TABLE_Y + 14, 350, 46, '#7c3f58', 7) + form.block(W * .28, TABLE_Y - 30, 310, 44, '#c98a5b', 7); };

film({
  font: 'Georgia, serif', tune: { style: 'calm', bpm: 84, root: 196, follow: 1 },
  shots: [
    // Very close, in the dark. Something is there, and it is trying.
    shot('the edge', 66, camera(room, [[0, 'close']], { hero: LAMP, drift: .05 }), { music: { energy: 1, chord: 5 }, sound: [['click', .3, .5], ['click', 1.15, .7]] }),
    // The light is the big moment, and the camera falls back to show what it lights.
    shot('the light', 96, q => camera(room, [[0, 'close'], [.1, 'wide']], { hero: LAMP, quick: 2.6 })(q) + say.beside('Reads with you.', { side: 'left', c: CREAM, from: .8 })(q), { thump: true, music: { energy: 3, chord: 0 }, sound: [['switch', 0]] }),
    // Closer, with the lamp on the right, so the words have the left side to themselves.
    shot('the yawn', 105, q => camera(room, [[0, 'right']], { hero: LAMP })(q) + say.beside(['Yawn,', 'it dims.'], { side: 'left', c: CREAM, gap: .85 })(q), { music: { energy: 1, chord: 3 }, sound: [['glow', 1.1]] }),
    shot('the end', 120, say.end({ name: 'Lull', line: 'The lamp that knows when you are tired.', address: 'lull.example', thing: () => lamp(1), ground: air('dawn', [NIGHT, PLUM, AMBER, CREAM]), glow: AMBER }), { enter: 'fade', music: { energy: 2, chord: 0 }, sound: [['swell', 0]] }),
  ],
});
