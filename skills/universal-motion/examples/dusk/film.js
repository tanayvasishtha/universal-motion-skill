// Dusk is an imaginary lamp. It is a real 3D object here: a glass ball on a brass foot, lit and reflected for every pixel.
tempo(116);
const C = W / 2;
/** One set, many shots. on is how bright the lamp is, hue its colour, key a studio light and where it stands (an angle),
    eye where the camera is and look where it points. Every value is GLSL and may use t, the seconds. */
const lamp = ({ on = '0.', hue = 'vec3(1., .5, .17)', key = '0.', side = '0.', eye = 'vec3(0., .1, 4.2)', look = 'vec3(0., -.05, 0.)', near = '2.6', back = 'vec3(0.)', turn = '0.', room = 'vec3(0.)' } = {}) => `
  float foot(vec3 p) { vec2 d = abs(vec2(length(p.xz), p.y + .66)) - vec2(.35, .085); return min(max(d.x, d.y), 0.) + length(max(d, 0.)) - .015; }
  // The dial: a ring with fine grooves, and one bright mark on it.
  float dial(vec3 p) { float a = atan(p.x, p.z) + ${turn}; vec2 d = abs(vec2(length(p.xz) - .012 * smoothstep(.2, .8, abs(fract(a * 22.) * 2. - 1.)), p.y + .55)) - vec2(.392, .042); return min(max(d.x, d.y), 0.) + length(max(d, 0.)) - .008; }
  float map(vec3 p) { return min(min(length(p) - .62, foot(p)), min(dial(p), p.y + .76)); }
  vec3 bend(vec3 p) { vec2 e = vec2(.0012, 0.); return normalize(vec3(map(p + e.xyy) - map(p - e.xyy), map(p + e.yxy) - map(p - e.yxy), map(p + e.yyx) - map(p - e.yyx))); }
  vec3 room(vec3 r) { return ${room}; }
  // A long soft studio light, seen only in what it touches.
  float strip(vec3 r, float A) { vec3 l = vec3(sin(A), .25, cos(A)); float across = dot(r, normalize(cross(l, vec3(0., 1., 0.)))), front = step(0., dot(r, l)); return front * smoothstep(.2, .11, abs(across)) * smoothstep(-.45, .0, r.y) * smoothstep(.93, .6, r.y); }
  vec3 skin(vec3 p, vec3 v, float ON, vec3 HUE, float KEY, float A) {
    vec3 n = bend(p), r = reflect(v, n); float face = max(dot(n, -v), 0.), rim = pow(1. - face, 4.), shine = strip(r, A) + .22 * strip(r, A + 2.7);
    if (length(p) < .625) { vec3 h = (p - vec3(0., -.2, 0.)) - v * dot(p - vec3(0., -.2, 0.), v); float heart = exp(-9. * dot(h, h)); vec3 deep = HUE * HUE * mix(1., .75, p.y + .5); return vec3(.012) + KEY * (shine * vec3(.85, .92, 1.) + rim * .12) + ON * (mix(deep * .55, HUE * 1.05, pow(face, .8)) + (HUE * .9 + .5) * heart * 1.7) + room(r) * (.05 + .5 * rim); }
    if (dial(p) < .004) { float a = atan(p.x, p.z) + ${turn}; float mark = smoothstep(.045, .03, abs(a)); return vec3(.95, .68, .36) * (.03 + KEY * shine * 1.3 + ON * HUE * .5 * max(n.y + .5, 0.)) + mark * (KEY + ON) * vec3(1., .85, .6); }
    if (foot(p) < .004) return vec3(.9, .62, .33) * (.02 + KEY * (shine + rim * .2) + ON * HUE * .35 * max(n.y + .3, 0.));
    // The table takes the light and fades into the dark.
    vec3 to = -p; float d = length(to), close = smoothstep(.3, .62, length(p.xz)); return vec3(.05, .042, .045) * KEY * .35 * exp(-dot(p.xz, p.xz) * .5) + ON * HUE * .62 * close * max(dot(n, to / d), 0.) / (.35 + d * d) * (.92 + .08 * noise(p.xz * vec2(3., 60.)));
  }
  float walk(vec3 o, vec3 v, float far) { float s = 0.; for (int i = 0; i < 90; i++) { float d = map(o + v * s); s += d; if (d < .0008 || s > far) break; } return s; }
  vec3 scene(vec2 p, float t) {
    float ON = ${on}, KEY = ${key}, A = ${side}; vec3 HUE = ${hue}, eye = ${eye}, look = ${look}, f = normalize(look - eye), s = normalize(cross(f, vec3(0., 1., 0.))), u = cross(s, f), v = normalize(f * ${near} + s * p.x + u * p.y), k = ${back};
    float d = walk(eye, v, 14.), miss = length(cross(v, -eye)) - .62; 
    if (d < 13.) { vec3 q = eye + v * d; vec3 c1 = skin(q, v, ON, HUE, KEY, A); if (q.y < -.755) { vec3 n = vec3(0., 1., 0.), r = reflect(v, n); r = normalize(r + .012 * (vec3(h2(q.xz * 91.), 0., h2(q.zx * 77.)) - .5)); float m = walk(q + n * .003, r, 5.), wet = .1 + .5 * pow(1. - max(-v.y, 0.), 4.); vec3 mirror = m < 5. ? skin(q + r * m, r, ON, HUE, KEY, A) : k * .5; c1 += wet * mirror; c1 = mix(k, c1, exp(-max(d - 4., 0.) * .32)); } k = c1; }
    k += ON * HUE * .42 * (.6 * exp(-5. * max(miss, 0.)) + .4 * exp(-1.3 * max(miss, 0.))) * step(.0, miss) + ON * HUE * .05;
    k = 1. - exp(-k * 1.55); k *= 1. - .16 * dot(p * vec2(.55, .8), p * vec2(.55, .8)); return pow(k, vec3(.86));
  }`;
