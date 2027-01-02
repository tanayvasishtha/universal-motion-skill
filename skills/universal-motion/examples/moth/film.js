// A moth, a light, and one circle that never leaves the middle of the picture. Everything here is painted in code.
// The looks (ink, heat, echo) are the same ones you would put on real footage.
tempo(120);
const RED = '#ff4a1c', BONE = '#efebf0', NIGHT = '#0b0a0d';

// A luna moth from above, one half drawn and then mirrored. Flapping squeezes the wings towards the body.
const WINGS = new Path2D('M3-16C28-58 74-92 118-84C108-74 104-58 92-36C82-18 66-6 46 0C68 2 86 16 80 40C76 56 58 60 48 70C40 82 46 104 37 128C25 112 27 88 22 66C14 46 5 26 2 10z');
const FEELER = new Path2D('M2-27C8-44 18-54 34-57M5-34l9 1M8-40l10 1M12-45l10 2M17-50l9 3M23-54l7 4M4-36l-2-7M8-42l-1-8M13-47l1-8M19-52l2-7M26-55l3-6');
const moth = (c, x, y, k, turn, flap) => { c.save(); c.translate(x, y); c.rotate(turn); c.scale(k, k); c.beginPath(); c.ellipse(0, 4, 6.5, 26, 0, 0, TAU); c.ellipse(0, -21, 6, 7, 0, 0, TAU); c.fill(); c.lineWidth = 1.7; c.lineCap = 'round'; for (const side of [-1, 1]) { c.save(); c.scale(side, 1); c.stroke(FEELER); c.transform(flap, (1 - flap) * -.22, 0, 1, 0, 0); c.fill(WINGS); c.restore(); } c.restore(); };
// The end: a flame below the page, and one moth that cannot stay away from it.
const flame = air('dawn', [NIGHT, '#c22a08', '#ff7a2e', '#ffe2b0']);
const visitor = q => { const a = q * 1.7 - 1.2, x = W / 2 + Math.cos(a) * 640, y = 880 + Math.sin(a * 2) * 70, turn = Math.atan2(Math.cos(a * 2) * 180, -Math.sin(a) * 640) * 180 / Math.PI + 90, f = .25 + .75 * Math.abs(Math.cos(q * 17)), wing = 'M3-16C28-58 74-92 118-84C108-74 104-58 92-36C82-18 66-6 46 0C68 2 86 16 80 40C76 56 58 60 48 70C40 82 46 104 37 128C25 112 27 88 22 66C14 46 5 26 2 10z'; return at(x, y, `<g transform="scale(${f} 1)">${path(wing, '#140506')}<g transform="scale(-1 1)">${path(wing, '#140506')}</g></g><ellipse cy="2" rx="7" ry="28" fill="#140506"/>`, { k: .62, turn }); };
const beatOf = (t, speed) => .16 + .84 * (.5 + .5 * Math.cos(t * speed));

const flying = (c, t) => { const x = u => -1150 + u * 2100, y = u => 250 - Math.sin(u * 3.6 + .3) * 330 + u * 60; moth(c, x(t), y(t), 2.3 + t * 1.3, Math.atan2(y(t + .02) - y(t), x(t + .02) - x(t)) + Math.PI / 2, beatOf(t, 21)); };
const crossing = (c, t) => moth(c, 520 - t * 980, 250 - t * 480 - Math.sin(t * 7) * 40, 1.5 + t * .9, -1.0 + Math.sin(t * 7) * .16, beatOf(t, 24));
const mothCloud = (c, t) => { for (let i = 0; i < 26; i++) { const far = .42 + 1.25 * rnd(i + 4), a = i * 2.4 + t * (1.2 + rnd(i) * .9) , k = .55 + 1.7 * rnd(i + 9) * far, x = Math.cos(a) * far * 660, y = Math.sin(a) * far * 420; moth(c, x, y, k, Math.atan2(Math.cos(a) * 420, -Math.sin(a) * 660) + Math.PI / 2, beatOf(t + i, 23)); } };

