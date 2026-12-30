// One line. A meeting blocks the day, so here every meeting is a blind in front of a window. When it is pulled up, only its last line is left.
// The look belongs to this film and to no style. Its laws are in idea.md: only blinds move, down heavily and up like a spring, the camera stands straight in front of the wall, and all light comes from outside.
size('wide'); tempo(116);
const SAY = 'S, sans-serif', PRINT = '#1b2350', RED = '#c22a12', LIGHT = '#fff3dc';

// 1. The day outside. Six of them, each another place and another hour. n picks one, u is 0 to 1 across a window and up it, wide its shape.
const DAYS = `
uniform vec4 win; uniform vec2 many; uniform float down[15]; uniform float day[15]; uniform float sway[15]; uniform float dim; uniform float warm;
vec3 sky(vec2 u, vec3 lo, vec3 hi, vec3 cl, float k, float s) { vec3 v = mix(lo, hi, pow(clamp(u.y, 0., 1.), .7)); float f = fbm(vec2(u.x * 2.4 + t * .11 + s, u.y * 5. - s)); return mix(v, cl, smoothstep(.5 - k * .16, .74, f) * k * smoothstep(.1, .45, u.y)); }
vec3 days(vec2 u, float n, float wide) {
  vec2 q = vec2((u.x - .5) * wide, u.y); vec3 v;
  if (n < .5) { // a morning sea
    float h = .4; vec2 s = vec2(.22 * wide - .02, .545); v = sky(u, vec3(1., .72, .42), vec3(.12, .5, .95), vec3(1., .86, .7), 1., 3.); float d = length(q - s); v += vec3(1., .75, .4) * (.5 * exp(-d * 5.) + smoothstep(.075, .068, d));
    if (u.y < h) { float z = (h - u.y) / h, r = noise(vec2(q.x * 26. / (.25 + z), z * 60. - t * 2.2)) * .6 + .4 * noise(vec2(q.x * 60. / (.25 + z), z * 130. + t * 3.)); v = mix(vec3(.2, .62, .86), vec3(.02, .2, .5), pow(z, .6)); v += vec3(1., .75, .42) * smoothstep(.55, .75, r) * exp(-abs(q.x - s.x) * (9. - 5. * z)) * 1.1; v += .1 * smoothstep(.62, .7, r); }
    vec2 b = q - vec2(-.2 * wide + t * .03, h + .002); v = mix(v, vec3(.98), step(abs(b.y - .05), .048) * step(0., b.x) * step(b.x, (.1 - b.y) * .55)); v = mix(v, vec3(1., .4, .25), step(abs(b.y - .045), .04) * step(b.x, -.004) * step(-(.09 - b.y) * .4, b.x)); v = mix(v, vec3(.1, .1, .25), step(abs(b.y + .003), .007) * step(abs(b.x + .005), .045 + b.y));
  } else if (n < 1.5) { // mountains with snow
    v = sky(u, vec3(.98, .82, .78), vec3(.16, .34, .78), vec3(1., .93, .92), .8, 9.);
    for (int i = 0; i < 4; i++) { float f = float(i), x = q.x * (1.1 + f * .4) + f * 7.3, h = .57 - f * .125 + .34 * (fbm(vec2(x * 1.7, f * 3.)) - .5) + .07 * abs(fract(x * .9) - .5) * (3. - f); if (u.y < h) { float side = fbm(vec2(x * 9. + (h - u.y) * 7., u.y * 9. + f)), lit = smoothstep(.42, .58, side + .12 * sin(x * 11.)); vec3 rock = mix(vec3(.34, .42, .72), vec3(.05, .16, .3), f / 3.); v = mix(rock * .8, rock * 1.25 + vec3(.08, .03, 0.), lit); if (f < 1.5) v = mix(v, mix(vec3(.62, .72, 1.), vec3(1., .96, .9), lit), 1. - smoothstep(.07, .27 - .08 * f, h - u.y + .2 * (side - .5))); if (f > 2.5) v = mix(vec3(.05, .22, .2), vec3(.1, .36, .26), smoothstep(.4, .6, noise(vec2(x * 40., u.y * 30.)))); v = mix(v, vec3(.95, .8, .82), .3 * (1. - f / 3.) * smoothstep(h - .3, h - .5, u.y)); } }
  } else if (n < 2.5) { // a field in the wind
    v = sky(u, vec3(.86, .95, 1.), vec3(.08, .46, .93), vec3(1.), 1.25, 21.); float h = .4 + .05 * sin(q.x * 2.6 + 1.); if (u.y < h + .1 * fbm(vec2(q.x * 5., 1.))) v = mix(vec3(.16, .42, .3), vec3(.3, .56, .36), noise(vec2(q.x * 30., u.y * 40.)));
    if (u.y < h) { float z = (h - u.y) / h, row = q.x / (.18 + z), wind = noise(vec2(row * 2. - t * .9, z * 5.)); v = mix(vec3(.55, .74, .22), vec3(.2, .5, .16), z) * (.8 + .5 * wind); for (int k = 0; k < 9; k++) { float f = float(k) / 8., y0 = h * (1. - .06 - pow(f, 1.7) * 1.02), big = .012 + .07 * f * f + .012 * f, x = q.x + .02 * sin(t * 1.8 + f * 9. + q.x * 4.) * (.3 + f), cell = floor(x / big / 1.5 + f * 31.), gx = (fract(x / big / 1.5 + f * 31.) - .5) * 1.5, rr = h2(vec2(cell, f * 50.)); vec2 o = vec2(gx + .3 * (rr - .5), (u.y - y0) / big - .7 * h2(vec2(cell, 7. + f)) - .2 * sin(cell)); v = mix(v, vec3(.1, .34, .14), step(abs(o.x + .06 * o.y), .05) * step(o.y, 0.) * step(-2.4, o.y) * step(.25, rr) * step(.3, f)); float cup = length(o * vec2(1., 1.15) - vec2(0., .1)); if (rr > .25 && cup < .42 && o.y < .26 + .1 * abs(sin(o.x * 9.))) v = mix(rr > .8 ? vec3(1., .78, .2) : mix(vec3(.93, .12, .1), vec3(1., .42, .2), rr), vec3(1., .72, .5), smoothstep(.1, .4, o.y + o.x * .4) * .55) * (.72 + .5 * smoothstep(-.35, .3, o.y)); } }
  } else if (n < 3.5) { // roofs at six in the evening
    v = sky(u, vec3(1., .62, .45), vec3(.4, .3, .72), vec3(1., .74, .72), 1.1, 33.);
    for (int i = 0; i < 4; i++) { float f = float(i), w = .16 + .03 * f, x = q.x + f * .37 + 5., id = floor(x / w), g = fract(x / w), h = .62 - f * .135 + .2 * h2(vec2(id, f)); if (u.y < h) { vec3 wall = mix(vec3(.72, .42, .55), vec3(.13, .12, .32), f / 3.); v = wall * (.85 + .35 * step(.5, g) * (1. - f * .15)); vec2 k = vec2(g * 5., (h - u.y) * (30. - 3. * f)); float on = step(.55, h2(floor(k) + id * 3. + f)); if (k.y > 1. && g > .06 && g < .94) v = mix(v, vec3(1., .78, .4), on * step(abs(fract(k.x) - .5), .26) * step(abs(fract(k.y) - .5), .3) * (.45 + .2 * f)); } }
  } else if (n < 4.5) { // palms at noon
    v = sky(u, vec3(.7, .97, .95), vec3(0., .56, .8), vec3(1.), .7, 45.); if (u.y < .34) { float z = (.34 - u.y) / .34; v = mix(vec3(.1, .8, .8), vec3(.02, .5, .68), z) + .14 * smoothstep(.6, .72, noise(vec2(q.x * 24. / (.3 + z), z * 40. - t * 2.))); } float beach = .15 + .06 * sin(q.x * 3. + .6); if (u.y < beach) v = mix(vec3(1., .86, .6), vec3(.95, .73, .45), (beach - u.y) * 5.) * (.95 + .1 * noise(q * 90.)); if (abs(u.y - beach - .012 - .008 * sin(t * 2.)) < .009) v = vec3(1.);
    for (int i = 0; i < 2; i++) { float f = float(i); vec2 o = vec2((f < .5 ? -.27 : .3) * wide, .74 - .13 * f), p2 = q - o; float bend = .09 * (1. - 2. * f) * pow(1. - u.y / o.y, 1.6) ; if (u.y < o.y && u.y > .09) v = mix(v, vec3(.32, .2, .16) * (.8 + .5 * step(.5, fract(u.y * 26.))), step(abs(p2.x - bend * -1.), .012 + .008 * (1. - u.y))); { vec2 m = (p2 - vec2(-.09 * (1. - 2. * f) * pow(1. - .09 / o.y, 1.6), .078 - o.y)) * vec2(1., 2.6); v = mix(v, mix(vec3(.86, .62, .4), vec3(1., .88, .64), smoothstep(-.03, .04, m.y)), smoothstep(.062, .056, length(m))); } for (int k = 0; k < 7; k++) { float a = float(k) / 7. * 6.283 + .3 + .06 * sin(t * 1.7 + float(k)), l = .2; vec2 w2 = p2 * rot(a); float x = w2.x / l; if (x > 0. && x < 1.) { float mid = w2.y + .09 * x * x * cos(a); mid = abs(p2.y - (sin(a) * .13 * x + .05 * x - .13 * x * x)) + abs(0.); float along = p2.x / (cos(a) * l + .0001); if (along > 0. && along < 1. && abs(cos(a)) > .12) { float y = sin(a) * .12 * along + .06 * along - .17 * along * along, e = abs(p2.y - y); v = mix(v, mix(vec3(.02, .3, .22), vec3(.2, .62, .3), step(p2.y, y)), step(e, .026 * sin(3.14 * clamp(along + .06, 0., 1.)) * (.65 + .35 * step(.35, fract(along * 13.))))); } } } }
  } else { // the low sun, kept for the end
    float h = .3; vec2 s = vec2(0., .47); v = sky(u, vec3(1., .5, .16), vec3(.24, .14, .52), vec3(1., .62, .36), 1.15, 57.); float d = length(q - s); v += vec3(1., .55, .2) * (.75 * exp(-d * 3.2)) + vec3(1., .85, .55) * smoothstep(.152, .147, d);
    if (u.y < h) { float z = (h - u.y) / h, r = noise(vec2(q.x * 15. / (.2 + z), z * 46. - t * 1.6)) * .6 + .4 * noise(vec2(q.x * 40. / (.2 + z), z * 110. + t * 2.)); v = mix(vec3(.95, .42, .26), vec3(.12, .06, .3), pow(z, .55)); v += vec3(1., .66, .28) * smoothstep(.5, .68, r) * exp(-abs(q.x) * (7. - 4.5 * z)) * 1.25; }
  }
  return v;
}
// 2. The wall, the windows in it and their blinds. win is the middle of the first one and half its size. Straight in front, always.
// What a day throws on the wall and the frame: its colour on the left and on the right.
vec3 glow_(float n, float s) { return n < .5 ? mix(vec3(.62, .74, .95), vec3(.86, .82, .86), s) : n < 1.5 ? mix(vec3(.6, .66, .98), vec3(.68, .7, .98), s) : n < 2.5 ? mix(vec3(.45, .7, 1.), vec3(.4, .64, .98), s) : n < 3.5 ? mix(vec3(.86, .56, .62), vec3(.62, .44, .72), s) : n < 4.5 ? mix(vec3(.36, .8, .95), vec3(.3, .74, .62), s) : mix(vec3(1., .62, .42), vec3(.96, .56, .46), s); }
float inside_(vec2 p, vec2 h) { vec2 q = abs(p) - h; return max(q.x, q.y); }
vec3 scene(vec2 p, float t2) {
  vec2 step_ = win.zw * 2. * vec2(1.16, 1.3), g = (p - win.xy) * vec2(1., -1.) / step_, id = clamp(floor(g + .5), vec2(0.), many - 1.); vec2 c = win.xy + id * step_ * vec2(1., -1.), r = (p - c) / win.w; float wide = win.z / win.w; int n = int(id.x + id.y * many.x + .5); float dn = 0., dy = 0., sw = 0.; for (int i = 0; i < 15; i++) if (i == n) { dn = down[i]; dy = day[i]; sw = sway[i]; }
  float d = inside_(r, vec2(wide, 1.)), px = 2. / size.y / win.w, near = exp(-max(d, 0.) * 2.6);
  // The wall, washed by whatever the window lets in.
  float side_ = clamp(r.x / wide, -1.3, 1.3); vec3 out_ = glow_(dy, smoothstep(-1.2, 1.2, side_)); vec3 tint = dy < .5 ? vec3(1., .93, .8) : dy < 1.5 ? vec3(.84, .96, 1.12) : dy < 2.5 ? vec3(1., .86, .5) : dy < 3.5 ? vec3(1., .8, .82) : dy < 4.5 ? vec3(.78, .98, .9) : vec3(1., .86, .66); float open_ = 1. - dn; vec3 cloth_light = tint * vec3(1., .74, .52) * .42;
  float plaster = fbm(p * 7.) * .5 + fbm(p * 46.) * .25; vec3 wall = mix(vec3(.085, .1, .25), vec3(.13, .14, .32), plaster) * dim; wall += (out_ * open_ * .55 + cloth_light * dn * .34) * near * (.55 + .6 * plaster); wall += vec3(1., .55, .3) * warm * (.12 + .1 * plaster);
  vec3 v = wall; float frame = .1;
  if (d < frame) { // the frame, with a lit edge towards the glass
    vec2 q = abs(r) - vec2(wide, 1.); float edge = max(q.x, q.y) / frame; vec3 wood = mix(vec3(.62, .7, 1.), vec3(.4, .46, .78), edge) * (.2 + .12 * dim); float lower = step(r.y, 0.) * step(q.x, q.y); wood += (out_ * open_ + cloth_light * dn) * mix(.75, .22, edge) * (lower > .5 ? 1.5 : 1.); v = wood * (1. - .45 * smoothstep(.72, 1., edge)); if (q.y > q.x && r.y < 0. && edge > .1) v *= 1.12; }
  if (d < 0.) {
    float deep = .085; vec2 rin = r / (1. - deep * vec2(.5 / wide * 1.2, .9)); vec2 u = vec2(rin.x / wide, rin.y) * .5 + .5; float reveal = inside_(rin, vec2(wide, 1.)), low = .87 - dn * 1.84, hang = r.y - low - sw * r.x * .05, side = wide - .035 - abs(r.x); bool cloth_ = hang > 0. && r.y < .9 && side > 0.; vec3 day_ = days(cloth_ ? clamp(u * .4 + .3 + vec2(0., .12), 0., 1.) : u, dy, wide);
    if (reveal > 0.) { v = vec3(.62, .6, .66) * (.2 + .9 * (out_ * open_ + cloth_light * dn * .9)); v *= abs(r.y) / 1. > abs(r.x) / wide ? (r.y < 0. ? 1.25 : .5) : (r.x > 0. ? .95 : .72); }
    else { v = day_; float bar = min(abs(rin.x) , 9.), cross_ = min(abs(rin.x), abs(rin.y - .18)); float sill = smoothstep(.019, .014, abs(rin.x)); sill = max(sill, smoothstep(.019, .014, abs(rin.y - .18))); if (many.x < 1.5) { v = mix(v, vec3(.88, .86, .84) * (.3 + .5 * out_) * (.8 + .4 * smoothstep(-.03, .03, rin.x + rin.y - .18)), sill); } v *= .96 + .06 * smoothstep(.6, .62, fract((rin.x + rin.y) * .6)); }
    // The blind hangs in front of all that, from a tube at the top.
    
    v *= 1. - .5 * open_ * smoothstep(.3, 0., low - r.y) * step(r.y, low) * .5;
    if (cloth_) {
      vec2 k = vec2(r.x, r.y - low); float weave = .5 + .25 * sin(k.x * 420. * win.w / .3) * sin(k.y * 420. * win.w / .3), wav = .5 + .5 * sin(k.x * 7. / wide + 1.3 * sin(k.y * 1.2)); vec3 behind = day_ * .5 + .5 * out_;
      vec2 sp = r - vec2(.44 * wide * (dy < 1.5 ? 1. : -1.), .3); float sun_ = exp(-dot(sp, sp) * .75); float shade = 1. - .3 * smoothstep(.12, .02, min(abs(r.x), abs(r.y - .18))); shade *= mix(.86, 1.06, wav);
      vec3 cloth = tint; v = cloth * vec3(.16, .17, .26) * (.5 + .5 * dim) + cloth * mix(vec3(1., .8, .58), behind, .2) * (.52 + .62 * sun_) * shade; v *= .97 + .05 * weave; v *= .74 + .26 * smoothstep(0., .09, side); v *= .8 + .2 * smoothstep(.9, .62, r.y);
      if (k.y < .062) { float b = k.y / .062; v = mix(v, vec3(.96, .3, .17) * (.42 + .75 * sin(3.14 * clamp(b, 0., 1.)) ) , smoothstep(0., .1, b) * smoothstep(1., .9, b)); } }
    else if (hang > -.05 && hang <= 0. && side > 0. && r.y < .9) v *= .62;
    float tube = (r.y - .9) / .085; if (abs(tube) < 1. && abs(r.x) < wide - .02) { float roll = sqrt(1. - tube * tube); v = tint * vec3(1., .93, .88) * (.16 + .5 * roll * (.4 + .6 * smoothstep(-1., .6, tube)) + .16 * open_ * smoothstep(.2, -1., tube)); if (abs(r.x) > wide - .07) v = vec3(.35, .36, .5) * (.4 + .6 * roll); }
  }
  return pow(max(v, 0.), vec3(.94));
}`;
/** The wall at one moment. views: where the first window is, how large, how many. */
const wall_ = (q, { x = 0, y = 0, w = 1.5, h = .9, cols = 1, rows = 1, down = [0], day = [0], sway = [0], dim = 1, warm = 0 }) => glsl(DAYS, q, ['#000000', '#000000', '#000000', '#000000'], 2, { win: [x, y, w, h], many: [cols, rows], down: pad_(down), day: pad_(day), sway: pad_(sway), dim, warm });
const pad_ = a => Array.from({ length: 15 }, (_, i) => [a[i] ?? 0]);

