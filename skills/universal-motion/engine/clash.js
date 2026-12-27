// Too much at once, on purpose: words in slices, scraps of print that jump on the beat, and a line that is the song itself.
// The page behind it stays one calm brightness. The scraps do the shouting, so it feels loud and never flashes.
const clash = (() => {
  const beatNow = (q, rate) => Math.max(0, Math.floor(q * rate + 1e-6)), sinceBeat = (q, rate) => q - beatNow(q, rate) / rate;
  // Scraps of print, drawn from 0,0 to w,h.
  const SCRAPS = {
    plain: (w, h, c) => box(0, 0, w, h, c),
    hatch: (w, h, c) => { const step = Math.max(14, h / 7), n = Math.ceil((w + h) / step); return `<path d="${many(n, i => `M${i * step - h} ${h}L${i * step} 0h${step * .46}L${i * step - h + step * .46} ${h}z`)}" fill="${c}"/>`; },
    dots: (w, h, c) => { const step = Math.max(16, Math.min(w, h) / 9), a = Math.ceil(w / step), b = Math.ceil(h / step); return many(Math.min(a * b, 260), i => dot((i % a + .5) * step, (Math.floor(i / a) + .5) * step, step * .42 * (1 - Math.floor(i / a) / b * .75), c)); },
    bars: (w, h, c, seed) => { let x = 0, d = '', i = 0; while (x < w) { const on = 4 + rnd(seed + i * 3) * w * .035; d += `M${x} 0h${Math.min(on, w - x)}v${h}h${-Math.min(on, w - x)}z`; x += on + 4 + rnd(seed + i * 5 + 1) * w * .03; i++; } return `<path d="${d}" fill="${c}"/>`; },
    steps: (w, h, c, seed) => many(7, i => box(0, i * h / 7, w * (.25 + .75 * rnd(seed + i * 9)), h / 7 * .62, c)),
    ring: (w, h, c) => many(4, i => `<circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) * (.12 + i * .115)}" fill="none" stroke="${c}" stroke-width="${Math.min(w, h) * .05}"/>`),
  }, NAMES = Object.keys(SCRAPS);
  return {
    /**
     * A word cut into slices. They fly in from both sides, one after another, and lock into letters. On every hit of `on` one or two of them slip and lock again.
     * from is when it starts, cuts how many slices, out when it is pulled apart again.
     */
    word: (text, { x = W / 2, y = H / 2, size = 300, c = INK, hot = null, from = 0, cuts = 7, out = 99, on = 'kick', seed = 1 } = {}) => q => {
      const k = fit(text, size, W * .92), w = wide(text, k), top = y - k * .98, high = k * 1.32 / cuts, id = `clash${clips++}`, hit = q > from + .5 ? hear.hit(on, 13) : 0, beatNo = hear.count(on); if (q < from) return '';
      return many(cuts, i => { const late = .018 * ((i * 5 + seed) % cuts), p = go(q, from + late, .42, ease.snap), away = go(q, out + late * .6, .22, ease.in), side = (i + seed) % 2 ? 1 : -1, slip = (beatNo * 3 + i * 2 + seed) % cuts < 2 ? hit * k * .2 * side : 0, dx = side * ((1 - p) * W * .75 + away * W * 1.1) + slip, Y = top + i * high;
        if (Math.abs(dx) > W * 1.05) return ''; return `<clipPath id="${id}_${i}"><rect x="${x - w / 2 - k * .3}" y="${Y}" width="${w + k * .6}" height="${high + .7}"/></clipPath><g transform="translate(${dx.toFixed(1)} 0)"><g clip-path="url(#${id}_${i})">${word(x, y, k, text, hot && (Math.abs(slip) > 3 || (p < .97 && i % 3 === 0)) ? hot : c)}</g></g>`; });
    },
    /**
     * Scraps of print that sit round the middle. On each beat a few of them jump to a new place and size, and the others wait. Put the words on top.
     * colours: two or three. rate is jumps a second, so leave it out to follow tempo(). calm 0 is everything at once, 1 hardly anything. clear: [w, h] keeps a place free for the words, round the point at: [x, y].
     */
    scraps: (n = 9, colours = [INK, '#e8372c'], { seed = 1, rate = BPM / 60, calm = .55, clear = null, at: spotOf = [W / 2, H / 2], size = .2, line = true } = {}) => q => {
      const b = beatNow(q, rate), spot = (i, k) => { const s = seed * 97 + i * 31 + k * 57, w = W * size * (.35 + 1.1 * rnd(s + 1)), h = Math.min(W, H) * size * (.3 + 1.2 * rnd(s + 2)); let x = W * (.04 + .92 * rnd(s + 3)), y = H * (.06 + .88 * rnd(s + 4)); if (clear) { const [cw, ch] = clear; const [mx, my] = spotOf; if (Math.abs(x - mx) < cw / 2 + w / 2 && Math.abs(y - my) < ch / 2 + h / 2) y = y < my ? my - ch / 2 - h / 2 : my + ch / 2 + h / 2; } return [x, y, w, h]; };
      // The last beat on which this one moved.
      const moved = (i, k) => { while (k > 0 && rnd(seed + i * 17 + k * 41) < calm) k--; return k; };
      const all = Array.from({ length: n }, (_, i) => { const k = moved(i, b), was = k > 0 ? moved(i, k - 1) : k, p = k > 0 ? go(q - k / rate, 0, .2, ease.snap) : go(q, ripple(i, .035), .25, ease.snap), a = spot(i, was), z = spot(i, k), at4 = k > 0 ? a.map((v, j) => mix(v, z[j], p)) : [z[0], z[1], z[2] * mix(.45, 1, p), z[3]]; return { i, k, at: at4 }; });
      return (line ? `<path d="${all.slice(1).filter((_, i) => i % 2 === 0).map((t, i) => { const [x0, y0] = all[Math.max(0, t.i - 1)].at, [x1, y1] = t.at; return `M${x0.toFixed(1)} ${y0.toFixed(1)}H${x1.toFixed(1)}V${y1.toFixed(1)}`; }).join('')}" fill="none" stroke="${colours[0]}" stroke-width="2.500" opacity=".5"/>` : '')
        + all.map(({ i, k, at: [x, y, w, h] }) => { if (w < 2 || h < 2) return ''; const id = `clash${clips++}`, kind = NAMES[Math.floor(rnd(seed + i * 23 + k * 3) * NAMES.length)], c = colours[Math.floor(rnd(seed + i * 11) * colours.length)]; return `<clipPath id="${id}"><rect width="${w.toFixed(1)}" height="${h.toFixed(1)}"/></clipPath><g transform="translate(${(x - w / 2).toFixed(1)} ${(y - h / 2).toFixed(1)})"><g clip-path="url(#${id})">${SCRAPS[kind](w, h, c, seed + i)}</g></g>`; }).join('');
    },
    /** A line across the page that draws the song: what you hear now is at the right, and what you heard `long` seconds ago has reached the left. It carries on through cuts. */
    line: (c = '#e8372c', { y = H * .88, high = H * .16, thick = 6, band = 'low', long = 2.4 } = {}) => () => { const heard = HEARD.levels[band] ?? [], n = 150, top = Math.max(.001, ...heard), last = Math.round(NOW * 60); return `<path d="${many(n + 1, i => { const v = (heard[Math.round(last - (1 - i / n) * long * 60)] ?? 0) / top; return `${i ? 'L' : 'M'}${(i / n * W).toFixed(1)} ${(y - high * v ** 3 * (i % 2 ? 1 : -.45)).toFixed(1)}`; })}" fill="none" stroke="${c}" stroke-width="${thick}" stroke-linejoin="round"/>`; },
  };
})();
