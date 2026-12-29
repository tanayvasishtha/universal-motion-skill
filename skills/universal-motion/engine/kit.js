// Drawing helpers and stock scenes. Plain SVG strings on a 1920 x 1080 page, centre 960,540.
// Keep a 260 x 260 space free at the centre: the mark sits there.
const TAU = Math.PI * 2;
// The page. Call size('tall') first thing in film.js for phones. The stock scenes below are made for 'wide'.
let W = 1920, H = 1080;
const size = name => { const s = { wide: [1920, 1080], tall: [1080, 1920], portrait: [1080, 1350], square: [1080, 1080] }[name]; if (!s) throw new Error("size is 'wide', 'tall', 'portrait' or 'square'"); [W, H] = s; };
const INK = '#0e1514', PAPER = '#fbf6ea', WHITE = '#ffffff';
let FILM, FONT = 'system-ui, sans-serif';
const film = f => { FILM = f; FONT = f.font ?? FONT; };
const shot = (name, frames, draw, more = {}) => ({ name, frames, draw, ...more });
const rnd = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const bg = c => `<rect width="${W}" height="${H}" fill="${c}"/>`;
const box = (x, y, w, h, c, r = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${more}/>`;
const dot = (x, y, r, c, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${more}/>`;
const path = (d, c, more = '') => `<path d="${d}" fill="${c}" ${more}/>`;
// Latin, Greek and Cyrillic letters look better a little closer together. Other writing must keep its own spacing, or joined letters break apart.
const tight = text => /[^\u0000-\u052f\u1e00-\u206f\u20a0-\u22ff]/.test(text) ? 0 : .035;
const word = (x, y, size, text, c, side = 'middle', more = '') => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${side}" fill="${c}" font-family='${FONT}' font-weight="700" letter-spacing="${-size * tight(String(text))}" ${more}>${text}</text>`;
const image = (href, x, y, w, h, r = 0) => `<svg x="${x}" y="${y}" width="${w}" height="${h}"><clipPath id="i${x}_${y}"><rect width="${w}" height="${h}" rx="${r}"/></clipPath><image clip-path="url(#i${x}_${y})" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" href="${href}"/></svg>`;
const cursor = (x, y, k = 6) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 0v17l4.200-4 2.700 6.300 3-1.300-2.700-6.200H13z" fill="#fff" stroke="${INK}" stroke-width="1.600" stroke-linejoin="round"/>`;

// Lit 3D, without a library. Write scene(p, t): p is the pixel, centre 0,0 and 1 at the top edge, 1.78 at the right.
// Ready inside: hash(n), h2(p), grit(gl_FragCoord.xy + 91. * fract(t)) for grain without a pattern, noise(p), fbm(p) for clouds and textures, rot(angle), slab(), fill(distance, softness).
// a, b, c and d are the four colours you pass in. Returns an image, so it mixes with everything else.
const GLSL = `#extension GL_EXT_shader_texture_lod : enable
precision highp float; uniform vec2 size; uniform float t; uniform vec3 a, b, c, d;
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
mat2 rot(float x) { float s = sin(x), k = cos(x); return mat2(k, -s, s, k); }
float slab(vec3 p, vec3 h, float r) { vec3 q = abs(p) - h + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float grit(vec2 p) { vec3 k = fract(vec3(p.xyx) * .1031); k += dot(k, k.yzx + 33.33); return fract((k.x + k.y) * k.z); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + 1.), f.x), f.y); }
float fbm(vec2 p) { float s = 0., k = .5; for (int i = 0; i < 5; i++) { s += k * noise(p); p = p * 2.03 + 7.1; k *= .5; } return s; }
float fill(float d, float soft) { return smoothstep(soft, -soft, d); }
vec3 pick(float n) { n = mod(n, 4.); return n < 1. ? a : n < 2. ? b : n < 3. ? c : d; }
`;
let GL, TABLE; const PROGRAMS = new Map();
function paintGL(code, q, colours, passes = 2, { slow, ...also } = {}) {
  if (!GL) { const canvas = document.createElement('canvas'); GL = canvas.getContext('webgl', { preserveDrawingBuffer: true, antialias: false }); if (!GL) throw new Error('This Chrome has no WebGL.'); GL.getExtension('EXT_shader_texture_lod'); GL.bindBuffer(GL.ARRAY_BUFFER, GL.createBuffer()); GL.bufferData(GL.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), GL.STATIC_DRAW); GL.enableVertexAttribArray(0); GL.vertexAttribPointer(0, 2, GL.FLOAT, false, 0, 0); }
  if (GL.canvas.width !== W || GL.canvas.height !== H) { GL.canvas.width = W; GL.canvas.height = H; GL.viewport(0, 0, W, H); }
  let p = PROGRAMS.get(code + passes);
  if (!p) { p = GL.createProgram(); for (const [type, text] of [[GL.VERTEX_SHADER, 'attribute vec2 v; void main() { gl_Position = vec4(v, 0., 1.); }'], [GL.FRAGMENT_SHADER, GLSL + code + '\nvoid main() { vec3 k = vec3(0.); for (int i = 0; i < ' + passes + '; i++) { float n = float(i); vec2 o = ' + (passes > 2 ? 'n < .5 ? vec2(-.375, -.125) : n < 1.5 ? vec2(.125, -.375) : n < 2.5 ? vec2(.375, .125) : vec2(-.125, .375)' : 'vec2(.25) * (n * 2. - 1.)') + '; k += scene((2. * (gl_FragCoord.xy + o) - size) / size.y, t); } gl_FragColor = vec4(k / ' + passes + '. + (hash(dot(gl_FragCoord.xy, vec2(.13, .71)) + t) - .5) * .03, 1.); }']]) { const s = GL.createShader(type); GL.shaderSource(s, text); GL.compileShader(s); if (!GL.getShaderParameter(s, GL.COMPILE_STATUS)) throw new Error(GL.getShaderInfoLog(s)); GL.attachShader(p, s); } GL.bindAttribLocation(p, 0, 'v'); GL.linkProgram(p); if (!GL.getProgramParameter(p, GL.LINK_STATUS)) throw new Error('The graphics card could not build this scene. ' + GL.getProgramInfoLog(p)); PROGRAMS.set(code + passes, p); }
  GL.useProgram(p); GL.uniform2f(GL.getUniformLocation(p, 'size'), W, H); GL.uniform1f(GL.getUniformLocation(p, 't'), q);
  ['a', 'b', 'c', 'd'].forEach((n, i) => GL.uniform3f(GL.getUniformLocation(p, n), ...[1, 3, 5].map(k => parseInt(colours[i].slice(k, k + 2), 16) / 255)));
  let unit = 0; for (const [n, v] of Object.entries(also)) { const to = GL.getUniformLocation(p, n);
    if (v?.map?.data) { GL.activeTexture(GL.TEXTURE0 + unit); if (!v.map.gl) { if (!GL.getExtension('OES_texture_float') || !GL.getExtension('OES_texture_float_linear')) throw new Error('This graphics card cannot smooth fine distances.'); v.map.gl = GL.createTexture(); GL.bindTexture(GL.TEXTURE_2D, v.map.gl); GL.texImage2D(GL.TEXTURE_2D, 0, GL.LUMINANCE, v.map.w, v.map.h, 0, GL.LUMINANCE, GL.FLOAT, v.map.data); for (const [k, m] of [[GL.TEXTURE_WRAP_S, GL.CLAMP_TO_EDGE], [GL.TEXTURE_WRAP_T, GL.CLAMP_TO_EDGE], [GL.TEXTURE_MIN_FILTER, GL.LINEAR], [GL.TEXTURE_MAG_FILTER, GL.LINEAR]]) GL.texParameteri(GL.TEXTURE_2D, k, m); } else GL.bindTexture(GL.TEXTURE_2D, v.map.gl); GL.uniform1i(to, unit++); }
    else if (v?.table) { GL.activeTexture(GL.TEXTURE0 + unit); GL.bindTexture(GL.TEXTURE_2D, TABLE ??= GL.createTexture()); GL.getExtension('OES_texture_float'); GL.texImage2D(GL.TEXTURE_2D, 0, GL.RGBA, v.w, v.table.length / v.w / 4, 0, GL.RGBA, GL.FLOAT, v.table); for (const [k, m] of [[GL.TEXTURE_WRAP_S, GL.CLAMP_TO_EDGE], [GL.TEXTURE_WRAP_T, GL.CLAMP_TO_EDGE], [GL.TEXTURE_MIN_FILTER, GL.NEAREST], [GL.TEXTURE_MAG_FILTER, GL.NEAREST]]) GL.texParameteri(GL.TEXTURE_2D, k, m); GL.uniform1i(to, unit++); }
    else if (Array.isArray(v?.[0])) GL[`uniform${v[0].length}fv`](to, v.flat()); else { const l = [v].flat(); GL[`uniform${l.length}fv`](to, l); } }
  // A heavy picture is drawn in strips: Windows stops a graphics card that is busy with one thing for two seconds.
  if (slow) { GL.enable(GL.SCISSOR_TEST); for (let i = 0; i < slow; i++) { GL.scissor(0, Math.floor(H * i / slow), W, Math.ceil(H / slow) + 1); GL.drawArrays(GL.TRIANGLES, 0, 3); GL.finish(); } GL.disable(GL.SCISSOR_TEST); } else GL.drawArrays(GL.TRIANGLES, 0, 3);
  if (GL.isContextLost() === true) throw new Error('The graphics card gave up on this picture. Give the scene fewer steps, or slow: 12 in the last options of glsl().');
}
/** passes: 4 gives the smoothest edges, for a hero object. It takes twice as long. also: your own numbers for the shader, { eye: [0, 1, 4], glow: .5 }, declared in the code as uniform vec3 eye; uniform float glow; so a camera can move without building the shader again. A list of lists is an array, uniform vec4 letters[12]. { map: { w, h, data } } is a picture of distances to look up, a sampler2D, and { table, w } is rows of four numbers, a sampler2D as well. */
const glsl = (code, q, colours, passes = 2, also) => { paintGL(code, q, colours, passes, also); return `<image width="${W}" height="${H}" href="${GL.canvas.toDataURL('image/jpeg', .95)}"/>`; };
// The picture arrives in blocks. Put it last in a shot.
const pixels = (q, colours, size = 120, time = .4) => q > time ? '' : many(Math.ceil(W / size) * Math.ceil(H / size), i => { const w = Math.ceil(W / size); return rnd(i + 3) > q / time ? box(i % w * size, Math.floor(i / w) * size, size + 1, size + 1, colours[i * 7 % colours.length]) : ''; });

