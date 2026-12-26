// An aesthetic film: light, one surface, quiet words. Guide: references/aesthetic.md, and examples/morning for finished scenes.
size('tall'); tempo(76);
const C = W / 2, CREAM = '#fff6e6';
// Warm light with film grain. Shadows lean violet, bright parts roll off, the corners darken a little.
const FINISH = `vec3 finish(vec3 k, vec2 p, float t) { k *= 1. - .22 * dot(p * .7, p * .7); k = 1. - exp(-k * 1.25 - k * k * .9); return k + (h2(p * 611. + floor(t * 12.) * 3.1) - .5) * .055; }`;
const WALL = `${FINISH} vec3 scene(vec2 p, float t) { float rough = fbm(p * 5.) * .6 + fbm(p * 26.) * .4; vec2 g = vec2(p.x + p.y * .34 + t * .012, p.y - .08); float light = smoothstep(.33, .3, abs(g.x)) * smoothstep(.62, .59, abs(g.y)) * smoothstep(.006, .014, abs(g.x)) * smoothstep(.006, .014, abs(g.y)); return finish(mix(mix(vec3(.4, .33, .36), vec3(.56, .46, .44), rough), vec3(1., .8, .56) * (.86 + .22 * rough), light), p, t); }`;
const HILLS = `${FINISH} vec3 scene(vec2 p, float t) { vec3 k = mix(vec3(1., .72, .5), vec3(.62, .6, .78), smoothstep(-.4, 1., p.y)); k += .5 * vec3(1., .7, .4) * exp(-6. * length(p - vec2(.12, .16))); for (int i = 0; i < 5; i++) { float n = float(i), h = .12 - n * .2 + .12 * fbm(vec2(p.x * (1.4 + n * .3) + n * 7. + t * .01 * n, n)); k = mix(k, mix(vec3(.93, .62, .52), vec3(.2, .16, .28), n / 4.), smoothstep(.006, -.006, p.y - h)); } return finish(k, p, t); }`;
const quiet = (text, size_ = 104, from = .5) => q => { const p = go(q, from, 1.3); return p < .02 ? '' : `<text x="${C}" y="${1660 + (1 - p) * 16}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="${size_}" letter-spacing="${(1 - p) * 9}" fill="${CREAM}" opacity="${p}">${text}</text>`; };
const see = code => q => glsl(code, q, [WHITE, WHITE, WHITE, WHITE]);

film({
  font: 'Georgia, serif', tune: { style: 'calm', bpm: 76 },
  shots: [
    shot('light', beat(0, 4), q => see(WALL)(q) + quiet('A quiet line.')(q), { music: { energy: 2, chord: 0 }, sound: [['birds', .3, .6]] }),
    // One picture melts into the next.
    shot('far away', beat(4, 9), q => (q < .9 ? see(WALL)(q + 3.2) : '') + `<g opacity="${go(q, 0, .9, ease.line)}">${see(HILLS)(q)}</g>` + quiet('And where it leads.', 112, .7)(q), { music: { energy: 2, chord: 5 }, sound: [['wind', 0, .4]] }),
  ],
});