// 3. The two ways a blind can move, and there are no others.
/** Down: it is let go, falls, hits the sill, and gives a little. 0 open, 1 shut. */
const drop_ = (q, from, long = .2) => { const p = (q - from) / long; return p <= 0 ? .015 : p < 1 ? .015 + .985 * p * p : 1 - .035 * Math.abs(Math.sin((p - 1) * 5.5)) * Math.exp(-(p - 1) * 2.4); };
/** Up: a short tug down, and the spring takes it. */
const snap_ = (q, from, long = .24) => { const p = (q - from) / long; return p < -.35 ? 1 : p < 0 ? 1 + .012 * Math.sin(Math.PI * (p + .35) / .35) : p < 1 ? 1 - ease.both(p) ** 1.3 : .04 * Math.abs(Math.sin((p - 1) * 6)) * Math.exp(-(p - 1) * 2.6); };

// 4. Print on the cloth. It moves with it, and goes round the tube with it.
const SIZE = { w: 1.5, h: .9 };
const cloth_ = (dn, { x = 0, y = 0, w = SIZE.w, h = SIZE.h, id = 'c', ink = '' }) => { const u = H / 2, cx = W / 2 + x * u, cy = H / 2 - y * u, top_ = cy - .82 * h * u, low = cy - (.87 - dn * 1.84) * h * u, shut = cy + .97 * h * u;
  return `<clipPath id="${id}"><rect x="${cx - w * u}" y="${top_}" width="${2 * w * u}" height="${Math.max(0, H * 2)}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${cx} ${low - shut + shut})">${ink}</g></g>`; };
