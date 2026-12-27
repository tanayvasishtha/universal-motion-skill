// A manifesto edit: one belief, one machine and one word at a time, then the drums turn the pages. Change all of it.
size('wide'); tempo(150);                                   // one beat is 12 frames
const INKS = ['#050506', '#1b1b1e', '#66656a', '#c4c3c7', '#f6f5f2'];
const film_ = code => q => painted(code, { ramp: INKS, cut: .46, hard: 1, grain: .2 })(q);
// Three things to build with. Draw your own: what is this belief made of?
const GEAR = film_(studio({ shape: 'max(abs(length((p.xy)) - .5) - .2 - .05 * smoothstep(-.3, .3, sin(atan(p.y, p.x) * 12. + t * 4.)), abs(p.z) - .14) - .015', colour: 'vec3(.7)', light: '3.', side: '.8', eye: 'vec3(1.4, .5, 4.4)' }));
const STACK = film_(studio({ shape: 'length(max(abs(vec3(p.x, p.y + .6 - .3 * clamp(floor(p.y / .3 + 2.5), 0., 4.), p.z)) - vec3(.62, .1, .62), 0.)) - .02', colour: 'vec3(.7)', light: '2.6', eye: 'vec3(sin(t * .6 + .6) * 4.6, 1.1, cos(t * .6 + .6) * 4.6)' }));
const DAWN = film_(sight.sunset());
const ALL = [GEAR, STACK, DAWN];
const named = (draw, text) => q => at(W / 2, H / 2, `<g transform="translate(${-W / 2} ${-H / 2})">${draw(q)}</g>`, { k: 1.02 + .05 * hear.hit('kick', 7) }) + word(W / 2, H - 80, 66, text, '#fff');

film({
  tune: { style: 'rush', bpm: 150, root: 196, mood: 'dark' },
  shots: [
    shot('one', beat(0, 8), named(GEAR, 'MAKE'), { music: { energy: 1, volume: 1.3 }, sound: [['stomp', 0, .7], ['stomp', .8, .7], ['stomp', 1.6, .7], ['stomp', 2.4, .7]] }),
    shot('two', beat(8, 13), named(STACK, 'STACK'), { music: { energy: 2, chord: 5, bend: [0, 4], stop: .15 }, sound: [0, .4, .8, 1.2].map(t => ['kick', t, .8]) }),
    shot('breath', beat(13, 19), DAWN, { music: 0, sound: [['piano', .2, { note: 7, soft: .9 }], ['piano', 1.2, { note: 4, soft: .9 }]] }),
    shot('drop', beat(19, 27), q => { const n = hear.count('kick') - 1; return at(W / 2, H / 2, `<g transform="translate(${-W / 2} ${-H / 2})">${ALL[Math.max(0, n) % 3](1 + hear.since('kick'))}</g>`, { k: 1.06 + .16 * hear.hit('kick', 9) }) + (n % 4 > 1 ? word(W / 2, H / 2 + 130, fit('YOUR WORD', 380, W * .86), 'YOUR WORD', '#fff') : ''); }, { thump: true, loose: true, music: { energy: 4, chord: [0, 5], stop: .2 } }),
    shot('name', beat(27, 36), q => bg('#050506') + dot(W / 2, H + 1180, 1500, '#ff4a1c') + dot(W / 2, H + 1200, 1505, '#050506') + say.rise('Your name', { size: 200, c: '#fff' })(q), { thump: true, music: { style: 'neon', energy: 2, chord: [5, 0] } }),
  ],
});
