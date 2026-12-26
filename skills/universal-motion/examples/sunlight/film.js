// How old is the sunlight on each planet, counted from when it left the Sun? A data story, for phones.
// Distances: average distance from the Sun in astronomical units, NASA planetary fact sheet. Light needs 8.317 minutes for each one.
size('tall'); tempo(100);
const PLANETS = [['Mercury', .387, '#b9a48c', 34], ['Venus', .723, '#ffd9a0', 50], ['Earth', 1, '#4aa3ff', 52], ['Mars', 1.524, '#ff6a3d', 40], ['Jupiter', 5.204, '#f2b880', 104], ['Saturn', 9.573, '#f4d58d', 88], ['Uranus', 19.165, '#9ff0ee', 70], ['Neptune', 30.178, '#4d6bff', 68]].map(([name, far, c, r]) => ({ name, far, c, r, min: far * 8.317 }));
const say_ = m => m < 60 ? `${m < 10 ? m.toFixed(1) : Math.round(m)} min` : `${Math.floor(m / 60)} h ${Math.round(m % 60)} min`;
const NIGHT = '#060713', GOLD = '#ffc53d', PALE = '#fff3d6', C = W / 2;

const scenes = { Earth: sight.planet(.34, 'sea'), Mars: sight.planet(.3), Jupiter: sight.planet(.43, 'gas'), Saturn: sight.planet(.25, 'gas', true), Neptune: sight.planet(.36, 'ice') }, SIZE = { Earth: .34, Mars: .3, Jupiter: .43, Saturn: .25, Neptune: .36 };
const cs = c => [c, c, c, c];

// Light falls down the page a little at a time, lands, and the age counts up.
const visit = (name, line) => { const p = PLANETS.find(x => x.name === name); return q => {
  const n = go(q, .1, .75), beam = go(q, 0, .3, ease.in), text = say_(p.min * n);
  const top = 979 - SIZE[name] * 960, tip = top * beam, soft = `<linearGradient id="soft-ray"><stop offset="0" stop-color="${GOLD}" stop-opacity="0"/><stop offset=".5" stop-color="${GOLD}" stop-opacity=".5"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></linearGradient><radialGradient id="landing"><stop offset="0" stop-color="#fff6dc"/><stop offset=".25" stop-color="${GOLD}" stop-opacity=".7"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></radialGradient>`;
  return glsl(scenes[name], q + p.far, cs(p.c)) + soft + `<rect x="${C - 46}" width="92" height="${tip}" fill="url(#soft-ray)" opacity=".75"/><rect x="${C - 3}" width="6" height="${tip}" fill="#fff3cf"/>` + many(7, i => { const y = ((q * 1.5 + i / 7) % 1) * top; return y < tip ? `<rect x="${C - 5}" y="${y - 60}" width="10" height="60" rx="5" fill="#fff" opacity="${.9 * Math.min(1, y / 160)}"/>` : ''; }) + `<ellipse cx="${C}" cy="${top + 6}" rx="${190 * beam}" ry="${64 * beam}" fill="url(#landing)" opacity="${beam < 1 ? 0 : .55 + .45 * Math.exp(-(q - .3) * 5)}"/>`
    + word(C, 1500, 150, name, PALE) + word(C, 1660, 118, text, GOLD) + (line ? at(C, 1745, word(0, 0, 52, line, PALE), { fade: go(q, .5, .3) }) : ''); }; };

