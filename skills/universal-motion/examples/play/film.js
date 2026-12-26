// One play button in every material, and the truth about it: the film is a text file. The letters it is made of are the code that draws it.
// Black, white and one orange. The music climbs, stops dead, and drops, and the pictures do the same.
tempo(150);
const BLACK = '#08080b', OR = '#ff4a1c', PALE = '#ffd9b0', WHT = '#f4f2ee', C = W / 2, M = H / 2, B = .4;
const PLAY = 'M-230-318Q-230-372-182-346L372-34Q420 0 372 34L-182 346Q-230 372-230 318z', FLAT = (x, y, k, c, more = '') => `<path d="${PLAY}" transform="translate(${x} ${y}) scale(${k})" fill="${c}" ${more}/>`;
const CODE = matter.toString().replace(/\s+/g, ' '), on = (q, n = 1) => Math.floor(q / B * n), kick = q => Math.exp(-(q % B) * 9), mono = (y, text, q, { from = 0, size = 58, c = WHT, speed = 34 } = {}) => { const n = clamp(Math.floor((q - from) * speed), 0, text.length), left = C - text.length * size * .275; return `<text x="${left}" y="${y}" font-family="ui-monospace, Consolas, monospace" font-weight="600" font-size="${size}" fill="${c}" xml:space="preserve">${text.slice(0, n).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>` + (q % .5 < .3 || n < text.length ? box(left + n * size * .55 + 6, y - size * .8, size * .5, size, OR) : ''); };

// The same triangle, for the painted scenes. d is how far p is from its edge.
const TRI = 'float tri(vec2 p, float r) { p.x -= .08 * r; return max(-p.x - .5 * r, p.x * .5 + abs(p.y) * .87 - .5 * r); } float glowing(float d) { return exp(-max(d, 0.) * 7.); }';
const SOLID = 'vec2 w = vec2(max(-(p.x + .1) - .4, (p.x + .1) * .5 + abs(p.y - .12) * .87 - .4), abs(p.z) - .15); return length(max(w, 0.)) + min(max(w.x, w.y), 0.) - .055;';
const METAL = q => glsl(studio({ shape: 'solid(p)', colour: 'a', shine: '.42', side: '2.9 - t * 2.4', light: '2.4', near: 3.2, floor: -.8, eye: 'vec3(sin(t * 1.1 - .7) * 4.2, .5, cos(t * 1.1 - .7) * 4.2)', look: 'vec3(0., .06, 0.)', spill: 'a * .5', glow: 'a * .34' }).replace('float shape(vec3 p)', `float solid(vec3 p) { ${SOLID} } float shape(vec3 p)`), q, ['#ff4a1c', OR, '#ffffff', '#101014'], 2);
const FIRE = `${TRI} vec3 scene(vec2 p, float t) { vec2 w = p; float up = fbm(vec2(p.x * 3.2, p.y * 2. - t * 4.)); w.y -= (up - .42) * .5 * smoothstep(-.4, .7, p.y); w.x += (fbm(vec2(p.y * 4. - t * 5., p.x * 3. + 9.)) - .5) * .22; float d = tri(w, .62), in_ = fill(tri(p, .56), .01); return vec3(clamp(glowing(d) * (.45 + up) * 1.1, 0., 1.) * (1. - in_)); }`;
const SEA = `${TRI} vec3 scene(vec2 p, float t) { float h = -.16; if (p.y > h) { float c = fbm(vec2(p.x * 1.6 + t * .2, p.y * 5.)); return vec3(fill(tri(p - vec2(0., .1), .5), .004) + .5 * exp(-abs(tri(p - vec2(0., .1), .5)) * 3.) * (.5 + c)); } float z = 1. / (h - p.y + .03), w = (noise(vec2(p.x * z * 1.4, z * 2.2 + t * 3.)) - .5) * .32; vec2 m = vec2(p.x + w, h + (h - p.y) * 1.1); return vec3(fill(tri(m - vec2(0., .1), .5), .03) * .95 + .16 * noise(vec2(p.x * z * 2., z * 3. + t * 4.))); }`;
const TUNNEL = `${TRI} vec3 scene(vec2 p, float t) { p = rot(t * .5) * p; float d = tri(p, 1.) + .5, l = log(max(d, .02)) * 2.4 - t * 3.2; return vec3(smoothstep(.45, .55, abs(fract(l) - .5) * 2.) * (.25 + .75 * smoothstep(.02, .5, d))); }`;
/** An office block at night, and somebody has left the right lights on. */
const windows = q => bg('#0b0c16') + many(17 * 11, i => { const c = i % 17, r = Math.floor(i / 17), x = 66 + c * 106, y = 30 + r * 96, u = (x + 37 - C + 53) / 106, v = Math.abs(r - 5), lit = u > -3.6 && v < 4.6 && u + v * 1.5 < 4.2, now = lit && q > rnd(i) * .1; return box(x, y, 74, 64, now ? [OR, '#ff7a3c', '#ffb072'][i * 7 % 3] : rnd(i + 9) > .93 ? '#3a2b33' : '#161827', 5) + (now && rnd(i + 40) > .7 ? box(x + 20, y + 26, 18, 38, '#8c2a10', 6) : ''); });
const pencil = q => bg('#fbf8f1') + pen.tremble(q, mask(0, 0, W, H, pen.scribble(C - 330, M - 360, 800, 720, OR, { from: -.35, time: .7, width: 34, gap: 36 })(q)).replace('<g clip-path', `<clipPath id="tri"><path d="${PLAY}" transform="translate(${C} ${M})"/></clipPath><g clip-path="url(#tri)"><g clip-path`) + '</g>' + pen.line(PLAY, '#1b1b22', { from: -.3, time: .5, width: 15, more: `transform="translate(${C} ${M})"` })(q), 6);
const cut = q => { const s = steps(q, 12); return bg('#f6c945') + [['#2a5bd7', 1.5, -14], ['#f4f2ee', 1.22, 9], ['#17a673', .97, -6], [OR, .72, 3]].map(([c, k, turn], i) => { const p = clamp((s + .1 - i * .06) / .12); return p ? at(C - 20 * i, M, paper.sheet(PLAY, c, { lift: 12 }), { k: k * (1.25 - .25 * p), turn: turn + s * 6 }) : ''; }).join('') + paper.grain(); };
/** A shot for one beat of the drop: the picture gets a small kick of the camera when the drum hits. */
const beatShot = (name, beats, draw, more = {}) => shot(name, beats * 12, q => at(C, M, `<g transform="translate(${-C} ${-M})">${draw(q)}</g>`, { k: 1 + .05 * kick(q) }), { calm: true, ...more });
const HITS = Array.from({ length: 6 }, (_, k) => .76 - .72 * (1 - k / 6) ** 1.35);   // the same sums as the drum roll

