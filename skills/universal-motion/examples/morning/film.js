// A slow morning. Warm light, soft edges, small words in a quiet serif. Painted in code, with film grain.
size('tall'); tempo(76);
const CREAM = '#fff6e6', C = W / 2;
const SOFT = `
  float leaf(vec2 p, vec2 at, float a, float s) { p = rot(a) * (p - at) / s; p.y -= .5; float w = .2 * (1. - pow(abs(p.y) * 2., 1.7)); return smoothstep(.05, -.05, abs(p.x) - max(w, 0.)) * step(abs(p.y), .52); }
  float plant(vec2 p, float t) { float k = 0.; for (int i = 0; i < 11; i++) { float n = float(i), sway = .05 * sin(t * .9 + n * .6); vec2 root = vec2(.62 - n * .045 + .1 * sin(n * 1.7), -.95 + n * .15); k = max(k, leaf(p, root, (mod(n, 2.) < .5 ? .75 : -.35) + .35 * hash(n) + sway, .36 + .16 * hash(n + 3.))); } return k; }
  // Sun through a window with six panes, falling across a wall at a slant.
  float window(vec2 p, float t) { p.x += p.y * .34 + .05 + t * .012; p.y -= .08; vec2 g = vec2(p.x / .3, p.y / .4); vec2 f = abs(fract(g + vec2(0., .5)) - .5); float inside = smoothstep(1.03, .97, abs(g.x)) * smoothstep(1.54, 1.46, abs(g.y)); return inside * smoothstep(.485, .44, f.x) * smoothstep(.49, .455, f.y); }
  vec3 film_(vec3 k, vec2 p, float t) { k *= 1. - .22 * dot(p * vec2(.8, .5), p * vec2(.8, .5)); k = 1. - exp(-k * 1.25 - k * k * .9); k = mix(vec3(dot(k, vec3(.33))), k, 1.32) * vec3(1.03, 1., .96); k = k * k * (3. - 2. * k) * .35 + k * .65; return k + (h2(p * 611. + floor(t * 12.) * 3.1) - .5) * .055; }`;
const WALL = `${SOFT} vec3 scene(vec2 p, float t) { float rough = fbm(p * 5.) * .6 + fbm(p * 26.) * .4; vec3 shade = mix(vec3(.47, .36, .31), vec3(.62, .5, .43), rough + p.y * .12), sun = vec3(1.02, .83, .6) * (.86 + .22 * rough); float w = 0.; for (int i = 0; i < 4; i++) w += window(p + .012 * vec2(cos(float(i) * 1.6), sin(float(i) * 1.6)), t) * .25; w *= 1. - .86 * plant(p + vec2(.03, .02), t); return film_(mix(shade, sun, w * smoothstep(-.3, 1.2, t)), p, t); }`;
// Coffee from above, on linen. The cream is still turning.
const COFFEE = `${SOFT} vec3 scene(vec2 p, float t) { p.y += .06; float weave = .5 + .25 * sin(p.x * 420.) * sin(p.y * 6. + p.x * 40.) + .25 * sin(p.y * 420.); vec3 cloth = mix(vec3(.76, .69, .6), vec3(.88, .82, .74), weave * .5 + fbm(p * 3.) * .6); cloth *= .93 + .07 * sin(p.x * 5. + p.y * 3. + 2. * fbm(p * 1.6));
    float r = length(p), around = atan(p.y, p.x), far = length(p - vec2(.1, -.13)); vec3 k = cloth * (1. - .5 * smoothstep(.62, .3, far)); float plate = smoothstep(.482, .478, r); vec3 china = vec3(.93, .9, .85) * (.86 + .14 * dot(normalize(p), normalize(vec2(-.6, .8)))) * (1. - .16 * smoothstep(.012, 0., abs(r - .4))); china *= 1. - .42 * smoothstep(.42, .28, length(p - vec2(.055, -.07))); k = mix(k, china, plate);
    float handle = smoothstep(.034, .03, abs(length((p - vec2(.335, .1)) * vec2(1., 1.25)) - .068)); k = mix(k, vec3(.95, .92, .87) * (.8 + 1.4 * (p.y - .02)), handle * step(.27, r)); k = mix(k, vec3(.97, .94, .9) * (.92 + .1 * dot(normalize(p), normalize(vec2(-.6, .8)))), smoothstep(.302, .298, r)); 
    float spin = t * .32 + 2.6 * exp(-r * 6.); vec2 q = rot(spin) * p * 5.; float swirl = fbm(q + 1.8 * vec2(fbm(q * .8 + 2.), fbm(q * .8 + 9.))), arm = .5 + .5 * sin(around * 2. - 34. * r + t * 1.6 + swirl * 5.); float cream = smoothstep(.42, .72, swirl * .75 + arm * .34 * smoothstep(.27, .05, r)); vec3 drink = mix(vec3(.19, .085, .04), vec3(.86, .66, .44), cream * smoothstep(.275, .2, r)); drink = mix(drink, vec3(.5, .27, .13), smoothstep(.245, .268, r)); drink *= .72 + .35 * smoothstep(-.2, .25, dot(p, vec2(-.6, .8)) + .1); k = mix(k, drink, smoothstep(.274, .27, r));
    // A slant of sun crosses the table.
    float beam = smoothstep(-.12, .02, p.x * .8 + p.y * .5 + .16 - t * .02) * smoothstep(.62, .46, p.x * .8 + p.y * .5 - t * .02) * (1. - .8 * plant(p * .9 + vec2(.1, .1), t)); return film_(k * mix(vec3(.63, .6, .66), vec3(1.12, .98, .8), beam), p, t); }`;
