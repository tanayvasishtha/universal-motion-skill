// The feeling: a small, warm joke. Your phone shouts all day; Postbox waits, then delivers like the post at six.
// The hero: a red post box with a slot, a stand and a flag. The flag goes up and the slot glows when the post comes.
// The place: one street at dusk, three houses, a pavement, the box on the kerb.
// The change: the pings drop into the slot and stay there. At six the sky warms, the flag goes up, and they come out onto the pavement.
// The cuts:
//   1 wide, the box in the dusk, nothing moving yet -> cut to
//   2 right, words on the left, the pings drop in -> cut to
//   3 close on the door at six, then wide -> cut to
//   4 right, words on the left, the post lands on the pavement -> cut to
//   5 the end card, with the name, the line and the address

size('wide'); tempo(96);
const NIGHT = '#1a1436', PLUM = '#3b2766', HOUSE = '#241a48', STONE = '#2b2148', RED = '#e4574b', RED_DARK = '#b8392f', SLOT = '#1b1230', AMBER = '#ffb45e', CREAM = '#fff1da';
const GROUND_Y = H * .82, BIG = 1.5, BOX_X = W * .68, BOX_TOP = GROUND_Y - 172 * BIG;  // local 0,0 of the box sits here
const BOX_HERO = [BOX_X, BOX_TOP + 11 * BIG, 240 * BIG, 322 * BIG];                    // middle x, middle y, width, height
const SLOT_X = BOX_X, SLOT_Y = BOX_TOP - 43 * BIG;

// The post box, round 0,0 and about 320 high. doorOpen goes from 0 to 1: the light comes out of the slot and the flag goes up.
const postbox = doorOpen => form.glow(0, -43, 420, AMBER, doorOpen * .9)
  + form.block(-18, 50, 36, 110, STONE, 6)
  + form.block(-74, 150, 148, 22, STONE, 8)
  + form.block(-120, -150, 240, 200, RED, 70, { deep: .35 })
  + box(-86, -58, 172, 30, SLOT, 15)
  + (doorOpen > .05 ? box(-56, -74 - 34 * doorOpen, 112, 40, CREAM, 4) : '')
  + box(124, -60 - 110 * doorOpen, 18, 48, AMBER, 3);

// One notification card: cream, with a red dot. It is drawn round 0,0.
const card = (x, y, turn) => at(x, y, form.block(-70, -24, 140, 48, CREAM, 14) + dot(-46, 0, 9, RED)
  + box(-24, -8, 72, 7, '#c9a37a', 3) + box(-24, 6, 48, 7, '#c9a37a', 3), { turn });

// Card i flies into the slot and disappears (held back). At six it flies out and lands on the pavement.
const pingCard = (i, t) => {
  const start = 2.2 + i * .25;
  if (t < start) return '';
  const inP = go(t, start, .9, ease.both);
  if (inP < 1) {
    const sx = SLOT_X + 380 + rnd(i) * 120, sy = SLOT_Y - 520 - rnd(i + 3) * 140;
    return card(mix(sx, SLOT_X, inP), mix(sy, SLOT_Y, inP) - Math.sin(inP * Math.PI) * 120, -8 + rnd(i + 5) * 16);
  }
  const outP = go(t, 5.6 + i * .2, 1, ease.both);
  if (outP <= 0) return '';
  const rx = SLOT_X - 180 + (i % 4) * 120, ry = GROUND_Y + 50 + Math.floor(i / 4) * 44;
  return card(mix(SLOT_X, rx, outP), mix(SLOT_Y, ry, outP) - Math.sin(outP * Math.PI) * 120, 0);
};

// One street for the whole film. At six the sky warms, and the box's door opens (see the shot 'six').
const street = t => {
  const warm = go(t, 4.9, 1.1, ease.both);
  return bg(NIGHT)
    + form.glow(BOX_X, GROUND_Y - 260, 1500, AMBER, .18 + .55 * warm)
    + form.block(W * .04, GROUND_Y - 420, W * .18, 440, HOUSE, 8)
    + form.block(W * .24, GROUND_Y - 300, W * .14, 320, PLUM, 8)
    + form.block(W * .86, GROUND_Y - 360, W * .16, 380, HOUSE, 8)
    + form.block(-20, GROUND_Y, W + 40, H, STONE, 0, { light: [0, -1], deep: .6 })
    + form.shadow(BOX_X, GROUND_Y + 4, 380)
    + at(BOX_X, BOX_TOP, postbox(go(t, 5.2, .8, ease.out)), { k: BIG })
    + many(8, i => pingCard(i, t));
};

film({
  font: 'Georgia, serif',
  tune: { style: 'waltz', bpm: 96, root: 196 },
  shots: [
    // The box in the dusk, the whole street, nothing moving yet.
    shot('the box', 60, camera(street, [[0, 'wide']], { hero: BOX_HERO, drift: .04 }), { music: { energy: 1, chord: 0 } }),
    // Words on the left, the box on the right. The pings drop in and stay there.
    shot('the pings', 90, q => camera(street, [[0, 'right']], { hero: BOX_HERO })(q)
      + say.beside(['Every ping waits.', 'Nothing buzzes.'], { side: 'left', c: CREAM, from: .2 })(q),
      { music: { energy: 2, chord: 3 }, sound: [['paper', .6], ['paper', 1.3], ['paper', 2]] }),
    // Six o'clock. Close on the door, then pull back: the light comes out and the flag goes up.
    shot('six', 78, camera(street, [[0, 'close'], [.9, 'wide']], { hero: BOX_HERO }),
      { thump: true, music: { energy: 3, chord: 5 }, sound: [['glow', .2], ['hit', .5], ['paper', 1]] }),
    // The post comes out onto the pavement. Words on the left again.
    shot('the post', 90, q => camera(street, [[0, 'right']], { hero: BOX_HERO })(q)
      + say.beside(['Once a day,', 'at six, like the post.'], { side: 'left', c: CREAM, from: .3 })(q),
      { music: { energy: 2, chord: 0 }, sound: [['paper', .4], ['click', 1.2]] }),
    // The end card: the name, the line and the address, with the box as the hero.
    shot('the end', 102, say.end({
      name: 'Postbox',
      line: 'It holds your notifications, and delivers them once a day at six.',
      address: 'postbox.example',
      thing: () => postbox(1),
      ground: air('dawn', [NIGHT, PLUM, AMBER, CREAM]),
      glow: AMBER,
    }), { enter: 'fade', music: { energy: 1, chord: 0 }, sound: [['swell', 0]] }),
  ],
});