/** Where the name stands. The play button, turned on its corner, is the V. */
const place = () => { const s = 206, a = wide('UNI', s), b = wide('ERSAL', s), gap = 156, x = C - (a + gap + b) / 2, y1 = 400; return { s, x, y1, y2: y1 + 196, after: x + a + gap, vx: x + a + gap / 2, vy: y1 - 70, k: .208 }; };
/**
 * The end: the V is a lamp. Its light runs out through the letters, dust hangs in it, and the address is lit by it.
 * The rays are the name itself, laid over itself bigger and bigger from the lamp. Seven steps that double give 128 copies.
 */
let TITLE, RAYS, SWAP, POSTER;
const ending = q => {
  const t = place(), sheet = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, letters = (g, fill) => { g.font = `700 ${t.s}px G`; g.letterSpacing = `${-t.s * .035}px`; g.fillStyle = fill; g.textAlign = 'left'; g.fillText('UNI', t.x, t.y1); g.fillText('ERSAL', t.after, t.y1); g.fillText('MOTION SKILL', C - wide('MOTION SKILL', t.s) / 2, t.y2); }, lamp = (g, fill, k = t.k) => { g.save(); g.translate(t.vx, t.vy); g.rotate(Math.PI / 2); g.scale(k, k); g.fillStyle = fill; g.fill(new Path2D(PLAY)); g.restore(); };
  POSTER ??= sheet(); RAYS ??= sheet(); SWAP ??= sheet(); if (!TITLE) { TITLE = sheet(); const g = TITLE.getContext('2d'); letters(g, '#ff5a26'); lamp(g, '#ffb27a'); }
  const flash = Math.exp(-q * 3.2), power = (.86 + .06 * Math.sin(q * 2.1)) * go(q, 0, .12) + flash * .7, reach = .0062 * (1 + flash * .9 + .06 * Math.sin(q * 1.3));
  let from = TITLE; for (let i = 0; i < 7; i++) { const to = i % 2 ? SWAP : RAYS, g = to.getContext('2d'), k = 1 + reach * 2 ** i; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'copy'; g.globalAlpha = .555; g.drawImage(from, 0, 0); g.globalCompositeOperation = 'lighter'; g.setTransform(k, 0, 0, k, t.vx * (1 - k), t.vy * (1 - k)); g.drawImage(from, 0, 0); from = to; }
  const round_ = from.getContext('2d'); round_.setTransform(1, 0, 0, 1, 0, 0); round_.globalAlpha = 1; round_.globalCompositeOperation = 'destination-in'; const soft = round_.createRadialGradient(t.vx, t.vy, 120, t.vx, t.vy, 1080); soft.addColorStop(0, '#000'); soft.addColorStop(.45, 'rgba(0,0,0,.8)'); soft.addColorStop(1, 'rgba(0,0,0,0)'); round_.fillStyle = soft; round_.fillRect(0, 0, W, H);
  const g = POSTER.getContext('2d'), round = (x, y, r, stops) => { const f = g.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([p, c]) => f.addColorStop(p, c)); return f; };
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = BLACK; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
  g.globalAlpha = clamp(power); g.fillStyle = round(t.vx, t.vy, 1250, [[0, '#7a2208'], [.22, '#3a1006'], [.6, '#140605'], [1, '#000000']]); g.fillRect(0, 0, W, H); g.globalAlpha = clamp(power * .95); g.drawImage(from, 0, 0); if (power > 1) { g.globalAlpha = clamp(power - 1); g.drawImage(from, 0, 0); }
  for (let i = 0; i < 90; i++) { const x = (rnd(i) * W + q * (12 + rnd(i + 7) * 30)) % W, y = (rnd(i + 300) * H - q * (8 + rnd(i + 9) * 22) + H) % H, near = Math.exp(-Math.hypot(x - t.vx, y - t.vy) / 520), r = 1.2 + rnd(i + 50) * 3.4; g.globalAlpha = clamp(near * 1.3 * (.5 + .5 * Math.sin(q * 2 + i))) * power; g.fillStyle = '#ffc89a'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; letters(g, round(t.vx, t.vy, 900, [[0, '#ffe3c4'], [.35, '#fff6ea'], [1, '#e8e4df']]));
  g.globalCompositeOperation = 'lighter'; g.fillStyle = round(t.vx, t.vy, 210, [[0, `rgba(255,120,50,${.85 * clamp(power)})`], [1, 'rgba(255,60,20,0)']]); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; lamp(g, round(-60, 0, 430, [[0, '#ffffff'], [.6, '#fff3e2'], [1, '#ffdcb4']]));
  const link = 'github.com/tanayvasishtha/universal-motion-skill', p = spring(q, .3, { stiff: 150, damp: 19 }), w = 1330 * clamp(p, 0, 1.1), y = 742;
  return `<image width="${W}" height="${H}" href="${POSTER.toDataURL('image/jpeg', .96)}"/>` + (p > .01 ? `<defs><linearGradient id="lit" x1="0" x2="1"><stop offset="0" stop-color="#7a3a20"/><stop offset=".42" stop-color="#ffb27a"/><stop offset="1" stop-color="#5a2a18"/></linearGradient></defs><rect x="${C - w / 2}" y="${y}" width="${w}" height="112" rx="56" fill="#0c0708" fill-opacity=".82" stroke="url(#lit)" stroke-width="3"/>` : '') + (q < .5 ? '' : mono(y + 71, link, q, { from: .5, size: 45, speed: 62, c: '#ffffff' })) + at(C, 936, word(0, 0, 44, 'Free and open source', '#c9a894'), { fade: go(q, 1.25, .5) });
};

