// One shape, made of anything: dust, dots, letters, lines, fur, shards or tiles. It is solid, so it turns in space and light moves over it.
//
//   const PLAY = 'M-220-330L330 0L-220 330z';                          an SVG path around 0,0, up to about 900 wide
//   shot('fur', 20, q => bg(INK) + matter(PLAY, { as: 'fur', turn: q => q * 40, c: '#ff4a1c' })(q))
//   shot('it comes together', 30, q => bg(INK) + matter(PLAY, { as: 'dust', loose: q => 1 - go(q, 0, .9) })(q))
//
// Show the same shape in a new material on every beat, and a logo becomes the hero of a film. Any option can be a function of q.
const MATTER = new Map(); let HEAP;
/** Where the grains sit: the front, the back and the sides, each with the way it faces. */
function grains(shape, step, deep) {
  const key = `${shape}|${step}|${deep}`; if (MATTER.has(key)) return MATTER.get(key);
  const paint = blur => { const c = document.createElement('canvas'); c.width = c.height = 1000; const g = c.getContext('2d', { willReadFrequently: true }); g.filter = blur ? `blur(${blur}px)` : 'none'; g.translate(500, 500); g.fillStyle = '#000'; if (typeof shape === 'function') shape(g); else g.fill(new Path2D(shape)); return g.getImageData(0, 0, 1000, 1000).data; };
  const sharp = paint(0), soft = paint(26), on = (x, y) => x >= 0 && y >= 0 && x < 1000 && y < 1000 && sharp[(Math.round(y) * 1000 + Math.round(x)) * 4 + 3] > 127, high = (x, y) => soft[(clamp(Math.round(y), 0, 999) * 1000 + clamp(Math.round(x), 0, 999)) * 4 + 3] / 255, all = [];
  for (let y = step / 2, row = 0; y < 1000; y += step, row++) for (let x = step / 2; x < 1000; x += step) { if (!on(x, y)) continue;
    const gx = high(x - 9, y) - high(x + 9, y), gy = high(x, y - 9) - high(x, y + 9), long = Math.hypot(gx, gy) || 1, lean = Math.min(1.6, long * 5), n = Math.hypot(gx / long * lean, gy / long * lean, 1), i = all.length, p = [x - 500, y - 500];
    all.push({ x: p[0], y: p[1], z: deep, nx: gx / long * lean / n, ny: gy / long * lean / n, nz: 1 / n, row, front: true, i });
    if (deep) { all.push({ x: p[0], y: p[1], z: -deep, nx: gx / long * lean / n, ny: gy / long * lean / n, nz: -1 / n, row, i: i + 1 }); if (!on(x - step, y) || !on(x + step, y) || !on(x, y - step) || !on(x, y + step)) for (let z = -deep + step; z < deep; z += step) all.push({ x: p[0], y: p[1], z, nx: gx / long, ny: gy / long, nz: 0, row, i: all.length }); } }
  MATTER.set(key, all); return all;
}
/**
 * as      'dust' 'dots' 'letters' 'lines' 'fur' 'shards' 'tiles'
 * size    how big one grain is. Small is finer and slower.        deep   half of its thickness, 0 is flat
 * turn, tilt, roll   degrees.   x, y, k   its middle on the page, and its scale
 * loose   0 is whole, 1 is blown apart. It comes apart from the right, and `away` is where it goes: [x, y] in pages.
 * c, hot, dark   the colour, the colour where light hits it hardest, and the colour in shadow
 * light   where the light is, in degrees round the shape.   text   what the letters say, over and over. Real words from the product, or the film's own code
 */
