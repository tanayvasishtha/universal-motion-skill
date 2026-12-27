// Can people read it? The engine notes which words can be seen in every frame it draws, and this works out which lines leave too soon and which are printed over each other.
// frames: [[frame, [[text, left, top, right, bottom], ...]], ...], thirtieths of a second. Only words that are really visible are in it.
const FPS = 30;

/** Words and letters that stand next to each other are one line. */
export function lines(pieces) {
  const list = pieces.map(([text, l, t, r, b]) => ({ text, l, t, r, b })).sort((a, b) => a.l - b.l), out = [];
  for (const p of list) {
    const h = p.b - p.t, near = out.find(o => { const high = o.b - o.t; return Math.abs((o.t + o.b) / 2 - (p.t + p.b) / 2) < Math.min(h, high) * .2 && Math.abs(high - h) < Math.max(h, high) * .25 && p.l - o.r < h * .45 && p.l - o.r > -h * .2; });
    if (near) { near.text += (p.l - near.r > h * .09 ? ' ' : '') + p.text; near.r = Math.max(near.r, p.r); near.t = Math.min(near.t, p.t); near.b = Math.max(near.b, p.b); } else out.push({ ...p });
  }
  return out.map(o => ({ ...o, text: o.text.replace(/\s+/g, ' ').trim() })).filter(o => o.text);
}
/** How many words a line has. Chinese, Japanese and Thai have no spaces, and about two letters there are read like one word. */
export const wordsIn = text => { const bare = text.match(/[\u0e00-\u0eff\u3040-\u30ff\u3400-\u9fff]/g)?.length ?? 0; return Math.ceil(bare / 2) + text.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w) && !/[\u0e00-\u0eff\u3040-\u30ff\u3400-\u9fff]/.test(w)).length; };
/** A full stop, or one letter on its way to its place. */
const single = text => (text.match(/[\p{L}\p{N}]/gu)?.length ?? 0) < 2;
/** Seconds a line needs once it can be read. */
export const needs = n => n <= 1 ? .3 : n <= 3 ? .7 : .28 * n;

/** Gives [[shot, text, seconds it has, seconds it needs], ...] and [[shot, one text, the other, seconds into the shot], ...] */
export function reading(frames, { cuts, shots }) {
  const where = f => { let i = cuts.length - 1; while (i && cuts[i] > f) i--; return i; }, runs = [], open = new Map(), over = new Map();
  // More than one browser may have drawn the same frame.
  for (const [f, pieces] of new Map(frames)) {
    const all = lines(pieces);
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], b = all[j]; if (a.text.includes(b.text) || b.text.includes(a.text) || single(a.text) || single(b.text)) continue;
      // Boxes round words have air in them, so two neighbours may touch. The letters are in the middle two thirds.
      const slim = o => { const h = o.b - o.t; return { ...o, t: o.t + h * .24, b: o.b - h * .2 }; }, m = slim(a), n = slim(b), w = Math.min(m.r, n.r) - Math.max(m.l, n.l), h = Math.min(m.b, n.b) - Math.max(m.t, n.t);
      if (w > 0 && h > 0 && w * h > .2 * Math.min((m.r - m.l) * (m.b - m.t), (n.r - n.l) * (n.b - n.t))) { const key = `${where(f)}|${[a.text, b.text].sort().join('|')}`, had = over.get(key) ?? { i: where(f), a: a.text, b: b.text, from: f, count: 0 }; had.count++; over.set(key, had); }
    }
    // A page with a lot of small lines is a screen to look at, not one to read.
    const here = all.length > 6 ? [] : all.filter(l => /\p{L}/u.test(l.text));
    for (const { text } of here) { const run = open.get(text); if (run && f - run.to <= 3) run.to = f; else { const next = { text, from: f, to: f }; open.set(text, next); runs.push(next); } }
  }
  // Half a line that is still being typed or built is not a line. Only words that were not there a moment before are new.
  const near = (a, b) => b.from <= a.to + 6 && b.to >= a.from - 6, short = [];
  for (const run of runs) {
    // Letters that fall in or change places spell something else for a moment. Nobody was meant to read that.
    if (run.to - run.from < 3) continue;
    if (runs.some(o => o !== run && near(run, o) && o.text.length > run.text.length && o.text.includes(run.text))) continue;
    const before = new Set(runs.filter(o => o !== run && o.from < run.from && o.to >= run.from - FPS).flatMap(o => o.text.split(' '))), after = new Set(runs.filter(o => o !== run && o.from > run.from && o.from <= run.to + 9).flatMap(o => o.text.split(' '))), words = run.text.split(' '), n = Math.min(wordsIn(words.filter(w => !before.has(w)).join(' ')), wordsIn(words.filter(w => !after.has(w)).join(' '))); if (!n) continue; // what stays for the next line has more time
    const cut = cuts[where(run.from)], has = (run.to - (run.from - cut < 12 ? cut : run.from) + 1) / FPS, want = needs(n); if (has < want * .85) short.push([shots[where(run.from)].name, run.text, has, want]);
  }
  // The same line twice, such as in a loop, is said once: the worst time.
  const said = new Map(); for (const s of short.sort((a, b) => a[2] - b[2])) if (!said.has(s[1])) said.set(s[1], s);
  return { short: [...said.values()], over: [...over.values()].filter(o => o.count >= 3).map(o => [shots[o.i].name, o.a, o.b, (o.from - cuts[o.i]) / FPS]) };
}
