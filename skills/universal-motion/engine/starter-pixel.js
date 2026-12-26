// A pixel game: you are ___, you collect ___, you dodge ___, the boss is ___. Guide: references/pixel.md.
tempo(140);
const NIGHT = '#171a2e', SKY = '#3a5bd0', GRASS = '#3fb56a', GOLD = '#ffd36b', RED = '#c93f55', CREAM = '#f6f3ea';
// One letter is one pixel. A full stop is see-through.
const HERO = ['..KKKKKK..', '.KYYYYYYK.', 'KYYYYYYYYK', 'KYYKYYKYYK', 'KYYYYYYYYK', 'KYKYYYYKYK', 'KYYKKKKYYK', '.KYYYYYYK.', '..KKKKKK..'], ink = { K: NIGHT, Y: GOLD };
const world = (g, far) => { g.box(0, 0, g.w, g.h, SKY); for (let i = 0; i < 6; i++) g.box(((i * 70 - far * .3) % 420 + 420) % 420 - 60, 30 + (i % 3) * 14, 36, 8, '#7f9bf0'); g.box(0, g.h - 30, g.w, 30, GRASS); for (let i = 0; i < 14; i++) g.box(((i * 28 - far) % 392 + 392) % 392 - 28, g.h - 20 + (i % 3) * 5, 10, 2, '#2c8a53'); };
const BEAT = 60 / 140, HOPS = [1, 3, 5].map(b => b * BEAT);

film({
  tune: { style: 'chip', bpm: 140 },
  shots: [
    shot('start', beat(0, 4), pixel((g, q) => { world(g, 0); g.text('YOUR GAME', g.w / 2, 50, 5, CREAM, { shade: NIGHT }); if (q % .8 < .5) g.text('PRESS START', g.w / 2, 104, 2, GOLD, { shade: NIGHT }); }), { music: 1, sound: [['coin', 1.2]] }),
    shot('level', beat(4, 11), pixel((g, q) => { world(g, q * 150); const up = Math.max(0, ...HOPS.map(t => 1 - ((q - t) / .3) ** 2)) * 48; for (const t of HOPS) { g.box(76 + (t - q) * 150, g.h - 46, 12, 16, RED); if (q < t) g.box(80 + (t - q) * 150, g.h - 92, 6, 6, GOLD); } g.sprite(HERO, 66, g.h - 57 - up, ink, { k: 3 }); }), { music: { energy: 3, chord: [0, 3] }, sound: HOPS.flatMap(t => [['jump', t - .28, .7], ['coin', t, .6]]) }),
    shot('win', 80, pixel((g, q) => { world(g, 0); for (let i = 0; i < 60; i++) { const a = rnd(i) * TAU, v = 40 + rnd(i + 99) * 120; g.box(g.w / 2 + Math.cos(a) * v * q, 90 + Math.sin(a) * v * q + 120 * q * q, 4, 4, [GOLD, RED, CREAM][i % 3]); } g.text('YOU WIN', g.w / 2, 44, 6, GOLD, { shade: NIGHT }); g.sprite(HERO, g.w / 2 - 15, g.h - 57 - Math.abs(Math.sin(q * 7)) * 16, ink, { k: 3 }); }), { thump: true, music: { energy: 3, chord: 0 }, sound: [['burst', 0]] }),
  ],
});
