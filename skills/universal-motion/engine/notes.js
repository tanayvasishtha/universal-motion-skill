// Watch the film, click what is wrong, say so, and copy it all for the agent. Only in the preview: a render never sees this.
// Each note knows the shot, the second, the place and the thing that was clicked, so nobody has to describe where they mean.
(() => {
  /** The notes as something an agent can act on. */
  const asText = (notes, film, total) => {
    const one = (n, i) => `${i + 1}. Shot ${n.shot + 1} "${n.name}", ${(n.frame / 30).toFixed(2)} s (frame ${n.frame} of ${total})${n.on ? `, on ${n.on}` : ''}${n.at ? `, ${n.at[0]} across and ${n.at[1]} down` : ''}: ${n.say}`;
    const keep = notes.filter(n => n.love), fix = notes.filter(n => !n.love), order = l => [...l].sort((a, b) => a.frame - b.frame).map(one).join('\n');
    return [`I watched ${film} and wrote these notes on it.`, fix.length && `Change these, and nothing else:\n${order(fix)}`, keep.length && `I love these. Keep them as they are, and remember them in taste.md:\n${order(keep)}`, fix.length && `Before you change a note, look at its frame, and at the frames around it if it is about speed: motion.mjs frame ${film} ${Math.min(...fix.map(n => n.frame))}`].filter(Boolean).join('\n\n');
  };
  /** What was clicked, in words. */
  const called = (tag, text, fill) => tag === 'text' ? `the words "${text.trim().replace(/\s+/g, ' ').slice(0, 60)}"` : tag === 'image' ? 'a picture' : /^#|^rgb|^[a-z]+$/i.test(fill ?? '') && fill !== 'none' ? `the shape in ${fill}` : tag === 'svg' ? '' : 'a shape';
  window.NOTES = { asText, called };
  if (!window.PREVIEW) return;

  const film = decodeURIComponent(location.pathname.split('/').slice(-2)[0] || 'my-film'), key = `notes:${location.pathname}`; let notes = [], draft = null;
  try { notes = JSON.parse(localStorage.getItem(key)) ?? []; } catch { /* Without storage the notes last until the page is closed. */ }
  const make = (tag, text, props = {}) => Object.assign(document.createElement(tag), { textContent: text }, props), nav = document.querySelector('nav');
  document.head.append(make('style', `
    .note{position:fixed;z-index:2;background:#fff;color:#111;font:15px/1.4 system-ui;border-radius:14px;padding:14px;width:min(340px,calc(100vw - 24px));box-sizing:border-box;box-shadow:0 12px 40px #0008}
    .note[hidden]{display:none} .note p{margin:0 0 10px} .note div{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px} .note ol{margin:0 0 12px;padding-left:22px;max-height:40vh;overflow:auto} .note li{margin-bottom:8px}
    .note input{width:100%;box-sizing:border-box;font:inherit;padding:9px 10px;border:1px solid #767676;border-radius:8px;margin-bottom:10px}
    .note button,nav button{font:inherit;min-height:32px;padding:4px 12px;border:1px solid #767676;border-radius:8px;background:#fff;color:#111;cursor:pointer} .note button.main{background:#111;color:#fff;border-color:#111} .note li button{border:0;padding:0 4px;min-height:24px;text-align:left;text-decoration:underline;background:none}
    .pin{position:fixed;z-index:1;width:18px;height:18px;margin:-9px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #111;pointer-events:none;box-sizing:border-box}
    body.preview #stage{cursor:crosshair}`));

  const ask = make('form', '', { className: 'note', hidden: true }), list = make('section', '', { className: 'note', hidden: true }), pin = make('i', '', { className: 'pin', hidden: true }), count = make('button', '', { type: 'button' });
  ask.setAttribute('aria-label', 'Write a note'); list.setAttribute('aria-label', 'Your notes');
  const where = make('p', ''), quick = make('div', ''), words = make('input', '', { type: 'text', placeholder: 'Or say it your way' }), save = make('button', 'Save note', { className: 'main' }), never = make('button', 'Cancel', { type: 'button' }), row = make('div', '');
  words.setAttribute('aria-label', 'Your note'); row.append(save, never); ask.append(where, quick, words, row); document.body.append(ask, list, pin); nav.append(count);

  const keepAll = () => { try { localStorage.setItem(key, JSON.stringify(notes)); } catch { /* See above. */ } count.textContent = notes.length ? `Notes (${notes.length})` : 'Add a note'; };
  const close = () => { ask.hidden = pin.hidden = true; draft = null; words.value = ''; };
  const add = (say, love = false) => { if (!draft || !say.trim()) return; notes.push({ ...draft, say: say.trim(), love }); close(); keepAll(); };
  for (const say of ['Too fast', 'Too slow', 'Too small', 'Too much going on', 'Boring', 'Looks wrong']) quick.append(make('button', say, { type: 'button', onclick: () => add(say) }));
  quick.append(make('button', 'I love this', { type: 'button', onclick: () => add('I love this', true) }));

  const open = (x, y, at, on) => {
    window.PREVIEW.stop(); const { frame, shot } = window.PREVIEW.now(); draft = { frame, shot, name: FILM.shots[shot].name, at, on }; list.hidden = true;
    where.textContent = `${(frame / 30).toFixed(1)} s, ${FILM.shots[shot].name}${on ? `, ${on}` : ''}`; ask.hidden = false; pin.hidden = !at; pin.style.left = `${x}px`; pin.style.top = `${y}px`;
    const b = ask.getBoundingClientRect(); ask.style.left = `${Math.max(12, Math.min(innerWidth - b.width - 12, x + 20))}px`; ask.style.top = `${Math.max(12, Math.min(innerHeight - b.height - 56, y + 20))}px`; words.focus();
  };
  stage.addEventListener('click', e => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(stage.getScreenCTM().inverse()); if (p.x < 0 || p.y < 0 || p.x > W || p.y > H) return;
    // Words win over whatever is drawn on top of them, since that is what people point at.
    const under = document.elementsFromPoint(e.clientX, e.clientY).filter(n => stage.contains(n)), hit = under.find(n => n.closest('text'))?.closest('text') ?? under[0] ?? stage;
    open(e.clientX, e.clientY, [Math.round(p.x), Math.round(p.y)], called(hit.tagName.toLowerCase(), hit.textContent, hit.getAttribute('fill')));
  });
  ask.onsubmit = e => { e.preventDefault(); add(words.value); }; never.onclick = close;

  const showList = () => {
    const all = make('ol', ''), copy = make('button', 'Copy for my agent', { className: 'main', type: 'button' }), clear = make('button', 'Clear', { type: 'button' }), done = make('button', 'Close', { type: 'button', onclick: () => { list.hidden = true; } }), end = make('div', '');
    for (const n of notes) { const li = make('li', ''), go = make('button', `${(n.frame / 30).toFixed(1)} s, ${n.name}: ${n.say}`, { type: 'button', onclick: () => window.PREVIEW.go(n.frame) }), drop = make('button', 'Remove', { type: 'button', onclick: () => { notes = notes.filter(o => o !== n); keepAll(); notes.length ? showList() : list.hidden = true; } }); drop.setAttribute('aria-label', `Remove the note: ${n.say}`); li.append(go, drop); all.append(li); }
    copy.onclick = async () => { const text = asText(notes, film, TOTAL); try { await navigator.clipboard.writeText(text); } catch { const t = make('textarea', '', { value: text }); list.append(t); t.select(); document.execCommand('copy'); t.remove(); } copy.textContent = 'Copied. Paste it to your agent'; };
    clear.onclick = () => { if (clear.textContent === 'Clear') { clear.textContent = 'Clear all of them?'; return; } notes = []; keepAll(); list.hidden = true; };
    end.append(copy, clear, done); list.replaceChildren(all, end); list.hidden = false; list.style.right = '12px'; list.style.bottom = '56px';
  };
  count.onclick = () => { if (!notes.length) return open(innerWidth / 2, innerHeight / 3, null, ''); if (list.hidden) { close(); showList(); } else list.hidden = true; };
  addEventListener('keydown', e => { if (e.key === 'Escape') { close(); list.hidden = true; } });
  keepAll();
})();
