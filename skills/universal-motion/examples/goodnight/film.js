// Goodnight is an imaginary app. One button puts a house to sleep, and one shape plays every part.
// Nothing cuts. The film turns things off, so its own sound goes too: the music is a thing in the house, and it stops when somebody presses stop.
// The last picture is the first one, and everything that sways fits 24 beats, so it plays in a circle.
tempo(100);
const DAY = '#ffd9a8', DUSK = '#f08a6b', PLUM = '#5b3a78', NIGHT = '#141433', CREAM = '#fff6e6', DEEP = '#2b1b3d', GOLD = '#ffc94a', MOON = '#f4ecd2', OFF = '#8d86a8', C = W / 2, M = 300;
const B = beat(0, 1) / 30, T = n => n * B;   // T(4) is the second beat 4 falls on, counted from the start of the film

/** The page gets darker with everything that goes off, and it is morning again at the end. */
const SKY = [[0, DAY], [T(4.2), DUSK], [T(8.3), PLUM], [T(12.3), '#33275e'], [T(16), NIGHT], [T(21.6), DAY]];
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), shade = (a, b, p) => '#' + rgb(a).map((v, i) => Math.round(mix(v, rgb(b)[i], clamp(p))).toString(16).padStart(2, '0')).join('');
const sky = q => { let i = SKY.length - 1; while (i && SKY[i][0] > q) i--; return i ? shade(SKY[i - 1][1], SKY[i][1], go(q, SKY[i][0], .7)) : SKY[0][1]; };
const stars = q => { const on = go(q, T(16.2), 1.6) * (1 - go(q, T(21.4), .5)); return on ? many(90, i => dot(rnd(i) * W, rnd(i + 300) * H, 1.5 + rnd(i + 70) * 3.5, MOON, `opacity="${on * (.35 + .5 * Math.abs(Math.sin(q * (1 + rnd(i)) + i)))}"`)) : ''; };

/** The house. Each thing that goes off in the app goes off here, at the same moment. k is how far into the night it is. */
const house = q => {
  const back = go(q, T(21.6), .6), off = t => clamp(go(q, t, .12, ease.line) - back), wall = shade(shade('#c9705c', '#231c47', go(q, T(4.2), T(12), ease.line)), '#c9705c', back), roof = shade(shade('#8c4457', '#17132f', go(q, T(4.2), T(12), ease.line)), '#8c4457', back), hill = shade(shade('#e3a06f', '#1c1a40', go(q, T(4.2), T(12), ease.line)), '#e3a06f', back), dark = '#2a2450';
  const pane = (x, y, w, h, t, inside = '') => { const o = off(t); return `<g opacity="${.3 * (1 - o)}">${box(x - 22, y - 22, w + 44, h + 44, GOLD, 26)}</g>` + mask(x, y, w, h, box(x, y, w, h, shade(GOLD, dark, o)) + inside, 10) + (inside ? '' : box(x + w / 2 - 4, y, 8, h, wall)) + box(x - 12, y + h, w + 24, 13, roof, 6); };
  const stop = go(q, T(10), .3) - back, bob = Math.abs(Math.sin(q * Math.PI / B)) * 13 * (1 - stop), arm = Math.sin(q * Math.PI / B) * 34 * (1 - stop) + 28 * stop;   // somebody dances on the beat, until the music stops
  const dancer = `<g transform="translate(1158 ${976 - bob})" opacity="${1 - off(T(10) + .5)}">${dot(0, -66, 18, DEEP)}<path d="M0-40V20M0-28L-30 ${-30 - arm}M0-28L30 ${-30 + arm}" stroke="${DEEP}" stroke-width="15" stroke-linecap="round" fill="none"/></g>`;
  const shut = clamp(spring(q, T(14), { stiff: 260, damp: 24 }) - back), sleep = clamp(go(q, T(17.4), .5) - back), look = go(q, T(16.2), .5) - back, tail = Math.sin(q / T(24) * TAU * 5) * 16;
  const cat = `<g transform="translate(1128 716)"><path d="M22 -6C58 0 66 ${-22 + tail} 52 ${-48 + tail}" stroke="#17132f" stroke-width="11" stroke-linecap="round" fill="none"/><ellipse cx="4" cy="-22" rx="25" ry="32" fill="#17132f"/><g transform="translate(-8 -62) rotate(${-14 * look})">${path('M-22-6L-20-33L-5-19H6L20-33L22-6z', '#17132f') + dot(0, 0, 22, '#17132f')}${[-9, 7].map(x => sleep > .5 ? `<path d="M${x - 5} 0q5 5 10 0" stroke="${GOLD}" stroke-width="3" fill="none" stroke-linecap="round"/>` : `<ellipse cx="${x}" cy="-1" rx="4.500" ry="${q % 2.7 < .1 ? .6 : 5.5}" fill="${GOLD}"/>`).join('')}</g></g>`;
  const smoke = many(4, i => { const p = (q / T(24) * 5 + i / 4) % 1; return dot(782 - p * 50 + Math.sin(p * 6 + i) * 12, 640 - p * 150, 11 + p * 24, WHITE, `opacity="${.26 * (1 - p) * Math.min(1, p * 6)}"`); });
  return `<ellipse cx="420" cy="1190" rx="900" ry="250" fill="${hill}"/><ellipse cx="1560" cy="1200" rx="860" ry="280" fill="${hill}"/>` + [[330, 1], [455, .72], [1530, .85], [1650, 1.1]].map(([x, k]) => at(x, 985, box(-9, -40, 18, 90, roof, 6) + `<ellipse cx="0" cy="-110" rx="62" ry="98" fill="${wall}"/>`, { k })).join('')
    + smoke + box(756, 650, 58, 130, roof) + box(690, 790, 540, 300, wall) + path('M630 806L960 640L1290 806z', roof, `stroke="${roof}" stroke-width="20" stroke-linejoin="round"`) + dot(960, 745, 31, shade(GOLD, dark, off(T(6) + .16))) + cat
    + pane(742, 860, 128, 124, T(6)) + pane(1094, 860, 128, 124, T(10) + .5, dancer)
    + `<path d="M${908} 1080L${1012} 1080L${mix(1130, 1012, shut)} 1140L${mix(790, 908, shut)} 1140z" fill="${GOLD}" opacity="${.75 * (1 - shut)}"/>` + box(908, 886, 104, 194, shade(GOLD, dark, clamp(shut)), 8) + box(908, 886, mix(26, 104, shut), 194, roof, 8) + dot(mix(926, 994, shut), 990, 6, GOLD);
};