film({
  font: 'G, sans-serif', fonts: [['G', '../filegizmo/space-grotesk-latin-700-normal.woff2', '700']],
  tune: { style: 'space', bpm: 100, root: 196 },
  shots: [
    shot('question', beat(0, 4), q => glsl(sight.star(.78, .82), q, cs(GOLD)) + say.rise('How old', { y: 1330, size: 190, c: PALE, from: -.2 })(q) + say.rise('is sunlight?', { y: 1530, size: 190, c: GOLD, from: .1 })(q) + at(C, 1650, word(0, 0, 58, 'when it lands on each planet', PALE), { fade: go(q, .7, .4) }), { music: { energy: 1, chord: 0 }, sound: [['glow', 0, { note: [0, 4, 7], gain: 1 }]] }),
    shot('earth', beat(4, 7), visit('Earth', 'You are seeing the past'), { thump: true, music: { energy: 2, chord: 0 }, sound: [['slide', 0, { note: [14, 7], time: .6, gain: .6 }], ['shimmer', .6, .6]] }),
    shot('mars', beat(7, 9), visit('Mars'), { music: { energy: 2, chord: 5 }, sound: [['slide', 0, { note: [14, 5], time: .5, gain: .5 }], ['vibes', .5, { note: 5 }]] }),
    shot('jupiter', beat(9, 11), visit('Jupiter'), { music: { energy: 3, chord: 3 }, sound: [['slide', 0, { note: [14, 3], time: .5, gain: .5 }], ['brass', .4, { note: [-4, 0], gap: 0, time: .9 }]] }),
    shot('saturn', beat(11, 13), visit('Saturn'), { music: { energy: 3, chord: 4 }, sound: [['slide', 0, { note: [14, 1], time: .5, gain: .5 }], ['string', .45, { note: [4, 6, 8, 11, 13, 15], gap: .07 }]] }),
    shot('neptune', beat(13, 16), visit('Neptune', 'It left four hours ago'), { music: { energy: 1, chord: 5, muffle: [6000, 900] }, sound: [['wind', 0, .5], ['bell', .7, { note: -2, echo: .6 }]] }),
    // The same eight numbers, on one true scale.
    shot('all of them', beat(16, 22), q => { const top = 330, h = 1330, y = f => top + h * f / 30.178, lit = go(q, .15, 2.1, ease.both), labels = { Mercury: 0, Venus: 0, Earth: 1, Mars: 0, Jupiter: 1, Saturn: 1, Uranus: 1, Neptune: 1 };
      return glsl(sight.star(1, .335, -.219), q, cs(GOLD)) + `<radialGradient id="round" cx=".4" cy=".2" r=".95"><stop offset=".25" stop-color="#fff" stop-opacity=".35"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#05060f" stop-opacity=".9"/></radialGradient>` + box(326, top, 8, h, '#2a2d4a', 4) + box(322, top, 16, h * lit, GOLD, 8)
        + PLANETS.map(p => { const on = lit * 30.178 >= p.far, s = on ? spring(q, .15 + 2.1 * .5 * (p.far / 30.178 < .5 ? (p.far / 30.178 / 8) ** .25 * 2 : 2 - ((1 - p.far / 30.178) / 8) ** .25 * 2), { stiff: 240, damp: 13 }) : 0; const r = Math.max(9, p.r * .5) * (.55 + .45 * s); return dot(330, y(p.far), r, on ? p.c : '#3a3d5c') + dot(330, y(p.far), r + .5, 'url(#round)') + (labels[p.name] && s ? at(330 + 90, y(p.far), word(0, 20, 62, p.name, PALE, 'start') + word(620, 20, 54, say_(p.min), GOLD, 'end'), { fade: s }) : ''); }).join(''); }, { thump: true, music: { energy: 3, chord: [3, 4, 0] }, sound: PLANETS.map((p, i) => { const f = p.far / 30.178; return ['bell', .15 + 1.05 * (f < .5 ? (f / 8) ** .25 * 2 : 2 - ((1 - f) / 8) ** .25 * 2), { note: 7 + i, gain: 1.4 }]; }) }),
    shot('end', 84, q => glsl(sight.star(-.2, .3), q + 3, cs(GOLD)) + say.rise('Look up.', { y: 560, size: 230, c: PALE, from: -.1 })(q) + at(C, 1560, word(0, 0, 58, 'Distances: NASA fact sheet', PALE), { fade: go(q, .5, .4) }), { music: { energy: 2, chord: 0 } }),
  ],
});
