// A moth, a light, and one circle that never leaves the middle of the picture. Everything here is painted in code.
// The looks (ink, heat, echo) are the same ones you would put on real footage.
tempo(120);
const RED = '#ff4a1c', BONE = '#efebf0', NIGHT = '#0b0a0d';

const NOISE = `
  float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }
  float fbm(vec2 p) { float s = 0., k = .5; for (int i = 0; i < 5; i++) { s += k * n2(p); p = p * 2.03 + 7.1; k *= .5; } return s; }
  float fill(float d, float soft) { return smoothstep(soft, -soft, d); }`;

// An eye. OPEN and WIDE are how far it is open and how big the pupil is, in terms of t.
const eye = (open, wide) => NOISE + `
  vec3 scene(vec2 p, float t) { float O = ${open}, P = ${wide}; vec2 q = p * vec2(.72, 1.); float arch = 1. - q.x * q.x / 1.05; float up = .66 * O * pow(max(arch, 0.), .8) - .03, low = -.5 * O * pow(max(arch, 0.), 1.1) - .03; float in_ = min(up - p.y, p.y - low);
    float skin = .74 + .28 * fbm(p * vec2(2.2, 6.)) - .5 * exp(-abs(p.y - up - .16) * 16.) * step(up, p.y) - .55 * smoothstep(.5, 1.7, length(p - vec2(.1, -.1))); skin -= .22 * (fbm(p * 26.) - .5);
    // Lashes grow out of the lid and lean away from the middle.
    float lash = 0.; for (int i = 0; i < 46; i++) { float n = float(i), x = (n / 45. - .5) * 1.9 + (h2(vec2(n, 3.)) - .5) * .05, r = 1. - x * x * .5184 / 1.05; float y = .66 * O * pow(max(r, 0.), .8) - .03; vec2 a = vec2(x, y), dir = normalize(vec2(x * .8, 1.)) * (.16 + .16 * h2(vec2(n, 9.))) * mix(.35, 1., O) * vec2(1., mix(-1., 1., O)); vec2 pa = p - a; float k = clamp(dot(pa, dir) / dot(dir, dir), 0., 1.); lash = max(lash, fill(length(pa - dir * k - vec2(x * .09 * k * k, 0.)) - .013 * (1. - k), .006)); }
    float r = length(p), th = atan(p.y, p.x), fibre = fbm(vec2(th * 9. + 3. * sin(th), r * 3.)) * .7 + .5 * n2(vec2(th * 34., r * 5.)); vec3 white = vec3(.9 - .25 * smoothstep(.45, 1.2, r)) - .35 * smoothstep(.0, -.16, p.y - up + .14) * vec3(1.);
    vec3 iris = vec3(1., .2, .07) * (.35 + 1.05 * fibre) + vec3(.9, .42, .1) * exp(-abs(r - P - .05) * 16.) * fibre; iris *= 1. - .9 * smoothstep(.4, .5, r); iris *= .55 + .45 * smoothstep(.4, -.3, p.y - .1);
    vec3 ball = mix(white, iris, fill(r - .485, .012)); ball = mix(ball, vec3(.0), fill(r - P, .012)); ball += fill(length(p - vec2(-.16, .19)) - .055, .012) + .5 * fill(length(p - vec2(.17, -.2)) - .025, .012);
    vec3 k = mix(vec3(skin), ball, smoothstep(0., .02, in_)); k *= 1. - .75 * exp(-abs(in_) * 34.) * step(abs(p.x), 1.42); return mix(k, vec3(0.), lash); }`;