// ink is drawn from the bottom of the cloth up. The last line sits just above the bar, and it is the one that stays.
const print_ = (lines, { size: big = 230, c = PRINT, gap = .98, up = 84, last = 330, red: last_ = last < 330 } = {}) => { let y = -up; return [...lines].reverse().map((l, i) => { const [text, part = 1] = [l].flat(), s = fit(text, i ? big * part : Math.min(big * part, last), 2 * SIZE.w * H / 2 - 190), v = `<text x="0" y="${y}" font-size="${s}" text-anchor="middle" fill="${i || !last_ ? c : RED}" font-family='${SAY}' font-weight="700" letter-spacing="${-s * .04}" style="mix-blend-mode:multiply">${text}</text>`; y -= i ? s * gap : Math.max(s * 1.16, 238); return v; }).join(''); };
/** The cord and its ring hang from the bar and swing when it stops. */
const cord_ = (dn, q, stop, { w = SIZE.w, h = SIZE.h } = {}) => { const y = H / 2 - (.87 - dn * 1.84) * h * H / 2, late = Math.max(0, q - stop), a = q > stop ? 16 * Math.sin(late * 11) * Math.exp(-late * 2.6) : 0; return dn > .93 ? '' : `<g transform="translate(${W / 2} ${y - 4}) rotate(${a})"><path d="M0 0V54" stroke="#fff3dc" stroke-width="5"/><circle cy="74" r="19" fill="none" stroke="#e8432a" stroke-width="9"/><circle cy="74" r="19" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2.500" stroke-dasharray="26 200" stroke-dashoffset="-70"/></g>`; };
/** One window with its blind, close by. */
const ONE = .3;   // how far down the blind is when only its last line is left
const window_ = (q, day, dn, stop, ink, more = {}) => wall_(NOW % 60, { down: [dn], day: [day], ...SIZE, ...more }) + cloth_(dn, { ink: print_(...ink) }) + cord_(dn, q, stop);
/** The light that comes in at once when a blind goes up. */
const flood_ = p => p < 0 || p > 1.1 ? '' : `<g style="mix-blend-mode:screen">${form.glow(W / 2, H * .6, 1250, '#ffc98a', .8 * Math.min(1, p / .08) * Math.exp(-p * 4.2))}</g>`;
/** A meeting falls in front of the day. */
const shut_ = (day, from, ink) => q => window_(q, day, drop_(q, from), from + .2, ink);
/** And goes up again, until one line is left. */
const open_ = (day, from, ink) => q => { const p = snap_(q, from); return window_(q, day, ONE + (1 - ONE) * p, from + .24, ink) + flood_(q - from - .1); };

