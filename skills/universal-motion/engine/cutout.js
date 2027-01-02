// A person or a thing cut out of its picture, with words standing behind it, and printed in a new way on every beat: a photo, a banknote, a newspaper, a pencil drawing, letters.
//
//   film({ pictures: ['bust.png'], ... })                                                    a PNG or WebP with nothing behind the subject
//   shot('the photo', 15, cutout('bust.png', { back: '#d99a2b', behind: q => say.rise('Look', { y: 420, size: 520, c: '#f4e04a' })(q) }))
//   shot('the banknote', 15, cutout('bust.png', { as: 'lines', back: '#efe9dc', behind: q => word(W / 2, 420, 520, 'again', INK, 'middle') }))
//
// The subject never changes its place or its size between two prints, and that is the whole trick: everything else can change on the cut, and the eye still holds on.
// Let the head cover about a third of the letters. Less looks like a mistake, more cannot be read.
let CUT_PAGE, CUT_INK;
const CUTS_ = ['photo', 'lines', 'dots', 'dither', 'pencil', 'letters'];
/**
 * as      'photo' 'lines' (a banknote) 'dots' (a newspaper) 'dither' (an old screen) 'pencil' 'letters'
 * x, y    its middle on the page.   high   its height in pixels, .86 of the page.   turn   degrees.   All can be functions of q, for a slow push in
 * back    a colour, or a function of q that draws what is behind everything
 * behind  a function of q that draws between the back and the subject: this is where the big words go.   front   the same, over the subject
 * ink, paper   the two colours of every print but the photo. Letters and pencil fill in what is bright when the ink is lighter than the paper.   size   how fine the print is
 * text    what the letters say, over and over.   shade   how deep the shadow behind the subject is, 0 to 1: it lifts it off the words
 * edge    a cut paper edge round it, in pixels, and its colour: [14, '#fff']
 */
