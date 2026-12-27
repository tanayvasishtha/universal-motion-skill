// Every word does what it says. No pictures, one typeface, three colours.
size('square'); tempo(110);
const RED = '#ff3b2f', CREAM = '#f6efe0', BLUE = '#1d3bff', C = W / 2;
const line = (y, k, text, c) => word(C, y, fit(text, k, W * .9), text, c);
/** A word stretched or squeezed from a fixed point. */
/** A line in low sun. Its shadow runs right across the page, and swings as the sun moves. */
const sunlit = (y, k, text, c, dark, q, from) => { const p = go(q, from, .5), size = fit(text, k, W * .9), n = Math.round(150 * p), lean = mix(.62, 1.05, go(q, 0, 2.4, ease.both)); return p ? `<g opacity="${dark}">` + many(n, i => word(C + (n - i) * 6 * lean, y + (n - i) * 6, size, text, BLUE)) + '</g>' + word(C, y + (1 - p) * 30, size, text, c) : ''; };
const pull = (text, y, k, c, sx, sy, up = 0) => `<g transform="translate(${C} ${y}) scale(${sx} ${sy})">${word(0, up, k, text, c)}</g>`;

film({
  font: 'G, sans-serif', fonts: [['G', '../filegizmo/space-grotesk-latin-700-normal.woff2', '700']],
  tune: { style: 'beat', bpm: 110, root: 196 },
  shots: [
    shot('words', beat(0, 2), q => bg(CREAM) + say.rise('Words can', { y: 500, size: 210, c: INK, from: -.12 })(q) + say.rise('act.', { y: 720, size: 210, c: RED, from: .2 })(q), { music: { energy: 3, chord: 0 } }),
    // The last letter lets go.
    shot('fall', beat(2, 4), q => { const left = C - wide('fall', 430) / 2 - 130, l = left + wide('fal', 430), t = Math.max(0, q - .22), turn = Math.min(90, 330 * t * t), d = Math.max(0, t - .4), land = Math.sqrt(400 / 1900), y = d < land ? 1900 * d * d : 400 - 46 * Math.max(0, Math.sin((d - land) * 16)) * Math.exp(-(d - land) * 7); return bg(RED) + word(left, 640, 430, 'fal', CREAM, 'start') + `<g transform="translate(0 ${y}) rotate(${turn} ${l + 62} 640)">${word(l, 640, 430, 'l', CREAM, 'start')}</g>`; }, { loose: true, music: { energy: 2, chord: 0 }, sound: [['creak', .2, .5], ['slide', .6, { note: [7, -7], time: .46 }]] }),
    shot('stretch', beat(4, 6), q => { const p = spring(q, .12, { stiff: 130, damp: 12 }); return bg(BLUE) + pull('stretch', 1030, 270, CREAM, 1 - .08 * p, mix(.3, 4.5, p)); }, { blur: 1.2, music: { energy: 2, chord: 0 }, sound: [['wood', 0, 1.2], ['slide', .12, { note: [-7, 7], time: .42, gain: 1.1 }]] }),
    shot('heavy', beat(6, 8), q => { const hit = .16, k = q - hit, y = k < 0 ? mix(-60, 930, (q / hit) ** 2) : 930, s = k < 0 ? 0 : Math.exp(-k * 9); return bg(CREAM) + `<g transform="translate(0 ${s * 26 * Math.sin(q * 90)})">` + (k < 0 ? '' : many(22, i => { const a = Math.PI * (1 + (i + .5) / 22), d = 260 + 900 * (1 - Math.exp(-k * 4)) * (.5 + rnd(i) * .6); return dot(C + Math.cos(a) * d, 930 + Math.sin(a) * d * .8 + 1100 * k * k, 10 + 16 * rnd(i + 5), RED); })) + box(0, 900, W, 300, RED) + pull('heavy', y - 60, 330, INK, 1 + s * .14, 1.75 - s * .8) + '</g>'; }, { blur: .8, thump: true, music: { energy: 3, chord: 5 }, sound: [['hit', .16, 1.1], ['brass', .16, { note: [-9, -5], gap: 0, time: .9 }]] }),
    shot('whisper', beat(8, 10), q => bg(INK) + [...'whisper'].map((t, i) => at(C - 105 + i * 36, 560 + Math.sin(q * 5 + i) * 3, word(0, 0, 58, t, CREAM), { fade: go(q, .05 + i * .06, .3) - go(q, .7 + i * .04, .3) * .75 })).join(''), { music: 0, sound: [['whisper', .05, { time: .95 }]] }),
    // A word that cannot stop saying itself.
    shot('again', beat(10, 13), q => many(Math.min(8, 1 + Math.floor(q * 6.2)), i => { const p = i === 0 ? 1 : spring(q, i / 6.2, { stiff: 260, damp: 20 }), c = [[RED, CREAM], [CREAM, RED], [INK, CREAM], [BLUE, CREAM]][i % 4]; return `<g transform="translate(0 ${(1 - p) * 140})">${box(0, i * 135, W, H, c[0]) + pull('again', i * 135 + 112, 300, c[1], 1.36, .56)}</g>`; }), { blur: true, music: { energy: 3, chord: 0 }, sound: [0, 1, 2, 3, 4, 5, 6, 7].map(i => ['pluck', i / 6.2, { note: 7, gain: 1.1, echo: .5 }]) }),
    shot('left, right', beat(13, 15), q => { const p = track(q, [[0, 0], [.18, 0], [.5, 1], [.62, 1], [.98, 0]]); return box(0, 0, W, H, BLUE) + box(W * p, 0, W, H, CREAM) + mask(0, 0, W * p, H, line(620, 330, 'this way', CREAM)) + mask(W * p, 0, W * (1 - p), H, line(620, 330, 'that way', BLUE)); }, { blur: true, music: { energy: 3, chord: 3 }, sound: [['whoosh', .34, .6], ['whoosh', .8, .6], ['vibes', .34, { note: 5, pan: -1 }], ['vibes', .8, { note: 9, pan: 1 }]] }),
    // It does not move, for long enough to notice.
    shot('wait', beat(15, 17), q => bg(CREAM) + word(C - 40, 620, 330, 'wait', INK) + many(3, i => q > .35 + i * .22 ? dot(C + 300 + i * 62, 598, 20, RED) : ''), { music: 0, sound: [0, 1, 2].map(i => ['upright', .35 + i * .22, { note: 0, gain: .7, time: .2 }]) }),
    // It goes off, and then time slows down.
    shot('burst', beat(17, 19), q => { const t = Math.max(0, q - .1), e = 1 - Math.exp(-t * 9) + t * .16; return bg(INK) + (t ? many(70, i => { const a = i * 2.4, d = e * (180 + rnd(i) * 620); return dot(C + Math.cos(a) * d, 520 + Math.sin(a) * d, 5 + 17 * rnd(i + 2), i % 3 ? CREAM : BLUE); }) : '') + [...'burst'].map((g, i) => { const x = C - wide('burst', 370) / 2 + wide('burst'.slice(0, i), 370) + wide(g, 370) / 2; return at(x + (x - C) * .55 * e, 640 + [-250, 170, -330, 260, -120][i] * e, word(0, 0, 370, g, RED), { turn: e * [-28, 34, 16, -40, 47][i], k: 1 + e * .3 }); }).join(''); }, { blur: .9, thump: true, loose: true, music: { energy: 4, chord: 5 }, sound: [['crash', .1, 1], ['shimmer', .15, 1]] }),
    shot('end', 72, q => bg(RED) + sunlit(470, 190, 'Say it like', CREAM, 1, q, -.2) + sunlit(690, 190, 'you mean it.', CREAM, 1, q, .1), { music: { energy: 3, chord: 0 } }),
  ],
});
