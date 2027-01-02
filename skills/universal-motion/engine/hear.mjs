// The ears. It listens to a finished soundtrack, so drawings can move with it and `motion.mjs sync` can measure how close they are.
const FPS = 30;
/** What each instrument counts as, so a film can ask for 'kick' and get it from any band. */
export const FAMILY = { kick: 'kick', slam: 'kick', stomp: 'kick', taiko: 'kick', snare: 'snare', clap: 'snare', snap: 'snare', rim: 'snare', hat: 'hat', shaker: 'hat', brush: 'hat', wood: 'hat', bass: 'bass', sub: 'bass', upright: 'bass', triangle: 'bass' };

/** Loudness 100 times a second in three bands: low (drums and bass), mid (voices and tunes) and high (hats and air). x is mono sound. */
export function bands(x, rate) {
  const hop = Math.round(rate / 100), n = Math.floor(x.length / hop), low = new Float64Array(n), mid = new Float64Array(n), high = new Float64Array(n), all = new Float64Array(n), a1 = 1 - Math.exp(-2 * Math.PI * 160 / rate), a2 = 1 - Math.exp(-2 * Math.PI * 2200 / rate); let a = 0, a0 = 0, b = 0;
  for (let i = 0; i < n; i++) { for (let k = 0; k < hop; k++) { const v = x[i * hop + k]; a0 += a1 * (v - a0); a += a1 * (a0 - a); b += a2 * (v - b); low[i] += a * a; mid[i] += (b - a) ** 2; high[i] += (v - b) ** 2; all[i] += v * v; } for (const o of [low, mid, high, all]) o[i] = Math.sqrt(o[i] / hop); }
  return { low, mid, high, all };
}
/** The moments something begins: loudness jumps well above what was there a moment ago. Gives [[seconds, strength 0 to 1], ...]. */
export function onsets(line, { least = 6, apart = .09 } = {}) {
  const top = Math.max(...line, 1e-6), db = Float64Array.from(line, v => 20 * Math.log10(v / top + 1e-5)), found = [];
  for (let i = 1; i < db.length - 3; i++) {
    let was = 0, k = 0; for (let j = Math.max(0, i - 8); j < i; j++) { was += db[j]; k++; } const now = Math.max(db[i], db[i + 1], db[i + 2]), rise = now - was / k;
    if (rise > least && now > -30 && db[i] - db[i - 1] > 1.5) { const t = i / 100, last = found.at(-1); if (last && t - last[0] < apart) { if (rise > last[2]) last[2] = rise; } else found.push([t, Math.min(1, 10 ** (now / 30)), rise]); }
  }
  return found.map(([t, g]) => [t, +g.toFixed(2)]);
}
/** Everything a drawing can ask for. notes come from the band, [[name, seconds, loudness, pitch]]. Without them, as in a song of their own, hits are found by ear. */
export function hear(x, rate, notes) {
  const b = bands(x, rate), hits = {}, put = (name, t, g, hz) => (hits[name] ??= []).push(hz ? [+t.toFixed(3), +g.toFixed(2), Math.round(hz)] : [+t.toFixed(3), +g.toFixed(2)]);
  if (notes) { const most = {}; for (const [name, , g] of notes) most[name] = Math.max(most[name] ?? 1e-6, g); for (const [name, t, g, hz] of notes) { const v = Math.min(1, g / most[name]); put(name, t, v, hz); if (FAMILY[name] && FAMILY[name] !== name) put(FAMILY[name], t, v, hz); } }
  else for (const [name, line, least] of [['kick', b.low, 7], ['snare', b.mid, 7], ['hat', b.high, 8]]) for (const [t, g] of onsets(line, { least })) put(name, t, g);
  for (const list of Object.values(hits)) list.sort((a, c) => a[0] - c[0]);
  const calm = line => { const top = Float64Array.from(line).sort()[Math.floor(line.length * .97)] || 1; let v = 0; return Array.from({ length: Math.ceil(line.length * .6) }, (_, i) => { const want = Math.min(1, line[Math.min(line.length - 1, Math.floor(i / .6))] / top); v += (want > v ? .7 : .18) * (want - v); return +v.toFixed(3); }); };   // 60 a second: up at once, down slowly
  return { hits, levels: { low: calm(b.low), mid: calm(b.mid), high: calm(b.high), all: calm(b.all) } };
}
/** How much of the sound sits where ears are sharpest, around 3 kHz, in dB next to all of it. Above -11 it begins to hurt. */
export function sharp(x, rate, from = 0, to = x.length) {
  const w = Math.tan(Math.PI * 3000 / rate), k = 1.5, a1 = 1 / (1 + w * (w + k)), a2 = w * a1, a3 = w * a2; let p = 0, q = 0, some = 0, all = 0;
  for (let i = Math.max(0, from | 0); i < Math.min(x.length, to | 0); i++) { const v3 = x[i] - q, v1 = a1 * p + a2 * v3, v2 = q + a2 * p + a3 * v3; p = 2 * v1 - p; q = 2 * v2 - q; some += (k * v1) ** 2; all += x[i] ** 2; }
  return 10 * Math.log10((some + 1e-9) / (all + 1e-9));
}
/** How close each jump in the picture is to a sound. frames: small grey pictures, one after another. Gives [{ at, frame, ms }], ms above 0 when the sound is late, null when there is no sound near it. */
export function sync(frames, cells, x, rate, cuts) {
  const n = Math.floor(frames.length / cells), move = new Float64Array(n); for (let f = 1; f < n; f++) { let s = 0; for (let c = 0; c < cells; c++) s += Math.abs(frames[f * cells + c] - frames[(f - 1) * cells + c]); move[f] = s / cells; }
  const heard = onsets(bands(x, rate).all, { least: 4 }).map(o => o[0]), jumps = [];
  for (let f = 1; f < n; f++) { const near = [...move.subarray(Math.max(1, f - 5), f), ...move.subarray(f + 1, f + 6)].sort((a, b) => a - b), usual = near[near.length >> 1] ?? 0; if (move[f] > 5 && move[f] > 3.5 * usual + 2 && move[f] >= move[f - 1] && move[f] >= (move[f + 1] ?? 0)) jumps.push(f); }
  return jumps.map(f => { const t = f / FPS, ms = heard.map(h => Math.round((h - t) * 1000)).sort((a, b) => Math.abs(a) - Math.abs(b))[0]; return { frame: f, at: t, ms: ms != null && Math.abs(ms) <= 220 ? ms : null, cut: cuts.includes(f) }; });
}
/**
 * Whether the picture moves with the sound. moves: [{ shot, from, first, last }] from dry.mjs. sounds: [[seconds, name], ...]. A move is in time when it sets off on a sound or is there on one, 45 ms either way.
 * luck is how many would be in time if nobody had planned anything: with a hat on every eighth, a third of all moments are near a sound. Only what is above luck was made.
 */