// A luna moth from above, one half drawn and then mirrored. Flapping squeezes the wings towards the body.
const WINGS = new Path2D('M3-16C28-58 74-92 118-84C108-74 104-58 92-36C82-18 66-6 46 0C68 2 86 16 80 40C76 56 58 60 48 70C40 82 46 104 37 128C25 112 27 88 22 66C14 46 5 26 2 10z');
const FEELER = new Path2D('M2-27C8-44 18-54 34-57M5-34l9 1M8-40l10 1M12-45l10 2M17-50l9 3M23-54l7 4M4-36l-2-7M8-42l-1-8M13-47l1-8M19-52l2-7M26-55l3-6');
const moth = (c, x, y, k, turn, flap) => { c.save(); c.translate(x, y); c.rotate(turn); c.scale(k, k); c.beginPath(); c.ellipse(0, 4, 6.5, 26, 0, 0, TAU); c.ellipse(0, -21, 6, 7, 0, 0, TAU); c.fill(); c.lineWidth = 1.7; c.lineCap = 'round'; for (const side of [-1, 1]) { c.save(); c.scale(side, 1); c.stroke(FEELER); c.transform(flap, (1 - flap) * -.22, 0, 1, 0, 0); c.fill(WINGS); c.restore(); } c.restore(); };
const beatOf = (t, speed) => .16 + .84 * (.5 + .5 * Math.cos(t * speed));

const flying = (c, t) => { const x = u => -1150 + u * 2100, y = u => 250 - Math.sin(u * 3.6 + .3) * 330 + u * 60; moth(c, x(t), y(t), 2.3 + t * 1.3, Math.atan2(y(t + .02) - y(t), x(t + .02) - x(t)) + Math.PI / 2, beatOf(t, 21)); };
const moon = NOISE + `
  vec3 scene(vec2 p, float t) { float r = length(p), seas = smoothstep(.42, .62, fbm(p * 2.6 + 3.)), k = .92 - .42 * seas - .12 * fbm(p * 14.); k *= .62 + .38 * sqrt(max(0., 1. - r * r / .5)); return vec3(k * fill(r - .66, .008) + .3 * exp(-max(r - .66, 0.) * 3.) * step(.66, r)); }`;
const crossing = (c, t) => moth(c, 520 - t * 980, 250 - t * 480 - Math.sin(t * 7) * 40, 1.5 + t * .9, -1.0 + Math.sin(t * 7) * .16, beatOf(t, 24));
const swarm = (c, t) => { for (let i = 0; i < 26; i++) { const far = .42 + 1.25 * rnd(i + 4), a = i * 2.4 + t * (1.2 + rnd(i) * .9) , k = .55 + 1.7 * rnd(i + 9) * far, x = Math.cos(a) * far * 660, y = Math.sin(a) * far * 420; moth(c, x, y, k, Math.atan2(Math.cos(a) * 420, -Math.sin(a) * 660) + Math.PI / 2, beatOf(t + i, 23)); } };

const sun = NOISE + `
  vec3 scene(vec2 p, float t) { float r = length(p), k = .30 + .28 * smoothstep(1.2, -.4, p.y) + .55 * exp(-r * 1.6); k = mix(k, 1.05, fill(r - .5, .008)); float bands = 0.;
    if (p.y < -.16) { float z = .16 / (-p.y - .12), w = fbm(vec2(p.x * z * 3.4, z * 9. - t * 2.2)); float glint = smoothstep(.42, .7, w + .32 * exp(-p.x * p.x * (2.4 + z * 2.)) - .1); k = .1 + .95 * glint * exp(-abs(p.x) * 1.1); }
    float far = -.16 + .06 * fbm(vec2(p.x * 2.4, 2.)) * smoothstep(.3, 1.5, abs(p.x)) * 2.; if (p.y < far && p.y > -.17) k = .02; return vec3(k); }`;

// The mark on the wing is an eye too.
const wing = NOISE + `
  vec3 scene(vec2 p, float t) { vec2 q = p; float r = length(q * vec2(1., 1.08)), th = atan(q.y, q.x), w = fbm(vec2(th * 6., r * 4.)); vec2 root = vec2(-2.6, -1.5); float a = atan(p.y - root.y, p.x - root.x), scales = n2(vec2(a * 210., length(p - root) * 26.)); float k = .52 + .3 * scales + .28 * sin(length(p - root) * 7. + w) * .5; k -= .7 * exp(-abs(sin(a * 17.)) * 14.) * smoothstep(.55, .9, r);
    k = mix(k, .05, fill(r - .66 - .03 * w, .03)); k = mix(k, .95 + .1 * scales, fill(r - .57 - .02 * w, .02)); k = mix(k, .42 + .3 * scales, fill(r - .43 - .03 * w, .02)); k = mix(k, .0, fill(r - .27, .02)); k += .9 * fill(length(q - vec2(-.08, .11)) - .055, .02); return vec3(k); }`;

