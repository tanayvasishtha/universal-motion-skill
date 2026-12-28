size('wide'); tempo(80);
const CREAM = '#fff1dc', B = onbeat, LAND = n => onbeat(n) - .32;   // a word takes .32 seconds to rise, so it leaves early and is there on the beat
// Seen from the street it is only a bus. Seen from above, the way it drove is a house with an open door. Nobody knows until the last corner.
const town = city({ way: [[-1, 3], [-3, 3], [-3, -1], [0, -4], [3, -1], [3, 3], [1, 3], [1, 1], [-1, 1], [-1, 3]] });
const [, , LEFT, APEX, RIGHT, FOOT, DOOR, SILL, POST, HOME] = town.turns, between = (a, b, k) => a.map((v, i) => mix(v, b[i], k));

// One line of words, low on the left, on a shade that only the bottom has.
const SHADE = `<defs><linearGradient id="low" x1="0" y1="0" x2="0" y2="1"><stop offset=".6" stop-color="#05060c" stop-opacity="0"/><stop offset="1" stop-color="#05060c" stop-opacity=".8"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#low)"/>`;
const words = (text, from, out = 99) => q => SHADE + say.rise(text, { x: 110 + wide(text, 82) / 2, y: H - 112, size: 82, c: CREAM, from, out })(q);

// From the kerb to the sky in one move, with the bus in the picture all the way. The height grows by the same share each second, so it never seems to stop.
const climb = q => { const p = go(q, 0, B(8), ease.both), far = go(q, B(8.3), B(3.2), ease.both), k = go(q, B(2.5), B(5), ease.both);
  let x = 0, z = 0; for (let i = -3; i < 4; i++) { const at_ = town.at(drive(q + i * .22)); x += at_[0] / 7; z += at_[1] / 7; }   // a camera is slower than a bus: it takes the middle of where the bus was and will be
  const aim = [mix(x, 0, k), 0, mix(mix(z - .3, .5, k), 3, far)]; return { eye: [aim[0] * (1 - .1 * k), .75 * Math.pow(13 / .75, Math.pow(p, .8)) * mix(1, 20 / 13, far), aim[2] + mix(2.3, .02, go(q, 0, B(8), ease.both)) + .1 * far], aim, up: [0, 1 - p, -p - .001] }; };
const drive = q => track(q, [[0, FOOT - .9], [B(2), FOOT], [B(4), DOOR], [B(5), SILL], [B(6), POST], [B(8), HOME]], ease.line);

// The way up, and what follows: q runs on from the climb into the last shot. The line closes at beat 8, the inside of the house lights up, and the city goes to bed.
const above = q => { const shut = q - B(8), night = go(shut, .3, B(2.6)); return town({ s: drive(q), ...climb(q), near: 2.5, bright: 1 - night, home: go(shut, 0, .35) * (1 + .9 * Math.exp(-Math.max(0, shut) * 2)), flare: 1 - go(q, 0, .8) }); };

film({
  font: 'G, sans-serif', fonts: [['G', '../filegizmo/space-grotesk-latin-500-normal.woff2', '500'], ['G', '../filegizmo/space-grotesk-latin-700-normal.woff2', '700']],
  tune: { style: 'velvet', bpm: 80, root: 175 },
  shots: [
    shot('leaves', beat(0, 4), q => town({ s: mix(.12, 2.02, q / B(4)), from: -3, eye: [-.72 - q * .05, .085, 3.1], aim: [-3, .13, 2.96], near: 1.9 }) + words('00:58. The city is asleep.', LAND(1.5))(q), { music: { energy: 1, chord: 5 }, sound: [['piano', 0, { note: 5, gain: .7 }], ['piano', B(1.5), { note: 7, gain: .5 }], ['piano', B(3), { note: 4, gain: .5 }]] }),
    shot('awake', beat(4, 8), q => { const s = mix(3.1, LEFT + .1, q / B(4)), z = town.at(s)[1]; return town({ s, eye: [-2.93, 1.15, z + 1.75 + q * .12], aim: [-3.02, .05, z - .55], near: 2.2 }) + words('One bus is not.', LAND(.5))(q); }, { music: { energy: 2, chord: 3 }, sound: [['piano', 0, { note: 2 }], ['piano', B(.5), { note: 5, gain: .55 }]] }),
    shot('streets', beat(8, 12), q => { const s = track(q, [[0, LEFT + 1.4], [B(3), APEX], [B(4), APEX + .75]], ease.line), k = go(q, 0, B(4), ease.both); return town({ s, eye: [mix(-1.15, -.02, k), 2.35, mix(-.4, -.7, k)], aim: [mix(-1.6, .1, k), .05, mix(-2.3, -3.5, k)], near: mix(2.4, 2.7, k) }) + words('Every street.', LAND(.5))(q); }, { music: { energy: 3, chord: 0 }, sound: [['piano', B(.5), { note: 4, gain: .55 }], ['piano', B(3), { note: 7 }]] }),
    shot('corners', beat(12, 16), q => town({ s: mix(RIGHT + .5, FOOT - .55, q / B(4)), eye: [3.05, .10, 3.9], aim: [2.97, .13, 0], near: 3.6 }) + words('Every corner.', LAND(.5))(q), { music: { energy: 3, chord: 4 }, sound: [['piano', 0, { note: 3 }], ['piano', B(.5), { note: 6, gain: .55 }]] }),
    // Two shots and one move. The cut is where the line closes, so the last chord falls exactly there. Each corner is a note, one step up, and the last one comes home.
    shot('climb', beat(16, 24), q => above(q) + words('Until you are home.', LAND(4), B(7.3))(q), { music: { energy: 3, chord: [3, 4] }, sound: [['piano', B(2), { note: 4 }], ['piano', B(4), { note: 5 }], ['piano', B(5), { note: 6 }], ['piano', B(6), { note: 8 }]] }),
    shot('home', beat(24, 32), q => above(q + B(8)) + say.rise('Lastbus', { y: H * .74, size: 190, c: CREAM, from: LAND(2) })(q) + word(W / 2, H * .84, 46, 'The night bus that goes to your door.', CREAM, 'middle', `opacity="${.85 * go(q, LAND(4), .6)}"`), { music: { energy: 3, chord: 0 }, sound: [['piano', 0, { note: 7 }], ['piano', B(2), { note: 2, gain: .55 }], ['piano', B(4), { note: 4, gain: .5 }], ['piano', B(5.5), { note: 8, gain: .45 }]] }),
  ],
});
