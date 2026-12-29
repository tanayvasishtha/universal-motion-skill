// Words as large as buildings, in real sunlight, with somebody walking under them. For a launch or a belief: the word is the place.
//
//   const OWN = monument('OWN');
//   shot('own', 60, q => OWN({ light: 'gold', eye: [-1.6 + q * .2, .12, 2.6], aim: [0, .5, 0], people: [[-.4 + q * .06, 1.2]] }))
//
// Capital letters are 1 high and somebody is .06, so the camera is a person at .06 and a bird at 3. The word stands on 0, from left to right, and looks towards +z.
const SUNS = {
  // sun: where it stands, [x, y, z]. high and low: the sky above and at the horizon. stone and earth: what the letters and the ground are made of. Colours are red, green, blue, and more than 1 is bright.
  noon: { sun: [-.55, .62, .55], glow: [2.5, 2.3, 2.0], high: [.03, .16, .62], low: [.32, .58, .95], stone: [.86, .84, .80], earth: [.80, .66, .47], disc: .03 },
  gold: { sun: [.72, .20, .42], glow: [3.4, 1.75, .62], high: [.10, .20, .50], low: [1.15, .58, .24], stone: [.88, .62, .40], earth: [.74, .44, .24], disc: .06 },
  pink: { sun: [-.62, .42, .50], glow: [2.7, 2.1, 1.7], high: [.02, .10, .50], low: [.10, .30, .85], stone: [.90, .06, .20], earth: [.88, .34, .20], disc: .03 },
  red: { sun: [.0, .13, -1], glow: [3.6, .75, .22], high: [.32, .012, .012], low: [1.35, .20, .05], stone: [.12, .02, .02], earth: [.22, .03, .02], disc: .30 },
  dawn: { sun: [.12, .10, -1], glow: [3.4, 2.0, 1.1], high: [.10, .22, .58], low: [1.35, .70, .50], stone: [.34, .26, .28], earth: [.55, .38, .34], disc: .17 },
  blue: { sun: [-.5, .5, -.35], glow: [.55, .80, 1.7], high: [.004, .010, .055], low: [.025, .055, .20], stone: [.42, .46, .56], earth: [.22, .26, .36], disc: .045 },
  white: { sun: [-.5, .7, .6], glow: [1.5, 1.5, 1.5], high: [.80, .83, .88], low: [1.0, 1.0, 1.0], stone: [.93, .93, .93], earth: [.88, .88, .89], disc: 0 },
  black: { sun: [.75, .32, -.28], glow: [3.0, 2.9, 2.8], high: [.002, .002, .003], low: [.010, .010, .012], stone: [.32, .32, .33], earth: [.10, .10, .105], disc: 0 },
};
const STONES = new Map();
/** How far every spot is from the edge of the letters, in heights of a capital: less than 0 inside. */
function carve(text, font, weight, gap) {
  const key = `${text}|${font}|${weight}|${gap}`; if (STONES.has(key)) return STONES.get(key);
  const FINE = 3, px = 300 * FINE, edge = 90 * FINE, probe = document.createElement('canvas').getContext('2d'); probe.font = `${weight} 1000px ${font}`; const cap = probe.measureText('H').actualBoundingBoxAscent || 700, size = px / cap * 1000, wide = [...text].map(c => probe.measureText(c).width / 1000 * size + gap * px); let x = 0; const ends = wide.map(v => x += v), long = Math.max(1, x - gap * px), w = Math.min(4095 * FINE, Math.ceil((long + edge * 2) / FINE) * FINE), h = px + edge * 2, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true }); g.font = `${weight} ${size}px ${font}`; g.textBaseline = 'alphabetic'; [...text].forEach((ch, i) => g.fillText(ch, edge + ends[i] - wide[i], edge + px));
  const from = g.getImageData(0, 0, w, h).data; if (!(from instanceof Uint8ClampedArray)) return { map: { w: 1, h: 1, data: [] }, wide: long / px, ends: ends.map(e => (e - gap * px / 2 - long / 2) / px), area: [1, 1, 0] }; // `dry` has no canvas
  const out = new Float32Array(w * h), into = new Float32Array(w * h), FAR = 1e10; for (let i = 0; i < w * h; i++) { const a = from[i * 4 + 3] / 255; out[i] = a >= .5 ? Math.max(0, .5 - a) ** 2 : a > 0 ? (.5 - a) ** 2 : FAR; into[i] = a <= .5 ? Math.max(0, a - .5) ** 2 : a < 1 ? (a - .5) ** 2 : FAR; }
  const n = Math.max(w, h), f = new Float64Array(n), v = new Uint32Array(n), z = new Float64Array(n + 1), line = (d, at, step, count) => { v[0] = 0; z[0] = -FAR; z[1] = FAR; for (let q = 0; q < count; q++) f[q] = d[at + q * step]; for (let q = 1, k = 0, s; q < count; q++) { do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = FAR; } for (let q = 0, k = 0; q < count; q++) { while (z[k + 1] < q) k++; const r = v[k]; d[at + q * step] = f[r] + (q - r) * (q - r); } };
  for (const d of [out, into]) { for (let i = 0; i < w; i++) line(d, i, w, h); for (let i = 0; i < h; i++) line(d, i * w, 1, w); }
  const w2 = w / FINE, h2 = h / FINE, data = new Float32Array(w2 * h2); for (let i = 0; i < h; i++) for (let j = 0, row = (h2 - 1 - Math.floor(i / FINE)) * w2; j < w; j++) data[row + Math.floor(j / FINE)] += (Math.sqrt(out[i * w + j]) - Math.sqrt(into[i * w + j])) / px / FINE / FINE; // upside down, as the card reads it
  const stone = { map: { w: w2, h: h2, data }, wide: long / px, ends: ends.map(e => (e - gap * px / 2 - long / 2) / px), area: [w / px, h / px, edge / px] }; STONES.set(key, stone); return stone;
}
/**
 * monument(text, { font, weight, deep, gap }): deep is how thick the letters are, gap the room between them. Up to 12 letters, and short words are the strongest. It draws with
 *   light   'noon' 'gold' 'pink' 'red' 'dawn' 'blue' 'white' 'black', or your own { ...SUNS.gold, stone: [.9, .2, .1] }. A new light on a cut is a new picture. red and dawn have the sun behind the word.
 *   eye, aim, near, roll   where the camera is, what it looks at, the lens (1.2 is very wide and makes things tower, 4 is from far away), and its tilt in degrees
 *   people  up to eight of [x, z, walk]: walk is seconds, and their legs go. Without anybody nobody can tell that it is large
 *   letters (i, n) => ({ up, back, lean }) moves each letter: up -1.1 is under the ground, back is towards the horizon, lean is degrees. Let them rise with spring(q, i * .06)
 *   rows, every   more of the same word behind it, to the horizon, and how far apart. The first is at 0
 *   cut     [slide, height, slope]: sliced through, and the upper part slides. wet 0 to 1: a floor of water. haze 0 to 1. rays 0 to 1: light through the gaps
 *   dust    [x, z, much, wide]: a cloud where something heavy lands. Let much rise fast to 1 and die slowly, and wide grow
 * Extra: .wide is how wide the word is. .far(near) is the z where the camera sees all of it, straight on, on any shape of page: eye: [0, .07, NO.far(1.5)], near: 1.5
 */
