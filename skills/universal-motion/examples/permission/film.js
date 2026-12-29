// Permission. Everybody who tells you to wait is as large as a building, until you read the word again.
// The belief is in the spelling: PERMISSION has MISSION in it. So the words are places, one small person walks through all of them, and nothing is said that the stone does not say.
// Two lines of type in the whole film, and each is the start of a sentence that the building finishes.
size('wide'); tempo(120); // one beat is 15 frames
const FACE = 'Grotesk, sans-serif', say3 = text => monument(text, { font: FACE });
const WAIT = say3('WAIT'), NO = say3('NO'), YET = say3('NOT YET'), WHO = say3('WHO?'), LATER = say3('LATER'), LONG = say3('PERMISSION'), MISSION = say3('MISSION'), START = say3('START'), BUILD = say3('BUILD'), SHIP = say3('SHIP'), NOW_ = say3('NOW'), PLAIN = say3(' ');
/** The sun comes up behind the word, and the stone is nearly black against it. */
const DAWN = { ...SUNS.dawn, sun: [.10, .13, -1], stone: [.13, .08, .10], earth: [.42, .25, .24], disc: .22 };
/** The start of a sentence. The word in the picture is the end of it. */
const lead = (q, text, c, from = 0, y = 250) => word(W / 2, y, 64, text, c, 'middle', `opacity="${go(q, from, .16)}"`);
/** Somebody walking. They are in every shot, and always the same size. */
const me = (x, z, pace, q) => [[x + pace * q, z, 3 + q]];
/** The ground shakes: strong at once, gone in a third of a second. */
const jolt = (q, k = 1) => { const a = k * .035 * Math.exp(-q * 9); return [a * Math.sin(q * 71), a * Math.sin(q * 93 + 1), 0]; };
const add = (a, b) => a.map((v, i) => v + b[i]);
const rise = (q, gap = .05, from = -.08) => i => ({ up: -1.12 * (1 - spring(q - from - i * gap, 0, { damp: 24 })) });
/** What they throw up on the way. */
const up = q => [0, .15, clamp(q * 9) * clamp(1 - q * 1.3) * .8, 1.1 + q * .6];

// P, E and R go one after the other, each on its own hit, and take the ground with them.
const FALL = [0, .3, .6], fall = q => i => { if (i > 2) return {}; const p = clamp((q - FALL[i]) / .62); return { lean: -78 * p ** 2.4, up: -.95 * clamp((q - FALL[i] - .34) / .75) ** 1.6 }; };
const breaks = q => { const s = go(q, 1.15, .9), hit = Math.max(0, ...FALL.map(t => q > t + .5 ? 1 - (q - t - .5) * 6 : 0)); return LONG({ light: DAWN, letters: fall(q), haze: .12, rays: .12, eye: add([mix(0, 1.14, s), .07, mix(3.75, 2.85, s)], jolt(hit > 0 ? 1 - hit : 9, .8)), aim: [mix(0, 1.14, s), mix(.72, .68, s), 0], near: 1.5, dust: [-1.95, .1, clamp((q - .42) * 5) * clamp(1.6 - q * .5), 1 + q * .5], people: [[1.0, 1.25, 0]] }); };

const hit = (size = 1, far = .1, more = []) => [['knock', 0, { of: 'stone', size, hard: .5, far, pitch: .5, gain: 2.4 }], ...more];
const walk = (n, from = .1, gap = .5) => Array.from({ length: n }, (_, i) => ['steps', from + i * gap, { size: .4, gain: .55, pan: i % 2 ? .08 : -.08 }]);

