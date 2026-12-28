// Upnight tells you which nights are worth staying up for. The question is asked in silence, and the answer is the first beat. Everything outdoors is engraved. Not a real product.
size('wide'); tempo(124);
const PRESS = 5 * 60 / 124, PINE = '#10261f', ROSE = '#ff8fb1', GOLD = '#ffd34d', MILK = '#fff6e3', LEAF = '#2f7d5b', BEAT = 60 / 124;
/** The valley at night. \`up\` is how high the moon stands at the start and at the end. Three flat, bright colours: the lines do the rest. */
const valley = (low, high, time) => painted(`vec3 scene(vec2 p, float t) {
  vec2 m = vec2(.42, mix(${low.toFixed(2)}, ${high.toFixed(2)}, smoothstep(0., ${time.toFixed(2)}, t))); float d = length(p - m);
  vec3 c = vec3(1., .56, .69) * (.42 + .62 * exp(-d * 1.9) + .05 * sin(p.x * 7. + p.y * 9. + t * .5)); if (d < .16) c = vec3(1., .9, .5);
  for (int i = 0; i < 4; i++) { float n = float(i), x = p.x + t * .012 * (n + 1.), h = .03 - n * .135 + .075 * sin(x * (2.3 + n * .7) + n * 2.1) + .028 * sin(x * 6.1 + n * 4.), s = .075 * (2.3 + n * .7) * cos(x * (2.3 + n * .7) + n * 2.1) + .17 * cos(x * 6.1 + n * 4.);
    if (p.y < h) c = (i == 2 ? vec3(.62, 1., .74) : vec3(1., .97, .88)) * clamp(1.02 - (h - p.y) * 3.4 - .9 * s * clamp((p.x - m.x) * 3., -1., 1.) - .1 * n, .1, 1.); }
  return c; }`, { look: 'none', print: 'lines', ramp: [PINE, PINE, PINE, MILK, MILK], cut: .36, size: 12, bend: 4.5, lean: 6, zoom: q => 1 + q * .018 });
const moon = (r = 100) => dot(0, 0, r, GOLD) + dot(-r * .28, -r * .2, r * .17, '#f2b92e') + dot(r * .3, r * .1, r * .24, '#f2b92e') + dot(-r * .1, r * .45, r * .12, '#f2b92e');
/** A star falls on every other beat, and it is played. */
const FALLS = [[.5, 420, 90], [2.5, 1010, 60], [4.5, 640, 40]].map(([b, x, y]) => [b * BEAT, x, y]);
const falling = q => FALLS.map(([t, x, y]) => { const p = go(q, t, .5, ease.out), f = go(q, t + .22, .5); return p && f < 1 ? `<path d="M${x + 420 * mix(0, 1, f)} ${y + 200 * f}L${x + 420 * p} ${y + 200 * p}" stroke="${PINE}" stroke-width="34" stroke-linecap="round"/><path d="M${x + 420 * f} ${y + 200 * f}L${x + 420 * p} ${y + 200 * p}" stroke="${GOLD}" stroke-width="18" stroke-linecap="round"/>` : ''; }).join('');
/** Tonight's number, and the button. It goes on behind the tunnel, so it is a function of its own. */
const number = q => bg(PINE) + at(430, 540, moon(), { k: 2.3 + .02 * q }) + show.count(94, { x: 1290, y: 640, size: 460, c: MILK, from: .1, time: .8 })(q) + word(1290, 236, 76, 'Tonight', ROSE) + at(1290, 830, box(-210, -62, 420, 124, GOLD, 62) + word(0, 20, 54, 'Wake me', PINE), { k: 1 - .07 * Math.max(0, 1 - Math.abs(q - PRESS) / .12) }) + ui.click([1760, 1010], [1330, 850], { start: PRESS - .7, time: .7, c: ROSE })(q);
const BLOCKS = [PINE, ROSE, GOLD, MILK];

film({
  font: 'G, sans-serif', fonts: [['G', '../filegizmo/space-grotesk-latin-700-normal.woff2', '700']],
  tune: { style: 'house', bpm: 124, root: 185, mood: 'bright' },
  shots: [
    // Asked in silence. Only the keys.
    shot('the question', beat(0, 4), q => bg(MILK) + at(1500, 330, moon(), { k: 1.5 + q * .03 }) + word(140, 590, 250, 'Stay up', PINE, 'start') + (q > BEAT ? word(140, 860, 250, 'tonight', PINE, 'start') : '') + (q > 2 * BEAT ? word(140 + wide('tonight', 250), 860, 250, '?', '#e8517f', 'start') : ''), { music: 0, sound: [['thock', 0, .8], ['thock', BEAT, .8], ['thock', 2 * BEAT, { gain: 1, big: 1 }]] }),
    // The first beat is the whole valley.
    shot('the valley', beat(4, 12), q => valley(.1, .24, 3.8)(q) + say.card(['We watch the sky.', 'You get the good nights.'], { on: PINE, c: MILK, from: 1, gap: .95 })(q), { enter: 'blocks', enterColour: BLOCKS, thump: true, music: { energy: 3, chord: [0, 3] } }),
    // The floor goes away, so the number can be read.
    shot('the number', beat(12, 18), number, { enter: 'blocks', enterColour: BLOCKS, music: { energy: 1, chord: 5, muffle: 2600 }, sound: [['notch', .1, { run: 6, time: .6 }], ['switch', PRESS]] }),
    // The button opens, once on every beat.
    shot('it opens', beat(18, 22), q => number(6 * BEAT + q) + form.nest('M-62-62H62A62 62 0 0 1 62 62H-62A62 62 0 0 1-62-62z', [GOLD, ROSE, MILK, LEAF, PINE], { x: 1290, y: 830, every: BEAT / 2, first: 1, speed: 2.5, turn: 34 })(q), { music: { energy: 2, chord: 1, bend: [0, 5, 1.9], stop: .16 } }),
    shot('the good night', beat(22, 29), q => valley(.24, .27, 3)(q) + falling(q) + say.card('Worth it.', { on: PINE, c: MILK, size: 170, from: 2 * BEAT })(q), { enter: 'blocks', enterColour: BLOCKS, thump: true, music: { energy: 4, chord: [3, 0] }, sound: FALLS.map(([t], i) => ['box', t, { note: [[9, 7, 5], [11, 9, 7], [12, 11, 9]][i], gap: .07 }]) }),
    shot('the end', 105, say.end({ name: 'Upnight', line: 'Sleep through the rest.', address: 'upnight.example', thing: () => moon(140), from: [1360, 250, 1.1], ground: () => bg(PINE), glow: GOLD, c: MILK }), { enter: 'fade', music: { energy: 1, chord: 0 }, sound: [['glow', 0, .6]] }),
  ],
});