export function timing(moves, sounds, length) {
  const NEAR = .045, times = [...new Set(sounds.map(s => s[0]))].sort((a, b) => a - b), close = t => sounds.reduce((m, s) => Math.abs(s[0] - t) < Math.abs(m[0] - t) ? s : m, [1e9, '']); let to = 0, covered = 0; for (const t of times) { const a = Math.max(to, t - NEAR), b = Math.min(length, t + NEAR); if (b > a) covered += b - a; to = Math.max(to, b); }
  const list = moves.map(m => { const all = [m.from, m.first, m.last].map(t => { const [s, name] = close(t); return { t, s, name, ms: Math.round((t - s) * 1000) }; }), best = all.reduce((a, b) => Math.abs(b.ms) < Math.abs(a.ms) ? b : a); return { ...m, best, there: all[1], ok: Math.abs(best.ms) <= NEAR * 1000 }; }), one = Math.min(1, covered / Math.max(.1, length)), luck = moves.length ? moves.reduce((v, m) => v + 1 - (1 - one) ** (new Set([m.from, m.first, m.last].map(t => t.toFixed(2))).size), 0) / moves.length : 0;
  return { list, share: list.length ? list.filter(m => m.ok).length / list.length : 1, luck };
}
/** The speed of a piece: { bpm, first }, where first is the first beat in seconds. null when there is none. x is mono at 8000 a second. */
export function speedOf(x, rate) {
  const hop = Math.round(rate / 100), step = rate / hop, n = Math.floor(x.length / hop), bass = new Float64Array(n), all = new Float64Array(n); let low = 0;
  for (let i = 0; i < n; i++) for (let k = 0; k < hop; k++) { const v = x[i * hop + k]; low += .1 * (v - low); bass[i] += low * low; all[i] += v * v; }
  const rise = Float64Array.from({ length: n }, (_, i) => i < 3 ? 0 : Math.max(0, Math.log1p(300 * bass[i]) - Math.log1p(300 * bass[i - 3])) + .4 * Math.max(0, Math.log1p(300 * all[i]) - Math.log1p(300 * all[i - 3]))), mean = rise.reduce((a, b) => a + b, 0) / n; let best = { score: 0 };
  for (let bpm = 70; bpm < 180; bpm += .25) { const gap = 60 / bpm * step; for (let p = 0; p < gap; p += 2) { let sum = 0, count = 0; for (let t = p; t < n; t += gap) { const i = Math.round(t); sum += Math.max(rise[i] ?? 0, rise[i + 1] ?? 0, rise[i - 1] ?? 0) - mean; count++; } const score = sum / count * Math.sqrt(count); if (score > best.score) best = { score, bpm, first: p / step }; } }
  return best.score > 0 ? best : null;
}
/**
 * Taste, as far as it can be measured. x is mono sound, cuts and shots come from the film. Gives [[ok, what], ...].
 * It asks what a sound designer would ask: does anything lean, is there one biggest moment and is it where the film has its own, does it ever hold its breath, and is it a person or a machine that plays?
 */