// The mark on the wing is an eye too.
const wing = `
  vec3 scene(vec2 p, float t) { vec2 q = p; float r = length(q * vec2(1., 1.08)), th = atan(q.y, q.x), w = fbm(vec2(th * 6., r * 4.)); vec2 root = vec2(-2.6, -1.5); float a = atan(p.y - root.y, p.x - root.x), scales = noise(vec2(a * 210., length(p - root) * 26.)); float k = .52 + .3 * scales + .28 * sin(length(p - root) * 7. + w) * .5; k -= .7 * exp(-abs(sin(a * 17.)) * 14.) * smoothstep(.55, .9, r);
    k = mix(k, .05, fill(r - .66 - .03 * w, .03)); k = mix(k, .95 + .1 * scales, fill(r - .57 - .02 * w, .02)); k = mix(k, .42 + .3 * scales, fill(r - .43 - .03 * w, .02)); k = mix(k, .0, fill(r - .27, .02)); k += .9 * fill(length(q - vec2(-.08, .11)) - .055, .02); return vec3(k); }`;

film({
  tune: { style: 'drive', bpm: 120, root: 220 },
  shots: [
    shot('it wakes', beat(0, 2), painted(sight.eye('smoothstep(.12, .42, t)', '.2 - .05 * smoothstep(.4, .8, t)'), { zoom: q => 1 + q * .1, keep: true }), { music: { energy: 1, chord: 0, muffle: [500, 9000] }, sound: [['wings', .3, { time: .5, gain: .7 }]] }),
    shot('it sees', beat(2, 3), painted(sight.eye('1.', '.3 - .2 * smoothstep(.05, .3, t)'), { zoom: q => 1.45 + q * .5, keep: true }), { music: { energy: 2, chord: 0 } }),
    shot('sun', beat(3, 5), painted(sight.sunset(), { look: 'heat', zoom: q => 1 + q * .14, grain: .3 }), { music: { energy: 3, chord: 5 } }),
    shot('first flight', beat(5, 7), drawn(flying, { echo: 6, gap: .06 }), { music: { energy: 3, chord: 2 }, sound: [['wings', 0, 1], ['whoosh', .3, .5]] }),
    shot('moon', beat(7, 9), drawn(crossing, { under: sight.moon(), look: 'night', zoom: q => 1 + q * .12 }), { music: { energy: 2, chord: 0, muffle: 5000 }, sound: [['wings', .1, .6], ['bell', .1, { note: 7 }]] }),
    shot('wing', beat(9, 10), painted(wing, { look: 'heat', zoom: q => 1.25 - q * .4, turn: q => q * 10, grain: .3 }), { music: { energy: 3, chord: 5 } }),
    shot('eye again', beat(10, 11), painted(sight.eye('1.', '.12 + .16 * smoothstep(.1, .4, t)'), { zoom: q => 1.12 + q * .3, look: 'heat' }), { music: { energy: 3, chord: 6 } }),
    shot('all of them', beat(11, 14), drawn(mothCloud, { echo: 5, gap: .04, zoom: q => 1 + q * .16 }), { music: { energy: 4, chord: [3, 4] }, sound: [['wings', 0, 1.6], ['whoosh', .2, .6], ['whoosh', .9, .6]] }),
    shot('they land', beat(14, 16), painted(sight.ripple(), { cut: .5, hard: .6 }), { music: 0, sound: [['wind', 0, .6], ['bell', .1, { note: 7, gain: .8 }], ['bell', .6, { note: 4, gain: .6 }]] }),
    shot('eclipse', beat(16, 19), painted(sight.eclipse(), { look: 'heat', zoom: q => 1 + q * .06 }), { thump: true, music: { energy: 3, chord: 5 }, sound: [['choir', 0, { note: [-2, 0, 2, 5], gap: 0, vowel: 'ah', rise: .2, gain: 1.2 }]] }),
    shot('make it move', beat(19, 21), q => bg(BONE) + say.rise('Make it move.', { y: 610, size: 230, c: NIGHT, gap: .1 })(q), { thump: true, music: { energy: 4, chord: 6 } }),
    shot('end', 84, q => flame(q) + say.lit('Universal Motion', { x: W / 2, y: 470, size: 200, c: '#fff3e2', dim: '#b0644a', glow: RED, from: -.1 })(q) + at(960, 590, word(0, 0, 56, 'An open source video skill for Claude Code', BONE), { fade: go(q, .5, .5) }) + at(960, 690, word(0, 0, 54, 'github.com/tanayvasishtha/universal-motion-skill', '#ffb08a'), { fade: go(q, .8, .5) }) + visitor(q), { music: { energy: 3, chord: 0 } }),
  ],
});