film({
  font: 'G, sans-serif', fonts: [['G', '../filegizmo/space-grotesk-latin-700-normal.woff2', '700']],
  tune: { style: 'rush', bpm: 150, root: 208 },
  shots: [
    shot('a cursor', 24, q => bg(BLACK) + mono(M + 20, 'play', q, { from: .12, size: 90, speed: 10 }), { calm: true, music: { energy: 1, chord: 0, muffle: [500, 2500], volume: 1.6 }, sound: [['typing', .12, { gain: 1.2, time: .4 }]] }),
    shot('one shape', 24, q => bg(WHT) + at(C, M, FLAT(0, 0, 1.15 + .5 * Math.exp(-q * 9), BLACK)) + many(5, i => { const y = rnd(i + on(q, 6) * 7) * H; return q < .3 ? box(0, y, W, 8 + rnd(i) * 40, i % 2 ? WHT : OR, 0, 'opacity=".9"') : ''; }), { calm: true, thump: true, music: { energy: 1, chord: 0, volume: 1.8 } }),
    shot('it climbs', 24, q => q > .62 ? bg('#000') : bg(BLACK) + matter(PLAY, { as: 'dust', size: 6, loose: .62 * (1 - go(q, 0, .58, ease.both)), turn: -160 + q * 260, tilt: 12, k: 1 + q * .5 })(q), { calm: true, loose: true, music: { energy: 2, chord: 5, bend: [0, 9, .6], stop: .18, volume: 1.7 }, sound: [['rise', .6, .8]] }),
    shot('the roll', 24, q => { const n = HITS.filter(h => q >= h).length; return bg(BLACK) + (n ? `<path d="${PLAY}" transform="translate(${C} ${M}) scale(${.12 + n * .2}) rotate(${n % 2 ? 0 : 180})" fill="${n % 2 ? 'none' : OR}" stroke="${WHT}" stroke-width="${n % 2 ? 26 : 0}"/>` : ''); }, { calm: true, music: 0, sound: [['roll', .76, { gain: 1, time: .72 }]] }),
    shot('a text file', 78, q => bg(BLACK) + matter(PLAY, { as: 'letters', text: CODE, size: 22, turn: -30 + q * 20, tilt: 6, y: M - 80, k: 1.08, c: '#e9e9ee', hot: '#ffffff', dark: '#6b3a2c' })(q) + mono(H - 110, 'This film is a text file.', q, { from: .35 }), { calm: true, thump: true, music: { energy: 1, chord: 0, muffle: [12000, 900], volume: 1.35 }, sound: [['typing', .35, { gain: .9, time: .8 }], ['bell', 0, { note: [7, 9], gap: .4, echo: .5, gain: .7 }]] }),
    shot('nothing', 6, q => bg('#000'), { calm: true, music: { energy: 1, stop: .2 } }),
    // The drop.
    beatShot('metal', 2, METAL, { thump: true, music: { energy: 3, chord: 0 } }),
    beatShot('fire', 2, painted(FIRE, { look: 'heat', grain: .1 }), { music: { energy: 3, chord: 0 }, sound: [['fire', 0, { gain: .8, time: .8 }]] }),
    beatShot('sea', 1, painted(SEA, { look: 'heat', print: 'dither', size: 12, ramp: [BLACK, '#4a1410', OR, '#ffb072', WHT] }), { music: { energy: 3, chord: 5 } }),
    beatShot('windows', 1, windows, { music: { energy: 3, chord: 5 } }),
    beatShot('fur', 2, q => bg(WHT) + matter(PLAY, { as: 'fur', c: OR, hot: PALE, dark: '#5a1206', turn: -26 + q * 45, tilt: 6, k: 1.1 })(q), { music: { energy: 3, chord: 5 } }),
    beatShot('tunnel', 1, painted(TUNNEL, { look: 'ink', grain: .3 }), { music: { energy: 3, chord: 3 } }),
    beatShot('pencil', 1, pencil, { music: { energy: 3, chord: 3 }, sound: [['pencil', 0, { gain: .8, time: .35 }]] }),
    beatShot('paper', 1, cut, { music: { energy: 3, chord: 3 }, sound: [['paper', 0, .7]] }),
    beatShot('lines', 1, q => bg(OR) + matter(PLAY, { as: 'lines', size: 19, c: WHT, dark: WHT, hot: WHT, k: 1.2 })(q), { music: { energy: 3, chord: 3 } }),
    // The bass falls away, and it says what it has to say.
    shot('nothing was filmed', 54, q => q > 1.72 ? bg('#000') : bg(BLACK) + matter(PLAY, { as: 'shards', size: 24, loose: go(q, .15, 1.5, ease.in), turn: 20 - q * 30, tilt: 8, y: M - 90, away: [.1, -.5] })(q) + mono(H - 110, 'Nothing here was filmed.', q, { from: .1, speed: 40 }), { calm: true, loose: true, music: { energy: 1, chord: 3, bend: [0, 5], stop: .08, volume: [1.1, 1.7] }, sound: [['swell', 1.7, .7]] }),
    // The second drop: the button turns on its corner and is a letter.
    beatShot('dots', 2, q => bg(WHT) + matter(PLAY, { as: 'dots', size: 24, c: OR, hot: '#ff8a5a', dark: '#7a1c08', turn: -300 * (1 - go(q, 0, .8)), k: 1.15 })(q), { thump: true, music: { energy: 4, chord: 0 } }),
    beatShot('it is a letter', 4, q => { const t = place(), p = go(q, .1, .45, ease.both); return bg(BLACK) + word(t.x - (1 - p) * 900, t.y1, t.s, 'UNI', WHT, 'start') + word(t.after + (1 - p) * 1100, t.y1, t.s, 'ERSAL', WHT, 'start') + (q > .5 ? mask(0, t.y2 - 175, W, 230, at(C, t.y2 + (1 - go(q, .5, .3)) * 220, word(0, 0, t.s, 'MOTION SKILL', WHT))) : '') + at(mix(C, t.vx, p), mix(M, t.vy, p), FLAT(0, 0, 1, OR), { k: mix(1.15, t.k, p), turn: 90 * p }); }, { music: { energy: 4, chord: 5 } }),
    shot('name', 108, ending, { calm: true, thump: true, music: { energy: 3, chord: 2 }, sound: [['glow', 0, { note: [0, 2, 4, 7, 9], gain: 1.3 }], ['typing', .55, { gain: .5, time: .8 }], ['shimmer', .1, .5], ['choir', 0, { note: [2, 4, 6, 9], gap: 0, gain: .9, vowel: 'ah' }]] }),
  ],
});