film({
  font: FACE, fonts: [['Grotesk', '../filegizmo/space-grotesk-latin-700-normal.woff2', '700']],
  tune: { style: 'drive', bpm: 120, root: 196, mood: 'dark', air: false },
  shots: [
    shot('wait', beat(0, 2), q => WAIT({ light: 'blue', eye: [-1.55 + q * .12, .05, 1.55], aim: [.1, .55, 0], near: 1.1, people: me(-.75, .75, .07, q) }), { music: 1, sound: hit() }),
    shot('no', beat(2, 4), q => NO({ light: 'red', haze: .2, eye: [0, .05, 2.5 - q * .22], aim: [0, .5, 0], near: 1.5, people: me(-.06, 1.3, .06, q) }), { music: { energy: 1, chord: 5 }, sound: hit() }),
    shot('not yet', beat(4, 6), q => YET({ light: 'noon', eye: [2.7 - q * .3, .06, 1.6], aim: [.1, .62, 0], near: 1.05, people: me(1.25, .85, -.07, q) }), { music: { energy: 2, chord: 3 }, sound: hit() }),
    shot('who', beat(6, 7), q => WHO({ light: 'black', eye: [-.9, .05, 2.1 - q * .2], aim: [.05, .6, 0], near: 1.15, people: me(-.3, 1.1, .07, q) }), { music: { energy: 2, chord: 4 }, sound: hit(.8) }),
    shot('later', beat(7, 8), q => LATER({ light: 'pink', eye: [-1.75 + q * .3, .06, 2.0], aim: [.05, .58, 0], near: 1.15, people: me(-.75, .95, .07, q) }), { music: { energy: 2, chord: 4 }, sound: hit(.8) }),
    shot('no and no', beat(8, 11), q => NO({ light: 'gold', rows: 60, every: .9, haze: .22, eye: [-1.9 + q * .5, .9 + q * .75, 2.6 - q * .3], aim: [.4, .2, -2.4], near: 1.45, people: me(-.3, .75, .06, q) }), { music: { energy: 3, chord: [5, 6] }, sound: [...hit(1), ...[.5, .75, 1, 1.125, 1.25, 1.375].map((t, i) => ['knock', t, { of: 'stone', size: 1, pitch: .5, far: .1 + i * .12, gain: 1.7 - i * .12 }])] }),
    // First only its feet, and the three letters that are going to fall. Then all of it.
    shot('at its feet', beat(11, 13), q => LONG({ light: DAWN, haze: .12, rays: .12, eye: [-3.5 + q * .15, .05, 1.35], aim: [-1.95, .62, 0], near: 1.05, people: me(-2.3, .62, .07, q) }), { music: { energy: 0, volume: .5 }, sound: [...hit(1, .3), ...walk(2)] }),
    shot('permission', beat(13, 15), q => LONG({ light: DAWN, haze: .12, rays: .12, eye: [0, .07, 3.9 - q * .15], aim: [0, .72, 0], near: 1.5, people: [[.87 + q * .13, 1.55 - q * .3, 4 + q]] }) + lead(q, 'Stop asking for', '#fff', .1), { music: { energy: 0, volume: .5 }, sound: walk(2) }),
    shot('it breaks', beat(15, 20), q => breaks(q) + lead(q, 'You have a', '#fff', 1.7), { music: 0, sound: FALL.map((t, i) => ['fall', t + .5, { size: [.7, .8, 1][i], gain: [1.3, 1.45, 1.9][i], pan: -.5 + i * .15 }]) }),
    shot('mission', beat(20, 21), q => MISSION({ light: 'pink', eye: [1.75 - q * .3, .06, 2.35], aim: [-.02, .6, 0], near: 1.02, people: me(.75, 1.05, -.08, q) }), { thump: true, music: { energy: 4, chord: 0 } }),
    shot('mission 2', beat(21, 22), q => MISSION({ light: 'black', eye: [-2.3 + q * .4, .1, 2.5], aim: [0, .5, 0], near: 1.4, people: me(-.6, 1, .08, q) }), { music: { energy: 4, chord: 0 } }),
    shot('mission 3', beat(22, 23), q => MISSION({ light: 'red', haze: .2, eye: [0, .05, 4.4 - q * .5], aim: [0, .6, 0], near: 1.5, people: me(-.02, 2.2, .06, q) }), { music: { energy: 4, chord: 0 } }),
    shot('mission 4', beat(23, 24), q => MISSION({ light: 'gold', rows: 40, every: .9, haze: .22, eye: [-1.6 + q * .5, 1.3 + q * .5, 3.5 - q * .3], aim: [.3, .2, -1.6], near: 1.45, people: me(-.5, .8, .08, q) }), { music: { energy: 4, chord: 0 } }),
    shot('start', beat(24, 26), q => START({ light: 'gold', letters: rise(q), dust: up(q), eye: [-1.7 + q * .2, .07, 2.2], aim: [.05, .52, 0], near: 1.25, people: me(-.7, 1.1, .08, q) }), { thump: true, music: { energy: 4, chord: 5 }, sound: [['fall', .2, { size: .35, gain: .7 }]] }),
    shot('build', beat(26, 28), q => BUILD({ light: 'pink', letters: rise(q), dust: up(q), eye: [1.15 - q * .2, .07, 2.3], aim: [0, .52, 0], near: 1.25, people: me(.45, 1.1, -.08, q) }), { thump: true, music: { energy: 4, chord: 3 }, sound: [['fall', .2, { size: .35, gain: .7 }]] }),
    shot('ship', beat(28, 30), q => SHIP({ light: 'blue', letters: rise(q), dust: up(q), eye: [-1.4 + q * .2, .07, 2.0], aim: [0, .52, 0], near: 1.25, people: me(-.5, 1.1, .08, q) }), { thump: true, music: { energy: 4, chord: 4 }, sound: [['fall', .2, { size: .35, gain: .7 }]] }),
    shot('now', beat(30, 32), q => NOW_({ light: 'red', haze: .2, letters: rise(q), eye: [0, .05, 2.5 - q * .25], aim: [0, .52, 0], near: 1.4, people: me(-.02, 1.3, .05, q) }), { thump: true, music: { energy: 4, chord: 6, stop: .25 }, sound: [['fall', .2, { size: .35, gain: .7 }]] }),
    shot('end', beat(32, 41), q => PLAIN({ light: { ...SUNS.red, sun: [0, .19, -1], disc: .17 }, haze: .25, eye: [0, .09, 1.6], aim: [0, .30, 0], near: 1.7, people: [[0, .95 - q * .07, 3 + q]] }) + word(W / 2, 215, 150, 'Universal Motion', '#fff', 'middle', `opacity="${go(q, .3, .3)}"`) + word(W / 2, 306, 50, 'github.com/tanayvasishtha/universal-motion-skill', '#fff', 'middle', `opacity="${go(q, .9, .3)}"`), { music: { energy: 1, chord: 0, volume: [.8, 0, 4] }, sound: walk(6, .2, .62) }),
  ],
});
