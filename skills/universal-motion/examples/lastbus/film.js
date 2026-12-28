// The last bus has gone, and one line finds the way home. It turns every corner on a beat, and each corner is a note. The camera only ever follows it. Not a real product.
size('wide'); tempo(92);
const NIGHT = '#26161c', BLOCK = '#3d252d', ROOF = '#50313a', LAMP = '#ffd166', CORAL = '#ff6a4d', CREAM = '#fff3dc', B = 60 / 92;
/** Streets are 400 apart from left to right and 320 from top to bottom. The line knows when it is at each corner, in beats from the moment it sets off. */
const WAY = [[400, 2240, 0], [1200, 2240, 1.5], [1200, 1600, 3], [2400, 1600, 5], [2400, 960, 6], [3200, 960, 7], [3200, 640, 14], [4400, 640, 16], [4400, 470, 17]];
const rope = form.thread(WAY.map(([x, y, b]) => [x, y, onbeat(b)]), { c: CORAL, width: 30, round: 80 }), HOME = onbeat(17), AWAY = onbeat(8);
const STOPS = [[1200, 1920, 2.25, 'Walk 4 min'], [1800, 1600, 4, 'Tram 6'], [2400, 1280, 5.5, 'Change here'], [3800, 640, 15, 'Night bus']];

const block = (i, j) => { const x = i * 400 + 44, y = j * 320 + 40, w = 312, h = 240, n = i * 31 + j * 17, park = rnd(n) > .84; if (park) return box(x, y, w, h, '#37432f', 40) + many(5, k => dot(x + 50 + k * 52, y + 70 + rnd(n + k) * 110, 30 + rnd(n * 3 + k) * 16, '#4a5a3c'));
  const cut = rnd(n * 7) > .5 ? 130 : 0; return box(x, y, w, h, BLOCK, 18) + (cut ? box(x + 14, y + 14, cut, h - 28, ROOF, 10) + box(x + cut + 28, y + 14, w - cut - 42, h - 28, ROOF, 10) : box(x + 14, y + 14, w - 28, h - 28, ROOF, 10))
    + many(8, k => rnd(n * 11 + k) > .72 ? box(x + 40 + k % 4 * 62, y + 60 + Math.floor(k / 4) * 84, 24, 32, LAMP, 4, `opacity="${(.55 + .3 * Math.sin(NOW * .7 + n + k)).toFixed(2)}"`) : ''); };
/** Where somebody is waiting. The lamp goes on when the line is there. */
const home = q => { const on = arrive(q, HOME, { stiff: 260, damp: 20 }); return at(4400, 350, (on > .01 ? form.glow(0, -20, 330 * on, LAMP, .8) : '') + path('M-120 110V-40L0-140L120-40V110z', CREAM) + path('M-146-24L0-150L146-24', 'none', `stroke="${CORAL}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"`) + box(-74, -26, 62, 62, on > .5 ? LAMP : '#6b4350', 8) + box(18, 0, 60, 110, '#8a3b52', 8) + dot(66, 58, 5, LAMP) + (on > .5 ? at(-43, 34, actor.cat({ how: 'flat', c: NIGHT }), { k: .3 }) : ''), { k: 1 + .05 * on }); };
const city = q => { const t = rope.tip(q), wideOut = q > HOME; return bg(NIGHT) + box(-2000, -1600, 9000, 6000, NIGHT) + many(15, i => many(11, j => wideOut || (Math.abs(i * 400 + 200 - t.x) < 1500 && Math.abs(j * 320 + 160 - t.y) < 950) ? block(i, j) : ''))
  + `<path d="M${WAY.map(w => `${w[0]} ${w[1]}`).join('L')}" fill="none" stroke="${CREAM}" opacity=".16" stroke-width="8" stroke-dasharray="4 26" stroke-linecap="round"/>` + home(q) + rope(q)
  + STOPS.map(([x, y, b, name], i) => { const p = arrive(q, onbeat(b), { stiff: 320, damp: 17 }), side = x === 1200 || x === 2400; return p > .01 ? dot(x, y, 34 * p, CREAM) + dot(x, y, 18 * p, NIGHT) + (q > HOME + onbeat(1) ? '' : at(side ? x + 64 : x, side ? y : y - 96, box(side ? 0 : -wide(name, 54) / 2 - 28, -46, wide(name, 54) + 56, 88, CREAM, 44) + word(side ? 28 + wide(name, 54) / 2 : 0, 17, 54, name, NIGHT), { k: p })) : ''; }).join('')
  + (q < HOME ? dot(t.x, t.y, 30, CREAM) + dot(t.x, t.y, 15, CORAL) : ''); };
/** A ticket for every way there is. */
const TYPES = [['Night bus', '38 min'], ['Tram', '44 min'], ['Shared taxi', '19 min'], ['Bike', '27 min'], ['Ferry', '52 min'], ['On foot', '1 h 20'], ['Train', '61 min']];
const ticket = i => box(-290, -150, 580, 300, '#120a0d', 34, 'opacity=".35" transform="translate(8 14)"') + box(-290, -150, 580, 300, i ? ['#e9c9b0', '#f4a78f', '#ffdf9c', '#c9d3a4'][i % 4] : CREAM, 34) + dot(-290, 0, 30, NIGHT) + dot(290, 0, 30, NIGHT) + word(-220, -62, 62, TYPES[i][0], NIGHT, 'start') + word(-220, 72, 92, TYPES[i][1], i ? NIGHT : '#d9432a', 'start');
const FOLD = onbeat(5), look = form.follow(city, rope, { k: 1.05, lag: .2, wide: { x: 2400, y: 1340, k: .42 }, from: HOME + onbeat(1), time: onbeat(2) });

