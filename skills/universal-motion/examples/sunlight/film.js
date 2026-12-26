// How old is the sunlight on each planet, counted from when it left the Sun? A data story, for phones.
// Distances: average distance from the Sun in astronomical units, NASA planetary fact sheet. Light needs 8.317 minutes for each one.
size('tall'); tempo(100);
const PLANETS = [['Mercury', .387, '#b9a48c', 34], ['Venus', .723, '#ffd9a0', 50], ['Earth', 1, '#4aa3ff', 52], ['Mars', 1.524, '#ff6a3d', 40], ['Jupiter', 5.204, '#f2b880', 104], ['Saturn', 9.573, '#f4d58d', 88], ['Uranus', 19.165, '#9ff0ee', 70], ['Neptune', 30.178, '#4d6bff', 68]].map(([name, far, c, r]) => ({ name, far, c, r, min: far * 8.317 }));
const say_ = m => m < 60 ? `${m < 10 ? m.toFixed(1) : Math.round(m)} min` : `${Math.floor(m / 60)} h ${Math.round(m % 60)} min`;
const NIGHT = '#060713', GOLD = '#ffc53d', PALE = '#fff3d6', C = W / 2;

const scenes = { Earth: sight.planet(.34, 'sea'), Mars: sight.planet(.3), Jupiter: sight.planet(.43, 'gas'), Saturn: sight.planet(.25, 'gas', true), Neptune: sight.planet(.36, 'gas') };
const cs = c => [c, c, c, c];

// Light comes down the page as a beam, then the age counts up with it.
const visit = (name, line) => { const p = PLANETS.find(x => x.name === name); return q => {
  const n = go(q, .1, .75), beam = go(q, 0, .3, ease.in), text = say_(p.min * n);
  return glsl(scenes[name], q + p.far, cs(p.c)) + `<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${GOLD}"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></linearGradient><path d="M${C - 26} 0h52L${C + 90} ${640 * beam}h-180z" fill="url(#beam)" opacity="${.85 - go(q, .3, .6) * .5}"/>`
    + word(C, 1500, 150, name, PALE) + word(C, 1660, 118, text, GOLD) + (line ? at(C, 1745, word(0, 0, 52, line, PALE), { fade: go(q, .5, .3) }) : ''); }; };

film({
  font: 'G, sans-serif', fonts: [['G', '../filegizmo/space-grotesk-latin-700-normal.woff2', '700']],
  tune: { style: 'drive', bpm: 100, root: 196, notes: [0, 2, 3, 4, 5, 6, 7, 5, 0] },
  shots: [
    shot('question', beat(0, 4), q => glsl(sight.star(.78, .82), q, cs(GOLD)) + say.rise('How old', { y: 1330, size: 190, c: PALE, from: -.2 })(q) + say.rise('is sunlight?', { y: 1530, size: 190, c: GOLD, from: .1 })(q) + at(C, 1650, word(0, 0, 58, 'when it lands on each planet', PALE), { fade: go(q, .7, .4) })),
    shot('earth', beat(4, 7), visit('Earth', 'You are seeing the past'), { thump: true }),
    shot('mars', beat(7, 9), visit('Mars')),
    shot('jupiter', beat(9, 11), visit('Jupiter')),
    shot('saturn', beat(11, 13), visit('Saturn')),
    shot('neptune', beat(13, 16), visit('Neptune', 'It left four hours ago')),
    // The same eight numbers, on one true scale.
    shot('all of them', beat(16, 22), q => { const top = 330, h = 1330, y = f => top + h * f / 30.178, lit = go(q, .15, 2.1, ease.both), labels = { Mercury: 0, Venus: 0, Earth: 1, Mars: 0, Jupiter: 1, Saturn: 1, Uranus: 1, Neptune: 1 };
      return glsl(sight.space(), q, cs(GOLD)) + dot(330, top - 330, 300, GOLD) + dot(330, top - 330, 340, GOLD, 'opacity=".18"') + box(326, top, 8, h, '#2a2d4a', 4) + box(322, top, 16, h * lit, GOLD, 8)
        + PLANETS.map(p => { const on = lit * 30.178 >= p.far, s = on ? spring(q, .15 + 2.1 * .5 * (p.far / 30.178 < .5 ? (p.far / 30.178 / 8) ** .25 * 2 : 2 - ((1 - p.far / 30.178) / 8) ** .25 * 2), { stiff: 240, damp: 13 }) : 0; return dot(330, y(p.far), Math.max(9, p.r * .5) * (.55 + .45 * s), on ? p.c : '#3a3d5c') + (labels[p.name] && s ? at(330 + 90, y(p.far), word(0, 20, 62, p.name, PALE, 'start') + word(620, 20, 54, say_(p.min), GOLD, 'end'), { fade: s }) : ''); }).join(''); }, { thump: true }),
    shot('end', 84, q => glsl(sight.star(-.2, .3), q + 3, cs(GOLD)) + say.rise('Look up.', { y: 560, size: 230, c: PALE, from: -.1 })(q) + at(C, 1560, word(0, 0, 58, 'Distances: NASA fact sheet', PALE), { fade: go(q, .5, .4) })),
  ],
});
