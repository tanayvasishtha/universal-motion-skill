size('wide'); tempo(120);
const CREAM = '#fff4e2', B = onbeat;
// From the street it is only a bus. From above, the way it drove is a house with an open door.
const town = city({ way: [[-1, 3], [-3, 3], [-3, -1], [0, -4], [3, -1], [3, 3], [1, 3], [1, 1], [-1, 1], [-1, 3]], ink: [1.7, .30, .10] });
const [, , LEFT, APEX, RIGHT, FOOT, DOOR, SILL, POST, HOME] = town.turns;
// One city under four lights. Every cut changes the light, so every cut is a new picture.
const RED = { sky: [.34, .03, .01], moon: [2.5, .46, .15] }, BLUE = { sky: [.02, .07, .30], moon: [.35, .85, 2.4] }, GOLD = { sky: [.66, .27, .05], moon: [3.2, 1.8, .7] }, DARK = { sky: [.006, .007, .012], moon: [.16, .18, .26] };
const blend = (a, b, k) => ({ sky: a.sky.map((v, i) => mix(v, b.sky[i], k)), moon: a.moon.map((v, i) => mix(v, b.moon[i], k)) });

// One word at a time, as large as the picture can carry. It is there on the cut, and only settles.
const SHADE = `<defs><linearGradient id="low" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#0a0406" stop-opacity="0"/><stop offset="1" stop-color="#0a0406" stop-opacity=".62"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#low)"/>`;
const big = (text, q, size = 300) => SHADE + at(90, H - 100, word(0, 0, size, text, CREAM, 'start'), { k: 1 + .12 * Math.exp(-q * 13) });
// The camera hits and then glides: most of its way is gone in the first three frames.
const hit = q => 1 - .8 * Math.exp(-q * 9) - .2 * Math.exp(-q * 1.5);
const by = (s, more, eye, aim, light) => { const [x, z] = town.at(s); return town({ s, eye: [x + eye[0], eye[1], z + eye[2]], aim: [x + aim[0], aim[1], z + aim[2]], ...light, ...more }); };

// Three seconds from the bonnet to the sky. A corner on every beat, and the line closes on beat 6.
const drive = q => track(q, [[0, FOOT - 1.6], [B(1), FOOT], [B(2), DOOR], [B(3), SILL], [B(4), POST], [B(6), HOME]], ease.line);
const above = q => { const p = go(q, 0, B(6), ease.both), k = go(q, B(1), B(4), ease.both), far = go(q, B(6.4), B(2.4), ease.both), shut = q - B(6), flood = shut >= 0 ? 1 : 0;
  let x = 0, z = 0; for (let i = -3; i < 4; i++) { const p7 = town.at(drive(q + i * .12)); x += p7[0] / 7; z += p7[1] / 7; }
  const aim = [mix(x, 0, k), 0, mix(mix(z - .3, .75, k), 2.75, far)], pull = 1 - .05 * Math.exp(-Math.max(0, shut) * 7) * (shut > 0);
  return town({ s: drive(q), eye: [aim[0] * (1 - .1 * k), .7 * Math.pow(14 / .7, Math.pow(p, .8)) * mix(1, 1.35, far) * pull, aim[2] + mix(2.2, .02, p) + .1 * far], aim, up: [0, 1 - p, -p - .001], near: 2.5, home: flood * (2.4 + 3 * Math.exp(-Math.max(0, shut) * 5)), flare: 1 - go(q, 0, .5), ...blend(BLUE, RED, flood) }); };
// The keys run faster and louder into the moment the house closes, and that one is the space bar, twice as heavy.
const ROLL = [4.5, 4.83, 5.1, 5.32, 5.5, 5.65, 5.78, 5.89].map((n, i) => ['thock', B(n), { gain: .26 + .055 * i, touch: 'crisp', pitch: .98 + .015 * i, pan: (i % 2 ? .35 : -.35) * (1 - i / 9), up: 0 }]);
// The name is typed: a letter for every key you hear.
const NAME = 'Lastbus', TYPED = B(3), KEY = .045;

film({
  font: 'G, sans-serif', fonts: [['G', '../filegizmo/space-grotesk-latin-700-normal.woff2', '700']],
  tune: { style: 'typed', bpm: 120, touch: 'crisp', word: NAME, from: TYPED },
  shots: [
    // The answer first, for half a second. Nobody understands it yet, and everybody stays to find out.
    shot('house', beat(0, 1), q => town({ s: HOME, eye: [0, mix(9, 11.8, hit(q)), .35], aim: [0, 0, .25], up: [0, 0, -1], home: 4, near: 2.5, ...RED }), { thump: true }),
    shot('leaves', beat(1, 3), q => town({ s: .2 + 1.75 * go(q, 0, B(2), ease.in), from: -3, eye: [-.74 - .1 * hit(q), .06, 3.08], aim: [-3, .17, 2.98], near: mix(1.5, 1.8, hit(q)), ...BLUE }) + big('00:58', q), { thump: true, blur: true, sound: [['thock', B(1), { gain: .34, touch: 'crisp', pan: .3 }], ['thock', B(1.5), { gain: .42, touch: 'crisp', pan: -.3, pitch: 1.03 }]] }),
    shot('side', beat(3, 4), q => by(3.4 + q * 2.2, { near: 1.45 }, [.145, mix(.05, .085, hit(q)), mix(-.85, -.33, hit(q))], [-.035, .085, .02], GOLD) + big('Every', q), { blur: true }),
    shot('front', beat(4, 5), q => by(FOOT - 2.4 + q * 2.6, { near: 1.8 }, [.08, .05, mix(1.15, .52, hit(q))], [-.03, .10, 0], RED) + big('street.', q), { blur: true }),
    shot('down', beat(5, 6), q => by(APEX - 2.4 + q * 3.4, { near: 2.2, up: [Math.cos(.8 + .5 * hit(q)), 0, -Math.sin(.8 + .5 * hit(q))] }, [0, mix(4.6, 2.5, hit(q)), .05], [0, 0, 0], DARK) + big('Every', q), { blur: true }),
    shot('roofs', beat(6, 7), q => by(LEFT - .62 + q * 2.5, { near: 2.1 }, [-.12, mix(2.9, 1.9, hit(q)), .62], [.06, 0, -.1], GOLD) + big('corner.', q), { blur: true }),
    shot('climb', beat(7, 13), q => above(q) + (q > B(1) ? big('Until you are home.', q - B(1), 150) : ''), { thump: true, sound: [1, 2, 3, 4].map(n => ['thock', B(n), { gain: .55 + .06 * n, touch: 'crisp', pitch: .94 + .03 * n, pan: n % 2 ? .3 : -.3 }]).concat(ROLL) }),
    shot('home', beat(13, 21), q => above(q + B(6)) + [...NAME].map((c, i) => q < TYPED + KEY * i ? '' : word(W / 2 - wide(NAME, 270) / 2 + wide(NAME.slice(0, i), 270), H * .815, 270, c, CREAM, 'start')).join('') + word(W / 2, H * .915, 54, 'The night bus that goes to your door.', CREAM, 'middle', `opacity="${go(q, TYPED + KEY * NAME.length + .14, .12)}"`), { thump: true, sound: [['thock', 0, { gain: 1.15, touch: 'crisp', big: 1, pitch: .9 }]] }),
  ],
});
