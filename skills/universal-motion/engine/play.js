// Draws one frame. The mark is always added here, at the centre, so no shot can move it.
let at = 0;
const CUTS = FILM.shots.map(s => { const start = at; at += s.frames; return start; }), TOTAL = at, stage = document.getElementById('stage');
window.frame = async f => {
  let i = CUTS.length - 1; while (CUTS[i] > f) i--;
  const s = FILM.shots[i], q = (f - CUTS[i]) / 30;
  // The world lands with a small kick and settles. The mark is outside it.
  const kick = s.alive || s.calm ? 1 : 1 + .07 * Math.exp(-q * 13);
  stage.innerHTML = `<g transform="translate(960 540) scale(${kick}) translate(-960 -540)">${s.draw(q)}</g>` + `<g transform="translate(960 540)">${FILM.mark(s.alive ? q : null)}</g>`;
  await Promise.all([...stage.querySelectorAll('image')].map(x => x.decode?.().catch(() => {})));
  return i;
};
window.ready = (async () => {
  await Promise.all((FILM.fonts ?? []).map(async ([family, url, weight = '400']) => document.fonts.add(await new FontFace(family, `url(${url})`, { weight }).load())));
  await frame(0);
  return { total: TOTAL, cuts: CUTS, shots: FILM.shots.map(({ name, frames, alive, thump, quiet }) => ({ name, frames, alive: !!alive, thump: !!thump, quiet: !!quiet })), tune: FILM.tune ?? {} };
})();
if (!location.hash.includes('render')) {
  document.body.classList.add('preview');
  const bar = document.getElementById('at'), play = document.getElementById('play'), name = document.getElementById('name'); let on = true, last = 0, t = 0;
  bar.max = TOTAL - 1; play.textContent = 'Pause'; play.onclick = () => { on = !on; play.textContent = on ? 'Pause' : 'Play'; }; bar.oninput = () => { on = false; play.textContent = 'Play'; t = +bar.value; show(); };
  const show = async () => { const i = await frame(Math.floor(t)); bar.value = t; name.textContent = `${i + 1} ${FILM.shots[i].name}`; };
  requestAnimationFrame(function step(now) { if (on) { t = (t + Math.min(.1, (now - last) / 1000) * 30) % TOTAL; show(); } last = now; requestAnimationFrame(step); });
}