const film3d = o => { const code = lamp(o); return q => glsl(code, q, [WHITE, WHITE, WHITE, WHITE], 4); };
/** Light type that comes up out of the dark, letter by letter, and leaves the same way. */
const line = (text, x, y, size, { from = 0, out = 99, c = WHITE, side = 'middle', tight = -.03 } = {}) => q => { ruler.font = `500 100px ${FONT}`; const run = t => (ruler.measureText(t).width / 100 + tight * t.length) * size, left = side === 'middle' ? x - run(text) / 2 : x; return [...text].map((t, i) => { const p = go(q, from + i * .025, .9), o = go(q, out + i * .008, .3); return t === ' ' || p * (1 - o) < .02 ? '' : `<text x="${left + run(text.slice(0, i))}" y="${y + (1 - p) * size * .16}" font-family="${FONT}" font-weight="500" font-size="${size}" fill="${c}" opacity="${p * (1 - o)}">${t}</text>`; }).join(''); };
const over = (a, ...rest) => q => a(q) + rest.map(f => f(q)).join('');

// Behind the lamp, out of focus: a tall window, and the sun going down in it. DAY runs from noon at 0 to night at 1.
const EVENING = `
  vec3 sky(vec2 p, float day) { float h = clamp(p.y * .5 + .5, 0., 1.); vec3 noon = mix(vec3(.62, .78, .95), vec3(.2, .42, .8), h), six = mix(vec3(1.25, .5, .16), vec3(.42, .2, .36), h), night = mix(vec3(.1, .05, .12), vec3(.012, .016, .05), h); vec3 k = day < .5 ? mix(noon, six, smoothstep(.08, .5, day)) : mix(six, night, smoothstep(.5, .95, day)); vec2 s = p - vec2(-.72, 1.15 - day * 1.95); return k + mix(vec3(1.1, 1., .85), vec3(2.2, .7, .15), smoothstep(.1, .55, day)) * (smoothstep(.2, .1, length(s)) + .35 * exp(-3. * dot(s, s))) * smoothstep(.85, .6, day); }
  float pane(vec2 p) { vec2 q = abs(p - vec2(-.78, .34)) - vec2(.52, .72); float open = smoothstep(.05, -.05, max(q.x, q.y)); return open * (1. - .85 * smoothstep(.05, .012, abs(p.x + .78))) * (1. - .85 * smoothstep(.05, .012, abs(p.y - .34))); }
  vec3 behind(vec2 p, float day) { vec3 light = sky(vec2(-.72, .1), day); return sky(p, day) * pane(p) * .8 + light * (.05 + .05 * exp(-1.2 * length(p - vec2(-.78, .3)))) ; }`;
const HUES = 'mix(mix(vec3(.72, .85, 1.), vec3(1., .52, .15), smoothstep(.12, .5, day)), vec3(1., .16, .035), smoothstep(.62, .95, day))';

