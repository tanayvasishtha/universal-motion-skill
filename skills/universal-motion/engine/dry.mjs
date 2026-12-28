// Runs a film without a browser: every shot is drawn as text, several times, and thrown away. It finds what would stop the film, and says on which line. It cannot see. But it knows who is in each shot, and whether the camera ever moves, so it also says what most often makes a film dull.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { names } from './sound.mjs';

const FPS = 30;
/** Stands in for a page, a canvas and a graphics card. It says yes to everything, and letters are about as wide as real ones. */
const pretend = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'measureText' ? s => ({ width: String(s).length * 52, actualBoundingBoxAscent: 70, actualBoundingBoxDescent: 20 }) : k === 'toDataURL' ? () => 'data:,' : pretend(), apply: () => pretend(), construct: () => pretend(), set: () => true });
const line = e => String(e.stack).match(/film\.js:(\d+)/)?.[1], words = (e, where) => `${line(e) ? `film.js line ${line(e)}` : 'film.js'}${where ? `, ${where}` : ''}: ${e.message}`;
const list = v => v === undefined ? [] : Array.isArray(v) && !Array.isArray(v[0]) && typeof v[1] !== 'string' ? [v] : [v].flat();

/** Every time something in a shot sets off and is there: [{ shot, from, first, last }], in seconds of the film. Things that follow each other closely, like the letters of a word, are one move. Slow drifts and fades are left out, because nobody waits for them. */
function watched(box, s, shot, start) {
  const long = s.frames / FPS, seen = new Map(); vm.runInContext('WATCH = []', box);
  for (let k = 0; k <= 12; k++) { const q = long * Math.min(.999, k / 12); vm.runInContext(`NOW = ${start + q}; WATCH.length = 0`, box); try { s.draw(q); } catch { break; } for (const [a, b] of vm.runInContext('WATCH', box)) { if (!(b - a < .9) || b < start + .03 || a > start + long - .05 || b > start + long + .05) continue; const key = `${a.toFixed(2)} ${b.toFixed(2)}`; seen.set(key, [a, b, (seen.get(key)?.[2] ?? 0) + 1]); } }
  vm.runInContext('WATCH = null', box); const list = [...seen.values()].filter(v => v[2] > 1).sort((a, b) => a[1] - b[1]), moves = [];
  for (const [a, b] of list) { const m = moves.at(-1); if (m && b - m.last < .085) { m.from = Math.min(m.from, a); m.last = b; } else moves.push({ shot, from: a, first: b, last: b }); } return moves;
}

