// Painted scenes to build with. Each is GLSL text, for painted(sight.sea(), { look: 'ink' }) or glsl(sight.sea(), q, colours).
// The ones that stare back at you keep a circle in the middle, about half the page high, so they match across a cut.
// Values may be numbers or GLSL that uses t, the seconds: sight.eye('smoothstep(.1, .4, t)').
const num = v => typeof v === 'number' ? v.toFixed(4) : `(${v})`;
const sight = {
  // An eye. open 0 to 1, pupil about .1 to .3. The iris is red: keep: true lets it through the ink.
  eye: (open = 1, pupil = .18) => `
  vec3 scene(vec2 p, float t) { float O = ${num(open)}, P = ${num(pupil)}; vec2 q = p * vec2(.72, 1.); float arch = 1. - q.x * q.x / 1.05; float up = .66 * O * pow(max(arch, 0.), .8) - .03, low = -.5 * O * pow(max(arch, 0.), 1.1) - .03; float in_ = min(up - p.y, p.y - low);
    float skin = .74 + .28 * fbm(p * vec2(2.2, 6.)) - .5 * exp(-abs(p.y - up - .16) * 16.) * step(up, p.y) - .55 * smoothstep(.5, 1.7, length(p - vec2(.1, -.1))); skin -= .22 * (fbm(p * 26.) - .5);
    // Lashes grow out of the lid and lean away from the middle.
    float lash = 0.; for (int i = 0; i < 46; i++) { float n = float(i), x = (n / 45. - .5) * 1.9 + (h2(vec2(n, 3.)) - .5) * .05, r = 1. - x * x * .5184 / 1.05; float y = .66 * O * pow(max(r, 0.), .8) - .03; vec2 a = vec2(x, y), dir = normalize(vec2(x * .8, 1.)) * (.16 + .16 * h2(vec2(n, 9.))) * mix(.35, 1., O) * vec2(1., mix(-1., 1., O)); vec2 pa = p - a; float k = clamp(dot(pa, dir) / dot(dir, dir), 0., 1.); lash = max(lash, fill(length(pa - dir * k - vec2(x * .09 * k * k, 0.)) - .013 * (1. - k), .006)); }
    float r = length(p), th = atan(p.y, p.x), fibre = fbm(vec2(th * 9. + 3. * sin(th), r * 3.)) * .7 + .5 * noise(vec2(th * 34., r * 5.)); vec3 white = vec3(.9 - .25 * smoothstep(.45, 1.2, r)) - .35 * smoothstep(.0, -.16, p.y - up + .14) * vec3(1.);
    vec3 iris = vec3(1., .2, .07) * (.35 + 1.05 * fibre) + vec3(.9, .42, .1) * exp(-abs(r - P - .05) * 16.) * fibre; iris *= 1. - .9 * smoothstep(.4, .5, r); iris *= .55 + .45 * smoothstep(.4, -.3, p.y - .1);
    vec3 ball = mix(white, iris, fill(r - .485, .012)); ball = mix(ball, vec3(.0), fill(r - P, .012)); ball += fill(length(p - vec2(-.16, .19)) - .055, .012) + .5 * fill(length(p - vec2(.17, -.2)) - .025, .012);
    vec3 k = mix(vec3(skin), ball, smoothstep(0., .02, in_)); k *= 1. - .75 * exp(-abs(in_) * 34.) * step(abs(p.x), 1.42); return mix(k, vec3(0.), lash); }`,
  // The sun going down over calm water.
  sunset: () => `
  vec3 scene(vec2 p, float t) { float r = length(p), k = .30 + .28 * smoothstep(1.2, -.4, p.y) + .55 * exp(-r * 1.6); k = mix(k, 1.05, fill(r - .5, .008));
    if (p.y < -.16) { float z = .16 / (-p.y - .12), w = fbm(vec2(p.x * z * 3.4, z * 9. - t * 2.2)); float glint = smoothstep(.42, .7, w + .32 * exp(-p.x * p.x * (2.4 + z * 2.)) - .1); k = .1 + .95 * glint * exp(-abs(p.x) * 1.1); }
    float far = -.16 + .06 * fbm(vec2(p.x * 2.4, 2.)) * smoothstep(.3, 1.5, abs(p.x)) * 2.; if (p.y < far && p.y > -.17) k = .02; return vec3(k); }`,
  moon: () => `
  vec3 scene(vec2 p, float t) { float r = length(p), seas = smoothstep(.42, .62, fbm(p * 2.6 + 3.)), k = .92 - .42 * seas - .12 * fbm(p * 14.); k *= .62 + .38 * sqrt(max(0., 1. - r * r / .5)); return vec3(k * fill(r - .66, .008) + .3 * exp(-max(r - .66, 0.) * 3.) * step(.66, r)); }`,
  eclipse: () => `
  vec3 scene(vec2 p, float t) { float r = length(p), th = atan(p.y, p.x), ray = fbm(vec2(cos(th) * 3.2, sin(th) * 3.2 + t * .25)); float glow = exp(-(r - .5) * (2.6 - 1.7 * ray)) * (.6 + .75 * ray); glow *= smoothstep(.485, .5, r); float bead = .7 * exp(-length(p - vec2(.36, .36)) * 9.) * smoothstep(.2, 1.1, t); return vec3(glow + bead); }`,
  // One drop into still water.
  ripple: () => `
  vec3 scene(vec2 p, float t) { p.y *= 1.5; float r = length(p) + .05 * (fbm(p * 3. + t) - .5), k = .1; for (int i = 0; i < 4; i++) { float n = float(i), e = t * 1.35 + .14 - n * .2; if (e > 0.) k += 1.1 * exp(-abs(r - e) * (22. - n * 2.)) * exp(-e * .75) * (.55 + .9 * fbm(vec2(atan(p.y, p.x) * 3., n))); } k += .9 * fill(r - .1 * exp(-t * 5.), .02); return vec3(k + .14 * fbm(p * vec2(3., 9.))); }`,
  // Heavy cloud, lit from inside. flash 0 to 1 is the lightning, bolt: true draws it as well.
  clouds: (flash = 0, bolt = false) => `
  vec3 scene(vec2 p, float t) { float F = ${num(flash)}; vec2 q = vec2(p.x, p.y * 1.7) + vec2(t * .12, 0.); float n = fbm(q * 1.3 + 1.6 * fbm(q * 1.7 + vec2(0., t * .1))), m = fbm(q * 1.3 + vec2(.07, -.1) + 1.6 * fbm(q * 1.7 + vec2(.05, t * .1 - .08))); float side = clamp((n - m) * 5. + .5, 0., 1.);
    float k = n * n * 1.1 * (.35 + .75 * side) * mix(.75, 1.15, smoothstep(-1., .8, p.y)); k += F * (.25 + 1.2 * smoothstep(.35, .75, n)) * exp(-length(p - vec2(.12, .35)) * 1.1);
    ${bolt ? `float path = .1 + .34 * (noise(vec2(p.y * 2.3, 4.)) - .5) + .12 * (noise(vec2(p.y * 9., 8.)) - .5) + .04 * (noise(vec2(p.y * 31., 2.)) - .5), fork = path + (.25 - p.y) * .55 * step(p.y, .25) + .1 * (noise(vec2(p.y * 13., 21.)) - .5) * step(p.y, .25); float d = abs(p.x - path); k += F * (1.6 * exp(-d * 95.) + .5 * exp(-d * 9.)) * step(-.95, p.y); d = abs(p.x - fork); k += F * .9 * exp(-d * 130.) * step(p.y, .25) * smoothstep(-.7, .1, p.y);` : ''} return vec3(k); }`,
  // Open water in a storm, seen from just above it. rough 0 to 1. flash lights the sky behind. tilt rolls the camera, in radians.
  sea: (rough = .8, flash = 0, tilt = 0) => `
  float R0; float wave(vec2 x) { float h = 0., a = .62, f = .34; mat2 m = mat2(.8, -.6, .6, .8); x *= rot(1.25); x += .5 * vec2(noise(x * .5 + t * .3), noise(x * .5 + 9.)); for (int i = 0; i < 6; i++) { float s = 1. - abs(sin(x.x * f * 2.2 + t * (1.5 + float(i) * .35))) ; float c = 1. - abs(sin(x.y * f * 1.7 - t * 1.1 + float(i))); h += a * (pow(s, 1.7) * .75 + c * s * .4); x = m * x + 3.1; f *= 1.8; a *= .43; } return h * R0; }
  vec3 scene(vec2 p, float time) { R0 = ${num(rough)}; float F = ${num(flash)}; p *= rot(${num(tilt)}); vec3 o = vec3(0., 1.75 + .25 * sin(t * 1.4), t * 1.3), r = normalize(vec3(p.x, p.y - .12, 1.7)); vec2 q = vec2(p.x, p.y * 1.7); float n = fbm(q * 1.5 + vec2(t * .15, 0.) + fbm(q * 2.4)); float sky = .06 + .5 * n * n + .34 * exp(-abs(p.y - .1) * 4.5) * (.6 + n) + F * (.3 + n); if (r.y > .05) return vec3(sky);
    float z = .6, e = 0.; for (int i = 0; i < 74; i++) { vec3 w = o + r * z; e = w.y - wave(w.xz); if (e < .004 * z || z > 34.) break; z += e * .55 + .004; } if (z > 34.) return vec3(sky);
    vec3 w = o + r * z; vec2 d = vec2(.012 * z, 0.); float h = wave(w.xz); vec3 N = normalize(vec3(h - wave(w.xz + d.xy), d.x, h - wave(w.xz + d.yx))); float fres = pow(1. - max(dot(N, -r), 0.), 4.); vec3 l = normalize(vec3(.1, .28, 1.)); float gl = pow(max(dot(reflect(r, N), l), 0.), 26.);
    float foam = smoothstep(.62, 1.02, h / max(R0, .05) + .42 * (fbm(w.xz * 5.) - .5)) * (.4 + .6 * noise(w.xz * 16.)); float k = .02 + .42 * fres * (1. + 1.5 * F) + gl * (.75 + F) + foam * (.52 + .5 * F); return vec3(mix(k, sky, smoothstep(8., 34., z) * .85)); }`,
  // A lighthouse on its rock in the rain. turn is where the beam points, in radians. lamp 0 to 1.
  lighthouse: (turn = 't * 1.6', lamp = 1) => `
  vec3 scene(vec2 p, float t) { float A = ${num(turn)}, L = ${num(lamp)}; vec2 at = vec2(.62, .36), q = vec2(p.x, p.y * 1.7) + vec2(t * .1, 0.); float n = fbm(q * 1.4 + 1.4 * fbm(q * 1.9)), k = .05 + .42 * n * n * smoothstep(-.7, .9, p.y);
    vec2 v = p - at; float d = length(v), c = cos(A), front = sin(A), th = atan(v.y, abs(v.x) + 1e-4) + .05; float side = step(0., v.x * c); float reach = abs(c), wide_ = .05 + .32 * (1. - reach); float beam = exp(-pow(th / wide_, 2.)) * (side * (.55 + .45 * reach) + (1. - side) * .32 * reach) * (1.25 / (1. + d * .75)); beam *= .62 + .75 * fbm(vec2(d * 3. - t * 1.5, th * 6. + t * .3)); k += L * beam * 1.05; k += L * (.5 * exp(-d * 5.) + max(front, 0.) * max(front, 0.) * 1.1 * exp(-d * 2.6));
    vec2 rq = p * rot(.22); float lane = floor(rq.x * 190.), rain = step(.965, h2(vec2(lane, floor(rq.y * 4. + t * 24. + h2(vec2(lane, 1.)) * 9.)))) * .16; k += rain * (.35 + 2.4 * L * beam);
    float rock = -.42 + .5 * exp(-pow((p.x - .72) * 1.7, 2.)) * .8 + .16 * (fbm(vec2(p.x * 5., 3.)) - .5) - .25 * smoothstep(.2, -1., p.x); float w = mix(.115, .07, smoothstep(-.1, .3, p.y)); float body = max(abs(v.x) - w, max(p.y - .27, -.4 - p.y)); body = min(body, max(abs(v.x) - .105, abs(p.y - .275) - .014)); float glass = max(abs(v.x) - .055, abs(p.y - .36) - .07); body = min(body, max(max(abs(v.x) - .075, p.y - .5 + abs(v.x) * .9), .43 - p.y));
    float solid = max(fill(body, .004), fill(p.y - rock, .006)); float shade = .015 + .05 * smoothstep(.0, -.1, v.x) * fill(body, .004) + .05 * fbm(p * 14.) * fill(p.y - rock, .006); k = mix(k, shade, solid); k = mix(k, L * 1.3 + .02, fill(glass, .004)); k = mix(k, 0., fill(glass, .004) * smoothstep(.004, .001, abs(abs(v.x) - .02))); k += L * 1.2 * exp(-d * 22.);
    if (p.y < -.62) { float z = .22 / (-p.y - .5), s = fbm(vec2(p.x * z * 5., z * 8. + t * 1.6)); k = .02 + .35 * smoothstep(.5, .75, s) * (.4 + L * exp(-abs(p.x - .62) * 1.2)); } k = mix(k, .85, smoothstep(.55, .75, fbm(vec2(p.x * 7., p.y * 9. - t * 2.))) * exp(-pow((p.y + .62 - .1 * abs(sin(t * 2. + p.x * 2.))) * 11., 2.))); return vec3(k); }`,
  // The great lens of a lighthouse, ring inside ring. lamp 0 to 1 lights it.
  lens: (lamp = 'smoothstep(0., .4, t)') => `
  vec3 scene(vec2 p, float t) { float L = ${num(lamp)}, r = length(p), th = atan(p.y, p.x), k = .03; float n = floor((r - .2) / .085), f = fract((r - .2) / .085); if (r > .2 && r < 1.05) { float tone = .5 + .5 * sin(th * 2. + n * 1.3 + t * 1.6); k = mix(.05, .32, f) * (.5 + tone) + L * (.18 + .9 * pow(f, 2.5) * (.45 + .75 * tone)) * exp(-r * .8); k *= smoothstep(0., .1, f) * smoothstep(1., .94, f); } if (r < .2) k = .1 + L * (1.3 - r * 2.); if (r > 1.05) k = .02 + .1 * step(abs(fract(th * 2.546) - .5), .06); k *= 1. - .75 * step(abs(fract(th * .955 + .5) - .5), .008) * step(.2, r); k += L * (.75 * exp(-r * 3.4) + .35 * exp(-abs(p.y) * 16.) * exp(-abs(p.x) * .9)); return vec3(k); }`,
  // A boiling star. x and y are where its middle sits, r its size. In colour, for glsl().
  star: (y = 0, r = .5, x = 0) => sight.sky() + `
  vec3 scene(vec2 p, float time) { vec2 q = p - vec2(${num(x)}, ${num(y)}); float d = length(q), R = ${num(r)}; vec2 u = q / R; float k = sqrt(max(0., 1. - dot(u, u))); vec2 w = u / (1. + k) * 5.; float b = fbm(w + fbm(w * 1.6 + t * .25) * 1.6 + vec2(t * .12, 0.)); vec3 hot = mix(vec3(.72, .12, .02), vec3(1., .82, .3), smoothstep(.25, .72, b)); hot = mix(hot, vec3(1., .97, .8), smoothstep(.62, .85, b)); hot *= .62 + .5 * k; float ray = fbm(vec2(atan(q.y, q.x) * 3., t * .3)); vec3 far = stars(p) + vec3(1., .42, .1) * exp(-(d - R) * (3.4 - 1.6 * ray) / R * .8) * .85; return mix(far, hot, smoothstep(.004, -.004, d - R)); }`,
  // A planet, turning, lit from above. Its colour is the first one you pass. kind: 'rock', 'sea' (land, clouds and water), 'gas' (stripes and a great storm) or 'ice' (smooth, with thin cloud). In colour, for glsl().
  planet: (r = .34, kind = 'rock', ring = false) => sight.sky() + `
  float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0., 1.); return mix(mix(mix(h3(i), h3(i + e.yxx), f.x), mix(h3(i + e.xyx), h3(i + e.yyx), f.x), f.y), mix(mix(h3(i + e.xxy), h3(i + e.yxy), f.x), mix(h3(i + e.xyy), h3(i + e.yyy), f.x), f.y), f.z); }
  float f3(vec3 p) { float s = 0., k = .5; for (int i = 0; i < 6; i++) { s += k * n3(p); p = p * 2.03 + 5.3; k *= .5; } return s; }
  vec3 scene(vec2 p, float time) { p.y += .02; float R = ${num(r)}, d = length(p); vec3 k = stars(p); vec2 u = p / R; float z = sqrt(max(0., 1. - dot(u, u))); vec3 N = vec3(u, z), l = normalize(vec3(-.3, .82, .5));
    // The place on the ground under this pixel, with the planet tipped over a little and turning.
    vec3 g = N; g.xy *= rot(.3); g.xz *= rot(t * .28); float up = g.y; vec3 body, n = N; float shine = 0.;
    ${{
      rock: `float x = f3(g * 2.4 + 3.), y = f3(g * 7. + 9.); body = mix(a * .32, a * 1.05, smoothstep(.3, .62, x)) * (.7 + .6 * y); body = mix(body, vec3(1., .95, .9), smoothstep(.86, .92, abs(up) + .14 * (y - .5))); vec2 e = vec2(.012, 0.); n = normalize(N + 1.6 * vec3(y - f3((g + e.xyy) * 7. + 9.), y - f3((g + e.yxy) * 7. + 9.), 0.));`,
      sea: `float x = f3(g * 1.7 + 5.2) + .22 * (f3(g * 6. + 2.) - .5), land = smoothstep(.5, .515, x), dry = smoothstep(.62, .2, abs(up)) * smoothstep(.42, .6, f3(g * 3. + 8.)); body = mix(mix(a * .16, a * .55, smoothstep(.36, .5, x)), mix(vec3(.1, .24, .08), vec3(.6, .46, .26), dry) * (.6 + .9 * f3(g * 9.)), land); body = mix(body, vec3(.95), smoothstep(.84, .9, abs(up) + .12 * (x - .5))); vec3 w = g + .35 * vec3(f3(g * 2. + t * .04), 0., f3(g * 2. + 4.)); float cloud = smoothstep(.5, .74, f3(w * vec3(2.6, 5., 2.6) + 1.)); body = mix(body, vec3(1.), cloud * .92); shine = (1. - land) * (1. - cloud);`,
      gas: `float swirl = f3(g * vec3(2.2, 7., 2.2) + vec3(t * .05, 0., 0.)) - .5; vec2 spot = vec2(atan(g.x, g.z) + 2.05, (up + .3) * 2.4); float eye = length(spot * vec2(1., 1.5)); float y = up * 7.5 + swirl * (1.1 + 2.5 * exp(-eye * eye * 5.)) ; float x = .5 + .5 * sin(y * 1.9 + 1.3 * sin(y * .73 + 1.)); x = mix(x, f3(vec3(g.x * 3., y * 3., g.z * 3.)), .35); body = mix(mix(a * vec3(.5, .33, .25), a * vec3(.9, .72, .58), smoothstep(.15, .45, x)), mix(a, vec3(1., .96, .88), .6), smoothstep(.45, .8, x)); ${ring ? 'body = mix(body, a * .95, .6);' : 'body = mix(body, a * vec3(.95, .42, .26), smoothstep(.36, .26, eye) * .9); body = mix(body, vec3(1., .95, .86), smoothstep(.06, .0, abs(eye - .39)) * .55);'}`,
      ice: `float x = f3(vec3(g.x * 1.2, up * 6., g.z * 1.2) + f3(g * 2.) * .6), wisp = smoothstep(.56, .78, f3(g * vec3(2., 14., 2.) + 3.)) * smoothstep(.75, .2, abs(up)); body = a * (.55 + .7 * x); body = mix(body, vec3(.92, .96, 1.), wisp * .6);`,
    }[kind] ?? 'body = a;'}
    float lit = smoothstep(-.1, .8, dot(n, l)); body = body * (.012 + 1.5 * lit) + shine * pow(max(dot(reflect(vec3(0., 0., -1.), N), l), 0.), 26.) * vec3(1., .85, .6) * .8; float air = ${kind === 'rock' ? '.25' : '1.'}, day = smoothstep(-.35, .7, dot(N, l)); vec3 glow = mix(a, vec3(.6, .8, 1.), ${kind === 'sea' ? '.35' : '0.'}); body += glow * pow(1. - z, 2.6) * day * .85 * air;
    k += glow * exp(-max(d - R, 0.) / R * 13.) * .55 * smoothstep(-.6, .9, u.y - u.x * .3) * air; ${ring ? 'body *= 1. - .7 * smoothstep(.09, .0, abs(dot(N.xy, vec2(.34, .94)) - .24 + .1 * N.x * N.x)) * smoothstep(-.35, .15, N.y);' : ''} k = mix(k, 1. - exp(-body * 1.35), smoothstep(.003, -.003, d - R));
    ${ring ? 'float c = .94, s = .34; vec2 e = mat2(c, s, -s, c) * p; e.y *= 3.6; float rr = length(e) / R, line = noise(vec2(rr * 34., 1.)) * .6 + noise(vec2(rr * 110., 4.)) * .4; float band = smoothstep(1.24, 1.32, rr) * smoothstep(2.26, 2.2, rr) * (.25 + .75 * line) * (1. - .94 * smoothstep(.045, .03, abs(rr - 1.93))) * mix(.45, 1., smoothstep(1.4, 1.6, rr)); float shade = 1. - .85 * smoothstep(1.02, .9, abs(p.x + p.y * .3) / R) * smoothstep(-.02, -.12, p.y / R); if (d > R || e.y < 0.) k = mix(k, mix(a, vec3(1., .95, .85), .3) * (.35 + .75 * line) * shade, band * .95);' : ''} return k; }`,
  // Gives you stars(p) to put behind something of your own. sight.space() is only the stars.
  sky: () => `
  vec3 stars(vec2 p) { vec3 k = vec3(.022, .026, .07) + .03 * vec3(.5, .3, 1.) * (sin(p.x * 1.3 + p.y) * .5 + .5); for (int i = 0; i < 2; i++) { float n = float(i), z = 16. + n * 15.; vec2 c = floor(p * z), f = fract(p * z) - .5; float h = h2(c + n * 7.); f -= (vec2(h2(c + 3.), h2(c + 5.)) - .5) * .6; k += (1. - .9 * smoothstep(-.3, -.5, p.y) * smoothstep(1., .5, abs(p.x) * 1.6)) * step(.86, h) * exp(-dot(f, f) * 260.) * (.35 + .65 * sin(t * 2. + h * 90.) * .5 + .3); } return k; }`,
  space: () => sight.sky() + 'vec3 scene(vec2 p, float time) { return stars(p); }',
};

