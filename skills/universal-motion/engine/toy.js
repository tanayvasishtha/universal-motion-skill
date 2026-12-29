// A small world with real light: a cake, a house, a bicycle, a beach. You say what stands where, in simple shapes, and it gets a sun or lamps, soft shadows, shine, a sky and air.
//
//   const DUCK = toy({
//     coats: [['#7fd0f0', .6], ['#ffcf2e', .5], ['#ff7a2c', .4]],                      a colour, how shiny (0 to 1), and how much it glows by itself (0 to 1)
//     things: `put(p.y, 0.); put(join(egg(p - vec3(0., .4, 0.), vec3(.6, .4, .8)), length(p - vec3(0., 1., .3)) - .32, .12), 1.); put(egg(p - vec3(0., .95, .68), vec3(.16, .06, .18)), 2.);`,
//     eye: [0, 1.1, 4.4], aim: [0, .6, 0], near: 2,
//   });
//   shot('the duck', 60, q => DUCK(q))
//
// Units: something 1 high is a good size. x goes right, y up, z comes towards you. put(distance, number of its coat) places a thing, and the ground is a thing too: put(p.y, 0.).
// Ready inside things: slab(p, half sizes, round), egg(p, radii), drum(p, radius, half height) standing up, bar(p, from, to, radius), hoop(p, radius, thick) facing you, join(a, b, soft) melts two into one, rot(angle), noise, fbm, h2, and t, the second.
const TOYBOX = `uniform vec3 eye, aim, sun, sunlight, low, high; uniform float near, haze; uniform vec4 coat[12]; uniform float shines[12]; uniform vec4 lamps[4]; uniform vec3 lamplight;
  float best, who; void put(float d, float n) { if (d < best) { best = d; who = n; } }
  float join(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
  float egg(vec3 p, vec3 r) { float k = length(p / r); return k * (k - 1.) / max(length(p / (r * r)), .001); }
  float drum(vec3 p, float r, float h) { vec2 d = vec2(length(p.xz) - r, abs(p.y) - h); return min(max(d.x, d.y), 0.) + length(max(d, 0.)); }
  float bar(vec3 p, vec3 a, vec3 b, float r) { vec3 u = p - a, v = b - a; return length(u - v * clamp(dot(u, v) / dot(v, v), 0., 1.)) - r; }
  float hoop(vec3 p, float r, float w) { return length(vec2(length(p.xy) - r, p.z)) - w; }`;
/**
 * things   GLSL that puts everything in its place, for the point `vec3 p`
 * coats    up to 12 of [colour, shine, glow]
 * skin     GLSL that may change `vec3 k`, the colour, for a pattern: it knows p, the number n of the coat, and N, which way the surface faces. Also `float shine`
 * sky      GLSL that may change `vec3 k`, the sky, for the direction `vec3 r` and the place on the page `vec2 v`: a moon, clouds, lights
 * sun      where it is, [x, y, z]. sunlight   its colour. low, high   the sky at the horizon and above
 * lamps    up to 4 of [x, y, z, strength], and lamplight, their colour
 * eye, aim, near   the camera, what it looks at, and how close it brings things. haze   how much the distance fades into the sky, 0 to 1
 * steps    how carefully it looks, 90. More for thin things. calm   how much the darker corners are, .2
 * Everything but things, skin, sky and steps can be a function of q, so the camera can move and a lamp can go out.
 */
