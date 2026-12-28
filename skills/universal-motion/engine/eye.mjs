// The art director. It looks at a finished film and names what makes it look cheap: flat endings, everything in the middle, shots of one length, nothing moving.
// motion.mjs judge hands it small colour pictures, WIDE pixels across and PER a second. It measures. It has no taste, so references/judge.md asks the rest.
export const WIDE = 64, PER = 10;
const FPS = 30, mean = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);

/** What is in one picture. flat: how much of it is one plain colour. box: the part that is not, as shares of the page. x, y: where its weight is. */
function look(p, w, h) {
  const n = w * h, seen = new Map(); for (let i = 0; i < n; i++) { const k = (p[i * 3] >> 3) << 10 | (p[i * 3 + 1] >> 3) << 5 | p[i * 3 + 2] >> 3; seen.set(k, (seen.get(k) ?? 0) + 1); }
  const [k] = [...seen].sort((a, b) => b[1] - a[1])[0], ground = [(k >> 10) * 8 + 4, (k >> 5 & 31) * 8 + 4, (k & 31) * 8 + 4]; let same = 0, sum = 0, sx = 0, sy = 0, light = 0; const cols = new Float64Array(w), rows = new Float64Array(h);
  for (let i = 0; i < n; i++) { const d = Math.abs(p[i * 3] - ground[0]) + Math.abs(p[i * 3 + 1] - ground[1]) + Math.abs(p[i * 3 + 2] - ground[2]), x = i % w, y = i / w | 0; light += (.21 * p[i * 3] + .72 * p[i * 3 + 1] + .07 * p[i * 3 + 2]) / 255; if (d < 22) same++; else { sum += d; sx += d * x; sy += d * y; cols[x] += d; rows[y] += d; } }
  const span = line => { const most = Math.max(...line) * .06; let a = line.findIndex(v => v > most), b = line.findLastIndex(v => v > most); return a < 0 ? 0 : (b - a + 1) / line.length; };
  return { flat: same / n, ground, light: light / n, x: sum ? sx / sum / (w - 1) : .5, y: sum ? sy / sum / (h - 1) : .5, wide: span(cols), high: span(rows) };
}