// A thin curtain with the sun behind it.
const CURTAIN = `${SOFT} vec3 scene(vec2 p, float t) { float breath = .10 * sin(t * .8 + p.y * 1.4) * smoothstep(1.1, -1., p.y), x = p.x + breath + .05 * sin(p.y * 2.1 + t * .6); float a = x * 15. + 1.4 * sin(p.y * 1.3 + x * 4.), fold = .5 + .5 * sin(a), fine = .5 + .5 * sin(a * 2.7 + 1.); float cloth = .62 + .3 * fold + .1 * fine; vec2 s = p - vec2(.16, .3); float sun = exp(-dot(s, s) * 3.6), core = smoothstep(.2, .12, length(s + .02 * vec2(sin(a), 0.))); vec3 k = mix(vec3(.72, .5, .42), vec3(1., .8, .56), smoothstep(-1., .9, p.y + .5 * sun)) * cloth; k += sun * vec3(.5, .3, .12) * (.5 + .6 * fold) + core * vec3(.32, .28, .2) * (.6 + .4 * fold);
    float bars = smoothstep(.012, .004, abs(p.x + .27 - breath * .15)) + smoothstep(.01, .003, abs(p.y + .22)); k *= 1. - .22 * bars * (1. - fold * .5); k *= .965 + .035 * sin(p.y * 900.) * sin(x * 700.); return film_(k, p, t); }`;