/** A dark studio with one object in it, lit and mirrored for every pixel. Describe the object and get a product shot.
 *  shape   GLSL that returns how far p is from the object: 'slab(p, vec3(.4, .8, .05), .06)'. length(p) - .6 is a ball. min() joins two.
 *  colour  GLSL for its colour at p. shine 0 is matt, 1 is polished; metal: true gives the shine that colour. glow is light it gives off, and spill is what that throws on the table.
 *  light   how bright the studio light is, side the angle it stands at. Move side and the shine slides along the edges.
 *  eye, look, near   where the camera is, where it points, how long the lens is: a larger number makes the thing larger. floor is the height of the table.
 *  Everything may use t, the seconds. Draw it with glsl(studio({ ... }), q, colours): a, b, c and d are your four colours. */
const studio = ({ shape = 'length(p) - .6', colour = 'a', shine = '.7', metal = false, glow = 'vec3(0.)', spill = 'vec3(0.)', light = '1.', side = '2.5', eye = 'vec3(0., .2, 4.6)', look = 'vec3(0., .05, 0.)', near = 2.6, floor = -.76, back = 'vec3(0.)' } = {}) => `
  float shape(vec3 p) { return ${shape}; }
  float map(vec3 p) { return min(shape(p), p.y - ${num(floor)}); }
  vec3 bend(vec3 p) { vec2 e = vec2(.0012, 0.); return normalize(vec3(map(p + e.xyy) - map(p - e.xyy), map(p + e.yxy) - map(p - e.yxy), map(p + e.yyx) - map(p - e.yyx))); }
  float strip(vec3 r, float A) { vec3 l = vec3(sin(A), .25, cos(A)); return step(0., dot(r, l)) * smoothstep(.27, .1, abs(dot(r, normalize(cross(l, vec3(0., 1., 0.)))))) * smoothstep(-.4, .1, r.y) * smoothstep(1., .6, r.y); }
  float walk(vec3 o, vec3 v, float far) { float s = 0.; for (int i = 0; i < 110; i++) { float d = map(o + v * s); s += d * .9; if (d < .0008 || s > far) break; } return s; }
  vec3 skin(vec3 p, vec3 v) {
    vec3 n = bend(p); float L = ${num(light)}, A = ${num(side)};
    if (shape(p) > .004) { float under = smoothstep(0., .5, shape(p)); return vec3(.045) * L * exp(-dot(p.xz, p.xz) * .4) * under + ${spill} * .5 / (1. + 1.6 * dot(p.xz, p.xz)) * under; }
    vec3 r = reflect(v, n), base = ${colour}, sun = normalize(vec3(sin(A), .8, cos(A))); float S = clamp(${num(shine)}, 0., 1.), rim = pow(1. - max(dot(n, -v), 0.), 4.), hit = strip(r, A) + .55 * strip(r, A + 2.5);
    vec3 k = base * (.015 + L * (.42 * max(dot(n, sun), 0.) + .1 * max(n.y, 0.)) * (1. - S * .75)); return k + L * (hit * S * ${metal ? 'mix(vec3(1.), base, .85) * 1.2' : 'vec3(.92, .96, 1.)'} + rim * .16 * (.4 + S) + .13 * S * smoothstep(-.6, 1., r.y + .9 * dot(r, sun))) + ${glow};
  }
  vec3 scene(vec2 p, float t) {
    vec3 eye = ${eye}, f = normalize(${look} - eye), s = normalize(cross(f, vec3(0., 1., 0.))), u = cross(s, f), v = normalize(f * ${num(near)} + s * p.x + u * p.y), k = ${back}; float d = walk(eye, v, 14.);
    if (d < 13.) { vec3 q = eye + v * d, c1 = skin(q, v); if (shape(q) > .004) { vec3 r = reflect(v, vec3(0., 1., 0.)); r = normalize(r + .012 * (vec3(h2(q.xz * 91.), 0., h2(q.zx * 77.)) - .5)); vec3 o = q + vec3(0., .004, 0.); float m = walk(o, r, 5.); c1 += (.1 + .5 * pow(1. - max(-v.y, 0.), 4.)) * (m < 5. ? skin(o + r * m, r) : k * .5); c1 = mix(k, c1, exp(-max(d - 4., 0.) * .32)); } k = c1; }
    return pow(1. - exp(-k * 1.55), vec3(.86));
  }`;