const cutout = (name, o = {}) => q => {
  const v = (n, other) => now(o[n] ?? other, q), as = v('as', 'photo'), pic = PICTURES.get(name); if (!pic) throw new Error(`'${name}' is not in pictures: [...] of film().`); if (!CUTS_.includes(as)) throw new Error(`No print called '${as}'. Use one of: ${CUTS_.join(', ')}.`);
  const fresh = (c = document.createElement('canvas')) => { if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.filter = 'none'; g.shadowColor = 'transparent'; g.clearRect(0, 0, W, H); return [c, g]; };
  const high = v('high', H * .86), wide_ = high * (pic.naturalWidth || pic.width || 1) / (pic.naturalHeight || pic.height || 1), put = g => { g.translate(v('x', W / 2), v('y', H - high / 2)); g.rotate(v('turn', 0) * Math.PI / 180); g.drawImage(pic, -wide_ / 2, -high / 2, wide_, high); g.setTransform(1, 0, 0, 1, 0, 0); };
  if (typeof fresh()[1] === 'function') return (o.behind?.(q) ?? '') + (o.front?.(q) ?? ''); // the quick check, which has no canvas
  const ink = v('ink', '#14110f'), paper_ = v('paper', '#f3ecdd'), size_ = v('size', { lines: 8, dots: 11, dither: 6, letters: 15, pencil: 1 }[as] ?? 8); let g; [CUT_INK, g] = fresh(CUT_INK);
  if (as === 'photo') put(g);
  else if (['lines', 'dots', 'dither'].includes(as)) { let p; [CUT_PAGE, p] = fresh(CUT_PAGE); p.fillStyle = '#fff'; p.fillRect(0, 0, W, H); put(p); grade(() => CUT_PAGE, q, { look: 'ink', print: as, size: size_, ramp: [ink, ink, ink, paper_, paper_], cut: v('cut', { dots: .4, dither: 0 }[as] ?? .5), hard: v('hard', as === 'dither' ? 4 : 1), bend: v('bend', 4), lean: v('lean', as === 'lines' ? 18 : 0) }); g.drawImage(GRADE.canvas, 0, 0); }
  else { let p; [CUT_PAGE, p] = fresh(CUT_PAGE); p.fillStyle = '#fff'; p.fillRect(0, 0, W, H); p.filter = as === 'pencil' ? 'blur(1.1px)' : `blur(${size_ * .3}px)`; put(p); const px = p.getImageData(0, 0, W, H).data, light = (x, y) => { const i = (clamp(y, 0, H - 1) * W + clamp(x, 0, W - 1)) * 4; const l = px[i] * .3 + px[i + 1] * .59 + px[i + 2] * .11; return chalk ? 255 - l : l; }, bright = c => [1, 3, 5].reduce((n, k) => n + parseInt(c.slice(k, k + 2), 16), 0), chalk = bright(ink) > bright(paper_); g.fillStyle = paper_; g.fillRect(0, 0, W, H);
    if (as === 'pencil') { // The lines are where the light changes. Hatching fills the dark, and the hand that made it wobbles a little, eight times a second.
      const [r, gg, b] = [1, 3, 5].map(i => parseInt(ink.slice(i, i + 2), 16)), image = g.getImageData(0, 0, W, H), d = image.data, wob = Math.floor(q * 8); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const gx = light(x + 1, y - 1) + 2 * light(x + 1, y) + light(x + 1, y + 1) - light(x - 1, y - 1) - 2 * light(x - 1, y) - light(x - 1, y + 1), gy = light(x - 1, y + 1) + 2 * light(x, y + 1) + light(x + 1, y + 1) - light(x - 1, y - 1) - 2 * light(x, y - 1) - light(x + 1, y - 1), dark = 1 - light(x, y) / 255, grain_ = rnd(x * 1.31 + y * 7.7 + wob * 3.1), hatch = dark > .42 ? clamp((Math.sin((x + y * 1.25 + Math.sin(y * .03 + wob) * 2) * .62) + .15) * 1.6) * clamp((dark - .42) * 1.7) : 0, a = clamp(clamp((Math.hypot(gx, gy) - 34) / 190) * (.65 + .5 * grain_) + hatch * (.35 + .45 * grain_)), i = (y * W + x) * 4; d[i] = mix(d[i], r, a); d[i + 1] = mix(d[i + 1], gg, a); d[i + 2] = mix(d[i + 2], b, a); } g.putImageData(image, 0, 0); }
    else { const text = v('text', null)?.replace(/\s+/g, ''), signs = '@%#*xo+=-:. ', step = size_, tall_ = size_ * 1.25; g.fillStyle = ink; g.font = `700 ${size_ * 1.45}px ui-monospace, Consolas, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; let n = 0; for (let y = tall_ / 2; y < H; y += tall_) for (let x = step / 2; x < W; x += step) { const l = light(Math.round(x), Math.round(y)) / 255; n++; if (text) { g.globalAlpha = clamp(1.12 - l * 1.1); g.fillText(text[n % text.length], x, y); } else { const s = signs[Math.min(signs.length - 1, Math.floor(l * signs.length))]; if (s !== ' ') g.fillText(s, x, y); } } g.globalAlpha = 1; } }
  if (as !== 'photo') { g.globalCompositeOperation = 'destination-in'; put(g); g.globalCompositeOperation = 'source-over'; }
  const shade = v('shade', .35), edge = v('edge', null), filters = `${edge ? Array.from({ length: 8 }, (_, i) => `drop-shadow(${(Math.cos(i * TAU / 8) * edge[0]).toFixed(1)}px ${(Math.sin(i * TAU / 8) * edge[0]).toFixed(1)}px 0 ${edge[1]})`).slice(0, 4).join(' ') + ' ' : ''}${shade ? `drop-shadow(0 ${H * .012}px ${H * .03}px rgba(0,0,0,${shade}))` : ''}`.trim(), back = o.back ?? paper_;
  return (typeof back === 'function' ? back(q) : bg(back)) + (o.behind?.(q) ?? '') + `<image width="${W}" height="${H}" href="${CUT_INK.toDataURL('image/webp', .95)}"${filters ? ` style="filter:${filters}"` : ''}/>` + (o.front?.(q) ?? '');
};
