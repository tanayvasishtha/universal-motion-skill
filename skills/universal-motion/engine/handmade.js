// Three looks that feel made by hand: a pencil line that draws itself, cut paper, and big square pixels.

/** Time in steps, like photographs of something moved by hand. 12 a second is stop motion, 6 is a flick book. */
const steps = (q, n = 12) => Math.floor(q * n + .001) / n;

// ---- Pencil ----
const pen = {
  /** A line that draws itself. d is an SVG path. It takes `time` seconds from `from`. */
  line: (d, c = INK, { from = 0, time = .6, width = 9, more = '' } = {}) => q => { const p = go(q, from, time, ease.both); return p <= 0 ? '' : `<path d="${d}" pathLength="1" fill="none" stroke="${c}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${p >= 1 ? 'none' : `${p} 2`}" ${more}/>`; },
  /** Everything inside trembles a little, as if each drawing was traced again, and gets the rough edge of a crayon. Put the whole drawing in one, and leave words out. */
  tremble: (q, inside, amount = 7, rough = 7) => `<filter id="tremble" x="0" y="0" width="${W}" height="${H}" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="2" seed="${1 + Math.floor(q * 7) % 4}" result="slow"/><feDisplacementMap in="SourceGraphic" in2="slow" scale="${amount}" xChannelSelector="R" yChannelSelector="G" result="moved"/><feTurbulence type="fractalNoise" baseFrequency=".32" numOctaves="2" seed="${5 + Math.floor(q * 7) % 4}" result="tooth"/><feDisplacementMap in="moved" in2="tooth" scale="${rough}" xChannelSelector="R" yChannelSelector="G" result="edge"/><feColorMatrix in="tooth" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -5 3.700" result="wax"/><feComposite in="edge" in2="wax" operator="in"/></filter><g filter="url(#tremble)">${inside}</g>`,
  /** A flat colour laid down a little off the line, like a cheap print. Give it the same path as the line. */
  fill: (d, c, { from = 0, x = 9, y = 7, more = '' } = {}) => q => { const p = go(q, from, .35); return p ? `<path d="${d}" fill="${c}" opacity="${p}" transform="translate(${x} ${y})" ${more}/>` : ''; },
  /** Scribbled colour, side to side, that fills a box from the left. Clip it with `mask` or draw over its edges. */
  scribble: (x, y, w, h, c, { from = 0, time = 1, width = 26, gap = 34 } = {}) => q => { let d = `M${x} ${y + h}`; for (let i = 0, k = 0; k < w + h * .35; k += gap, i++) d += `L${x + k + (rnd(i) - .5) * 14 + (i % 2 ? 0 : h * .18)} ${i % 2 ? y + h - rnd(i + 5) * 16 : y + rnd(i + 9) * 16}`; return pen.line(d, c, { from, time, width })(q); },
};

// ---- Cut paper ----
let GRAIN;
const paper = {
  /** One sheet: a flat colour, a hard little shadow and a pale cut edge. lift is how far above the page it sits. */
  sheet: (d, c, { lift = 8, more = '' } = {}) => `<g ${more}><path d="${d}" transform="translate(${lift * .7} ${lift})" fill="#1b1030" opacity=".2"/><path d="${d}" fill="${c}" stroke="#fff" stroke-opacity=".28" stroke-width="2.500"/></g>`,
  /** A round shape cut with scissors, so it has small flats in it. */
  round: (r, seed = 1, n = 15) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, k = r * (.94 + rnd(seed * 31 + i) * .12); return `${i ? 'L' : 'M'}${(Math.cos(a) * k).toFixed(1)} ${(Math.sin(a) * k).toFixed(1)}`; }).join('') + 'z',
  /** A long edge torn by hand from left to right, with everything under it filled. line(x) gives its height. */
  torn: (line, seed = 1) => { let d = `M-40 ${H + 60}`; for (let x = -40, i = 0; x <= W + 40; x += 26, i++) d += `L${x} ${(line(x) + (rnd(seed * 17 + i) - .5) * 11).toFixed(1)}`; return `${d}L${W + 40} ${H + 60}z`; },
  /** The feel of the paper. Put it last, over everything. */
  grain: () => { if (!GRAIN) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), p = g.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const v = 128 + (rnd(i) - .5) * 46 + (rnd(Math.floor(i / 3) + 7) - .5) * 40; p.data.set([v, v, v, 255], i * 4); } g.putImageData(p, 0, 0); GRAIN = c.toDataURL(); } return `<pattern id="grain" width="512" height="512" patternUnits="userSpaceOnUse"><image width="512" height="512" href="${GRAIN}"/></pattern><rect width="${W}" height="${H}" fill="url(#grain)" opacity=".5" style="mix-blend-mode:soft-light"/>`; },
};