// A vase with one branch, and the long shadow it throws.
const VASE = `${SOFT} float line_(vec3 p, vec3 a, vec3 b, float r) { vec3 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)) - r; }
  float pot(vec3 p) { float y = p.y + .55, r = .17 + .13 * sin(clamp(y / .62, 0., 1.) * 3.5 - .35) - .02 * smoothstep(.5, .62, y); return max((length(p.xz) - r) * .7, max(-y, y - .62)); }
  float twig(vec3 p) { vec3 a = vec3(0., .02, 0.), b = vec3(.06, .4, 0.), c1 = vec3(-.04, .72, .02), e = vec3(-.2, .98, 0.); float k = min(line_(p, a, b, .009), min(line_(p, b, c1, .008), line_(p, c1, e, .006))); return min(k, min(line_(p, b, vec3(.27, .7, .04), .006), line_(p, c1, vec3(.13, .92, -.02), .005))); }
  float buds(vec3 p) { float k = length(p - vec3(-.2, .99, 0.)) - .038; k = min(k, length(p - vec3(.28, .71, .04)) - .046); k = min(k, length(p - vec3(.13, .93, -.02)) - .034); k = min(k, length(p - vec3(-.09, .79, .035)) - .04); k = min(k, length(p - vec3(.17, .57, .05)) - .036); k = min(k, length(p - vec3(.02, .5, .03)) - .03); return k * .8; }
  float map(vec3 p) { return min(min(pot(p), twig(p)), min(buds(p), min(p.y + .55, p.z + .55))); }
  vec3 scene(vec2 p, float t) { vec3 o = vec3(.1 * sin(t * .25), .28, 3.1), v = normalize(vec3(p.x, p.y - .17, -2.55)); float s = 0.; for (int i = 0; i < 110; i++) { float d = map(o + v * s); s += d * .85; if (d < .0009) break; } vec3 q = o + v * s; vec2 e = vec2(.0015, 0.); vec3 n = normalize(vec3(map(q + e.xyy) - map(q - e.xyy), map(q + e.yxy) - map(q - e.yxy), map(q + e.yyx) - map(q - e.yyx))), L = normalize(vec3(-.72, .55 + .03 * t, .62));
    float lit = 1., w = .02; for (int i = 0; i < 46; i++) { float d = map(q + n * .004 + L * w); lit = min(lit, 17. * d / w); w += clamp(d, .012, .1); if (lit < .01 || w > 2.6) break; } lit = clamp(lit, 0., 1.) * max(dot(n, L), 0.); float rough = fbm(q.xy * 14.); vec3 c1 = q.z < -.545 ? vec3(.86, .68, .55) * (.94 + .1 * fbm(q.xy * 6.)) : q.y < -.545 ? vec3(.7, .5, .38) : pot(q) < .003 ? vec3(.93, .87, .78) * (.93 + .1 * rough) : buds(q) < .003 ? vec3(.98, .6, .56) : vec3(.36, .22, .15);
    // The window frame is in the light too.
    float a = dot(q, vec3(.62, .2, .5)) + .3 * q.y, frame = smoothstep(.02, .035, abs(a - .22)) * smoothstep(.02, .035, abs(q.y - .52 + .25 * q.x)); float hide = 1. - .5 * exp(-9. * max(map(q + n * .09), 0.)); vec3 k = c1 * (vec3(1.2, .95, .68) * lit * mix(.45, 1., frame) + vec3(.3, .29, .36) * hide * (.75 + .25 * n.y)); return film_(k, p, t); }`;

const SERIF = "Georgia, 'Times New Roman', serif";
/** Small, slow and slanted. Each letter comes into focus. */
const say_ = (text, y, size, { from = .4, c = CREAM } = {}) => q => { const p = go(q, from, 1.3, ease.out); return p < .02 ? '' : `<text x="${C}" y="${y + (1 - p) * 16}" text-anchor="middle" font-family="${SERIF}" font-style="italic" font-size="${size}" letter-spacing="${(1 - p) * 9 + .5}" fill="${c}" opacity="${p}">${text}</text>`; };
const see = code => q => glsl(code, q, [WHITE, WHITE, WHITE, WHITE]);
/** Cuts would be too loud here, so one picture melts into the next. */
const melt = (code, words, before) => q => { const p = go(q, 0, .9, ease.line); return before && p < 1 ? see(before)(q + 3.2) + `<g opacity="${p}">${see(code)(q)}</g>` + words(q) : see(code)(q) + words(q); };

film({
  font: 'Georgia, serif', tune: { style: 'calm', bpm: 76, root: 175 },
  shots: [
    shot('light', beat(0, 4), melt(WALL, say_('Let the light in.', 1660, 104, { from: .5 })), { music: { energy: 2, chord: 0 }, sound: [['birds', .2, .8]] }),
    shot('coffee', beat(4, 8), melt(COFFEE, say_('Let it go cold.', 1660, 104), WALL), { music: { energy: 2, chord: 5 }, sound: [['spoon', .5, .8]] }),
    shot('curtain', beat(8, 12), melt(CURTAIN, say_('Let the phone ring.', 1660, 104), COFFEE), { music: { energy: 2, chord: 3 }, sound: [['wind', 0, .5], ...[.7, 1.7].map(t => ['bell', t, { note: [9, 11, 9, 11, 9, 11], gap: .07, gain: .22, time: .5 }])] }),
    shot('time', beat(12, 17), melt(VASE, say_('Take your time.', 1700, 132, { from: .6 }), CURTAIN), { calm: true, music: { energy: 2, chord: 0 }, sound: [['birds', 1.6, .5]] }),
  ],
});