film({
  font: 'G, sans-serif', fonts: [['G', '../filegizmo/space-grotesk-latin-700-normal.woff2', '700']],
  tune: { style: 'lofi', bpm: 92, root: 175, mood: 'bright', follow: 1 },
  shots: [
    // The bus leaves on the beat. Nothing else moves.
    shot('too late', beat(0, 5), q => { const x = 1010 + 2500 * go(q, 0, onbeat(1) + 1.5, p => .04 * p + .96 * p ** 5); return bg(NIGHT) + `<g transform="translate(330 700) scale(${1 + .022 * q}) translate(-330 -700)">` + many(9, i => box(i * 230 - 40, 300 + rnd(i) * 160, 190, 700, BLOCK, 14) + many(6, k => rnd(i * 9 + k) > .66 ? box(i * 230 - 6 + k % 2 * 74, 350 + rnd(i) * 160 + Math.floor(k / 2) * 110, 34, 48, LAMP, 5, 'opacity=".7"') : '')) + box(0, 850, W, 230, '#190e13') + box(0, 844, W, 10, '#6b4350')
      + at(x, 850, box(-430, -330, 860, 290, CORAL, 46) + many(4, i => box(-370 + i * 170, -286, 142, 112, LAMP, 14)) + box(312, -286, 88, 200, CREAM, 14) + [-250, 250].map(w => dot(w, -36, 58, '#120a0d') + dot(w, -36, 24, CREAM)).join('') + dot(-426, -96, 14, '#ff2e3f'))
      + at(330, 860, actor.person({ how: 'flat', coat: '#f0b03f', right: q > onbeat(1.5) ? .8 * arrive(q, onbeat(2)) : 0 }), { k: 1.9 }) + '</g>' + say.card('00:58. Gone.', { at: 'top right', on: CREAM, c: NIGHT, size: 150, from: onbeat(2) - .12 })(q); }, { music: { energy: 1, chord: 1 }, sound: [['thock', 0, .5], ['slide', onbeat(1), { time: 1.3, note: [0, -3], gain: .5 }]] }),
    // One line. Every corner is a beat and a note, and the notes climb.
    shot('the line', beat(5, 13), look, { enter: 'blocks', enterColour: [NIGHT, CORAL, CREAM, LAMP], thump: true, music: { energy: 3, chord: [0, 3] }, sound: [[1.5, 0], [3, 2], [5, 4], [6, 5], [7, 7]].map(([b, n]) => ['keys', onbeat(b), { note: [n, n + 2], gap: 0, gain: 2.4 }]) }),
    // One way, seven ways, one way.
    shot('seven ways', beat(13, 20), q => { const up = arrive(q, onbeat(6), { stiff: 200, damp: 17 }); return bg(NIGHT) + form.copies(i => at(0, 0, ticket(i), { k: 1 + .75 * up }), { x: mix(440, 960, up), y: mix(860, 610, up), count: 6, to: [1100, -690], from: onbeat(1), gap: onbeat(.5), back: FOLD, small: .78 })(freeze(q, [FOLD])) + say.card(q < onbeat(5) ? 'Seven ways home.' : 'The one that fits.', { at: 'top left', on: CREAM, c: NIGHT, size: 104, from: q < onbeat(5) ? 0 : FOLD - .1 })(q); }, { enter: 'push', music: { energy: 2, chord: [5, 4] }, sound: [['thock', FOLD, { gain: .9, big: 1 }]] }),
    // Back on the line, and somebody left a light on.
    shot('home', beat(20, 30), q => look(q + onbeat(12)), { enter: 'blocks', enterColour: [NIGHT, CORAL, CREAM, LAMP], thump: true, music: { energy: 3, chord: [3, 0, 5] }, sound: [['keys', onbeat(2), { note: [4, 6], gap: 0, gain: 2.4 }], ['keys', onbeat(4), { note: [5, 7], gap: 0, gain: 2.4 }], ['switch', onbeat(5), { gain: 1 }], ['glow', onbeat(5), .8]] }),
    shot('the end', 110, say.end({ name: 'Lastbus', line: 'There is always a way home.', address: 'lastbus.example', thing: () => at(0, 20, path('M-120 110V-40L0-140L120-40V110z', CREAM) + path('M-146-24L0-150L146-24', 'none', `stroke="${CORAL}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"`) + box(-74, -26, 62, 62, LAMP, 8) + box(18, 0, 60, 110, '#8a3b52', 8) + at(-43, 34, actor.cat({ how: 'flat', c: NIGHT }), { k: .3 })), ground: () => bg(NIGHT), glow: LAMP, c: CREAM }), { enter: 'fade', music: { energy: 1, chord: 0 } }),
  ],
});