/** Judges a film. Gives [[good or not, what it saw, what to do], ...], the worst first. */
export function judge(frames, w, h, { cuts, shots, total }) {
  const size = w * h * 3, n = Math.floor(frames.length / size), pic = i => frames.subarray(Math.max(0, Math.min(n - 1, i)) * size, (Math.max(0, Math.min(n - 1, i)) + 1) * size), at = f => Math.round(f / FPS * PER), notes = [], say = (ok, text, fix = '') => notes.push([ok, text, fix]);
  const move = new Float64Array(n); for (let i = 1; i < n; i++) { const a = pic(i), b = pic(i - 1); let s = 0; for (let k = 0; k < size; k++) s += Math.abs(a[k] - b[k]); move[i] = s / size; }
  const part = shots.map((s, i) => { const a = at(cuts[i]), b = Math.max(a + 1, at(cuts[i] + s.frames)), mid = look(pic(a + Math.floor((b - a) * .7)), w, h), inside = [...move.subarray(a + 1, b)]; return { name: s.name, long: s.frames / FPS, a, b, ...mid, move: mean(inside), still: inside.filter(v => v < .12).length / PER, start: mean([...move.subarray(a + 1, Math.min(b, a + 4))]) }; });
  const name = list => list.slice(0, 4).map(p => `"${p.name}"`).join(', ') + (list.length > 4 ? ` and ${list.length - 4} more` : ''), end = part.at(-1), body = part.slice(0, -1);

  // The end is what gets shared, so it is judged first and hardest.
  const last = look(pic(n - 2), w, h); say(last.flat < .72, last.flat < .72 ? 'The end has light or depth behind it.' : `The end is ${Math.round(last.flat * 100)}% one flat colour. Most ends like that are placeholders.`, 'Let something from the film come back and light the page, and let it keep moving a little. See "The end" in judge.md.');
  say(end.long >= 2.3 || total / FPS < 7, `The end stays for ${end.long.toFixed(1)}s.`, 'Give it 2.5 seconds, so the address can be read and copied.');
  // The first picture is the thumbnail, and the first half second decides who stays.
  const first = look(pic(Math.min(3, n - 1)), w, h), early = Math.max(...move.subarray(1, 6)); say(first.flat < .97, first.flat < .97 ? 'The first picture has something in it.' : 'The first picture is almost empty, and it is the one people see before they press play.', 'Start in the middle of the action, or with { from: -.1 }.'); say(early > .25, early > .25 ? 'It moves at once.' : 'Nothing moves in the first half second.', 'Open on a movement that has already begun.');
  // Darkness round something lit is a room, not a flat colour.
  const plain = body.filter(p => p.flat > .8 && mean(p.ground) > 26); say(plain.length <= Math.max(1, body.length * .34), `${plain.length} of ${body.length} shots are mostly one flat colour${plain.length ? `: ${name(plain)}` : ''}.`, 'Give the ground light, a texture, a shadow or a second plane. Flat is a choice for one or two shots, and a habit after that.');
  // The same picture again and again: weight in the middle, at the same size.
  const middle = body.filter(p => Math.abs(p.x - .5) < .07 && Math.abs(p.y - .5) < .1 && p.wide < .8); say(middle.length <= Math.max(2, body.length * .5), `${middle.length} of ${body.length} shots put one thing in the middle of an empty page.`, 'Go close and crop it, push it to a side, or fill the page. A film needs at least one very large and one very small thing.');
  // Only where a thing stands on a plain page can its size be measured. A painted place always fills the page, close or far, so nothing is said about it.
  const alone = body.filter(p => p.flat > .45), sizes = alone.map(p => p.wide * p.high), spread = Math.max(...sizes, 0) / Math.max(.02, Math.min(...sizes, 1)); if (alone.length > 3 && alone.length > body.length * .6) say(spread > 2.2, spread > 2.2 ? 'Near and far take turns.' : 'Every shot is seen from the same distance.', 'Follow a wide picture with a detail, and a detail with all of it.');
  // Two shots in a row that are one picture: a cut that changes nothing.
  const twins = part.slice(1).map((p, i) => { const x = pic(part[i].a + Math.floor((part[i].b - part[i].a) * .7)), y = pic(p.a + Math.floor((p.b - p.a) * .7)); let s = 0; for (let k = 0; k < size; k++) s += Math.abs(x[k] - y[k]); return s / size < 9 && [part[i].name, p.name]; }).filter(Boolean); say(!twins.length, twins.length ? `${twins.map(([a, b]) => `"${a}" and "${b}"`).join(', ')} are nearly the same picture, one after the other.` : 'Every cut shows something new.', 'A cut has to change the size, the place or the side. Make them one shot, or move the camera: close, then everything, then beside it.');
  const long = body.map(p => p.long), avg = mean(long), vary = Math.sqrt(mean(long.map(v => (v - avg) ** 2))) / (avg || 1); if (body.length > 4) say(vary > .22, vary > .22 ? 'Shots are long and short.' : `Every shot is about ${avg.toFixed(1)}s long, so it ticks like a slide show.`, 'Hold the best one for twice as long, and cut three others in half.');
  const dead = part.filter((p, i) => i < part.length - 1 && p.long > 1.2 && p.still > p.long * .6 && !(shots[i].music === 0 || shots[i].music?.energy === 0)); say(!dead.length, dead.length ? `Nothing moves for most of ${name(dead)}.` : 'No shot stands dead.', 'A held picture still breathes: a slow push of the camera, drifting light, or cut away sooner.');
  const energy = body.map(p => p.move), most = Math.max(...energy, 0), calm = Math.min(...energy, 99); if (body.length > 3) say(most > calm * 3, most > calm * 3 ? 'Quiet shots make the loud ones loud.' : 'Every shot moves about the same amount, so no moment is the big one.', 'Pick the big moment. Slow down the shot before it, and give it the largest move in the film.');
  const hue = ([r, g, b]) => { const hi = Math.max(r, g, b), lo = Math.min(r, g, b); if (hi - lo < 40) return null; const v = hi === r ? (g - b) / (hi - lo) : hi === g ? 2 + (b - r) / (hi - lo) : 4 + (r - g) / (hi - lo); return Math.round((v < 0 ? v + 6 : v) * 2) % 12; }, hues = new Set(part.map(p => p.flat > .3 ? hue(p.ground) : null).filter(v => v != null)); say(hues.size <= 5, `${hues.size} strong ground colour${hues.size === 1 ? '' : 's'}.`, 'Three are enough: one that is theirs, one against it, one that is quiet.');
  return notes.sort((a, b) => a[0] - b[0]);
}

/** The same eye on stills, before a film is made: one small picture of each shot and the very first frame. Gives [[what it saw, what to do], ...]. */
export function glance(pics, first, w, h, names) {
  const found = [], see = pics.map(p => look(p, w, h)), start = look(first, w, h), body = see.slice(0, -1), list = a => a.map(i => `"${names[i]}"`).join(', '), apart = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; };
  if (start.flat > .97 || start.light < .02) found.push(['The first frame is almost empty, and it is the picture people see before they press play.', 'Begin when something is already there: lit, large, and moving.']);
  const twins = names.slice(1).map((_, i) => i).filter(i => apart(pics[i], pics[i + 1]) < 9); if (twins.length) found.push([`${twins.map(i => `"${names[i]}" and "${names[i + 1]}"`).join(', ')} are nearly the same picture, one after the other.`, "Move the camera between them: 'close', then 'wide', then 'right' with words beside it. Or make them one shot."]);
  const flat = body.map((s, i) => s.flat > .8 && s.light > .05 ? i : -1).filter(i => i >= 0); if (flat.length > Math.max(1, body.length * .34)) found.push([`${list(flat)}: things on one flat colour, like stickers.`, 'Right for a poster or a film of words, if you chose it. In any other film, put them in a place: a ground, form.shadow under them, form.glow behind them, and form.ball, form.block or form.cut for the things themselves.']);
  const dark = body.map((s, i) => s.flat > .6 && s.light < .05 ? i : -1).filter(i => i >= 0); if (dark.length > body.length * .7) found.push([`${list(dark)}: mostly black.`, 'A dark film needs one shot where the light arrives and shows the place.']);
  if (see.at(-1).flat > .72) found.push([`The end is ${Math.round(see.at(-1).flat * 100)}% one flat colour. Most ends like that are placeholders.`, 'If you did not mean it: say.end({ name, line, address, thing, ground }) makes one with light, and with the thing from your film in it.']);
  return found;
}