const monument = (text, { font = null, weight = 700, deep = .17, gap = .02 } = {}) => {
  if ([...text].length > 12) throw new Error(`monument('${text}'): twelve letters at the most. Short words are larger.`);
  let stone; const get = () => stone ??= carve(text, font ?? FONT, weight, gap);
  const draw = ({ light = 'gold', eye = [-1.4, .1, 3], aim = [0, .5, 0], near = 1.7, roll = 0, people = [], letters = null, rows = 0, every = 1.4, cut = null, wet = 0, haze = .35, rays = .3, dust = null, passes = 2 } = {}) => {
    const s = get(), l = typeof light === 'string' ? SUNS[light] : light; if (!l) throw new Error(`No light called '${light}'. There is: ${Object.keys(SUNS).join(', ')}`);
    // Where every letter is, looked up by how far along the word you are: a loop over the letters, inside the light, would take a minute to build.
    const n = s.ends.length, CELLS = 512, table = new Float32Array(CELLS * 8);
    if (letters) { const moved = s.ends.map((_, i) => { const m = letters(i, n) ?? {}; return [m.up ?? 0, -(m.back ?? 0), (m.lean ?? 0) * Math.PI / 180]; }); for (let c = 0; c < CELLS; c++) { const x = ((c + .5) / CELLS - .5) * (s.wide + .2); let i = 0; while (i < n - 1 && x > s.ends[i]) i++; table.set([i < n - 1 ? s.ends[i] : 99, ...moved[i]], c * 4); table.set([i ? s.ends[i - 1] : -99, 0, 0, 0], (CELLS + c) * 4); } }
    const who = Array.from({ length: 8 }, (_, i) => people[i] ? [people[i][0], people[i][1], people[i][2] ?? 0, 1] : [0, -999, 0, 0]), code = `#define LOOSE ${+!!letters}\n#define CUT ${+!!cut}\n#define ROWS ${+(rows > 0)}\n#define FOLK ${+(people.length > 0)}\n#define BOUNCES ${wet > 0 ? 2 : 1}\n#define RAYS ${+(rays > 0)}\n#define DUST ${+(!!dust && dust[2] > 0)}\n${MONUMENT}`;
    return glsl(code, NOW, ['#000000', '#000000', '#000000', '#000000'], passes, { slow: 8, word: { map: s.map }, ...(letters ? { places: { table, w: CELLS } } : {}), area: [...s.area, deep], eye, aim, lens: [near, roll * Math.PI / 180, rows, every], sun: l.sun, glow: l.glow, high: l.high, low: l.low, stone: l.stone, earth: l.earth, air: [l.disc, haze, wet, rays], ...(people.length ? { who } : {}), ...(cut ? { slice: [cut[0], cut[1] ?? .5, cut[2] ?? .2, 1] } : {}), ...(dust && dust[2] > 0 ? { cloud: [dust[0], dust[1], dust[2], dust[3] ?? 1] } : {}), long_: s.wide + .2 }); };
  draw.far = (near = 1.5, fills = .9) => get().wide / 2 * near * H / W / fills + deep;
  return Object.defineProperty(draw, 'wide', { get: () => get().wide });
};
const MONUMENT = `
  uniform sampler2D word, places; uniform vec4 area, lens, air, slice; uniform vec3 eye, aim, sun, glow, high, low, stone, earth; uniform vec4 who[8], cloud; uniform float long_;
  float held = 0.; // 1 when the last distance was only a safe step, and not something that throws a shadow
  float flat_(vec2 q) { vec2 full = area.xy, u = (q + vec2(full.x * .5, area.z)) / full, c = clamp(u, vec2(.002), vec2(.998)); return texture2DLodEXT(word, c, 0.).r + length((u - c) * full); }
  float solid(vec3 p) { float guard = 99.; held = 0.;
  #if LOOSE
    float x = clamp(p.x / long_ + .5, .001, .999); vec4 L = texture2DLodEXT(places, vec2(x, .25), 0.); float before = texture2DLodEXT(places, vec2(x, .75), 0.).x; guard = min(abs(L.x - p.x), abs(p.x - before)) + .025; p.y -= L.y; p.z -= L.z; float s = sin(L.w), k = cos(L.w); p.yz = vec2(k * p.y - s * p.z, s * p.y + k * p.z);
  #endif
    vec2 w = vec2(flat_(p.xy), abs(p.z) - area.w); float d = min(max(w.x, w.y), 0.) + length(max(w, 0.)) - .004; if (guard < d) { held = 1.; d = guard; } return d; }
  float walls(vec3 p) { float room = 99., d;
  #if ROWS
    float id = clamp(floor(-p.z / lens.w + .5), 0., lens.z); p.z += id * lens.w; if (abs(p.z) < lens.w * .5) room = max(.02, lens.w - abs(p.z) - area.w);
  #endif
  #if CUT
    float side = p.y - slice.y - p.x * slice.z; d = solid(side > 0. ? p - vec3(slice.x, slice.x * slice.z, 0.) : p); d = max(d, .007 - abs(side)); if (abs(side) + .02 < d) { held = 1.; d = abs(side) + .02; }
  #else
    d = solid(p);
  #endif
    if (room < d) { held = 1.; d = room; } return d; }
  float stick(vec3 p, vec3 a, vec3 b, float r) { vec3 w = p - a, v = b - a; return length(w - v * clamp(dot(w, v) / dot(v, v), 0., 1.)) - r; }
  float folk(vec3 p) {
  #if FOLK
    vec4 m = who[0]; float near = 99.; for (int i = 0; i < 8; i++) { float e = length(p.xz - who[i].xy); if (e < near) { near = e; m = who[i]; } }
    vec3 q = (p - vec3(m.x, 0., m.y)) / .062; float s = sin(m.z * 6.5) * .17 * (p.z > m.y ? 1. : -1.); q.z = abs(q.z);
    float d = min(stick(q, vec3(0., .5, 0.), vec3(s, .03, .045), .055), stick(q, vec3(0., .52, 0.), vec3(.01, .78, 0.), .105)); d = min(min(d, stick(q, vec3(0., .78, .10), vec3(-s * .8, .48, .14), .035)), length(q - vec3(.015, .945, 0.)) - .078); return d * .062;
  #else
    return 99.;
  #endif
  }
  float map(vec3 p) { float d = walls(p), f = folk(p); if (f < d) { held = 0.; d = f; } return d; }
  vec3 heaven(vec3 r, vec3 l) { float up = max(r.y, 0.), c = max(dot(r, l), 0.); vec3 k = mix(low, high, 1. - exp(-up * 3.6)); k += glow * (.10 * pow(c, 6.) + .16 * pow(c, 40.)) * (.4 + air.x * 3.); float streak = fbm(vec2(atan(r.x, -r.z) * 2.2, r.y * 13.) + 3.); k = mix(k, k * 1.18 + glow * .035, smoothstep(.48, .78, streak) * smoothstep(.0, .10, r.y) * smoothstep(.62, .18, r.y) * .8);
    if (air.x > 0.) { float a = acos(clamp(dot(r, l), -1., 1.)); k = mix(k, glow * 1.25, smoothstep(air.x, air.x - .004, a) * smoothstep(-.02, .02, r.y)); k += glow * .30 * exp(-max(a - air.x, 0.) * 7.); } return k; }
  vec3 fogged(vec3 c, float t, vec3 r, vec3 l) { vec3 f = mix(low * .85, glow * .5 + low * .5, .55 * pow(max(dot(r, l), 0.), 5.)); return mix(c, f, 1. - exp(-max(t - 1.5, 0.) * .21 * air.y)); }
  vec3 block(vec3 p, vec3 n) { vec2 u = abs(n.z) > .5 ? p.xy : abs(n.x) > .5 ? p.zy : p.xz; float cloud = fbm(u * 3.1 + 2.), fine = noise(u * vec2(52., 18.)), drip = noise(vec2(u.x * 34., u.y * 2.6)); float seam = smoothstep(.0035, .001, abs(fract(u.y * 4. + .5) - .5) / 4.) + .7 * smoothstep(.003, .001, abs(fract(u.x * 2.4 + floor(u.y * 4. + .5) * .5) - .5) / 2.4); return stone * (.80 + .28 * cloud + .10 * (fine - .5)) * (1. - .16 * smoothstep(.55, .9, drip)) * (1. - .26 * min(seam, 1.)); }
  vec3 film(vec3 x) { return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
  vec3 scene(vec2 v, float time) { vec3 l = normalize(sun), f = normalize(aim - eye), s = normalize(cross(f, vec3(0., 1., 0.))), u = cross(s, f); v *= rot(lens.y); vec3 first = normalize(f * lens.x + s * v.x + u * v.y) + 1e-5, r = first, o = eye, col = vec3(0.), share = vec3(1.); float gone = 0.;
    for (int b = 0; b < BOUNCES; b++) { float t = 0., hit = 0.; for (int i = 0; i < 120; i++) { vec3 p = o + r * t; float d = map(p); if (d < .0006 + t * .0003) { hit = 1.; break; } t += d * .92; if (t > 40. || (r.y > 0. && p.y > 2.6) || p.y < -.2) break; }
      float g = r.y < -.0004 ? -o.y / r.y : 99.; if (hit < .5) t = 99.; bool ground = g < t; t = min(t, g); if (b == 0) gone = min(t, 7.);
      if (t > 60.) { col += share * heaven(r, l); break; }
      vec3 p = o + r * t, n, base; float rough = .05;
      if (ground) { float near = exp(-t * .22); vec2 q = p.xz * 5.; float h = fbm(q), a = noise(q * 3. + vec2(.3, 0.)) - noise(q * 3. - vec2(.3, 0.)), e = noise(q * 3. + vec2(0., .3)) - noise(q * 3. - vec2(0., .3)); n = normalize(vec3(a * .16 * near, 1., e * .16 * near)); base = earth * (.86 + .28 * h + .10 * (h2(floor(p.xz * 420.)) - .5) * exp(-t * 2.2)); rough = .02; }
      else { vec3 m = vec3(0.); for (int i = 0; i < 4; i++) { float k = float(i); vec3 e = k < .5 ? vec3(1., -1., -1.) : k < 1.5 ? vec3(-1., -1., 1.) : k < 2.5 ? vec3(-1., 1., -1.) : vec3(1.); m += e * map(p + e * .0014); } n = normalize(m); bool man = folk(p) < walls(p); base = man ? stone * .14 + .015 : block(p, n); if (man) rough = 0.; }
      float sunny = max(dot(n, l), 0.), k = 1., e = .006; vec3 w = p + n * .004; if (sunny > 0.) for (int i = 0; i < 44; i++) { vec3 q = w + l * e; float d = map(q); if (held < .5) k = min(k, 26. * d / (e + .05)); if (k < .02 || q.y > 1.9 || e > 14.) break; e += clamp(d, .007, .5); } sunny *= smoothstep(0., 1., clamp(k, 0., 1.));
      float ao = 0., w2 = 1.; for (int i = 1; i < 5; i++) { float h = .0175 * float(i * i); float d = map(p + n * h); if (held > .5) d = h; ao += (h - min(d, p.y + n.y * h + (ground ? 1. : 0.))) * w2; w2 *= .55; } ao = clamp(1. - 2.4 * ao, 0., 1.);
      vec3 c = base * (glow * sunny * 1.05 + (high * .55 + low * .40) * (.55 + .45 * n.y) * ao + earth * glow * .13 * max(l.y, .12) * (.5 - .5 * n.y) * ao) + glow * sunny * rough * pow(max(dot(n, normalize(l - r)), 0.), 34.);
  #if BOUNCES > 1
      if (b == 0 && ground) { float m = air.z * (.12 + .88 * pow(1. - max(-r.y, 0.), 3.)); col += fogged(mix(c, mix(c * .35, high * .3, .3), air.z), t, r, l) * (1. - m); share *= m * exp(-max(t - 1.5, 0.) * .10 * air.y); float w = .010 + .02 * exp(-t * .4); vec2 q = p.xz * vec2(9., 22.) + time * vec2(.12, .5); r = reflect(r, normalize(vec3((noise(q) - .5) * w, 1., (noise(q + 9.) - .5) * w * 3.))); r.y = abs(r.y) + .001; o = p + vec3(0., .003, 0.); continue; }
  #endif
      col += share * fogged(c, t, r, l); break; }
  #if DUST
    for (int i = 0; i < 3; i++) { float z = cloud.y + (float(i) - 1.) * .16 * cloud.w, m = (z - eye.z) / first.z; if (m > 0. && m < gone + .3) { vec3 q = eye + first * m; vec2 u = vec2((q.x - cloud.x) / cloud.w, q.y / (cloud.w * .55)); float puff = fbm(q.xy * 4.2 / cloud.w + vec2(float(i) * 5.3 + time * .25, -time * .5)), d = smoothstep(.22, .75, puff + .62 - length(u * vec2(1., 1.15))) * smoothstep(-.02, .05, q.y); col = mix(col, earth * (glow * .32 + low * .55) * (.6 + .6 * puff), clamp(d * cloud.z * .75, 0., 1.)); } }
  #endif
  #if RAYS
    // One march through the air and, at each stop, a few steps towards the sun: is this bit of haze in the light?
    float sum = 0., j = grit(gl_FragCoord.xy + 71. * fract(time)), stop_ = 0., up = .02, open = 1.; for (int i = 0; i < 60; i++) { vec3 q = eye + first * gone * (stop_ + j) / 10. + l * up; float d = map(q); if (d < .004) open = 0.; up += max(d, .08); if (open < .5 || q.y > 1.4) { sum += open; open = 1.; up = .02; stop_ += 1.; if (stop_ > 9.5) break; } }
    col += glow * (sum / 10.) * gone / 7. * air.w * (.035 + .30 * pow(max(dot(first, l), 0.), 7.));
  #endif
    col *= 1. - .08 * dot(v, v); col = pow(film(col * .92), vec3(1. / 2.2)); return col + (grit(gl_FragCoord.xy + floor(fract(time * 3.7) * 400.)) - .5) * .022; }`;