const ripple = NOISE + `
  vec3 scene(vec2 p, float t) { p.y *= 1.5; float r = length(p) + .05 * (fbm(p * 3. + t) - .5), k = .1; for (int i = 0; i < 4; i++) { float n = float(i), e = t * 1.35 + .14 - n * .2; if (e > 0.) k += 1.1 * exp(-abs(r - e) * (22. - n * 2.)) * exp(-e * .75) * (.55 + .9 * fbm(vec2(atan(p.y, p.x) * 3., n))); } k += .9 * fill(r - .1 * exp(-t * 5.), .02); return vec3(k + .14 * fbm(p * vec2(3., 9.))); }`;

const eclipse = NOISE + `
  vec3 scene(vec2 p, float t) { float r = length(p), th = atan(p.y, p.x), ray = fbm(vec2(cos(th) * 3.2, sin(th) * 3.2 + t * .25)); float glow = exp(-(r - .5) * (2.6 - 1.7 * ray)) * (.6 + .75 * ray); glow *= smoothstep(.485, .5, r); float bead = .7 * exp(-length(p - vec2(.36, .36)) * 9.) * smoothstep(.2, 1.1, t); return vec3(glow + bead); }`;

film({
  tune: { style: 'drive', bpm: 120, root: 220, notes: [0, 0, 0, 3, 3, 1, 1, 0, 0, 3, 5, 4, 0] },
  shots: [
    shot('it wakes', beat(0, 2), painted(eye('smoothstep(.12, .42, t)', '.2 - .05 * smoothstep(.4, .8, t)'), { zoom: q => 1 + q * .1, keep: true })),
    shot('it sees', beat(2, 3), painted(eye('1.', '.3 - .2 * smoothstep(.05, .3, t)'), { zoom: q => 1.45 + q * .5, keep: true, flip: false })),
    shot('sun', beat(3, 5), painted(sun, { look: 'heat', zoom: q => 1 + q * .14, grain: .3 })),
    shot('first flight', beat(5, 7), drawn(flying, { echo: 6, gap: .06 })),
    shot('moon', beat(7, 9), drawn(crossing, { under: moon, look: 'night', echo: 0, zoom: q => 1 + q * .12 })),
    shot('wing', beat(9, 10), painted(wing, { look: 'heat', zoom: q => 1.25 - q * .4, turn: q => q * 10, grain: .3 })),
    shot('eye again', beat(10, 11), painted(eye('1.', '.12 + .16 * smoothstep(.1, .4, t)'), { zoom: q => 1.12 + q * .3, look: 'heat' })),
    shot('all of them', beat(11, 14), drawn(swarm, { echo: 5, gap: .04, zoom: q => 1 + q * .16 })),
    shot('they land', beat(14, 16), painted(ripple, { cut: .5, hard: .6 }), { quiet: true }),
    shot('eclipse', beat(16, 19), painted(eclipse, { look: 'heat', zoom: q => 1 + q * .06 }), { thump: true }),
    shot('make it move', beat(19, 21), q => bg(BONE) + say.rise('Make it move.', { y: 610, size: 230, c: NIGHT, gap: .1 })(q), { thump: true }),
    shot('end', 84, q => bg(NIGHT) + say.rise('Universal Motion', { y: 540, size: 190, c: BONE })(q) + at(960, 660, word(0, 0, 56, 'An open source video skill for Claude Code', BONE), { fade: go(q, .5, .5) }) + at(960, 760, word(0, 0, 46, 'github.com/tanayvasishtha/universal-motion-skill', RED), { fade: go(q, .8, .5) })),
  ],
});
