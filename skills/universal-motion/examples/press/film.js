// Press. One key, and on every beat it is made of something else. All of them are modelled and lit in code by `motion.mjs keys`.
size('wide'); tempo(150); const CX = W / 2, CY = H / 2 - 20;
const THINGS = [['fur', '#ffd3e2', '#b3124e'], ['denim', '#dbe6ff', '#17398f'], ['glass', '#0c2a1c', '#8df0bd'], ['chrome', '#ddd5ff', '#4524c9'], ['knit', '#ffe3d6', '#a81c17'], ['candy', '#fff4f6', '#d81f52'], ['puffer', '#ffe9c7', '#a35200'], ['paper', '#e2362f', '#ffffff'], ['marble', '#ffc95c', '#3d2600'], ['sequin', '#1b0b38', '#c9a6ff']];
const T = (x, y, s, text, c, more = '') => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" fill="${c}" font-family='${FONT}' font-weight="700" letter-spacing="${-s * .03}" ${more}>${text}</text>`;
const made = ([name, on, c]) => q => bg(on) + realKey(CX, CY, 560 * (1 + .05 * Math.exp(-q * 14)), name, { down: realKey.press(q, -.05, .3) }) + T(CX, 985, 64, name, c);
// Everything at once. The middle one is hit, and the others hear about it.
const GAP = 292, late = (r, c) => .1 * Math.round(Math.hypot(c + r * .5, r));
const wall = q => bg('#141019') + `<g transform="translate(${CX} ${H / 2}) scale(${(1 + .7 * Math.exp(-q * 7)).toFixed(4)}) translate(${-CX} ${-H / 2})">` + many(3, j => many(9, i => { const r = j - 1, c = i - 4, middle = !r && !c, n = ((i * 5 + j * 7) % 16); return realKey(CX + (c + r * .5) * GAP, H / 2 - 16 + r * 330, 264, middle ? 'fur' : `w${n}`, { shadow: 0, down: Math.max(realKey.press(q, late(r, c)), realKey.press(q, 1.2 + late(r, c))) }); })) + '</g>';
const NAME = 'Universal Motion', end = q => { const go_ = ease.both(clamp((q - .1) / .5)), i = Math.min(3, Math.floor(q / .1)), press = Math.max(realKey.press(q, -.05, .3), realKey.press(q, 1.6, .26)), y = mix(H / 2 - 16, 400, go_); return bg('#141019') + `<radialGradient id="warm"><stop offset="0" stop-color="#ff4f8b" stop-opacity=".42"/><stop offset="1" stop-color="#ff4f8b" stop-opacity="0"/></radialGradient><ellipse cx="${CX}" cy="${y + 60}" rx="980" ry="560" fill="url(#warm)"/>` + realKey(CX, y, 330, ['sequin', 'glass', 'candy', 'fur'][i], { down: press })
  + `<g opacity="${clamp((q - .4) / .3)}">${T(CX, 780 + 26 * (1 - ease.out(clamp((q - .4) / .5))), 128, NAME, '#fff')}</g><g opacity="${clamp((q - .7) / .3)}">${T(CX, 880 + 18 * (1 - ease.out(clamp((q - .7) / .5))), 42, 'github.com/tanayvasishtha/universal-motion-skill', '#ff9dbf')}</g>`; };
// No music: the film is typed. A cut is a key, and the big moments are the space bar.
const LONG = [24, 12, 12, 12, 9, 9, 9, 9, 12, 12];
film({
  font: 'P, sans-serif', fonts: [['P', '../filegizmo/space-grotesk-latin-700-normal.woff2', '700']], pictures: [...THINGS.map(t => `key-${t[0]}.webp`), ...Array.from({ length: 16 }, (_, i) => `key-w${i}.webp`)],
  tune: { style: 'typed', word: 'Universal Motion', from: .4 },
  shots: [
    ...THINGS.map((t, i) => shot(t[0], LONG[i], made(t), { calm: true, loose: true, thump: i === 3 || i === 8 })),
    shot('all of them', 72, wall, { calm: true, loose: true, thump: true, music: { stop: .1 }, sound: [0, 1.2].flatMap(t => [...(t ? [['thock', t, { gain: 1, big: 1 }]] : []), ...[1, 2, 3, 4].map(k => ['thock', t + k * .1, { gain: .8 - k * .13, pan: (k % 2 ? 1 : -1) * (.2 + k * .15), up: 0 }])]) }),
    shot('the name', 75, end, { calm: true, loose: true, thump: true, sound: [['thock', 1.6, { gain: .6, pitch: 1.05, up: 0 }], ['thock', 1.73, { gain: .95, big: 1, pitch: .94 }]] }),
  ],
});