/** Be a small thing inside a big one, looking out: a letter in a letterbox, a coin in a jar, bread in a toaster.
 *  hole    GLSL, how far p is from the edge of the opening, less than 0 inside it. A round one is 'length(p) - .5', a slot is a box. Its middle must be open.
 *  view    GLSL colour of what is outside, at p. This is the story: something comes, looks in, goes away. May call functions you put in `more`.
 *  wall    GLSL colour of the walls. `deep` is 0 at the opening and 1 beside you, `w` is the place on the edge of the opening, `n` points inwards.
 *  light   GLSL colour of the light that falls in. Change it when the view changes. glow is light from the walls themselves.
 *  look    vec2 that sways the view a little, as if you had a head.
 *  Draw it with glsl(inside({ ... }), q, colours). */
const inside = ({ hole = 'length(p) - .5', view = 'mix(vec3(.55, .75, .95), vec3(1.), .5 + .5 * p.y)', wall = 'a', light = 'vec3(1.)', glow = 'vec3(0.)', look = 'vec2(0.)', more = '' } = {}) => `
  ${more}
  float hole(vec2 p) { return ${hole}; }
  vec3 outside(vec2 p) { return ${view}; }
  vec3 scene(vec2 at_, float time) { vec2 p = at_ + ${look}; float away = hole(p); vec3 L = ${light};
    // Slide this point towards the middle until it meets the edge. How far it had to go is how close to you that bit of wall is.
    float lo = 0., hi = 1.; for (int i = 0; i < 18; i++) { float m = (lo + hi) / 2.; if (hole(p * m) < 0.) lo = m; else hi = m; }
    float deep = away < 0. ? 0. : 1. - lo; vec2 w = p * lo, e = vec2(.003, 0.), n = -normalize(vec2(hole(w + e.xy) - hole(w - e.xy), hole(w + e.yx) - hole(w - e.yx)) + 1e-6);
    vec3 k = (${wall}) * (.02 + L * (1.15 * exp(-deep * 5.) + .1 * exp(-deep * 1.6)) * (.72 + .28 * dot(n, vec2(0., -1.)))) + ${glow}; k += L * .5 * exp(-deep * 90.);
    vec3 o = outside(p) * smoothstep(0., -.05, away) + outside(p) * .55 * (1. - smoothstep(0., -.05, away)); k = mix(k, o, smoothstep(.003, -.003, away)); return k + L * .1 * exp(-abs(away) * 9.); }`;