film({
  font: 'G, sans-serif', fonts: [['G', '../filegizmo/space-grotesk-latin-500-normal.woff2', '500']],
  tune: { style: 'neon', bpm: 116, root: 208 },
  shots: [
    // You see an edge before you see a thing.
    shot('an edge', beat(0, 4), film3d({ key: '1.15 * smoothstep(0., .7, t)', side: '3.9 - t * .62', eye: 'vec3(-1.05 + t * .12, .66, 1.3)', look: 'vec3(-.26, .4, 0.)', near: '2.9' }), { music: { energy: 1, muffle: [260, 900] } }),
    // The one part you touch, very close. It clicks round.
    shot('the dial', beat(4, 7), film3d({ key: '1.25', side: '1.35 + t * .55', eye: 'vec3(.62 - t * .1, -.36, 1.12)', look: 'vec3(.1, -.54, 0.)', near: '2.6', turn: '-.5 - .9 * smoothstep(.2, 1.15, t)' }), { music: { energy: 1, muffle: 700, volume: .7 }, sound: [0, 1, 2, 3, 4, 5].flatMap(i => [['notch', .28 + i * .13, .7], ['bell', .28 + i * .13, { note: [0, 2, 4, 6, 7, 9][i], gain: .35 }]]) }),
    shot('waiting', beat(7, 10), over(film3d({ key: '.8', side: '2.3 + t * .4', eye: 'vec3(-.35 + t * .1, .1, 5.2 - t * .2)', look: 'vec3(-.98, .12, 0.)' }), line('Night is coming.', 130, 560, 108, { from: .15, side: 'start' })), { music: { energy: 1, chord: 4, muffle: [900, 300], volume: [.9, .15] } }),
    // One move: the hand has left the dial, the light comes up, and the camera falls back to see it.
    shot('on', beat(10, 15), film3d({ on: '1.1 * smoothstep(.42, .6, t) + .25 * exp(-max(t - .5, 0.) * 5.) * step(.5, t)', key: '.3', side: '2.5', eye: 'mix(vec3(.5, -.34, 1.5), vec3(-.5, .34, 4.5), 1. - pow(1. - smoothstep(.35, 2.5, t), 2.2))', look: 'mix(vec3(.05, -.5, 0.), vec3(0., -.02, 0.), smoothstep(.35, 1.5, t))', near: '2.5' }), { blur: 1.7, music: { energy: 2, chord: 5, volume: [0, .8, .7], muffle: [200, 20000, 1.7] }, sound: [['switch', .4, 1.2], ['hit', .48, .6], ['glow', .48, { note: [0, 2, 4, 7, 9], gain: 1.5 }]] }),
    // The sun goes down in the window and the lamp takes over from it.
    shot('follows the sun', beat(15, 24), over(q => glsl(EVENING + lamp({ on: '.95', hue: 'HUE_', key: '0.', eye: 'vec3(-.55 + t * .05, .2, 4.9 - t * .1)', look: 'vec3(-.62, .16, 0.)', near: '2.45', back: 'behind(p, day)', room: 'sky(vec2(r.x * 1.6 + .3, r.y), smoothstep(.2, 3.7, T_)) * smoothstep(.12, .0, abs(r.x + .62) - .16) * smoothstep(.1, .0, abs(r.y - .25) - .3) * 2.2' }).replace('float ON =', 'float day = smoothstep(.2, 3.7, t); T_ = t; float ON =').replace('vec3 HUE = HUE_', `vec3 HUE = ${HUES}`).replace('float foot(', 'float T_; float foot('), q, [WHITE, WHITE, WHITE, WHITE], 4),
      line('White at noon.', 130, 985, 104, { from: .1, out: 1.05, side: 'start' }), line('Gold at six.', 130, 985, 104, { from: 1.4, out: 2.5, side: 'start' }), line('Ember by bed.', 130, 985, 104, { from: 2.85, side: 'start' })), { thump: true, music: { energy: 3, chord: [2, 5, 0], muffle: [20000, 3500] }, sound: [0, 1, 2].map(i => ['glow', i * 1.55, { tone: [0, 1, 2, 3], time: 1.7, gain: 1.1 }]) }),
    // The name is lit from below by the lamp.
    shot('name', 108, over(film3d({ on: '.9 - .28 * smoothstep(0., 2.5, t)', hue: 'vec3(1., .4, .11)', eye: 'vec3(0., .75, 5.6 - t * .06)', look: 'vec3(0., 1.02, 0.)', near: '3.2' }), () => `<defs><linearGradient id="lit" gradientUnits="userSpaceOnUse" x1="0" y1="170" x2="0" y2="430"><stop offset="0" stop-color="#8a4a20"/><stop offset=".55" stop-color="#ffc98a"/><stop offset="1" stop-color="#fff3df"/></linearGradient></defs>`, line('Dusk', C, 420, 330, { from: .1, c: 'url(#lit)', tight: -.045 }), line('The lamp that knows what time it is.', C, 535, 60, { from: .6, c: '#ffe2bf', tight: -.015 }), q => at(70, 1020, word(0, 0, 38, 'Imaginary product', '#b98a62', 'start'), { fade: go(q, 1, .5) })), { thump: true, music: { energy: 2, chord: 2 }, sound: [['glow', 0, { tone: [0, 1, 2, 4], gain: 1.4 }]] }),
  ],
});
