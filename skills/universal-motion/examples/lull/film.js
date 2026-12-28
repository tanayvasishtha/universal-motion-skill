size('wide'); tempo(76);
const CREAM = '#fff1da', B = onbeat, LAND = n => onbeat(n) - .32, ON = beat(0, 3) / 30, YAWN = beat(0, 13) / 30;   // the light comes on at beat 3, and yawns at beat 13

// How bright the lamp is, by the second of the film, so it never starts again in a new shot. It tries twice, and then it catches.
const flick = (t, when) => t < when ? 0 : .5 * Math.exp(-(t - when) * 13) * (.7 + .3 * Math.sin(t * 90));
const bright = t => flick(t, B(1)) + flick(t, B(2)) + go(t, ON, .55, ease.out) * mix(1, .3, go(t, YAWN, B(4), ease.both));

// What stands on the table: a book left open on another one, and that is all. The room, the wood, the moon and the light come from lamplit.
const evening = lamplit({ shape: 'min(pages(p), covers(p))', more: `
  vec3 inBook(vec3 p) { p -= vec3(-.42, .148, .42); p.xz = rot(.22) * p.xz; return p; }
  float leaf(float x) { x = abs(x); return .052 * (1. - exp(-x * 16.)) * (1. - x * .95); }
  float pages(vec3 p) { p = inBook(p); float h = .016 + leaf(p.x); vec3 q = vec3(p.x, p.y - h * .5, p.z); return slab(q, vec3(.47, h * .5 + .004, .325), .006) * .7; }
  float covers(vec3 p) { vec3 q = inBook(p) + vec3(0., .006, 0.); float a = slab(q, vec3(.49, .007, .342), .005); vec3 b = p - vec3(-.40, .068, .40); b.xz = rot(-.06) * b.xz; return min(a, slab(b, vec3(.40, .062, .30), .014)); }`, skin: `
      if (pages(q) < .002) { vec3 b = inBook(q); c = vec3(.80, .74, .62); float x = abs(b.x), row = b.z * 34., inside = step(.055, x) * step(x, .415) * step(abs(b.z), .265); float ends = h2(vec2(floor(row), sign(b.x) * 3.)), last = step(x, ends > .8 ? .22 : .415); float ink = smoothstep(.16, .10, abs(fract(row) - .5)) * step(.30, noise(vec2(b.x * 95., floor(row) * 7.))) * inside * last; c *= 1. - .72 * ink * step(.5, n.y); c *= mix(.42, 1., smoothstep(0., .05, x)); if (n.y < .5) c *= .72 + .2 * step(.5, fract(b.y * 260.)); }
      else { c = q.y < .134 ? (abs(q.y - .068) < .046 && (n.z > .5 || n.x > .5) && q.x > -.76 ? vec3(.62, .55, .44) * (.8 + .2 * noise(vec2(q.y * 900., 1.))) : vec3(.045, .10, .115)) : vec3(.30, .075, .055); shine = .12; }` });
const place = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const room = (eye, aim, near) => evening({ on: bright(NOW), eye, aim, near });
const line = (text, y, size, from, out = 99) => say.rise(text, { x: 150 + wide(text, size) / 2, y, size, c: CREAM, from, out });

film({
  font: 'Georgia, serif', tune: { style: 'velvet', bpm: 76, root: 165 },
  shots: [
    // Close, in the dark, with only the moon on the glass. It tries, and tries again.
    shot('dark', beat(0, 3), q => room([.35 + q * .02, .80, 2.35], [.62, .86, 0], 3.1), { music: { energy: 1, chord: 5 }, sound: [['click', B(1), .5], ['click', B(2), .65]] }),
    // It catches, and the camera steps back to see what it lights.
    shot('light', beat(3, 11), q => { const k = go(q, 0, B(6), ease.out); return room(place([.41, .80, 2.35], [-.10, .98, 4.3], k), place([.63, .86, 0], [.02, .66, 0], k), mix(3.1, 2.75, k)) + line('It reads with you.', H * .30, 104, LAND(2))(q); }, { music: { energy: 3, chord: [0, 3] }, sound: [['switch', 0, .8], ['piano', 0, { note: 7 }]] }),
    // Down to the page. The words go, and so does the light.
    shot('yawn', beat(11, 19), q => { const k = go(q, 0, B(8), ease.both); return room(place([-.72, .92, 2.25], [-.62, 1.02, 2.5], k), place([-.02, .38, .1], [.04, .44, .1], k), 2.2) + line('You yawn.', H * .22, 104, LAND(1.5))(q) + line('It dims.', H * .22 + 122, 104, LAND(4))(q); }, { music: { energy: 2, chord: [5, 4] } }),
    shot('end', beat(19, 29), q => room([-.10, .95 + q * .006, 4.55 - q * .035], [-.06, .72, 0], 2.75) + line('Lull', H * .46, 250, LAND(2))(q) + word(156, H * .57, 46, 'The lamp that knows you are tired.', CREAM, 'start', `opacity="${.85 * go(q, LAND(4), .6)}"`), { music: { energy: 2, chord: 0 }, sound: [['piano', B(2), { note: 2, gain: .55 }], ['piano', B(4), { note: 4, gain: .5 }], ['piano', B(5.5), { note: 8, gain: .45 }]] }),
  ],
});