/** A row in the app: a picture, a name, and whether it is on. Everything is drawn around the middle of the bar. */
const row = (name, icon, off, size = 92) => q => { const p = spring(q, off, { stiff: 260, damp: 21 }), ink = p > .5 ? OFF : DEEP;
  return at(-460, 0, icon(q - off, ink)) + word(-350, 33, size, name, ink, 'start') + box(330, -48, 176, 96, shade('#ff7a4d', '#cfc8dc', clamp(p)), 48) + dot(mix(458, 378, p), 0, 38, WHITE); };
const bulb = (q, ink) => { const lit = 1 - go(q, 0, .15); return (lit ? many(8, i => { const a = i / 8 * TAU; return `<path d="M${Math.cos(a) * 62} ${Math.sin(a) * 62 - 6}L${Math.cos(a) * 80} ${Math.sin(a) * 80 - 6}" stroke="${GOLD}" stroke-width="11" stroke-linecap="round" opacity="${lit}"/>`; }) : '') + dot(0, -8, 38, lit > .5 ? GOLD : '#d8d2e2') + box(-19, 30, 38, 26, ink, 9); };
const bars = (q, ink) => many(5, i => { const t = q + 20, h = mix(24 + 78 * Math.abs(Math.sin(t * (5 + i * 1.3) + i * 2)), 12, go(q, 0, .35)); return box(-58 + i * 25, 50 - h, 16, h, ink, 8); });
const lock = (q, ink) => { const p = spring(q, 0, { stiff: 420, damp: 20 }); return `<path d="M-27 -6v-26a27 27 0 0 1 54 0v26" transform="rotate(${mix(-32, 0, p)} 27 -6) translate(0 ${mix(-14, 0, p)})" fill="none" stroke="${ink}" stroke-width="15" stroke-linecap="round"/>` + box(-44, -8, 88, 68, ink, 17) + dot(0, 24, 10, WHITE); };