const STATEMENT = [['Most meetings', 'could be', 'one sentence.'], { size: 285, last: 225 }];

// 5. The whole week: five days, three meetings each. All of them close, faster and faster, and at the end all of them open.
const WEEK = { x: -1.438, y: .545, w: .31, h: .235, cols: 5, rows: 3, day: [0, 1, 2, 3, 4, 2, 4, 3, 0, 1, 3, 5, 1, 2, 0] };
const FALLS = [3, 9, 1, 12, 5, 14, 0, 8, 10, 4, 13, 2, 6, 11, 7].reduce((o, n, i) => { o[n] = i === 14 ? 1.62 : .06 + 1.2 * (i / 13) ** .72; return o; }, []), RISES = Array.from({ length: 15 }, (_, n) => .1 + .075 * (Math.abs(n % 5 - 2) + Math.floor(n / 5) * 1.4) + .03 * rnd(n));
const TITLES = ['Stand-up', '1:1', 'Kick-off', 'Recap', 'Review', 'Catch-up', 'Pre-read', 'Sync', 'Check-in', 'Retro', 'Demo', 'Hand-over', 'Follow-up', 'Planning', 'Wrap-up'], SAID = ['Done.', 'Yes.', 'We start.', 'It works.', 'Looks good.', 'Hi!', 'Read it.', 'No.', 'All fine.', 'Thank you.', 'Try it.', 'It is yours.', 'Not yet.', 'Friday.', 'Go home.'];
const week_ = (q, shut, dim, warm, text) => wall_(NOW % 60, { ...WEEK, down: shut, dim, warm }) + shut.map((dn, n) => { const at_ = { x: WEEK.x + n % 5 * WEEK.w * 2.32, y: WEEK.y - Math.floor(n / 5) * WEEK.h * 2.6, w: WEEK.w, h: WEEK.h, id: 'w' + n }; return cloth_(dn, { ...at_, ink: `<text y="-22" font-size="${fit(text[n], 54, 270)}" text-anchor="middle" fill="${PRINT}" font-family='${SAY}' font-weight="700" letter-spacing="-1.500" style="mix-blend-mode:multiply">${text[n]}</text>` }); }).join('')
  + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d, i) => word(W / 2 + (WEEK.x + i * WEEK.w * 2.32) * H / 2, 74, 40, d, LIGHT, 'middle', 'opacity=".8"')).join('');

