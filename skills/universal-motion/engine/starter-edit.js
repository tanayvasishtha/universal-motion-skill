// Your film. Open index.html in Chrome to watch it while you edit.
// With real clips:  clips: { dive: { file: 'dive.mp4', from: 2, time: 3 } }  then  footage('dive', { look: 'ink', echo: 5 })
tempo(120);

const SUN = `vec3 scene(vec2 p, float t) { float r = length(p); return vec3(.3 + .5 * exp(-r * 1.6) + smoothstep(.5, .49, r)); }`;
// The same circle, now an eclipse. Matching shapes across a cut is what ties an edit together.
const RING = `vec3 scene(vec2 p, float t) { float r = length(p), a = atan(p.y, p.x); return vec3(smoothstep(.49, .5, r) * exp(-(r - .5) * (3. + sin(a * 9. + t) + sin(a * 5. - t * 2.)))); }`;
const ball = (c, t) => { c.beginPath(); c.arc(-900 + t * 1900, 200 - Math.abs(Math.sin(t * 5)) * 420, 130, 0, TAU); c.fill(); };

film({
  tune: { style: 'drive', bpm: 120, root: 220 },
  shots: [
    shot('sun', beat(0, 2), painted(SUN, { look: 'heat', zoom: q => 1 + q * .15 }), { music: { energy: 2, chord: 0, muffle: [400, 20000, .8] } }),
    shot('leap', beat(2, 4), drawn(ball, { look: 'ink', echo: 6 }), { music: { energy: 3, chord: 5 }, sound: [['whoosh', .35, .6]] }),
    shot('eclipse', beat(4, 6), painted(RING, { look: 'heat' }), { thump: true, music: { energy: 4, chord: 6 }, sound: [['choir', 0, { note: [-1, 1, 3, 6], gap: 0, vowel: 'ah', rise: .2 }]] }),
    shot('end', 60, q => bg(INK) + say.rise('Your name', { y: 600, size: 220, c: WHITE })(q), { music: { energy: 3, chord: 0 } }),
  ],
});