// ---- Pixels ----
// Each letter is five rows of five dots, one character a row, counting in 32s.
const DOTS = Object.fromEntries('A:ehvhh B:uhuhu C:fgggf D:uhhhu E:vgugv F:vgugg G:fgjhf H:hhvhh I:v444v J:711he K:hisih L:ggggv M:hrlhh N:hpljh O:ehhhe P:uhugg Q:ehlid R:uhuih S:fge1u T:v4444 U:hhhhe V:hhha4 W:hhlrh X:ha4ah Y:ha444 Z:v248v 0:ejlpe 1:4c44e 2:u1egv 3:u1e1u 4:hhv11 5:vgu1u 6:eguhe 7:v1244 8:ehehe 9:ehf1e .:00004 !:44404 ?:eh604 -:00e00 +:04e40 /:1248g %:p248j ,:00048'.split(' ').map(s => [s[0], [...s.slice(2)].map(k => parseInt(k, 32))]));
const GRID = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], SKIES = new Map();
let TINY;
/** A page made of big square pixels. draw gets a pen with whole-number places, W/6 by H/6 of them unless you say. */
const pixel = (draw, { size: dotSize = 6, fps = 15 } = {}) => q => {
  TINY ??= document.createElement('canvas'); const w = Math.round(W / dotSize), h = Math.round(H / dotSize); TINY.width = w; TINY.height = h; const c = TINY.getContext('2d'), at = (x, y, a, b, k) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)); };
  draw({ w, h, box: at,
    /** A sky in few colours. They mix in the small chequered pattern that old games used. colours run from the top down. */
    fade: (colours, y0 = 0, y1 = h) => { const key = colours + [w, y0, y1]; if (!SKIES.has(key)) { const o = document.createElement('canvas'); o.width = w; o.height = y1 - y0; const p = o.getContext('2d'); for (let y = 0; y < o.height; y++) { const f = y / o.height * (colours.length - 1), n = Math.min(colours.length - 2, Math.floor(f)); for (let x = 0; x < w; x++) { p.fillStyle = colours[n + (f - n > (GRID[(y % 4) * 4 + x % 4] + .5) / 16 ? 1 : 0)]; p.fillRect(x, y, 1, 1); } } SKIES.set(key, o); } c.drawImage(SKIES.get(key), 0, y0); },
    /** A round thing made of whole pixels. */
    disc: (x, y, r, k) => { for (let j = -r; j <= r; j++) { const half = Math.round(Math.sqrt((r + .3) ** 2 - j * j)); at(x - half, y + j, half * 2 + 1, 1, k); } },
    /** Rows of characters, each standing for a colour in `ink`. A full stop or a space is see-through. */
    sprite: (rows, x, y, ink, { k = 1, flip = false } = {}) => rows.forEach((row, j) => [...row].forEach((t, i) => { if (ink[t]) at(Math.round(x) + (flip ? row.length - 1 - i : i) * k, Math.round(y) + j * k, k, k, ink[t]); })),
    /** Words in capitals. x is the middle unless side is 'start'. k is how many pixels each dot takes. */
    text: (text, x, y, k, c1, { side = 'middle', shade } = {}) => { const wide = (text.length * 6 - 1) * k, left = Math.round(side === 'start' ? x : x - wide / 2); if (left < 0 || left + wide > w) throw new Error(`"${text}" is ${wide} pixels wide and does not fit a page of ${w}. Use a smaller k or two lines.`); for (const [dx, colour] of shade ? [[k, shade], [0, c1]] : [[0, c1]]) [...text].forEach((t, i) => { if (t === ' ') return; if (!DOTS[t]) throw new Error(`There is no pixel letter for "${t}". Use capitals, numbers and . , ! ? - + / %`); DOTS[t].forEach((row, j) => { for (let b = 0; b < 5; b++) if (row >> (4 - b) & 1) at(left + (i * 6 + b) * k + dx, y + j * k + dx, k, k, colour); }); }); },
  }, steps(q, fps));
  return `<image width="${W}" height="${H}" preserveAspectRatio="none" style="image-rendering:pixelated" href="${TINY.toDataURL()}"/>`;
};