/** A gull flies past outside. All you see of it is its shadow on the cloth. */
const bird_ = q => { const p = go(q, .2, 1.65, x => x), x = mix(W + 200, -200, p), y = 300 + 120 * Math.sin(p * 5) - 60 * p, up = Math.sin(q * 10) * (.35 + .65 * (Math.sin(q * 2.4) > -.2)), wing = s_ => `<path d="M0 -12C${s_ * 40} ${-46 - 62 * up} ${s_ * 96} ${-62 - 88 * up} ${s_ * 190} ${-22 - 118 * up}C${s_ * 120} ${-34 - 78 * up} ${s_ * 58} ${-4 - 40 * up} 0 20Z"/>`; return p <= 0 || p >= 1 ? '' : `<clipPath id="on_"><rect x="165" y="152" width="1590" height="740"/></clipPath><g clip-path="url(#on_)"><g transform="translate(${x} ${y}) rotate(${-10 + 12 * Math.cos(p * 5)})" style="mix-blend-mode:multiply;filter:blur(6px)" fill="#3d2c4c" opacity=".5">${wing(-.86)}${wing(1)}<path d="M-46 2C-38 -16 20 -18 58 6L84 2L80 20L54 18C20 26 -30 22 -46 2Z"/></g></g>`; };

// 6. What it sounds like: cloth over a tube, a bar that lands, and the loose end that slaps round when the spring lets go. Nothing else.
const falls = (from, of, more = {}) => [['drag', from, { of: 'cloth', time: .2, stop: false, gain: .8, pan: 0 }], [of, from + .2, { size: .75, gain: 1.1, ...more }], ['chips', from + .335, { size: .2, gain: .28, long: .08 }]];
const flies = (from, big = 1) => [['lock', from - .07, { size: .2, gain: .45 }], ['drag', from, { of: 'cloth', time: .24, stop: false, gain: .9 * big }], ['blocks', from + .2, { size: .55, gain: big }], ...[.07, .125, .172, .213].map((d, i) => ['cards', from + .22 + d, { size: .25, long: .05, gain: .5 - .1 * i, pan: i % 2 ? .2 : -.2 }])];
const SCALE_ = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2];
film({
  font: SAY, fonts: [['S', '../filegizmo/space-grotesk-latin-700-normal.woff2', '700']],
  tune: { style: 'objects', kit: 'workshop', bpm: 116, root: 196, never: ['air', 'boom'] },
  shots: [
    shot('monday', beat(0, 3), shut_(0, .42, [['Weekly', 'sync'], { size: 330, up: 110 }]), { music: 0, sound: falls(.42, 'doors') }),
    shot('tuesday', beat(3, 5), shut_(1, .24, [['Pre-sync'], { size: 330, up: 300 }]), { music: 0, sound: falls(.24, 'blocks', { gain: .8 }) }),
    shot('wednesday', beat(5, 7), shut_(2, .24, [['Sync about', 'the sync'], { size: 300, up: 110 }]), { music: 0, sound: falls(.24, 'book', { gain: .62 }) }),
    shot('thursday', beat(7, 9), shut_(3, .24, [['Quick chat', ['(60 minutes)', .5]], { size: 300, up: 210 }]), { music: 0, sound: falls(.24, 'leather', { gain: .9 }) }),
    shot('the week', beat(9, 13), q => { const shut = FALLS.map(f => drop_(q, f, .15)); return week_(q, shut, 1 - .5 * shut.reduce((a, v) => a + Math.min(1, v), 0) / 15, 0, TITLES); },
      { music: 0, sound: FALLS.map((f, n) => n === 7 ? ['doors', f + .15, { size: .8, gain: 1 }] : [['blocks', 'book', 'steps'][n % 3], f + .15, { size: .3, long: .14, gain: .34 + .16 * (n * 7 % 3), pan: (n % 5 - 2) * .35 }]) }),
    // The light goes on outside. Nothing happens in here, and nothing is heard.
    shot('the sentence', beat(13, 17), q => window_(q, 0, 1, 9, STATEMENT) + bird_(q), { calm: true, music: 0 }),
    shot('one sentence', beat(17, 20), open_(0, .1, STATEMENT), { climax: true, thump: true, music: 0, sound: [...flies(.1, 1.3), ['doors', .3, { size: .95, gain: 2, clean: true }]] }),
    shot('monday again', beat(20, 23), open_(1, .62, [['Weekly', 'sync', 'Ship it Friday.'], { size: 260, last: 215 }]), { music: 0, sound: flies(.62, .7) }),
    shot('tuesday again', beat(23, 26), open_(4, .62, [['Pre-sync', 'Nothing changed.'], { size: 260, last: 215 }]), { music: 0, sound: flies(.62, .85) }),
    shot('thursday again', beat(26, 29), open_(2, .62, [['Quick chat', ['(60 minutes)', .5], 'Yes.'], { size: 260, last: 215 }]), { music: 0, sound: flies(.62, .7) }),
    // Wood is tuned to the film, so fifteen blinds that open one after another climb like a scale.
    shot('the week again', beat(29, 32), q => { const up = RISES.map(r => .33 + .67 * snap_(q, r, .2)); return week_(q, up, .6 + .4 * go(q, .1, .6), .8 * go(q, .1, .7), SAID); },
      { music: 0, sound: [...RISES.keys()].sort((a, b) => RISES[a] - RISES[b]).map((n, i) => ['blocks', RISES[n] + .2, { size: .3, long: .16, gain: i % 3 ? .4 : .7, pitch: SCALE_[i % 6] * (i > 5 ? 1.25 : 1) * (i > 11 ? 1.2 : 1) * .8, pan: (n % 5 - 2) * .35 }]) }),
    shot('the name', beat(32, 40), q => open_(5, 1.05, [['Write', 'the sentence.', 'Universal Motion'], { size: 250, last: 200 }])(q) + (q > 1.2 ? `<defs><linearGradient id="dusk_" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0a30" stop-opacity="0"/><stop offset="1" stop-color="#1a0a30" stop-opacity=".62"/></linearGradient></defs><g opacity="${go(q, 1.3, .3)}"><rect x="173" y="720" width="1574" height="262" fill="url(#dusk_)"/></g>` + say.rise('github.com/tanayvasishtha/universal-motion-skill', { y: 902, size: 58, c: '#fff3dc', from: 1.35 })(q) : ''),
      { music: 0, sound: [...flies(1.05, .75), ['book', 1.27, { size: .8, gain: .5 }], ['blocks', 1.75, { size: .3, gain: .4 }]] }),
  ],
});
