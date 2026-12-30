// Draws one frame. If the film has a mark, it is always added here, at the centre, so no shot can move it.
let TOTAL = 0;
const CUTS = FILM.shots.map(s => { const start = TOTAL; TOTAL += s.frames; return start; }), stage = document.getElementById('stage');
stage.setAttribute('width', W); stage.setAttribute('height', H); stage.setAttribute('viewBox', `0 0 ${W} ${H}`);
stage.innerHTML = '<defs><filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="22"/></filter></defs><g></g>';
const page = stage.lastElementChild;
/** What could be read in each frame, for `check`. Only noted while a film is being made. */
window.READ = location.hash.includes('render') ? [] : null;
/** What motion.mjs has to prepare before the film can open. */
window.needs = { pictures: FILM.pictures ?? [], clips: FILM.clips ?? {} };
window.frame = async f => {
  let i = CUTS.length - 1; while (CUTS[i] > f) i--; NOW = f / 30; SHOT_FROM = CUTS[i] / 30;
  const s = FILM.shots[i], q = (f - CUTS[i]) / 30, before = FILM.shots[i - 1], turn = before && s.enter ? s.enterFrames ?? JOIN_FRAMES[s.enter] ?? 14 : 0, held = FILM.mark && !s.alive;
  // With a mark that holds still, the world lands with a small kick and settles. The mark is outside it.
  const kick = held && !s.calm ? 1 + .07 * Math.exp(-q * 13) : 1; let world = s.draw(q);
  if (f - CUTS[i] < turn) { if (!enter[s.enter]) throw new Error(`No way to enter called '${s.enter}'. Use one of: ${Object.keys(enter).join(', ')}`); world = enter[s.enter](before.draw(before.frames / 30 + q), world, (Math.floor(f - CUTS[i]) + 1) / (turn + 1), s.enterColour, s); }
  page.innerHTML = `<g transform="translate(${W / 2} ${H / 2}) scale(${kick}) translate(${-W / 2} ${-H / 2})">${world}</g>` + (FILM.mark && !s.bare ? `<g transform="translate(${W / 2} ${H / 2})">${FILM.mark(s.alive ? q : null)}</g>` : '');
  await Promise.all([...page.querySelectorAll('image')].map(x => x.decode?.().catch(() => {})));
  // In a cut that slides or opens, two shots share the page on purpose. In a fade, words must not land on words.
  if (window.READ && Number.isInteger(f) && !s.loose && (f - CUTS[i] >= turn || s.enter === 'fade')) READ.push([f, readable()]);
  return i;
};
/** The words that can be read right now, and where they are. Hidden, covered, faint and tiny ones do not count. */
const howSolid = x => { let o = 1; for (let n = x; n && n !== stage; n = n.parentElement) o *= +(n.getAttribute('opacity') ?? 1); return o; };
/** A long shadow or a trail is one word drawn many times. Only the one on top is there to be read. */
const written = () => { const all = [...page.querySelectorAll('text')], copies = new Map(); for (const t of all) copies.set(t.textContent, [...copies.get(t.textContent) ?? [], t]); return all.filter(t => { const c = copies.get(t.textContent); return t.textContent.trim().length < 2 || c.length < 6 || t === c.at(-1); }); };
const readable = () => { const all = written(); if (all.length > 200) return []; const found = []; for (const t of all) {
  const b = t.getBoundingClientRect(), y = b.top + b.height * .55; if (!t.textContent.trim() || b.height < Math.min(W, H) / 32 || y < 0 || y > H || b.right < 0 || b.left > W || howSolid(t) < .5) continue;
  // Asked of the page itself, so masks, edges and everything drawn on top are counted.
  const seen = [.2, .5, .8].filter(u => { const x = b.left + b.width * u; if (x < 0 || x >= W) return false; for (const e of document.elementsFromPoint(x, y)) { if (e === t) return true; if (e.tagName !== 'text' && e !== stage && howSolid(e) * +(e.getAttribute('fill-opacity') ?? 1) > .6 && !String(e.getAttribute('fill')).startsWith('url')) return false; } return false; }).length;
  if (seen > 1 && !found.some(o => o[0] === t.textContent && Math.abs(o[1] - b.left) < b.height * .4 && Math.abs(o[2] - b.top) < b.height * .4)) found.push([t.textContent, b.left, b.top, b.right, b.bottom].map(v => typeof v === 'number' ? Math.round(v) : v)); }
  return found; };