const title = () => word(0, 47, 150, 'Goodnight', DEEP), BAR = { w: 1180, h: 220, r: 110, c: CREAM, line: null };
const shape = ui.become([
  [0, { w: 960, h: 250, r: 125, y: M, inside: title }],
  [T(1), { line: DEEP }],                                                   // the word turns into a button
  [T(3), { w: 230, h: 230, r: 115, c: CREAM, line: null, inside: q => at(0, 6, bulb(-1, DEEP), { k: 1.25 }) }],   // pressed: it closes into a lamp
  [T(4), { ...BAR, inside: row('Lights', bulb, T(6)) }],
  [T(8), { ...BAR, inside: row('Music', bars, T(10)) }],
  [T(12), { ...BAR, inside: row('Front door', lock, T(14)) }],
  // It falls behind the roof and comes up as the moon, and the cat is in front of it.
  [T(16), { w: 440, h: 440, r: 220, c: MOON, x: 1142, y: 582, inside: () => dot(-104, -66, 44, '#e6dcbb') + dot(96, -96, 62, '#e6dcbb') + dot(20, -160, 24, '#e6dcbb') + dot(170, 40, 30, '#e6dcbb') }],
  [T(21.5), { w: 960, h: 250, r: 125, c: 'none', x: C, y: M, inside: title }],   // the moon opens and is the word again
], { stiff: 210, damp: 19 });
const press = (t, x, y) => ui.click([W * .8, H + 80], [x, y], { start: t - .55, time: .55, c: '#ff7a4d' }), shown = (q, a, b) => q > a && q < b;
const all = q => bg(sky(q)) + stars(q) + (q > T(16) && q < T(21.9) ? shape(q) + house(q) : house(q) + shape(q))
  + (shown(q, T(1.6), T(3.2)) ? press(T(2.8), C + 250, M + 50)(q) : '')
  + (q > T(17) && q < T(21.5) ? at(C, 200, word(0, 0, 96, 'One word. The whole house.', MOON), { fade: go(q, T(17), .7) * (1 - go(q, T(21), .3)) }) + at(C, 282, word(0, 0, 46, 'Goodnight, an imaginary app', '#a9a3cc'), { fade: go(q, T(17.8), .7) * (1 - go(q, T(21), .3)) }) : '');
/** A part of the one long picture. */
const part = (name, a, b, more) => shot(name, beat(a, b), q => all(q + beat(0, a) / 30), { calm: true, ...more });

film({
  font: 'G, sans-serif', fonts: [['G', '../filegizmo/space-grotesk-latin-700-normal.woff2', '700']],
  tune: { style: 'lofi', bpm: 100, root: 208, lead: { play: 'vibes', line: '4 - 5 7 - 5 4 2 4 - 5 9 - 7 5 4' } },
  shots: [
    part('one word', 0, 4, { music: { energy: 2, chord: 0 }, sound: [['pencil', T(1), { time: .4, gain: .5 }], ['click', T(2.8), 1.1], ['mallet', T(3), { note: 7 }]] }),
    part('lights', 4, 8, { music: { energy: 4, chord: 3 }, sound: [['mallet', 0, { note: [4, 7, 9], gap: .06, gain: .8 }], ['switch', T(2), 1.2]] }),
    // The film's own music is what gets switched off: it sinks like a record that loses its power.
    part('music', 8, 10, { music: { energy: 4, chord: 4 }, sound: [['mallet', 0, { note: [5, 8, 10], gap: .06, gain: .8 }]] }),
    part('silence', 10, 12, { music: 0, sound: [['switch', 0, 1.2], ['slide', 0, { note: [4, -10], time: .55, gain: .7 }]] }),
    part('front door', 12, 16, { music: 0, sound: [['mallet', 0, { note: [2, 4], gap: .06, gain: .5 }], ['creak', T(1), { time: .5, gain: .5 }], ['notch', T(2), 1.4], ['stomp', T(2), .5]] }),
    part('moon', 16, 21.5, { music: 0, sound: [['crickets', .1, .8], ['box', T(.4), { note: [7, 4, 2, 0], gap: T(1), gain: .9, echo: .4 }]] }),
    part('morning', 21.5, 24, { music: { energy: 1, chord: 0, volume: [.3, 1, .8] }, sound: [['birds', .2, .7], ['mallet', .05, { note: [0, 2, 4, 7], gap: .07 }]] }),
  ],
});
