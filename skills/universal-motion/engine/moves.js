// Motion for films where things travel, grow and speak. Everything is worked out from q, the seconds into the shot,
// so any frame can be drawn on its own and always looks the same.

// ---- Timing ----
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a, b, p) => a + (b - a) * p;
const ease = {
  out: p => 1 - (1 - p) ** 4,                                            // arriving
  in: p => p ** 3,                                                       // leaving
  both: p => p < .5 ? 8 * p ** 4 : 1 - 8 * (1 - p) ** 4,                 // moving from one place to another
  line: p => p,                                                          // turning wheels, slow drifts, fades
  snap: p => 1 - (1 - p) ** 7,                                           // the hero of a shot, and an end: half of the way in a tenth of the time, then a long soft tail
  lean: p => p < .72 ? 1.08 * Math.sin(Math.PI * p / 1.44) ** 1.4 : 1 + .04 * (1 + Math.cos(Math.PI * (p - .72) / .28)),   // a little too far, late, and back. The one bounce of a film
};
/** While motion.mjs measures the timing, every move writes down here when it starts and when it is there. Otherwise null. */
let WATCH = null;
/** From 0 to 1, starting at `at` seconds and lasting `time`. */
const go = (q, at = 0, time = .5, curve = ease.out) => { if (WATCH) { let p = 0; while (p < 1 && curve(p) < .95) p += .02; WATCH.push([NOW - q + at, NOW - q + at + time * p]); } return curve(clamp((q - at) / time)); };
/** When the next one of a row sets off: ripple(i) seconds after the first. Never quite even, so it looks placed and not counted. */
const ripple = (i, gap = .06) => i ? gap * (i + (rnd(i * 7 + 2) - .5) * .7) : 0;
/** How long a spring needs until it is there for the first time, in seconds. */
const arrival = ({ stiff = 170, damp = 15 } = {}) => { const w = Math.sqrt(stiff), z = damp / (2 * w); if (z < 1) { const d = w * Math.sqrt(1 - z * z); return (Math.PI - Math.atan2(d, z * w)) / d; } let t = 0; while (Math.exp(-w * t) * (1 + w * t) > .04) t += .005; return t; };
/** Like go, but with weight: it swings past 1 and settles. More `damp`, less swing. */
const spring = (q, at = 0, { stiff = 170, damp = 15 } = {}) => {
  if (WATCH) WATCH.push([NOW - q + at, NOW - q + at + arrival({ stiff, damp })]); const t = q - at; if (t <= 0) return 0;
  const w = Math.sqrt(stiff), z = damp / (2 * w); if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t));
};
/** A spring that is there AT `when`, and not one that sets off then. This is how a thing lands on a beat: it leaves early. arrive(q, onbeat(2)) */
const arrive = (q, when, how) => spring(q, when - arrival(how), how);
/** A value through several moments: track(q, [[0, 100], [.8, 400], [2, 380]]). */
const track = (q, keys, curve = ease.both) => {
  let i = keys.findIndex(k => k[0] > q); if (i === 0) return keys[0][1]; if (i < 0) return keys.at(-1)[1];
  const [t0, a] = keys[i - 1], [t1, b] = keys[i]; return mix(a, b, curve((q - t0) / (t1 - t0)));
};
/** Frames from one beat to another: shot('dive', beat(2, 3)) runs from beat 2 to beat 3. Set the speed once with tempo(120). */
let BPM = 120; const tempo = n => { BPM = n; };
const beat = (a, b) => Math.round(b * 1800 / BPM) - Math.round(a * 1800 / BPM);
/** The second of this shot on which its nth beat falls. onbeat(0) is the cut, onbeat(1.5) is between two beats. */
const onbeat = n => n * 60 / BPM;
/** Time that rushes on every beat and coasts between, and never drifts away: use surge(q) in place of q for a camera, a turning wheel, a road, or a clip. `much` is 0 to 1, `per` is how many beats a rush takes. */
const surge = (q, { much = .8, per = 1 } = {}) => { const long = per * 60 / BPM, n = Math.floor(q / long + 1e-6), f = Math.max(0, q / long - n); return (n + mix(f, 1 - (1 - f) ** 4, much)) * long; };
/** Time that stands still for a blink at each of these moments, and then catches up. Two or three frames are enough to feel a hit: freeze(q, [onbeat(4)]) */
const freeze = (q, moments, hold = .09) => { for (const m of moments) { const u = q - m; if (u >= 0 && u < hold) return m; if (u >= hold && u < hold * 4) return m + (u - hold) * 4 / 3; } return q; };
const at = (x, y, inside, { k = 1, turn = 0, fade = 1 } = {}) => fade <= 0 || k <= 0 ? '' : `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})" opacity="${clamp(fade)}">${inside}</g>`;
/**
 * The picture hears the music. The soundtrack is made first, so a drawing can ask what is playing at this very moment, and what comes next.
 * Names: 'kick' 'snare' 'hat' 'bass' 'tune' (the lead) 'chord' (each new chord) 'hit' (big moments) 'sound' (things on screen), or any instrument or effect, such as 'piano'. 'kick snare' is either.
 *   hear.hit('kick')     1 at the hit, then it falls. hear.hit('kick', 14) falls faster, 3 is slow
 *   hear.until('snare')  seconds to the next one, so a thing can arrive exactly on it
 *   hear.swing('kick')   0 on each hit and 1 halfway between: a ball that bounces in time
 *   hear.count('snare')  how many since this shot began, to show the next picture on each one
 *   hear.pitch('tune')   0 for the lowest note of the film, 1 for the highest
 *   hear.level('low')    how loud it is, 0 to 1: 'low' 'mid' 'high' 'all'
 */