/** Words that touch the edge of the page or are too small to read, looked for once each shot has settled. A shot marked { loose: true } breaks them on purpose. */
window.words = async () => { const found = []; for (let i = 0; i < CUTS.length; i++) { await frame(CUTS[i] + Math.floor(FILM.shots[i].frames * .8)); if (FILM.shots[i].loose) continue; for (const t of written()) { const b = t.getBoundingClientRect(), o = +(t.closest('g[opacity]')?.getAttribute('opacity') ?? 1), low = H - b.bottom; if (!t.textContent.trim() || o < .5 || b.right < 0 || b.left > W || b.bottom < 0 || b.top > H) continue; if (b.left < -2 || b.right > W + 2) found.push([FILM.shots[i].name, t.textContent, 'runs off the side']); else if (b.height < Math.min(W, H) / 32) found.push([FILM.shots[i].name, t.textContent, 'is too small']); } } return found; };
window.ready = (async () => {
  if (location.hash.includes('needs')) return needs;
  await Promise.all((FILM.fonts ?? []).map(async ([family, url, weight = '400']) => document.fonts.add(await new FontFace(family, `url(${url})`, { weight }).load().catch(() => { throw new Error(`The font ${url} could not be opened.`); }))));
  const open = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('A picture could not be opened.')); i.src = src; });
  if ((needs.pictures.length || Object.keys(needs.clips).length) && !window.MEDIA.pictures) throw new Error('This film uses pictures or footage. Run motion.mjs sheet on it once, then open this page again.');
  for (const [name, src] of Object.entries(MEDIA.pictures ?? {})) PICTURES.set(name, await open(src));
  for (const [name, list] of Object.entries(MEDIA.clips ?? {})) CLIPS.set(name, await Promise.all(list.map(open)));
  if (window.HEARD_BEFORE) HEARD = window.HEARD_BEFORE; await frame(0);
  return { total: TOTAL, width: W, height: H, mark: !!FILM.mark, cuts: CUTS, music: FILM.music, shots: FILM.shots.map(({ name, frames, alive, thump, climax, quiet, sound, music, blur, enter, enterFrames, enterSound }) => ({ name, frames, sound, music, join: enter && { name: enter, frames: enterFrames ?? JOIN_FRAMES[enter] ?? 14, sound: enterSound }, blur: blur === true ? 99 : blur ?? 0, alive: !!alive, thump: !!thump, climax: !!climax, quiet: !!quiet })), tune: FILM.tune ?? {} };
})();
ready.catch(e => { document.getElementById('name').textContent = e.message; });
if (!location.hash.includes('render')) {
  document.body.classList.add('preview');
  const bar = document.getElementById('bar'), play = document.getElementById('play'), name = document.getElementById('name'); let on = true, last = 0, t = 0; const song = window.HEARD_SONG && new Audio(HEARD_SONG); if (song) { on = false; song.onended = () => { song.currentTime = 0; song.play(); }; }
  const label = () => { play.textContent = on ? 'Pause' : song ? 'Play with sound' : 'Play'; if (song) on ? song.play() : song.pause(); }; bar.max = TOTAL - 1; label(); play.onclick = () => { on = !on; label(); }; bar.oninput = () => { on = false; t = +bar.value; if (song) song.currentTime = t / 30; label(); show(); }; const go = f => { on = false; t = Math.max(0, Math.min(TOTAL - 1, f)); if (song) song.currentTime = t / 30; label(); show(); };
  // Space plays, the arrows go one frame. In a box you type in, or on a button, keys do what they always do.
  addEventListener('keydown', e => { if (e.target.closest?.('button, input, textarea')) return; const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (e.code === 'Space') { e.preventDefault(); play.click(); } else if (step) { e.preventDefault(); go(Math.floor(t) + step); } });
  window.PREVIEW = { go, stop: () => go(Math.floor(t)), now: () => { const f = Math.floor(t); return { frame: f, shot: CUTS.findLastIndex(c => c <= f) }; } }; if (song) ready.then(() => show());
  const show = async () => { const i = await frame(Math.floor(t)); bar.value = t; name.textContent = `${i + 1} ${FILM.shots[i].name}`; };
  requestAnimationFrame(function step(now) { if (on) { t = song ? Math.min(TOTAL - 1, song.currentTime * 30) : (t + Math.min(.1, (now - last) / 1000) * 30) % TOTAL; show(); } last = now; requestAnimationFrame(step); });
}