export function phrase(x, rate, cuts, shots, peak) {
  const FPS = 30, long = x.length / rate, hits = onsets(bands(x, rate).all, { least: 5, apart: .07 }), out = [], say = (ok, text) => out.push([ok, text]); if (hits.length < 6 || long < 5) return out;
  const loud = hits.map(([t], k) => { let e = 1e-9; const to = Math.min(t + .07, (hits[k + 1]?.[0] ?? 1e9) - .015); /* A soft touch is not made loud by the hit that comes right after it. */ for (let i = t * rate | 0; i < Math.min(x.length, to * rate); i++) e += x[i] ** 2; return 10 * Math.log10(e / (.07 * rate)); }), order = loud.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]), mid = order[order.length >> 1][0], gaps = hits.slice(1).map((h, i) => h[0] - hits[i][0]);
  const spread = order[Math.floor(order.length * .1)][0] - order[Math.floor(order.length * .8)][0]; say(spread > 5, spread > 5 ? `Hits lean: ${spread.toFixed(0)} dB between a strong one and a soft one.` : `Every hit is about as strong as the next (${spread.toFixed(0)} dB apart), like a machine. Make two in three softer, or leave one out.`);
  if (peak > 0) { const from = cuts[peak] / FPS, end_ = (cuts[peak + 1] ?? x.length / rate * FPS) / FPS, loudest = hits[order[0][1]][0], /* The big moment may come late in its own shot. */ to = loudest > from && loudest < end_ ? end_ : Math.min(from + 1.2, end_), its = order.slice(0, 3).find(([, i]) => hits[i][0] > from - .12 && hits[i][0] < to), near = !!its, /* A heavy hit can be found twice, once where it starts and once where it is loudest. It begins at the first. */ a = near ? Math.min(hits[its[1]][0], ...hits.filter(h => h[0] > from - .05).map(h => h[0])) : from, b = hits[order[0][1]][0], where = shots.findLastIndex((_, i) => cuts[i] / FPS <= b + .02); say(near, near ? `The loudest moment is the big one, "${shots[peak].name}".` : `The big moment is "${shots[peak].name}", but the loudest hit is at ${b.toFixed(1)}s, in "${shots[where]?.name}". Make that one softer, or say which shot it is about with climax: true.`);
    const top = its ? its[0] : 0, wait = a - Math.max(0, ...hits.filter((h, i) => loud[i] > top - 6 && h[0] < Math.min(a, from + .35) - .05 && h[0] < Math.max(from, a - .3)).map(h => h[0])); if (near) say(wait >= .35, wait >= .35 ? `It comes out of ${wait.toFixed(1)}s without a hit.` : `Something hits ${wait.toFixed(2)}s before the big moment, so it does not come out of silence. Leave out the last touch before it, or make it much softer.`); }
  const rest = Math.max(...gaps, 0), need = Math.min(1, long / 14); say(rest >= need, rest >= need ? `It holds its breath once, for ${rest.toFixed(1)}s.` : `The longest pause is ${rest.toFixed(1)}s. A film that never holds its breath tires people. Leave one place empty for about a second.`);
  const busy = hits.length / long; say(busy < 5.5, busy < 5.5 ? `${busy.toFixed(1)} hits a second.` : `${busy.toFixed(1)} hits a second is more than anybody can follow. Take out one in three.`);
  const usual = [...gaps].sort((a, b) => a - b)[gaps.length >> 1], even = gaps.filter((g, i) => Math.abs(g - usual) < .02 && Math.abs(loud[i + 1] - loud[i]) < 2.5).length / Math.max(1, gaps.length); if (even > .5) say(false, `${Math.round(even * 100)}% of the hits come at the same distance and the same strength. That is a metronome.`);
  return out;
}