const toy = (o = {}) => {
  const { things = 'put(p.y, 0.);', skin = '', sky = '', steps = 90, calm = .2, coats = [], fine = 4, also = {} } = o, hex = c => Array.isArray(c) ? c : [1, 3, 5].map(i => (parseInt(c.slice(i, i + 2), 16) / 255) ** 1.5), extra = Object.keys(also).map(n => `uniform float ${n};`).join(' ');
  const code = `${TOYBOX} ${extra} float map(vec3 p) { best = 99.; who = 0.; ${things}
 return best; }
  vec3 heaven(vec3 r, vec2 v) { vec3 k = mix(low, high, smoothstep(-.02, .34, r.y)); ${sky}
 return k; }
  vec3 facing(vec3 p) { vec2 e = vec2(.0014, -.0014); return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx)); }
  float shadow(vec3 o, vec3 d, float far) { float s = 1., z = .02; for (int i = 0; i < 34; i++) { float h = map(o + d * z); s = min(s, 9. * h / z); z += clamp(h, .02, .22); if (s < .01 || z > far) break; } s = clamp(s, 0., 1.); return s * s * (3. - 2. * s); }
  float corner(vec3 p, vec3 n) { float a = 0., s = 1.; for (int i = 1; i < 6; i++) { float h = .05 * float(i); a += (h - map(p + n * h)) * s; s *= .72; } return clamp(1. - 2.2 * a, 0., 1.); }
  vec3 seen(vec3 o, vec3 r, vec2 v, float first) { float z = .05, d = 1.; for (int i = 0; i < ${steps}; i++) { d = map(o + r * z); if (d < .0012 * z || z > 40.) break; z += d * .82; } if (z > 40. || d > .05) return heaven(r, v);
    vec3 p = o + r * z; map(p); float n = who; vec3 N = facing(p), k = vec3(.5); float shine = 0., glow = 0.; for (int i = 0; i < 12; i++) if (abs(float(i) - n) < .5) { k = coat[i].rgb; glow = coat[i].a; shine = shines[i]; } ${skin}
    vec3 S = normalize(sun), R = reflect(r, N); float lit = max(dot(N, S), 0.); if (lit > 0.) lit *= shadow(p + N * .006, S, 9.); float dim = first > .5 ? corner(p, N) : .8, f = pow(1. - max(dot(-r, N), 0.), 5.);
    vec3 c = k * (sunlight * lit * 1.05 + mix(low, high, .5 + .5 * N.y) * (.42 + .30 * N.y) * dim + sunlight * .10 * max(-N.y, 0.) * dim);
    for (int i = 0; i < 4; i++) if (lamps[i].w > 0.) { vec3 L = lamps[i].xyz - p; float far = length(L); L /= far; float g = max(dot(N, L), 0.); c += (k + shine * .25 * pow(max(dot(R, L), 0.), 24.)) * lamplight * lamps[i].w * g / (.15 + far * far) * dim; }
    vec3 sees = heaven(R, v + R.xy * .5); c += sees * shine * (.07 + .75 * f) * mix(.5, 1., dim) + sunlight * shine * lit * pow(max(dot(R, S), 0.), mix(12., 160., shine)) * 1.4; c = mix(c, k * 1.25, glow);
    return mix(c, heaven(normalize(vec3(r.x, max(r.y, .0), r.z)), v), 1. - exp(-haze * .06 * max(z - 5., 0.))); }
  vec3 scene(vec2 v, float time) { vec3 f = normalize(aim - eye), u = normalize(cross(f, vec3(0., 1., 0.))), w = cross(u, f), r = normalize(v.x * u + v.y * w + near * f), k = seen(eye, r, v, 1.);
    k *= 1. - ${calm.toFixed(3)} * dot(v * vec2(.6, .9), v * vec2(.6, .9)); k = max(mix(vec3(dot(k, vec3(.3, .59, .11))), k, 1.16), 0.); k = k * (1. + k * .12) / (1. + k * .42) * 1.24; return pow(max(k, 0.), vec3(.74)) + (grit(gl_FragCoord.xy + 91. * fract(t)) - .5) * .024; }`;
  const pad = (list, n, empty) => Array.from({ length: n }, (_, i) => list[i] ?? empty), camera_ = q => ({ eye: now(o.eye ?? [0, 1.1, 5], q), aim: now(o.aim ?? [0, .7, 0], q), near: now(o.near ?? 2, q) });
  const draw = q => glsl(code, q, ['#000000', '#000000', '#000000', '#000000'], fine, { ...camera_(q), sun: now(o.sun ?? [-.6, .9, .7], q), sunlight: hex(now(o.sunlight ?? '#fff0d8', q)).map(v => v * now(o.bright ?? 1.25, q)), low: hex(now(o.low ?? '#ffd9b8', q)), high: hex(now(o.high ?? '#5aa0ea', q)), haze: now(o.haze ?? .5, q), coat: pad(coats.map(c => [...hex(now(c[0], q)), now(c[2] ?? 0, q)]), 12, [0, 0, 0, 0]), shines: pad(coats.map(c => [now(c[1] ?? .2, q)]), 12, [0]), lamps: pad(now(o.lamps ?? [], q), 4, [0, 0, 0, 0]), lamplight: hex(now(o.lamplight ?? '#ffd08a', q)), ...Object.fromEntries(Object.entries(also).map(([n, v]) => [n, now(v, q)])), slow: o.slow ?? 6 });
  /** Where a point of the world is on the page at second q, so a drawing can sit on it: [x, y, how many pixels one unit is there]. */
  draw.spot = (p, q = 0) => { const { eye, aim, near } = camera_(q), sub = (a, b) => a.map((v, i) => v - b[i]), unit = a => { const l = Math.hypot(...a); return a.map(v => v / l); }, dot_ = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), f = unit(sub(aim, eye)), u = unit([-f[2], 0, f[0]]), w = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]], d = sub(p, eye), z = dot_(d, f), k = near / z * H / 2; return [W / 2 + dot_(d, u) * k, H / 2 - dot_(d, w) * k, k]; };
  return draw;
};
