// A launch reveal. The object is one line of GLSL: change `shape` first, then light it.
// Shots: an edge, a detail, all of it, it comes alive, the name. Guide: references/launch.md.
tempo(116);
const COLOURS = ['#3a4052', '#ff6a2b', '#5a3dff', '#ffffff'], C = W / 2;
// A phone-shaped slab with a glowing face. a is the first colour above, b the second, c the third.
const THING = { shape: 'slab(p, vec3(.42, .72, .045), .04)', colour: 'a', shine: '.9' }, FACE = 'step(.03, p.z) * step(abs(p.x), .37) * step(abs(p.y), .67)';
// Two colours drifting into each other behind the glass.
const SCREEN = `(mix(b, c, smoothstep(.3, .7, fbm(p.xy * 1.6 + vec2(t * .25, -t * .15)))) * 1.5 + .25 * d * pow(noise(p.xy * 2. - t * .3), 3.)) * ${FACE}`;
const show3d = o => { const code = studio({ ...THING, ...o }); return q => glsl(code, q, COLOURS); };
const fade = (text, y, size, from, c = WHITE) => q => at(C, y, word(0, 0, fit(text, size, W * .86), text, c), { fade: go(q, from, .6) });

film({
  tune: { style: 'neon', bpm: 116 },
  shots: [
    shot('an edge', beat(0, 4), show3d({ side: '4.2 - t * .7', light: 'smoothstep(0., .5, t)', eye: 'vec3(-1.2, .7, 1.5)', look: 'vec3(-.2, .4, 0.)' }), { music: { energy: 1, muffle: [260, 900] } }),
    shot('all of it', beat(4, 8), q => show3d({ side: '1.6 + t * .6', near: 3.1, look: 'vec3(0., .2, 0.)', eye: 'vec3(sin(t * .25 - .6) * 4.8, .3, cos(t * .25 - .6) * 4.8)' })(q) + fade('Four words, no more.', 170, 110, .3)(q), { music: { energy: 1, chord: 4, muffle: 700, volume: [1, .3] } }),
    shot('alive', beat(8, 14), show3d({ side: '2.6', light: '.35', glow: `${SCREEN} * smoothstep(.45, .6, t)`, spill: 'mix(b, c, .4) * .7 * smoothstep(.45, .6, t)', near: 3.3, eye: 'mix(vec3(.5, .5, 1.7), vec3(1.5, .2, 4.2), 1. - pow(1. - smoothstep(.35, 2., t), 2.2))' }), { blur: 1.2, music: { energy: 2, chord: 5, volume: [0, 1, .7], muffle: [200, 20000, 1.7] }, sound: [['switch', .43], ['hit', .48, .6], ['glow', .48, { note: [0, 2, 4, 7], gain: 1.4 }]] }),
    shot('name', 100, q => show3d({ side: '2.6', light: '.3', glow: SCREEN, spill: 'mix(b, c, .4) * .6', near: 3, eye: 'vec3(1.6, .5, 5.6)', look: 'vec3(0., .62, 0.)' })(q) + fade('Name', 330, 300, .1)(q) + fade('One true sentence. example.com', 440, 60, .5)(q), { thump: true, music: { energy: 3, chord: 2 } }),
  ],
});
