// The feeling at the end: calm, and a little nudge to stand up.
// The hero: Moss, a small plant in a pot. It shows the product by glowing when you have sat too long.
// The place: a wooden desk at night, with three things on it: the plant, a mug, a stone.
// The change: the plant is dim and still while you sit, then it glows.
// The cuts: close on the dim plant -> wide on the whole desk, still dim -> the plant glows, words on the top half, the plant on the bottom half -> the end card with moss.example.

size('tall'); tempo(66);
const WALL = '#1c2722', DESK_WOOD = '#3d2e2a', POT = '#b7673e', POT_RIM = '#cf8253', MUG = '#d9c7b0', STONE = '#7d7f86';
const GLOW = '#b9f2c4', CREAM = '#eef6ea';
const PLANT_X = W * .42, TABLE_Y = H * .7, BIG = 2.4, GLOW_AT = 5.2;   // GLOW_AT: the second of the whole film when the plant lights up
const PLANT_MID_Y = TABLE_Y - 150 * BIG + 10;                          // the plant is drawn 150 up and 150 down from its middle
const PLANT = [PLANT_X, PLANT_MID_Y, 600, 720];                        // its middle, how wide, how high, as it stands in the world

// How bright the plant is. It depends on t, the second of the whole film, so it never starts again in a new shot.
const lit = t => ease.snap(clamp((t - GLOW_AT) / .6));

// Leaf colour: dim sage at rest, bright mint when lit.
const mixed = b => `rgb(${mix(70, 150, b) | 0} ${mix(108, 240, b) | 0} ${mix(86, 178, b) | 0})`;

// One leaf, rooted at x, y and pointing up, turned by `turn` degrees.
const leaf = (x, y, turn, length, colour) => at(x, y,
  form.cut(`M0 0 C 44 -${length * .25} 36 -${length * .75} 0 -${length} C -36 -${length * .75} -44 -${length * .25} 0 0 Z`, colour), { turn });

// The hero, round 0,0, about 300 high: leaves reach -150, the pot ends at +150.
const plant = b => {
  const c = mixed(b);
  return form.glow(0, -60, 420, GLOW, b * .8)
    + leaf(0, 40, 0, 190, c) + leaf(-4, 40, -34, 150, c) + leaf(4, 40, 30, 160, c) + leaf(-6, 40, -62, 120, c) + leaf(6, 40, 64, 124, c)
    + form.block(-72, 60, 144, 90, POT, 14)
    + form.block(-86, 36, 172, 30, POT_RIM, 10);
};

// One room for the whole film: a dark wall, a wooden desk, the plant, a mug and a stone.
const room = t => {
  const b = lit(t);
  return bg(WALL) + form.glow(PLANT_X, TABLE_Y - 260, 1400, GLOW, b * .4)
    + form.block(-20, TABLE_Y, W + 40, H, DESK_WOOD, 0, { light: [0, -1], deep: .75 })
    + form.glow(PLANT_X, TABLE_Y + 30, 760, GLOW, b * .35)
    + form.shadow(PLANT_X, TABLE_Y + 12, 300) + at(PLANT_X, PLANT_MID_Y, plant(b), { k: BIG })
    + form.shadow(W * .72 + 65, TABLE_Y + 20, 200) + form.block(W * .72, TABLE_Y - 150, 130, 170, MUG, 16)
    + form.shadow(W * .18, TABLE_Y + 60, 110) + form.ball(W * .18, TABLE_Y + 22, 40, STONE);
};

film({
  font: 'Georgia, serif', tune: { style: 'calm', bpm: 66, root: 196 },
  shots: [
    // Very close on the dim plant, in the dark. It is just there.
    shot('the desk', 60, camera(room, [[0, 'close']], { hero: PLANT, drift: .05 }), { music: { energy: 0.5, chord: 5 } }),
    // Pull back to the whole desk. The plant is still dim while you sit.
    shot('the sitting', 84, camera(room, [[0, 'wide']], { hero: PLANT }), { music: { energy: 1, chord: 3 } }),
    // The big moment: the plant glows, the camera moves to the bottom half, and the words sit on the top half.
    shot('the glow', 105, q => camera(room, [[0, 'bottom']], { hero: PLANT })(q)
      + say.beside(['Moss glows when', 'you sit too long.'], { side: 'top', c: CREAM, from: 1 })(q),
      { thump: true, music: { energy: 2.5, chord: 0 }, sound: [['glow', .4]] }),
    // The end card: the plant, the name, the line and the address.
    shot('the end', 150, say.end({
      name: 'Moss',
      line: 'A tiny plant that glows when you have been sitting too long.',
      address: 'moss.example',
      thing: () => plant(1),
      ground: air('dawn', [WALL, '#2a4a3a', GLOW, '#eaffd8']),
      glow: GLOW,
    }), { enter: 'fade', music: { energy: 2, chord: 0 }, sound: [['swell', 0]] }),
  ],
});
