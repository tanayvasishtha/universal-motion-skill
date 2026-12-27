// Tidewise is an imaginary app, with sample tide times. No screenshot existed, so the phone is drawn.
// The film does what the app does: the water comes in, and then it goes out.
size('tall'); tempo(104);
const DEEP = '#0b3a5e', SEA = '#1f7fb8', FOAM = '#eaf6f4', SAND = '#f3cf98', WET = '#d9a969', CORAL = '#ff5a43', C = W / 2;

/** The sea as three sheets of water. level is where its edge is, from the top of the page. */
const water = (level, q, w = W, h = H, s = 1) => [[SEA, 0, 1, 1], ['#17659a', 46, 1.35, -1.3], [DEEP, 104, .9, 1.7]].map(([c, down, len, speed], n) => { const y = i => level + down * s + s * (26 * Math.sin(i * .0065 * len / s + q * 2 * speed + n) + 11 * Math.sin(i * .017 / s - q * 2.6 + n * 2)); let top = `M-20 ${y(-20)}`; for (let i = 0; i <= w + 20; i += 20 * s) top += `L${i} ${y(i)}`; return (n ? '' : `<path d="${top}" fill="none" stroke="${FOAM}" stroke-width="${26 * s}" stroke-linejoin="round"/>`) + path(`${top}L${w + 20} ${h + 40}H-20z`, c); }).join('');
const sand = (h = H, w = W, n = 90) => box(0, 0, w, h, SAND) + many(n, i => dot(rnd(i) * w, rnd(i + 200) * h, 2 + rnd(i + 50) * 3, WET));
const foot = (x, y, turn, side, k) => at(x, y, `<ellipse cx="0" cy="0" rx="20" ry="32" fill="${WET}"/><ellipse cx="${side * 3}" cy="44" rx="15" ry="19" fill="${WET}"/>` + many(5, i => dot(side * (-17 + i * 9), -39 + Math.abs(i - 1.2) * 4, 7.5 - i * .9, WET)), { k, turn });
/** Footprints appear one by one, up the beach. */
const walk = (q, from, n = 9) => many(n, i => { const p = spring(q, from + i * .13, { stiff: 300, damp: 18 }); return p ? foot(C + (i % 2 ? 78 : -78) + Math.sin(i * .7) * 60, 1590 - i * 160, 6 * Math.sin(i), i % 2 ? 1 : -1, 1.5 * p) : ''; });

/** The water goes out, leaves the sand dark behind it, and keeps breathing at the bottom of the page. */
const tideOut = q => { const edge = mix(-140, 1600, go(q, .05, 1.35, ease.both)) + 46 * Math.sin(Math.max(0, q - 1.4) * 1.5); return `<linearGradient id="damp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8743c" stop-opacity="0"/><stop offset="1" stop-color="#a8743c" stop-opacity=".55"/></linearGradient>` + box(0, edge - 420, W, 480, 'url(#damp)') + water(edge, q); };

// The app: one curve, one dot, one answer. t runs from high water at 0 to low water at 1.
const FLIP = 1.62, day = q => track(q, [[0, .04], [.35, .04], [2.1, 1]]);
const app = q => { const t = day(q), X = 40, high = m => .5 + .5 * Math.cos(m * Math.PI), y = m => 560 - high(m) * 150, px = m => X + m * 242, minutes = Math.round(270 + t * 372), turn = spring(q, FLIP, { stiff: 200, damp: 15 }); let line = ''; for (let m = 0; m <= 1.28; m += .02) line += `${line ? 'L' : 'M'}${px(m)} ${y(m)}`;
  return box(0, 0, 390, 844, FOAM) + word(X, 104, 30, 'North beach', DEEP, 'start') + word(X, 240, 92, `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`, DEEP, 'start') + mask(0, 264, 390, 78, word(X, 320 - 80 * turn, 50, 'Under water', SEA, 'start') + word(X, 400 - 80 * turn, 50, 'Walk now', CORAL, 'start'))
    + `<path d="${line}" fill="none" stroke="${SEA}" stroke-width="7" stroke-linecap="round" opacity=".35"/>` + dot(px(t), y(t), 17, turn > .5 ? CORAL : SEA, `stroke="${WHITE}" stroke-width="6"`) + word(px(0) + 14, 385, 26, 'high', SEA) + word(px(1), 606, 26, 'low', SEA) + `<g transform="translate(0 640)">${mask(0, 0, 390, 204, sand(204, 390, 26) + water(mix(34, 176, 1 - high(t)), q, 390, 204, .4))}</g>`; };

film({
  font: 'G, sans-serif', fonts: [['G', '../filegizmo/space-grotesk-latin-700-normal.woff2', '700']],
  tune: { style: 'folk', bpm: 104, root: 208, chords: [0, 3, 4, 0], lead: { play: 'flute', line: '4 . 5 7 - . 5 4 2 . 4 5 4 - . .' } },
  shots: [
    // You planned a walk. The sea had other plans.
    shot('high tide', beat(0, 4), q => sand() + walk(q, -.6, 5) + say.rise('Nice day', { y: 480, size: 200, c: DEEP, from: -.15 })(q) + say.rise('for a walk.', { y: 690, size: 200, c: DEEP, from: 0 })(q) + water(mix(1980, 860, go(q, .75, 1.3, ease.both)), q), { music: { energy: 3, muffle: [20000, 5000] }, sound: [['wave', .6, { gain: 1.1, time: 1.9 }]] }),
    shot('oh', beat(4, 6), q => bg(DEEP) + water(mix(700, -160, go(q, 0, .5, ease.out)), q) + say.drop('Oh.', { y: 1080, size: 420, c: FOAM, from: .05 })(q), { blur: true, thump: true, music: { energy: 3, muffle: 260, volume: .28 }, sound: [['splash', .05, .8], ['deep', 0, 1]] }),
    shot('the app', beat(6, 11.5), q => bg(CORAL) + ui.phone(app, { y: t => mix(H + 800, 960, spring(t, -.05, { stiff: 90, damp: 15 })), w: 790, turn: t => mix(9, -3, spring(t, 0, { stiff: 70, damp: 11 })) })(q), { blur: 1.4, enter: 'lift', enterFrames: 10, music: { energy: 3, muffle: [400, 20000, .9], volume: [.35, 1, 1.6] }, sound: [['whoosh', .1, .5], ['ding', 1.65, .8]] }),
    // The water leaves, and the name is under it.
    shot('low tide', 105, q => sand() + word(C, 760, fit('Tidewise', 260, W * .86), 'Tidewise', DEEP) + word(C, 900, 74, 'Know when the', DEEP) + word(C, 990, 74, 'beach is yours.', DEEP) + walk(q, 1.3, 3) + word(C, 1130, 44, 'Imaginary app, sample times', DEEP) + tideOut(q), { thump: true, music: { energy: 3, lead: '. . . . 4 5 7 - - -' }, sound: [['wave', 0, { gain: 1, time: 1.8 }], ...[0, 1, 2, 3].map(i => ['step', 1.35 + i * .13, .5])] }),
  ],
});