let NOW = 0, SHOT_FROM = 0, HEARD = { hits: {}, levels: {} };
const hear = {
  /** The hits up to now, and the next one. A hit belongs to the frame nearest to it. */
  near(names) { let last = null, next = null, count = 0; for (const name of names.split(' ')) for (const h of HEARD.hits[name] ?? HEARD.hits[{ low: 'kick', mid: 'snare', high: 'hat' }[name]] ?? []) { if (h[0] <= NOW + 1 / 60) { if (!last || h[0] >= last[0]) last = h; if (h[0] >= SHOT_FROM - 1 / 60) count++; } else { if (!next || h[0] < next[0]) next = h; break; } } return { last, next, count }; },
  hit(names, fall = 8) { let v = 0; for (const name of names.split(' ')) { const { last } = hear.near(name); if (last) v = Math.max(v, (last[1] ?? 1) ** .5 * Math.exp(-fall * Math.max(0, NOW - last[0]))); } return v; },
  since(names) { const { last } = hear.near(names); return last ? Math.max(0, NOW - last[0]) : 99; },
  until(names) { const { next } = hear.near(names); return next ? next[0] - NOW : 99; },
  swing(names) { const { last, next } = hear.near(names); if (!last || !next) return 0; const p = clamp((NOW - last[0]) / (next[0] - last[0])); return 4 * p * (1 - p); },
  count(names) { return hear.near(names).count; },
  pitch(name = 'tune') { const { last } = hear.near(name), all = (HEARD.hits[name] ?? []).map(h => h[2]).filter(Boolean); if (!last?.[2]) return .5; const a = Math.min(...all), b = Math.max(...all); return b > a ? Math.log(last[2] / a) / Math.log(b / a) : .5; },
  level(band = 'all') { const line = HEARD.levels[band]; return line ? line[clamp(Math.round(NOW * 60), 0, line.length - 1)] ?? 0 : 0; },
};
let clips = 0;
/** Only what is inside the rectangle shows. */
const mask = (x, y, w, h, inside, r = 0) => { const id = `m${clips++}`; return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${h}" rx="${r}"/></clipPath><g clip-path="url(#${id})">${inside}</g>`; };
/** A soft shadow, in layers. `lift` 0 is on the page, 1 is well above it. */
const shadow = (x, y, w, h, r, lift = 1) => [[70, .05], [40, .07], [16, .1]].map(([s, o]) => box(x - s * lift * .5, y + s * lift * .4, w + s * lift, h + s * lift * .9, '#0a0a14', r + s * .5, `opacity="${o * lift}" filter="url(#soft)"`)).join('');

// ---- Words ----
const ruler = document.createElement('canvas').getContext('2d');
/** How wide a word is, so lines can be laid out and never run off the page. */
const wide = (text, size) => { ruler.font = `700 100px ${FONT}`; return ruler.measureText(text).width * size / 100 - size * tight(text) * text.length; };
const fit = (text, size, room) => Math.min(size, size * room / wide(text, size));

/** A line cut into the pieces that move, in any language: Chinese, Japanese and Thai have no spaces, and Arabic and Hebrew run from the right. */
const pieces = (text, size) => {
  const bare = /[\u0e00-\u0eff\u1000-\u109f\u1780-\u17ff\u3040-\u30ff\u3400-\u9fff]/, list = [];
  for (const chunk of text.split(' ')) { if (!bare.test(chunk)) { list.push([chunk, 1]); continue; } let first = 1; for (const { segment, isWordLike } of new Intl.Segmenter(undefined, { granularity: 'word' }).segment(chunk)) { if (!isWordLike && !first) list.at(-1)[0] += segment; else { list.push([segment, first]); first = 0; } } }
  const total = list.reduce((s, [t, gap], i) => s + wide(t, size) + (i && gap ? size * .24 : 0), 0), back = /[\u0590-\u08ff]/.test(text); let at_ = 0;
  return { total, tall: tight(text) === 0, list: list.map(([t, gap], i) => { const w = wide(t, size); if (i && gap) at_ += size * .24; const left = back ? total - at_ - w : at_; at_ += w; return { t, w, left }; }) };
};

const say = {
  /** Each word climbs out from behind an edge. */
  rise: (text, { x = W / 2, y = H / 2, size = 170, c = INK, gap = .07, from = 0, out = 99 } = {}) => q => {
    const k = fit(text, size, W * .88), { list, total, tall } = pieces(text, k), up = tall ? 1.15 : .92, high = tall ? 1.65 : 1.22, far = tall ? 1.75 : 1.25;
    return list.map(({ t, w, left }, i) => { const p = spring(q, from + i * gap, { stiff: 150, damp: 19 }), off = go(q, out + i * .03, .3, ease.in), here = x - total / 2 + left; return mask(here - k * .1, y - k * up, w + k * .2, k * high, word(here, y + (1 - p) * k * far - off * k * (far + .05), k, t, c, 'start')); }).join('');
  },
  /** Letters fall in and land with a bounce. */
  drop: (text, { x = W / 2, y = H / 2, size = 260, c = INK, colours, gap = .045, from = 0 } = {}) => q => {
    // Writing whose letters join up falls one word at a time.
    const k = fit(text, size, W * .88), joined = /[\u0590-\u0fff]/.test(text) && pieces(text, k); let left = x - wide(text, k) / 2;
    return (joined ? joined.list : [...text].map(t => ({ t, w: wide(t, k) }))).map(({ t, w, left: spot }, i) => { const p = spring(q, from + i * gap * (joined ? 3 : 1), { stiff: 210, damp: 13 }), here = joined ? x - joined.total / 2 + spot : left; left += w; return p === 0 ? '' : at(here + w / 2, y - (p < 1 && q - from - i * gap < .14 ? 1 - p : Math.abs(1 - p) * .55) * k * 2.6, word(0, 0, k, t, colours ? colours[i % colours.length] : c), { turn: (1 - p) * (rnd(i + 2) - .5) * 120 }); }).join('');
  },
  /** One word in a line keeps changing: say.swap('Made for ', ['bakers', 'bands'], '.') */
  swap: (before, list, after, { y = H / 2, size = 170, c = INK, hot = c, hold = .5, from = .3 } = {}) => q => {
    const k = Math.min(...list.map(t => fit(before + t + after, size, W * .88))), n = clamp(Math.floor((q - from) / hold), 0, list.length - 1), p = n ? spring(q, from + n * hold, { stiff: 230, damp: 20 }) : 1, w0 = wide(list[Math.max(0, n - 1)], k), w = mix(w0, wide(list[n], k), clamp(p)), a = wide(before, k) + (before.endsWith(' ') ? k * .06 : 0), left = W / 2 - (a + w + wide(after, k)) / 2;
    return word(left, y, k, before.replace(/ $/, ''), c, 'start') + mask(left + a - k * .08, y - k * .95, w + k * .2, k * 1.25, (n ? word(left + a, y - p * k * 1.25, k, list[n - 1], hot, 'start') : '') + word(left + a, y + (1 - p) * k * 1.25, k, list[n], hot, 'start')) + word(left + a + w + k * .02, y, k, after, c, 'start');
  },
  /** A marker pen goes over it. Draw this first, then the words. */
  marker: (x, y, w, h, c, from = 0) => q => { const p = go(q, from, .45, ease.both); return p ? `<path d="M${x} ${y + h * .1}L${x + w * p} ${y}l${10 * p} ${h * .9}L${x + 6} ${y + h}z" fill="${c}"/>` : ''; },
  /** A line goes through it. */
  strike: (x, y, w, c, from = 0, thick = 22) => q => { const p = go(q, from, .35, ease.both); return p ? `<path d="M${x} ${y}q${w * p / 2} -14 ${w * p} -4" fill="none" stroke="${c}" stroke-width="${thick}" stroke-linecap="round"/>` : ''; },
};

// ---- Numbers ----
const show = {
  /** Digits roll like a mileage counter. Only use a number you can prove. */
  count: (value, { x = W / 2, y = H / 2, size = 400, c = INK, from = 0, time = 1.3, before = '', after = '' } = {}) => q => {
    const text = before + value.toLocaleString('en-US') + after, k = fit(text, size, W * .86), cell = wide('0', k); let left = x - [...text].reduce((s, t) => s + (/\d/.test(t) ? cell : wide(t, k)), 0) / 2;
    return [...text].map((t, i) => { const w = /\d/.test(t) ? cell : wide(t, k), here = left + w / 2; left += w; if (!/\d/.test(t)) return at(here, y, word(0, 0, k, t, c), { fade: go(q, from, .3) });
      const turn = (10 + +t) * go(q, from + i * .06, time, p => 1 - (1 - p) ** 5), n = Math.floor(turn), f = turn - n; return mask(here - w / 2 - 4, y - k * .86, w + 8, k * 1.02, word(here, y - f * k, k, n % 10, c) + word(here, y + (1 - f) * k, k, (n + 1) % 10, c)); }).join('');
  },
  /** Bars stand up, slim down, and become a line through their own tops. The values never change. */
  chart: (values, labels, { x = Math.min(260, W * .09), y = H * .22, w = W - 2 * x, h = H * .52, c = INK, hot = '#ff3b4f', from = 0, line = 1.5 } = {}) => q => {
    const top = Math.max(...values), step = w / values.length, points = values.map((v, i) => [x + step * (i + .5), y + h - h * v / top]), drawn = go(q, line + .25, .9, ease.both);
    const curve = points.map(([a, b], i) => { if (!i) return `M${a} ${b}`; const [p, r] = points[i - 1], m = (p + a) / 2; return `C${m} ${r} ${m} ${b} ${a} ${b}`; }).join('');
    return box(x, y + h, w, 5, c, 2) + values.map((v, i) => { const p = spring(q, from + i * .07, { stiff: 140, damp: 14 }), slim = go(q, line + i * .04, .4, ease.both), bw = mix(step * .62, 6, slim), bh = Math.max(0, h * v / top * p); return box(points[i][0] - bw / 2, y + h - bh, bw, bh, i === values.length - 1 ? hot : c, Math.min(18, bw / 2), `opacity="${1 - slim * .75}"`) + word(points[i][0], y + h + 62, 40, labels[i] ?? '', c) + at(points[i][0], y + h - bh - 44, word(0, 0, 54, v.toLocaleString('en-US'), i === values.length - 1 ? hot : c), { fade: Math.min(1, p) * (i === values.length - 1 ? 1 : 1 - slim) }); }).join('')
      + (drawn ? `<path d="${curve}" pathLength="1" fill="none" stroke="${hot}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${drawn} 2"/>` + points.map(([a, b], i) => { const p = spring(q, line + .25 + .9 * (i + .5) / values.length, { stiff: 260, damp: 14 }); return p ? dot(a, b, 17 * p, WHITE, `stroke="${hot}" stroke-width="10"`) : ''; }).join('') : '');
  },
};

// ---- Product ----
const ui = {
  /** One thing grows into another: a button into a window. `inside(q)` is drawn once there is room for it, with 0,0 at the window's own corner. */
  grow: (a, b, c, inside = () => '', { from = 0, r = [40, 28], label = '' } = {}) => q => {
    const p = spring(q, from, { stiff: 110, damp: 17 }), [x, y, w, h] = a.map((v, i) => mix(v, b[i], p)), room = go(q, from + .32, .3);
    return shadow(x, y, w, h, r[1], clamp(.35 + p * .65)) + box(x, y, w, h, c, mix(r[0], r[1], clamp(p))) + (p < .5 && label ? at(x + w / 2, y + h / 2 + 18, word(0, 0, 52, label, WHITE), { fade: 1 - p * 3 }) : '') + (room ? mask(x, y, w, h, `<g opacity="${room}" transform="translate(${b[0]} ${b[1] + (1 - room) * 30})">${inside(q - from - .32)}</g>`, r[1]) : '');
  },
  /**
   * One thing turns into the next, with no cut: a word grows a border and is a button, the button closes into an icon, the icon opens into a bar.
   * steps are [seconds, { w, h, x, y, r, c, line, inside }]. x and y are the middle, c the fill ('none' for a bare word), line a border that draws itself,
   * and inside(q) is drawn around 0,0. Leave out what stays the same. Press a step with ui.click, and give each change a sound.
   */
  become: (steps, { stiff = 190, damp = 17 } = {}) => { const all = []; for (const [t, s] of steps) all.push([t, { x: W / 2, y: H / 2, w: 400, h: 160, r: 40, c: 'none', ...all.at(-1)?.[1], ...s }]);
    return q => { let i = all.length - 1; while (i && all[i][0] > q) i--; const [t, b] = all[i], a = i ? all[i - 1][1] : b, p = i ? spring(q, t, { stiff, damp }) : 1, v = k => mix(a[k], b[k], p), w = Math.max(4, v('w')), h = Math.max(4, v('h')), x = v('x'), y = v('y'), r = Math.min(v('r'), w / 2, h / 2), part = (s, on) => (s.c === 'none' ? '' : `<g opacity="${on}">${box(x - w / 2, y - h / 2, w, h, s.c, r)}</g>`), come = i && a.inside !== b.inside ? go(q, t + .1, .22) : 1, left = i ? 1 - go(q, t, .12) : 0;
      return (p < 1.2 && i ? part(a, a.c === b.c ? 1 : 1 - clamp(p * 1.5 - .5)) : '') + part(b, i ? clamp(p * 2.5) : 1) + (b.line ? `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${b.line}" stroke-width="12" pathLength="1" stroke-linecap="round" stroke-dasharray="${a.line ? 1 : go(q, t, .4, ease.both)} 2"/>` : '')
        + (left && a.inside !== b.inside ? at(x, y, a.inside?.(q) ?? '', { fade: left, k: .7 + left * .3 }) : '') + (come ? at(x, y, b.inside?.(q) ?? '', { fade: come, k: .82 + come * .18 }) : ''); }; },
  /** A box you type in. `speed` is letters a second: give the shot time for the whole line. Real product words only. */
  type: (text, { w = Math.min(1240, W * .86), x = (W - w) / 2, y = H / 2 - 75, h = 150, c = WHITE, ink = INK, from = .35, speed = 22, hint = '' } = {}) => q => {
    const open = spring(q, 0, { stiff: 150, damp: 17 }), n = clamp(Math.floor((q - from) * speed), 0, text.length), size = fit(text, h * .42, w - h * 1.3), now = mix(h, w, open), left = x + (w - now) / 2, shown = text.slice(0, n), tx = left + h * .92;
    return shadow(left, y, now, h, h / 2) + box(left, y, now, h, c, h / 2) + `<g fill="none" stroke="${ink}" stroke-width="9" stroke-linecap="round" transform="translate(${left + h * .5} ${y + h / 2})"><circle cx="-5" cy="-5" r="${h * .13}"/><path d="M${h * .08} ${h * .08}l${h * .1} ${h * .1}"/></g>` + (open > .8 ? word(tx, y + h / 2 + size * .34, size, shown || hint, ink, 'start', shown ? '' : 'opacity=".35"') + (q % .9 < .5 || (n && n < text.length) ? box(tx + wide(shown, size) + (shown.endsWith(' ') ? size * .22 : 6), y + h * .26, 7, h * .48, ink, 3) : '') : '');
  },
  /**
   * A phone. inside(q) draws its screen on a page 390 wide and 844 tall, 0,0 at the top left, and what falls outside is cut off.
   * x and y are the middle of the phone, w its width on your page. Use it when there is no screenshot, and draw one clear thing on it.
   */
  phone: (inside, { x = W / 2, y = H / 2, w = 640, turn = 0, body = '#15161c', on = '#ffffff' } = {}) => q => { const k = w / 414, s = v => typeof v === 'function' ? v(q) : v;
    return `<g transform="translate(${s(x)} ${s(y)}) rotate(${s(turn)}) scale(${k})">${shadow(-207, -434, 414, 868, 62, 1.1) + box(-207, -434, 414, 868, body, 64) + `<rect x="-205" y="-432" width="410" height="864" rx="62" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="2"/>` + mask(-195, -422, 390, 844, `<g transform="translate(-195 -422)">${box(0, 0, 390, 844, on) + inside(q)}</g>`, 52) + box(-55, -410, 110, 30, '#000', 15)}</g>`; },
  /** A pointer travels, presses, and what it pressed answers. */
  click: (from, to, { start = 0, time = .7, c = '#ff3b4f' } = {}) => q => {
    const p = go(q, start, time, ease.both), x = mix(from[0], to[0], p), y = mix(from[1], to[1], p) - Math.sin(p * Math.PI) * 60, t = q - start - time, press = t > 0 && t < .16 ? .82 : 1;
    return (t > 0 && t < .5 ? `<circle cx="${to[0]}" cy="${to[1]}" r="${20 + go(t, 0, .5) * 90}" fill="none" stroke="${c}" stroke-width="${12 * (1 - t / .5)}"/>` : '') + cursor(x, y, 5.5 * press);
  },
  /**
   * A real screenshot as a slab in space, with a camera over it. Load it first: film({ pictures: ['app.png'] }).
   * `camera` lists moments as [seconds, { x, y, near, tilt, turn, roll }]. x and y run from -1 to 1 across the screenshot,
   * near 1 shows all of it and 3 is close, and tilt and turn are in degrees.
   */
  screen: (file, camera, { on = ['#1b1440', '#4a2bd1'], light = '#ffffff' } = {}) => q => {
    const v = name => track(q, camera.map(([t, k]) => [t, k[name] ?? { near: 1 }[name] ?? 0])); return plane(file, { x: v('x'), y: v('y'), near: v('near'), tilt: v('tilt'), turn: v('turn'), roll: v('roll') }, on, light, q);
  },
};

const PICTURES = new Map();
let PLANE;
function plane(file, cam, on, light, q) {
  const picture = PICTURES.get(file); if (!picture) throw new Error(`Add '${file}' to pictures in film({ ... })`);
  if (!PLANE) {
    const canvas = document.createElement('canvas'); const g = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false }); if (!g) throw new Error('This Chrome has no WebGL.');
    const make = (type, text) => { const s = g.createShader(type); g.shaderSource(s, text); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s)); return s; }, p = g.createProgram();
    g.attachShader(p, make(g.VERTEX_SHADER, '#version 300 es\nin vec2 v; void main() { gl_Position = vec4(v, 0., 1.); }'));
    g.attachShader(p, make(g.FRAGMENT_SHADER, `#version 300 es
      precision highp float; uniform vec2 size, half_, look; uniform vec3 angle, top, low, light; uniform float near_, t; uniform sampler2D pic; out vec4 colour;
      mat3 X(float a) { float s = sin(a), c = cos(a); return mat3(1, 0, 0, 0, c, s, 0, -s, c); } mat3 Y(float a) { float s = sin(a), c = cos(a); return mat3(c, 0, -s, 0, 1, 0, s, 0, c); } mat3 Z(float a) { float s = sin(a), c = cos(a); return mat3(c, s, 0, -s, c, 0, 0, 0, 1); }
      float edge(vec2 p, vec2 h, float r) { vec2 q = abs(p) - h + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
      void main() { vec3 sum = vec3(0.); mat3 m = transpose(Y(angle.y) * X(angle.x) * Z(angle.z)); vec2 a = look * half_; float far = 3.4 / near_;
        for (int i = 0; i < 4; i++) { vec2 f = gl_FragCoord.xy + vec2(i & 1, i >> 1) * .5 - .25, p = (2. * f - size) / min(size.x * .5625, size.y);
          vec3 o = m * vec3(0., 0., far), r = m * normalize(vec3(p, -3.4)); vec3 back = mix(low, top, clamp(.5 + p.y * .35 + p.x * .18, 0., 1.)); back += light * .1 * exp(-dot(p - vec2(-.9, .8), p - vec2(-.9, .8)) * .9);
          float k = -o.z / r.z; vec2 h = o.xy + r.xy * k + a; float d = k > 0. ? edge(h, half_, .035) : 9.;
          float kb = (-.34 - o.z) / r.z; vec2 b = o.xy + r.xy * kb + a + vec2(-.05, .12); float s = kb > 0. ? edge(b, half_, .08) : 9.; back *= 1. - .5 * smoothstep(.34, -.22, s);
          float side = 9.; for (int j = 1; j < 7; j++) { float ks = (-.007 * float(j) - o.z) / r.z; side = min(side, edge(o.xy + r.xy * ks + a, half_, .035)); }
          vec3 c = back; if (side < 0.) c = mix(low, vec3(.75), .45);
          if (d < 0.) { vec2 uv = h / half_ * .5 + .5; c = texture(pic, vec2(uv.x, 1. - uv.y)).rgb; float glare = smoothstep(.22, 0., abs(dot(h, normalize(vec2(1., .55))) - (t * .9 - 1.9))); c += light * glare * .07; c = mix(c, vec3(1.), .32 * smoothstep(-.006, 0., d)); }
          sum += c; }
        colour = vec4(sum / 4. + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + t) * 43758.5453) - .5) * .014, 1.); }`));
    g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const v = g.getAttribLocation(p, 'v'); g.enableVertexAttribArray(v); g.vertexAttribPointer(v, 2, g.FLOAT, false, 0, 0); PLANE = { g, p, canvas, tex: new Map(), u: n => g.getUniformLocation(p, n) };
  }
  const { g, canvas, tex, u } = PLANE, rgb = c => [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16) / 255), rad = Math.PI / 180;
  if (!tex.has(file)) { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, picture); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); const sharp = g.getExtension('EXT_texture_filter_anisotropic'); if (sharp) g.texParameterf(g.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8); tex.set(file, t); }
  if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } g.viewport(0, 0, W, H); g.bindTexture(g.TEXTURE_2D, tex.get(file));
  const ratio = picture.width / picture.height, hw = Math.min(1.36, .84 * ratio); g.uniform2f(u('size'), W, H); g.uniform2f(u('half_'), hw, hw / ratio); g.uniform2f(u('look'), cam.x, -cam.y); g.uniform3f(u('angle'), -cam.tilt * rad, cam.turn * rad, cam.roll * rad); g.uniform1f(u('near_'), cam.near); g.uniform1f(u('t'), q); g.uniform3f(u('top'), ...rgb(on[1])); g.uniform3f(u('low'), ...rgb(on[0])); g.uniform3f(u('light'), ...rgb(light));
  g.drawArrays(g.TRIANGLES, 0, 3); return `<image width="${W}" height="${H}" href="${canvas.toDataURL('image/jpeg', .95)}"/>`;
}