// Stock scenes. In each one the mark has a job. Use a few, and write the rest yourself.
const scene = {
  // Five that are made from the film's own mark. It is one of the crowd, and it is the one that holds still.
  /** Wallpaper made of the mark. Every other row slides the other way, and the middle one stays. */
  pattern: (on, gap = 330) => q => bg(on) + many(5, r => many(9, c => { const y = 540 + (r - 2) * gap * .82, x = 960 + (c - 4) * gap + (r === 2 ? 0 : (r % 2 ? 1 : -1) * q * 130 + (r % 2 ? gap / 2 : 0)); return r === 2 && c === 4 ? '' : at(x, y, FILM.mark(null), { k: .62 }); })),
  /** Rings of the mark, turning round the one in the middle. */
  orbit: on => q => bg(on) + [[330, 10, .5], [560, 16, -.36], [800, 22, .28], [1050, 28, -.2]].map(([r, n, v], j) => many(n, i => { const a = i / n * TAU + q * v; return at(960 + Math.cos(a) * r, 540 + Math.sin(a) * r, FILM.mark(null), { k: .34 + j * .1, turn: a * 180 / Math.PI + 90 }); })).join(''),
  /** Lines that spread from the mark like rings in water. */
  contours: (on, line) => q => bg(on) + many(24, i => { const r = 150 + ((i + q * 3) % 24) * 46, d = Array.from({ length: 73 }, (_, k) => { const a = k / 72 * TAU, w = r * (1 + .12 * Math.sin(a * 3 + r * .004 + 1) + .07 * Math.sin(a * 5 - r * .006)); return `${k ? 'L' : 'M'}${(960 + Math.cos(a) * w).toFixed(1)} ${(540 + Math.sin(a) * w).toFixed(1)}`; }).join(''); return `<path d="${d}z" fill="none" stroke="${line}" stroke-width="20"/>`; }),
  /** A list of words rolls past beside the mark, and it stops at the last one. */
  wheel: (words, c, hot, on, step = .16) => q => { const p = words.slice(1).reduce((n, _, i) => n + spring(q, .1 + i * step, { stiff: 320, damp: 24 }), 0); return bg(on) + words.map((t, i) => { const d = i - p, near = clamp(1 - Math.abs(d)); return at(1130, 540 + d * 170, word(0, 52, 150, t, near > .5 ? hot : c, 'start'), { fade: clamp(1.15 - Math.abs(d) * .36) }); }).join(''); },
  /** A brand on one wall: its name, its letters, its colours, and the mark in every light. */
  wall: (name, colours, on = '#ffffff') => q => { const [a, b, c, d] = colours, t = (x, y, w, h, f, inside = '') => box(x, y, w, h, f, 30) + `<svg x="${x}" y="${y}" width="${w}" height="${h}">${inside}</svg>`, m = (x, y, k, turn = 0) => at(x, y, FILM.mark(null), { k, turn }); return bg(on)
    + t(30, 30, 720, 330, a, word(360, 215, fit(name, 170, 620), name, INK)) + t(780, 30, 360, 330, b, word(180, 240, 210, 'Aa', INK)) + t(1170, 30, 720, 330, INK, many(5, i => m(90 + i * 150 + q * 20, 165, .5, i * 14)))
    + t(30, 390, 345, 300, INK, m(172, 150, .8)) + t(405, 390, 345, 300, c, m(172, 150, 1.25, -12)) + t(780, 390, 360, 300, on === '#ffffff' ? PAPER : on) + t(1170, 390, 345, 300, d, m(172, 150, .55) ) + t(1545, 390, 345, 300, b, m(172, 330, 2))
    + t(30, 720, 540, 330, a, [a, b, c, d].map((f, i) => box(i * 135, 0, 135, 330, f)).join('')) + t(600, 720, 540, 330, d, many(12, i => m(40 + (i % 4) * 155, 50 + Math.floor(i / 4) * 125, .34))) + t(1170, 720, 720, 330, c, word(360, 205, fit(name, 120, 600), name, WHITE)); },

  // The two halves of a line, with the mark as the word in between.
  line: (left, right, c, on, size = 220) => () => bg(on) + word(785, 540 + size * .33, size, left, c, 'end') + word(1135, 540 + size * .33, size, right, c, 'start'),
  // One line above, one below. For the lines people must read.
  say: (top, bottom, c, on, size = 150) => () => bg(on) + word(960, 300, size, top, c) + word(960, 890, size, bottom, c),
  // The subject of a photo.
  photo: ({ on, sky, sun, hill, near }) => q => bg(on) + `<g transform="rotate(-5 960 540)">${box(454, 74, 1040, 1100, INK, 14, 'opacity=".2"') + box(440, 50, 1040, 1100, WHITE, 14)}<svg x="500" y="110" width="920" height="800">${box(0, 0, 920, 800, sky) + dot(700 + q * 60, 190, 104, sun) + path('M0 610L250 300L430 520L640 250L920 620V800H0z', hill) + path('M0 700C220 560 420 760 620 650S860 610 920 660V800H0z', near)}</svg></g>`,
  // The label of a record.
  record: (on, label) => q => bg(on) + dot(960, 540, 620, INK) + many(19, i => `<circle cx="960" cy="540" r="${222 + i * 21}" fill="none" stroke="#2c3a37" stroke-width="${i % 6 ? 3 : 11}"/>`) + `<g transform="rotate(${q * 110 - 28} 960 540)">${path('M960 540L1420 90A640 640 0 0 1 1560 330zM960 540L500 990A640 640 0 0 1 360 750z', '#fff', 'opacity=".1"')}</g>` + dot(960, 540, 188, label),
  // The frame of a film that is showing now.
  filmstrip: ([a, b, c]) => q => bg(INK) + [58, 950].map(y => many(17, i => box((i * 130 - q * 260 + 2210) % 2210 - 150, y, 74, 72, WHITE, 16))).join('') + [a, b, c].map((k, i) => box(560 + (i - 1) * 860, 186, 800, 708, k, 26)).join('') + path('M1500 300l330 240-330 240z', INK) + dot(250, 540, 180, WHITE),
  // The selected cell of a spreadsheet.
  sheet: (main, pale) => () => bg(WHITE) + many(90, i => { const c = i % 9, r = Math.floor(i / 9), x = 825 + (c - 4) * 270, y = 474 + (r - 4) * 132, k = (c * 7 + r * 3) % 5, hot = c !== 4 && rnd(c * 13 + r * 5) > .7; return box(x, y, 266, 128, hot ? pale : '#f1f5f2') + (c !== 4 ? box(x + 162 - k * 26, y + 52, 70 + k * 26, 24, hot ? main : '#b8c4be', 12) : ''); }) + box(811, 404, 298, 272, WHITE, 8, `stroke="${main}" stroke-width="16"`) + box(1094, 662, 34, 34, main, 4, 'stroke="#fff" stroke-width="7"'),
  // The quiet middle of a waveform.
  wave: (on, before, after) => q => bg(on) + many(32, i => { const x = 30 + i * 60; if (Math.abs(x + 17 - 960) < 150) return ''; const h = 90 + 760 * Math.abs(Math.sin(i * 1.7 + q * 7) * Math.cos(i * .6)) * (.45 + rnd(i) * .55); return box(x, 540 - h / 2, 34, h, i < 15 ? before : after, 17); }),
  // The thing you selected on an empty, see-through page.
  selected: c => () => bg(WHITE) + many(336, i => { const x = i % 24, y = Math.floor(i / 24); return (x + y) % 2 ? box(x * 80, y * 80 - 20, 80, 80, '#dfe5e2') : ''; }) + `<rect x="740" y="320" width="440" height="440" fill="none" stroke="${c}" stroke-width="12"/>` + [[740, 320], [960, 320], [1180, 320], [740, 540], [1180, 540], [740, 760], [960, 760], [1180, 760]].map(([x, y]) => box(x - 24, y - 24, 48, 48, WHITE, 8, `stroke="${c}" stroke-width="12"`)).join(''),
  // The photo in a passport.
  passport: (on, one, two) => q => bg(on) + box(330, 130, 1260, 1100, '#e8dcc3', 40) + many(16, i => `<path d="M330 ${200 + i * 60}q157-50 315 0t315 0t315 0t315 0" fill="none" stroke="#c7b48c" stroke-width="4"/>`) + box(780, 330, 360, 430, WHITE, 16) + word(960, 260, 88, 'PASSPORT', on) + word(960, 900, 60, one.replace(/</g, '&lt;'), '#33405e') + word(960, 985, 60, two.replace(/</g, '&lt;'), '#33405e') + `<g transform="translate(1370 500) rotate(${14 + q * 12})" fill="none" stroke="#ff3b4f" stroke-width="13"><circle r="142"/><circle r="112" stroke-width="5"/><path d="M-60 4l40 42L64-44" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  // Today, on a calendar.
  calendar: (on, main) => () => bg(on) + many(35, i => { const c = i % 7, r = Math.floor(i / 7), x = 960 + (c - 3) * 272, y = 540 + (r - 2) * 272, today = c === 3 && r === 2; return box(x - 128, y - 128, 256, 256, today ? main : WHITE, 30) + (today || i > 30 ? '' : word(x - 96, y - 52, 64, i + 1, INK, 'start')); }),
  // The lamp in a lighthouse.
  lighthouse: (on, main) => q => bg(on) + `<g transform="rotate(${-7 + q * 14} 960 540)">${path('M960 540L2300 250V830zM960 540L-380 250V830z', '#fff6c9', 'opacity=".9"')}</g>` + path('M812 690H1108L1190 1120H730z', WHITE) + path('M795 790H1127L1147 900H773z', main) + box(770, 672, 380, 44, INK, 8) + box(816, 396, 288, 280, main, 10) + path('M790 398L960 250L1130 398z', INK),
  // The one lit window in a building at night.
  window: (on, wall, light) => () => bg(on) + box(300, -40, 1320, 1200, wall) + many(15, i => { const c = i % 5, r = Math.floor(i / 5), x = 960 + (c - 2) * 262, y = 540 + (r - 1) * 350, lit = c === 2 && r === 1; return box(x - (lit ? 128 : 96), y - (lit ? 150 : 126), lit ? 256 : 192, lit ? 300 : 252, lit ? light : on, 10); }),
  // The middle of a ring of cards. Give 6 to 8 [text, colour] pairs, texts of 5 letters or fewer.
  cards: (on, list) => q => bg(on) + list.map(([t, c], i) => { const p = (i + .5) / list.length * TAU + q * .3; return `<g transform="translate(${960 + Math.cos(p) * 740} ${540 + Math.sin(p) * 395})">${path('M-98-112H44L98-58V112H-98z', c, `stroke="${c}" stroke-width="22" stroke-linejoin="round"`) + path('M44-112V-58H98z', '#fff', 'opacity=".45"') + word(0, 58, t.length > 3 ? 62 : 76, t, WHITE)}</g>`; }).join(''),
  // In front of four real screens of the product.
  screens: (on, files) => q => bg(on) + `<g transform="translate(${-q * 34} 0)">${files.map((f, i) => image(f, i % 2 ? 985 : -145, i < 2 ? -170 : 548, 1100, 688, 26)).join('')}</g>`,
  // The still centre of a ring of tumbling documents, in 3D. Four paper colours, then the ground.
  documents: (colours, ground) => q => glsl(`
    float id; vec3 at; vec3 G = vec3(${[1, 3, 5].map(k => (parseInt(ground.slice(k, k + 2), 16) / 255).toFixed(3))});
    float map(vec3 p) { float best = 9.; for (int i = 0; i < 9; i++) { float n = float(i), r = n / 9. * 6.2832 + t * .9; vec3 q = p - vec3(cos(r) * 1.3, sin(r) * .72, sin(r * 2. + t) * .3); q.xy *= rot(sin(n * 5.) * .5); q.xz *= rot(.75 * cos(t * 3. + n * 2.)); q.yz *= rot(.6 * sin(t * 2.6 + n * 1.3)); float e = slab(q, vec3(.2, .265, .034), .03); if (e < best) { best = e; id = n; at = q; } } return best; }
    vec3 scene(vec2 p, float time) { vec3 o = vec3(0., 0., 4.), r = normalize(vec3(p, -4.)), l = normalize(vec3(-.5, .8, .9)); float z = 2.6, e = 1.; for (int i = 0; i < 70; i++) { e = map(o + r * z); if (e < .001 || z > 6.) break; z += e * .85; }
      if (e > .01) { float s = 1.; vec3 w = o + r * (4.75 / -r.z); for (int i = 1; i < 14; i++) { float k = float(i) * .12; s = min(s, 5. * map(w + l * k) / k); } return G * (.72 + .28 * smoothstep(0., 1., s)) * (1.06 - .1 * dot(p, p) * .4); }
      vec3 w = o + r * z; map(w); float n = id; vec3 q = at; vec2 h = vec2(.001, 0.); vec3 N = normalize(vec3(map(w + h.xyy) - map(w - h.xyy), map(w + h.yxy) - map(w - h.yxy), map(w + h.yyx) - map(w - h.yyx)));
      vec3 k = pick(n); if (abs(q.z) > .028 && abs(q.x) < .13) { float y = q.y + .015; if (y > .13 && y < .19) k = q.x < .04 ? vec3(1.) : k; else if (y < .08 && y > -.2 && fract(y * 14.) > .55) k = mix(k, vec3(1.), .75); }
      float sheen = pow(max(dot(reflect(r, N), l), 0.), 40.), rim = pow(1. - max(dot(N, -r), 0.), 3.); return k * (.5 + .62 * max(dot(N, l), 0.)) + sheen * .55 + rim * .22; }`, q, colours),
  // The calm square in a city of moving blocks, in 3D.
  city: colours => q => glsl(`
    float H(vec2 c) { float m = smoothstep(1.2, 4., length(c)); return .12 + m * (1.05 + .95 * sin(c.x * .9 + t * 7. + hash(c.x * 3. + c.y * 17.) * 3.) * cos(c.y * .7 - t * 4.)); }
    float map(vec3 p) { vec2 c = floor(p.xz / .5); float e = 9.; for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) { vec2 n = c + vec2(float(x), float(y)); float h = H(n + .5); vec3 q = p - vec3((n.x + .5) * .5, h * .5 - .5, (n.y + .5) * .5); e = min(e, slab(q, vec3(.225, h * .5 + .5, .225), .05)); } return e; }
    vec3 scene(vec2 p, float time) { vec3 o = vec3(0., 7.2, 5.4), f = normalize(-o), u = normalize(cross(f, vec3(0., 1., 0.))), v = cross(u, f), r = normalize(p.x * u + p.y * v + 3.1 * f), l = normalize(vec3(-.7, .9, .25)); float z = 4., e; for (int i = 0; i < 90; i++) { e = map(o + r * z); if (e < .002) break; z += e * .8; }
      vec3 w = o + r * z; vec2 h = vec2(.002, 0.); vec3 N = normalize(vec3(map(w + h.xyy) - map(w - h.xyy), map(w + h.yxy) - map(w - h.yxy), map(w + h.yyx) - map(w - h.yyx))); vec2 c = floor(w.xz / .5);
      float s = 1.; for (int i = 1; i < 16; i++) { float k = float(i) * .13; s = min(s, 6. * map(w + N * .02 + l * k) / k); } s = clamp(s, 0., 1.); float n = floor(hash(c.x * 7.3 + c.y * 3.1) * 4.);
      return pick(n) * (.36 + .3 * max(N.y, 0.) + .55 * s * max(dot(N, l), 0.)) + pow(max(dot(reflect(r, N), l), 0.), 30.) * s * .3; }`, q, colours),
  // The light at the end of a tunnel of cut paper, in 3D.
  tunnel: colours => q => glsl(`
    float edge(vec2 p, float s) { vec2 e = abs(p) - s * .72; return length(max(e, 0.)) + min(max(e.x, e.y), 0.) - s * .28; }
    vec3 scene(vec2 p, float time) { float go = t * 5., from = floor(go), f = fract(go), shade = 0.; vec3 light = vec3(1., .97, .88);
      for (int i = 0; i < 15; i++) { float k = float(i) - f, n = from + float(i), s = 2.5 / (1. + max(k + .6, .02) * .52); vec2 e = p * rot(n * .13); float gap = edge(e, s); if (gap > 0.) { vec2 g = vec2(.004, 0.); vec2 N = normalize(vec2(edge(e + g, s) - gap, edge(e + g.yx, s) - gap)) * rot(-n * .13); float lip = smoothstep(.022 * s, 0., gap); vec3 c = pick(n) * mix(1.02, .62, float(i) / 15.); c *= 1. - .62 * shade; return mix(c + lip * (.12 + .3 * max(dot(N, vec2(.5, -.8)), 0.)), light, smoothstep(9., 15., float(i)) * .5); } shade = max(shade * .35, exp(gap * 9. / s)); }
      return light * (1. - .3 * shade); }`, q, colours),
  // Somebody tries to drag the mark away. The band stretches, shakes and snaps. The mark does not care.
  tug: (label, answer, c, on, band = '#ffd21f', slip = .85) => q => { const free = q > slip, p = Math.min(1, q / slip), ease = 1 - (1 - p) ** 2.4, k = Math.max(0, q - slip), shake = free ? 0 : Math.sin(q * 110) * 9 * p * p, x = 1090 + ease * 300 + k * 2600, y = 560 - k * 900 + shake, thick = 74 - ease * 50, back = Math.max(0, 1 - k * 9);
    return bg(on) + `<rect x="1340" y="170" width="480" height="740" rx="44" fill="none" stroke="${c}" stroke-width="12" stroke-dasharray="46 34"/>` + path('M1545 420v-90h-70l105-125 105 125h-70v90z', c) + word(1580, 830, 104, label, c)
      + (free ? (back ? `<path d="M1050 540L${1050 + 340 * back} ${540 + Math.sin(k * 90) * 60 * back}" stroke="${band}" stroke-width="${70 - 40 * back}" stroke-linecap="round"/>` : '') : `<path d="M1040 540L${x + 14} ${y + 14}" stroke="${band}" stroke-width="${thick}" stroke-linecap="round"/>`)
      + `<g transform="rotate(${k * 700} ${x + 40} ${y + 60})">${cursor(x, y, 9)}</g>` + (free && k > .12 ? word(770, 606, 200, answer, c, 'end') : ''); },
  // Name, one line, address. Lines arrive one after another.
  end: (name, line, url, c, on, accent = c) => q => bg(on) + word(960, 838, 170, name, c) + (q > .35 ? word(960, 916, 50, line, c, 'middle', 'style="font-weight:500;letter-spacing:-1px"') : '') + (q > .7 ? word(960, 1002, 52, url, accent) : ''),
};