const matter = (shape, o = {}) => q => {
  const v = (name, other) => { const x = o[name] ?? other; return typeof x === 'function' ? x(q) : x; }, as = v('as', 'dust'), size = v('size', { dust: 7, dots: 20, letters: 19, lines: 15, fur: 13, shards: 26, tiles: 30 }[as]); if (!size) throw new Error(`No material called '${as}'. Use dust, dots, letters, lines, fur, shards or tiles.`);
  const deep = v('deep', as === 'lines' ? 0 : 70), list = grains(shape, size, deep), rad = Math.PI / 180, [ty, tx, tz] = [v('turn', 0), v('tilt', 0), v('roll', 0)].map(a => a * rad), [cy, sy, cx, sx, cz, sz] = [Math.cos(ty), Math.sin(ty), Math.cos(tx), Math.sin(tx), Math.cos(tz), Math.sin(tz)], X = v('x', W / 2), Y = v('y', H / 2), k = v('k', 1), loose = v('loose', 0), away = v('away', [.35, -.15]), la = v('light', -125) * rad, L = [Math.cos(la) * .68, Math.sin(la) * .68, .73];
  HEAP ??= document.createElement('canvas'); if (HEAP.width !== W || HEAP.height !== H) { HEAP.width = W; HEAP.height = H; } const g = HEAP.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), [base, hot, dark] = [hex(v('c', '#b4b7c4')), hex(v('hot', '#ffffff')), hex(v('dark', '#16161c'))], shades = Array.from({ length: 33 }, (_, i) => { const p = i / 32, a = p < .6 ? dark : base, b = p < .6 ? base : hot, f = p < .6 ? p / .6 : (p - .6) / .4; return `rgb(${a.map((n, j) => Math.round(mix(n, b[j], f))).join(' ')})`; });
  const seen = []; for (const s of list) {
    const turnIt = (x, y, z) => { const a = x * cy + z * sy, b = -x * sy + z * cy, c = y * cx - b * sx, d = y * sx + b * cx; return [a * cz - c * sz, a * sz + c * cz, d]; }, [nx, ny, nz] = turnIt(s.nx, s.ny, s.nz); if (nz < -.12 && !loose) continue;
    let [x, y, z] = turnIt(s.x, s.y, s.z), r = rnd(s.i + 1), r2 = rnd(s.i + 5000), gone = loose ? clamp(loose * 2 - (1 - (s.x + 450) / 900) * .7 - r * .3) : 0;
    if (gone) { const e = gone ** 1.7; x += e * (away[0] * W + (r - .5) * W * .9) + Math.sin(gone * 5 + s.y * .011) * 90 * gone; y += e * (away[1] * H + (r2 - .5) * H * 1.1) + Math.cos(gone * 4 + s.x * .013) * 70 * gone; z += (r - .4) * 900 * e; }
    const far = 2400 / Math.max(300, 2400 - z), lit = clamp(Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]) ** 1.3 * .92 + .1 + (1 - Math.abs(nz)) ** 3 * .35) * clamp(.72 + (x * L[0] + y * L[1]) / 900, .3, 1.1); seen.push({ x: X + x * far * k, y: Y + y * far * k, z, s: far * k, lit, nx, ny, r, r2, gone, i: s.i, row: s.row, front: s.front }); }
  if (as !== 'dust') seen.sort((a, b) => a.z - b.z); const shade = lit => shades[Math.round(clamp(lit) * 32)];
  if (as === 'dust') for (const p of seen) { const d = size * p.s * (.28 + .3 * p.r + .3 * p.lit); g.globalAlpha = (1 - p.gone * .55) * (.35 + .65 * p.lit); g.fillStyle = shade(p.lit * (.75 + .5 * p.r2)); g.fillRect(p.x + (p.r - .5) * size * .7, p.y + (p.r2 - .5) * size * .7, d, d); }
  if (as === 'dots') for (const p of seen) { g.fillStyle = shade(p.lit); g.beginPath(); g.arc(p.x, p.y, size * p.s * .54 * Math.sqrt(.1 + .9 * p.lit) * (1 - p.gone * .5), 0, TAU); g.fill(); }
  if (as === 'letters') { const text = v('text', 'universal motion ').replace(/\s+/g, ' '); g.font = `700 ${Math.round(size * 1.36 * k)}px ui-monospace, Consolas, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const p of seen) { g.globalAlpha = 1 - p.gone * .6; g.fillStyle = shade(p.lit); g.fillText(text[Math.floor(p.i * .5 + p.row * 7 + (p.r > .93 ? q * 9 : 0)) % text.length], p.x, p.y); } }
  if (as === 'lines') { g.lineWidth = size * .34 * k; g.lineCap = g.lineJoin = 'round'; const rows = new Map(); for (const p of seen) if (p.front) { if (!rows.has(p.row)) rows.set(p.row, []); rows.get(p.row).push(p); } for (const row of rows.values()) { row.sort((a, b) => a.i - b.i); g.strokeStyle = shade(row[row.length >> 1].lit + .25); g.beginPath(); row.forEach((p, i) => { const up = Math.sin(p.x * .016 + q * 7 + p.row * .5) * Math.sin(p.x * .007 - q * 3 + p.row * .13) * size * 1.5 * Math.min(1, i / 4, (row.length - 1 - i) / 4); g[i ? 'lineTo' : 'moveTo'](p.x, p.y - up); }); g.stroke(); } }
  if (as === 'fur') { g.lineCap = 'round'; for (const p of seen) for (let n = 0; n < 3; n++) { const a = rnd(p.i * 3 + n), b = rnd(p.i * 3 + n + 9000), long = size * p.s * (2.6 + 2.2 * a), wind = Math.sin(q * 5 + p.x * .008 + p.y * .006) * .35, dx = p.nx * 1.1 + (a - .5) * 1.1 + wind, dy = p.ny * 1.1 + (b - .5) * 1.1 + .45, x = p.x + (a - .5) * size, y = p.y + (b - .5) * size; g.strokeStyle = shade(p.lit * (.45 + .75 * b)); g.lineWidth = size * .2 * p.s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + dx * long * .5, y + dy * long * .3, x + dx * long * .8, y + dy * long * .8); g.stroke(); } }
  if (as === 'shards' || as === 'tiles') for (const p of seen) { const a = as === 'tiles' ? tz + p.gone * 6 * (p.r - .5) : p.r * TAU + p.gone * 9 * (p.r2 - .5), flat = p.gone ? Math.abs(Math.cos(p.gone * 14 * p.r)) : 1, d = size * p.s * (as === 'tiles' ? .46 : .75 + .5 * p.r2); g.fillStyle = shade(p.lit * (.7 + .6 * p.r2)); g.setTransform(Math.cos(a), Math.sin(a), -Math.sin(a) * flat, Math.cos(a) * flat, p.x, p.y); g.beginPath(); if (as === 'tiles') g.rect(-d, -d, d * 2, d * 2); else { g.moveTo(-d, d * .7); g.lineTo(d, d * .5); g.lineTo(.1 * d, -d); } g.fill(); } g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1; return `<image width="${W}" height="${H}" href="${HEAP.toDataURL('image/webp', .95)}"/>`;
};