/** A 3D key made by `motion.mjs keys`, with its face centred on x, y. down: 0 is up, 1 is pressed all the way. It sinks behind its own base, and anything you draw on it should move down by the same `realKey.sink * size * down`. deep: the same number as in keys.json. */
const realKey = (x, y, size, name, { down = 0, turn = 0, k = 1, shadow = .4, deep = .42 } = {}) => { const base = .4 * deep, d = down * realKey.sink * size, id = `key${clips++}`, w = size * .94, picture = `<image x="${-.7 * size}" y="${-.65 * size + d}" width="${1.4 * size}" height="${1.4 * size}" href="key-${name}.webp"/>`;
  return at(x, y, (shadow ? `<filter id="${id}s" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${size * .07}"/></filter><rect x="${-w / 2}" y="${-size * .22}" width="${w}" height="${w}" rx="${size * .26}" fill="#000" opacity="${shadow * (1 - down * .3)}" filter="url(#${id}s)"/>` : '') + (down > .01 ? `<clipPath id="${id}"><rect x="${-.64 * size}" y="${-size}" width="${1.28 * size}" height="${(1.55 + base) * size}" rx="${.33 * size}"/></clipPath><g clip-path="url(#${id})">${picture}</g>` : picture), { turn, k }); };
realKey.sink = .115;
/** How far a key is down at q when it is hit at `when`: quick down, slower up. */
realKey.press = (q, when, time = .24) => { const x = (q - when) / time; return x > 0 && x < 1 ? Math.sin(Math.PI * Math.sqrt(x)) : 0; };