/** Gives { bad: [what is wrong, ...], dull: [what would make it better, ...], shots: [[name, seconds], ...] } */
export function dry(dir, parts, { watch = false } = {}) {
  const bad = [], add = text => { if (!bad.includes(text)) bad.push(text); }, box = vm.createContext({ console: { log() {}, warn() {}, error() {} }, document: pretend(), location: { hash: '' }, performance, Image: pretend(), OffscreenCanvas: pretend(), Path2D: pretend(), requestAnimationFrame() {}, setTimeout() {} }); box.window = box;
  for (const [name, code] of parts) vm.runInContext(code, box, { filename: name });
  const code = readFileSync(path.join(dir, 'film.js'), 'utf8');
  // Four names belong to the browser and cannot be taken. It would only say "Script error".
  for (const m of code.matchAll(/^(?:const|let|class)\s+(top|window|document|location)\b/gm)) return { bad: [`film.js line ${code.slice(0, m.index).split('\n').length}: '${m[1]}' belongs to the browser. Give yours another name, everywhere it is used.`], shots: [] };
  try { vm.runInContext(code, box, { filename: 'film.js' }); } catch (e) {
    // The one that happens most: a name the engine already has. JavaScript stops at the first, so all of them are looked for at once.
    if (/already been declared/.test(e.message)) { const mine = [...code.matchAll(/^(?:const|let|class|function)\s+(?:\{[^}]*\}|([\w$]+))|^\s*,?\s*([\w$]+)\s*=(?!=|>)/gm)].map(m => [m[1] ?? m[2], code.slice(0, m.index).split('\n').length]).filter(([n]) => n), first = e.message.match(/'(.+?)'/)[1], taken = mine.filter(([n]) => n === first || (() => { try { return vm.runInContext(`typeof ${n}`, box) !== 'undefined' && !(n in globalThis); } catch { return false; } })());
      return { bad: (taken.length ? taken : [[first, 1]]).map(([n, l]) => `film.js line ${l}: the engine already has something called '${n}'. Give yours a longer name, everywhere it is used.`), shots: [] }; }
    return { bad: [words(e)], shots: [] };
  }
  let FILM; try { FILM = vm.runInContext('FILM', box); } catch { /* said below */ } if (!FILM?.shots?.length) return { bad: ['There is no film({ shots: [...] }) in film.js.'], shots: [] };
  for (const p of FILM.pictures ?? []) { if (!existsSync(path.join(dir, p))) add(`The picture ${p} is not in the folder.`); vm.runInContext(`PICTURES.set(${JSON.stringify(p)}, { width: 1600, height: 1000, naturalWidth: 1600, naturalHeight: 1000 })`, box); }
  const known = new Set([...names.effects, ...names.instruments]); if (FILM.tune?.style && !names.styles.includes(FILM.tune.style)) add(`There is no music called '${FILM.tune.style}'. There is: ${names.styles.join(', ')}`);
  // Who is in each shot. A room or a cloud is not somebody.
  const cast = FILM.shots.map(() => new Set()); let now_ = 0; box.HERE_ = who => cast[now_].add(who); try { vm.runInContext("for (const k of Object.keys(actor)) { const draw = actor[k]; actor[k] = (...a) => { HERE_(k); return draw(...a); }; }", box); } catch { /* an older copy of the engine has no cast */ }
  const moves = []; let from = 0; for (const [i, s] of FILM.shots.entries()) { now_ = i; if (watch) moves.push(watched(box, s, i, from));
    const long = s.frames / FPS; if (!(s.frames > 0)) add(`"${s.name}" has no length: shot(name, frames, draw).`);
    for (const u of [0, .15, .4, .7, .999]) { const q = u * long; try {
      vm.runInContext(`NOW = ${from + q}`, box); const svg = s.draw(q); if (typeof svg !== 'string') { add(`"${s.name}" gives ${svg === undefined ? 'nothing back. Is a return missing' : `a ${typeof svg}, not a string of SVG. Is (q) missing at the end`}?`); break; }
      const odd = svg.match(/.{0,70}(NaN|undefined|\[object).{0,30}/); if (odd) { add(`"${s.name}" at q = ${q.toFixed(2)} has ${odd[1]} in it: ...${odd[0]}...`); break; }
      const open = (svg.match(/<(g|svg|text|clipPath|mask|filter)[ >]/g) ?? []).length, shut = (svg.match(/<\/(g|svg|text|clipPath|mask|filter)>/g) ?? []).length; if (open !== shut) { add(`"${s.name}" opens ${open} groups and closes ${shut}. A <g> or </g> is missing.`); break; }
    } catch (e) { add(words(e, `"${s.name}" at q = ${q.toFixed(2)}`)); break; } }
    for (const v of list(s.sound)) { const [name, when = 0] = [v].flat(); if (typeof name === 'string' && !known.has(name)) add(`"${s.name}" asks for a sound called '${name}'. There is: ${names.effects.join(', ')}`); else if (when > long + .4) add(`"${s.name}" is ${long.toFixed(1)}s long, and '${name}' would come at ${when}s. Seconds count from the start of the shot.`); }
    from += long;
  }
  const speed = vm.runInContext('BPM', box), band = FILM.tune?.bpm, off = band && speed && Math.min(...[1, 2, .5].map(k => Math.abs(band * k - speed)));
  if (off > .6 && !FILM.music && /\b(beat|onbeat|surge)\s*\(/.test(code)) add(`The picture counts ${speed} beats a minute and the band plays ${band}, so they drift apart. Write tempo(${band}) under size(), or give the tune bpm: ${speed}.`);
  const some = c => [...c].filter(k => !['room', 'cloud', 'table'].includes(k)), peopled = cast.slice(0, -1).filter(c => some(c).length), dull = [];
  if (peopled.length > 2 && !/\bcamera\s*\(/.test(code)) dull.push(`${peopled.length} shots show the same place from the same spot, so it will feel like a slide show. Put the whole place in one function of the second of the film, const place = second => ..., and let every shot look at it differently: camera(place, [[0, 'whole'], [1, 'wide']], { hero: [x, y, w, h] })(q). engine/starter-paper.js does it.`);
  if (peopled.length > 1 && !some(cast.at(-1)).length) dull.push(`The last shot, "${FILM.shots.at(-1).name}", has nobody from the film in it. End with ${[...new Set(peopled.flatMap(some))].slice(0, 3).join(', ')} still in the picture, and the words above them.`);
  return { bad, dull, moves: moves.flat(), film: FILM, shots: FILM.shots.map(s => [s.name, s.frames / FPS]) };
}
