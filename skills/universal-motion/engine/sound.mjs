// The conductor. It reads the film shot by shot and leads the band, so the music does what the picture does.
//
//   film({ tune: { style: 'folk', bpm: 104, root: 208, lead: { play: 'flute', line: '4 . 5 7 - . 5 4' } } })
//   shot('open', 40, draw, { music: 1 })                                   energy: 0 silence, 1 held notes, 2 bass and tune, 3 drums, 4 everything
//   shot('up', 40, draw, { music: { bend: 7, stop: .2 } })                 the whole chord climbs, then nothing at all, then the next shot hits
//   shot('sink', 40, draw, { music: { chord: 5, muffle: [16000, 300] } })  the chord changes on the cut, and the sound goes under water
//   shot('leaf', 40, draw, { sound: [['box', .4, { note: [7, 5, 4, 2], gap: .15 }], ['wind', 0, .5]] })   what is on screen plays, in key
//
// { thump: true } is a hit on the cut, with a held breath before it. { quiet: true } stops the drums.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RATE, REAL, clamp, handsFrom, matter, realFrom, rooms, studio } from './instruments.mjs';

// The recordings are opened the first time one is played.
const HERE = path.dirname(fileURLToPath(import.meta.url)), decode = file => { const r = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(RATE), '-f', 'f32le', '-'], { maxBuffer: 2 ** 28 }); if (r.error || r.status) throw new Error(`ffmpeg could not open the sound ${file}.`); return new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + (r.stdout.length & ~3))); };
const mine = new Map(); let folder = '.';
handsFrom(() => readFileSync(path.join(HERE, 'hands.wasm')));
realFrom(() => ({ samples: decode(path.join(HERE, 'real.ogg')), takes: JSON.parse(readFileSync(path.join(HERE, 'real.json'), 'utf8')).takes }), file => { const from = path.resolve(folder, file); if (!mine.has(from)) mine.set(from, level(decode(from))); return mine.get(from); });
/** Their own recording: from its first sound on, with its loudest moment as loud as ours. */
function level(x) { let top = 1e-6; for (const v of x) top = Math.max(top, Math.abs(v)); let a = 0; while (a < x.length && Math.abs(x[a]) < top * .06) a++; const y = x.slice(Math.max(0, a - 48)); let e = 0, most = 1e-9; for (let i = 0; i < y.length; i++) { e += (y[i] ** 2 - e) / 1500; most = Math.max(most, e); } const g = Math.min(.95 / top, .16 / Math.sqrt(most)); return y.map((v, i) => v * g * Math.min(1, i / 48)); }

const FPS = 30, MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10], DORIAN = [0, 2, 3, 5, 7, 9, 10], FIVE = [0, 2, 4, 7, 9];
/** The energy a part waits for. Tunes and basses that are not named here wait for 2, and drums for 3. */
const NEEDS = { pad: 1, strings: 1, saws: 1, choir: 1, brass: 4 };
/** How loud each instrument is when something on screen plays it. */
const LOUD = { mallet: .24, string: .3, keys: .17, piano: .22, bell: .1, box: .15, vibes: .16, flute: .1, pluck: .14, pulse: .1, bow: .13, pad: .06, strings: .07, saws: .05, choir: .08, brass: .11, bass: .32, sub: .42, upright: .36, triangle: .28, kick: .8, slam: .8, snare: .35, clap: .3, snap: .26, hat: .1, shaker: .09, brush: .13, rim: .2, wood: .2, tom: .5, taiko: .7, stomp: .65, crash: .1 };
/** How loud the music of a shot is, next to a shot where everybody plays. The fader is moved to match, so energy is always heard. */
const WANT = [0, .36, .62, 1, 1.18];
const HELD = ['pad', 'strings', 'saws', 'choir', 'brass', 'flute'];
/** How slowly bows and voices open when a style says nothing else, in seconds. Started on the beat they sound late, so the band starts them early, by a little under half of it, and the chord is there when the picture changes. */
const OPENS = { strings: .4, pad: .25, choir: .6, brass: .18 };

/**
 * Kits: things that would lie on one table. first, cut, big and end say who plays which moment, type is one letter of the name, voice says it, settle is what a large thing does after it lands, and beat is who plays low, back and small when they are a drum kit.
 * run is the small thing that hurries into a cut, and flow a movement that lands on one, such as cards that are shuffled. tune.kit picks a kit. Without it the film gets one of its own, always the same for that film, so two films do not sound alike.
 */
export const KITS = {
  cards: { first: 'book', cut: ['cards', 'chips', 'cards', 'dice'], big: 'book', end: 'book', type: 'cards', voice: 'dice', settle: 'cards', beat: ['book', 'cards', 'chips'] },
  library: { first: 'book', cut: ['pages', 'blocks', 'book', 'pages'], big: 'doors', end: 'book', type: 'blocks', voice: 'blocks', settle: 'pages', beat: ['doors', 'book', 'pages'] },
  workshop: { first: 'lock', cut: ['tools', 'blocks', 'lock', 'blocks'], big: 'doors', end: 'lock', type: 'toggle', voice: 'blocks', settle: 'tools', beat: ['doors', 'blocks', 'toggle'] },
  wardrobe: { first: 'leather', cut: ['cloth', 'leather', 'lock', 'leather'], big: 'leather', end: 'lock', type: 'cloth', voice: 'leather', settle: 'lock', beat: ['leather', 'steps', 'lock'] },
  street: { first: 'doors', cut: ['steps', 'lock', 'steps', 'toggle'], big: 'doors', end: 'doors', type: 'steps', voice: 'steps', settle: 'lock', beat: ['doors', 'steps', 'toggle'] },
  table: { first: 'blocks', cut: ['blocks', 'dice', 'blocks', 'chips'], big: 'blocks', end: 'book', type: 'dice', voice: 'blocks', settle: 'dice', beat: ['blocks', 'dice', 'chips'] },
  controls: { first: 'toggle', cut: ['toggle', 'lock', 'toggle', 'chips'], big: 'lock', end: 'doors', type: 'toggle', voice: 'toggle', settle: 'lock', beat: ['doors', 'toggle', 'toggle'] },
  water: { first: 'drops', cut: ['drops', 'blocks', 'drops', 'cup'], big: 'blocks', end: 'drops', type: 'drops', voice: 'cup', settle: 'drops', beat: ['blocks', 'drops', 'dice'] },
  garage: { first: 'catch', cut: ['ratchet', 'hammer', 'catch', 'tools', 'hammer'], big: 'crate', end: 'doors', type: 'ratchet', voice: 'hammer', settle: 'tools', run: 'ratchet', beat: ['crate', 'hammer', 'ratchet'] },
  desk: { first: 'drawer', cut: ['packet', 'toggle', 'book', 'catch', 'pages'], big: 'drawer', end: 'drawer', type: 'watch', voice: 'toggle', settle: 'packet', run: 'watch', flow: 'shuffle', beat: ['drawer', 'book', 'watch'] },
  pocket: { first: 'keyring', cut: ['coins', 'leather', 'lock', 'keyring', 'toggle'], big: 'doors', end: 'lock', type: 'toggle', voice: 'coins', settle: 'keyring', run: 'toggle', beat: ['doors', 'lock', 'coins'] },
  dealer: { first: 'shuffle', cut: ['cards', 'chips', 'coins', 'cards', 'dice'], big: 'book', end: 'book', type: 'chips', voice: 'chips', settle: 'coins', run: 'chips', flow: 'shuffle', beat: ['book', 'cards', 'chips'] },
  dice: { first: 'dice', cut: ['dice', 'blocks', 'chips', 'blocks'], big: 'crate', end: 'book', type: 'dice', voice: 'blocks', settle: 'dice', run: 'dice', flow: 'rattle', beat: ['crate', 'blocks', 'dice'] },
  driver: { first: 'doors', cut: ['buckle', 'leather', 'toggle', 'catch'], big: 'doors', end: 'buckle', type: 'toggle', voice: 'buckle', settle: 'leather', run: 'ratchet', beat: ['doors', 'buckle', 'toggle'] },
  watchmaker: { first: 'catch', cut: ['watch', 'ratchet', 'toggle', 'catch'], big: 'lock', end: 'catch', type: 'watch', voice: 'watch', settle: 'ratchet', run: 'watch', beat: ['drawer', 'toggle', 'watch'] },
  kitchen: { first: 'cup', cut: ['glasses', 'blocks', 'cup', 'drawer'], big: 'drawer', end: 'crate', type: 'blocks', voice: 'glasses', settle: 'cup', run: 'blocks', beat: ['drawer', 'cup', 'glasses'] },
  quarry: { first: 'pebbles', cut: ['pebbles', 'twig', 'steps', 'hammer'], big: 'crate', end: 'pebbles', type: 'twig', voice: 'pebbles', settle: 'twig', run: 'pebbles', beat: ['crate', 'pebbles', 'twig'] },
};
/**
 * How a cut is touched. The same thing hit again and again tires people, however many recordings there are, so between plain touches comes one that is played another way: a pair (out and back), a stack (two things at once), a run (three small
 * ones that hurry into it), a slide (it is pulled into place), a drop (it is let go, lands, and lands again) or a flow (cards that are shuffled, dice that rattle, and land on the cut). A quick cut only gets what it has room for, and no way is used twice in a row.
 * Gives a function that is asked once for each small cut: how long the shot before it was, how long it is itself, and what lies on the table. It always answers the same for one film and one take.
 */
/** What can be dropped without anybody getting worried. */
const SMALL = ['blocks', 'dice', 'chips', 'coins', 'keyring', 'pebbles', 'tools', 'buckle', 'cup', 'hammer', 'glasses'];
export const WAYS = { pair: (wait, time) => time > .32, stack: () => true, run: wait => wait > .5, slide: (wait, time, what) => wait > .6 && what.real, drop: (wait, time, what) => time > .6 && what.small, flow: (wait, time, what) => wait > .8 && what.flow };
function hands(word, take) { let n = 17 + take * 7919; for (const c of String(word ?? '')) n = (n * 31 + c.codePointAt(0)) % 2147483647; for (let k = 0; k < 5; k++) n = n * 16807 % 2147483647; let last = 'pair', plain = true, used = {};
  return (wait, time, what) => { if (plain) { plain = false; return 'touch'; } const can = Object.keys(WAYS).filter(w => w !== last && WAYS[w](wait, time, what)), least = Math.min(...can.map(w => used[w] ?? 0)), some = can.filter(w => (used[w] ?? 0) === least); if (!some.length) return 'touch'; n = n * 16807 % 2147483647; last = some[n % some.length]; used[last] = (used[last] ?? 0) + 1; plain = true; return last; }; }
/** How a name is said: one touch for each syllable, as [seconds, how strong]. The first of each word leans. Letters of languages without spaces count one by one. */
export function spoken(name, step = .16) {
  const words = String(name ?? '').replace(/([a-z])([A-Z])/g, '$1 $2').split(/[\s\-_./]+/).filter(Boolean), said = []; let t = 0;
  for (const w of words) { const plain = w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), latin = /^[a-z0-9']+$/.test(plain), n = Math.min(5, latin ? Math.max(1, ((w.endsWith('e') ? plain.replace(/(?<=[^aeiouy])e$/, '') : plain).match(/[aeiouy]+|\d/g) ?? ['']).length) : Math.ceil([...w].length / (/[\u3000-\u9fff\uac00-\ud7af]/.test(w) ? 1 : 2.4))); for (let k = 0; k < n && said.length < 9; k++) { said.push([t, k ? .62 + .05 * (k % 2) : 1]); t += step; } t += step * .55; }
  return said;
}
/** The one moment a film is about: the shot with climax: true, else one with energy 4, else the last hit before the end. -1 when there is none. */
export function climaxOf(shots) { const last = shots.length - 1, mine = shots.findIndex(s => s.climax); if (mine >= 0) return mine; const four = shots.findIndex((s, i) => i && i < last && s.thump && (s.music?.energy ?? s.music) === 4); if (four > 0) return four; for (let i = last - 1; i > 0; i--) if (shots[i].thump) return i; return -1; }
/** What never: takes away. Names of sounds, and what is filtered out of the whole film. A line in taste.md does the same for every film beside it. */
export const NEVER = { air: ['whoosh', 'rise', 'wind', 'whisper', 'wings', 'crash', 'shaker', 'brush'], weather: ['rain', 'sea', 'wave', 'wind', 'deep'], boom: ['hit', 'thunder', 'sub', 'slam', 'taiko', 'stomp', 'horn'], high: ['bell', 'shimmer', 'ding', 'tick', 'birds', 'crickets', 'coin', 'spoon', 'zap', 'crash'], keys: ['thock', 'typing'], games: ['coin', 'jump', 'zap', 'burst'], music: [] };
const kitOf = (tune, cuts) => { if (tune.kit) return KITS[need(Object.keys(KITS), tune.kit, 'kit')]; let h = cuts.length * 7; for (const c of String(tune.word ?? '')) h = (h * 31 + c.codePointAt(0)) % 9973; const all = Object.keys(KITS).filter(k => k !== 'water'); return KITS[all[h % all.length]]; };
/** The name of the kit a film gets. */
export const kitName = (tune, cuts) => Object.keys(KITS).find(k => KITS[k] === kitOf(tune, cuts));
/** Other ways to play the same film: its own kit with other hands, then the kits that share the least with what was already heard. Gives [{ kit, take }, ...]. */
export function takesOf(tune, cuts, many = 5) {
  const own = kitName(tune, cuts), from = Math.max(1, Math.round(tune.take ?? 1)), all = [{ kit: own, take: from }, { kit: own, take: from + 1 }].slice(0, many), things = k => [KITS[k].cut, KITS[k].big, KITS[k].first].flat(), heard = things(own), left = Object.keys(KITS).filter(k => k !== own);
  while (all.length < many && left.length) { const same = k => things(k).filter(t => heard.includes(t)).length / things(k).length, next = left.reduce((a, b) => same(b) < same(a) ? b : a); left.splice(left.indexOf(next), 1); heard.push(...things(next)); all.push({ kit: next, take: 1 }); } return all;
}
/** Beats for things on a table, in sixteenths. Two bars of one, then the next, so nobody hears a loop. */
const GROOVES = [{ low: [0, 6, 10], back: [4, 12], small: [2, 3, 7, 8, 11, 14, 15] }, { low: [0, 3, 10], back: [4, 12, 15], small: [2, 6, 7, 8, 11, 14] }, { low: [0, 7, 8], back: [4, 11, 12], small: [2, 3, 6, 10, 14, 15] }];

/**
 * Music styles. Each gets the instruments, the bars and the cuts.
 * A bar knows when it starts (t), how long it is (time), its chord (c, as scale steps), the same chord close to the last one (v), and its number (n).
 * each(bar, 4, (t, i) => ...) walks through a bar in quarters of a beat. last is the final shot, where the tune comes home.
 */
const STYLES = {
  // One soft note on every cut, with a plucked bass under it. The cuts play the tune.
  mallet: { scale: FIVE, root: 262, room: 'room', soft: 1, early: ['mallet'], go({ play, drum, cuts, last, hz, tune }) {
    const notes = tune.notes ?? [0, 2, 4, 2, 5, 4, 2, 3, 5, 7, 5, 4, 6, 7, 9];
    cuts.forEach(({ t, time }, i) => { const n = notes[i % notes.length]; play.mallet(t, hz(n)); play.mallet(t, hz(n - 5), .1); play.upright(t, hz(i % 2 ? -2 : 0) / 2, .24, Math.min(.6, time + .1)); drum.wood(t, .05, 900); if (time > .5) drum.snap(t + time / 2, .1); });
    [0, 2, 3, 5, 7].forEach((n, k) => play.mallet(last.t + k * .06, hz(n), .17, 2)); play.upright(last.t, hz(0) / 2, .3, 1.4);
  } },
  // A heartbeat, and low strings that never stop walking.
  drive: { scale: MINOR, root: 220, chords: [0, 0, 5, 6], human: .003, go({ play, drum, beat, bars, beats, each, last, hz }) {
    bars(b => { play.strings(b.t, hz(b.c[0]) / 4, .1, b.time + .15, { bright: 9, rise: .06, wet: .3 }); b.v.forEach(k => play.strings(b.t, hz(k), .018, b.time + .15, { bright: 4 }));
      each(b, 2, (t, i) => play.bow(t, hz(i % 8 === 6 ? b.c[1] : i % 8 === 3 ? b.c[2] : b.c[0]) / 2, i % 2 ? .1 : .15, beat * .45, { pan: i % 2 ? .3 : -.3 })); });
    beats(1, (t, n) => { drum.kick(t, n % 4 ? .5 : .75); drum.kick(t + beat * .28, .2); if (n % 2) { drum.tom(t, .22); drum.hat(t + beat / 2, .05); } });
    [0, 2, 4].forEach(k => play.strings(last.t, hz(last.c[0] + k), .04, last.time, { rise: .03 })); play.strings(last.t, hz(last.c[0]) / 4, .12, last.time, { rise: .02, bright: 8 }); play.piano(last.t, hz(last.c[0]) / 2, .22, 4); play.piano(last.t + beat, hz(last.c[2]), .1, 4);
  } },
  // Strings in a great hall, drums as big as doors, a piano alone.
  cinema: { scale: MINOR, root: 220, chords: [0, 5, 3, 4], room: 'sky', human: .005, go({ play, drum, beat, bars, beats, each, last, hz }) {
    bars(b => { play.strings(b.t, hz(b.c[0]) / 4, .085, b.time + .5, { bright: 6, rise: .3 }); play.strings(b.t, hz(b.c[0]) / 2, .04, b.time + .5, { bright: 5 }); b.v.forEach(k => play.strings(b.t, hz(k), .03, b.time + .5, { bright: 4 + b.n * .5, rise: .5 }));
      each(b, 2, (t, i) => play.bow(t, hz([b.c[0], b.c[0], b.c[2], b.c[0], b.c[1], b.c[0], b.c[2], b.c[1]][i % 8]) / 2, i % 4 ? .07 : .12, beat * .42, { wet: .5, pan: i % 2 ? .35 : -.35 }));
      play.piano(b.t, hz(b.v[2]) * 2, .1, 4, { wet: .8 }); play.brass(b.t, hz(b.c[0]) / 2, .13, b.time + .1); play.brass(b.t, hz(b.c[2]) / 2, .08, b.time + .1); });
    beats(1, (t, n) => { if (n % 4 === 0) drum.taiko(t, .8); if (n % 4 === 2) drum.taiko(t + beat / 2, .45); if (n % 4 === 3) drum.taiko(t, .6); });
    last.c.forEach((k, i) => { play.strings(last.t, hz(k), .045, last.time, { bright: 5, rise: .4 }); play.piano(last.t + i * .2, hz(k), .15, 5, { wet: .8 }); }); play.strings(last.t, hz(last.c[0]) / 4, .09, last.time, { rise: .1 }); play.piano(last.t, hz(last.c[0]) / 2, .2, 5);
  } },
  // Bright and even, for products: a bass that bounces, plucks that answer each other.
  pulse: { scale: MAJOR, root: 220, chords: [0, 4, 5, 3], room: 'room', go({ play, drum, beat, bars, beats, each, last, hz }) {
    bars(b => { b.v.forEach(k => play.saws(b.t, hz(k), .02, b.time, { open: [500 + b.n * 220, 900 + b.n * 260] })); const up = [...b.c, b.c[0] + 7];
      each(b, 4, (t, i) => { play.string(t, hz(up[[0, 2, 1, 3, 2, 0, 3, 1][i % 8]]) * 2, i % 4 ? .09 : .14, .5, { pan: i % 2 ? .4 : -.4 }); if (i % 4 === 2) play.bass(t, hz(b.c[0]) / 4, .34, beat * .42); if ([0, 3, 6, 11, 14].includes(i % 16)) play.pluck(t, hz(up[[2, 1, 3, 0, 2][[0, 3, 6, 11, 14].indexOf(i % 16)]]) * 2, .05); }); });
    beats(1, (t, n) => { drum.kick(t, .72); if (n % 2) { drum.clap(t, .2); drum.snap(t, .16); } drum.hat(t + beat / 2, .09, 34); drum.shaker(t + beat / 4, .04); drum.shaker(t + beat * .75, .05); });
    [0, 2, 4, 7, 9].forEach((k, i) => play.string(last.t + i * .05, hz(last.c[0] + k) * 2, .2, 2.6, { wet: .5, pan: i * .3 - .6 })); last.c.forEach(k => play.saws(last.t, hz(k), .03, last.time, { open: [2600, 500] })); play.bass(last.t, hz(last.c[0]) / 4, .34, 1.2);
  } },
  // Late, stylish and simple: chords that arrive between the beats and echo away.
  house: { scale: DORIAN, root: 208, chords: [0, 0, 3, 4], room: 'room', go({ play, drum, beat, bars, beats, each, last, hz }) {
    bars(b => { play.strings(b.t, hz(b.c[2]) * 2, .008, b.time + .1, { bright: 3 }); play.pad(b.t, hz(b.c[0]) / 2, .045, b.time + .1, { bright: 3 }); b.v.forEach(k => play.pad(b.t, hz(k), .02, b.time + .1, { bright: 2.5 })); each(b, 4, (t, i) => { if ([3, 6, 11].includes(i % 16)) [...b.v, b.c[0] + 6].forEach(k => play.keys(t, hz(k), .075, .28, { echo: .45 })); if ([2, 5, 8, 10, 13].includes(i % 16)) play.sub(t, hz(i % 16 === 13 ? b.c[2] - 7 : b.c[0]) / 4 * (hz(b.c[0]) < 240 ? 1 : .5), .34, beat * .4); }); });
    beats(1, (t, n) => { drum.kick(t, .8); drum.hat(t + beat / 2, .1, 22); if (n % 2) drum.snap(t, .3); drum.shaker(t + beat / 4, .05); drum.shaker(t + beat * .75, .06); });
    [...last.c, last.c[0] + 6].forEach(k => play.keys(last.t, hz(k), .1, last.time, { echo: .5 })); play.sub(last.t, hz(last.c[0]) / 4, .42, 1.2);
  } },
  // Drums first, for moving words: a broken kick, a hard snare, a deep bass that slides into the next chord.
  beat: { scale: MINOR, root: 196, chords: [0, 0, 5, 3], room: 'room', go({ play, drum, beat, bars, each, cuts, last, hz }) {
    bars(b => { play.choir(b.t, hz(b.v[2]), .03, b.time + .1, { rise: .2 }); play.pad(b.t, hz(b.c[0]) / 2, .045, b.time + .1, { bright: 3 }); b.v.forEach(k => play.pad(b.t, hz(k), .018, b.time + .1, { bright: 2.5 }));
      each(b, 4, (t, i) => { const k = i % 16; if ([0, 3, 10].includes(k)) { drum.kick(t, .85); play.sub(t, hz(b.c[0]) / 4, .42, beat * (k === 3 ? 1.5 : k ? 1.2 : .6), { to: hz(k === 10 ? b.next : b.c[0]) / 4 }); } if (i % 8 === 4) { drum.snare(t, .5); drum.clap(t, .16); } if (i % 2 === 0) drum.hat(t, i % 4 ? .06 : .1); if (k > 12 && b.n % 2) [0, 1 / 12, 1 / 6].forEach((d, j) => drum.hat(t + d * beat, .04 + j * .02, 80)); }); });
    cuts.forEach(({ t, v }) => v.forEach(k => play.keys(t, hz(k), .08, .5, { echo: .25 })));
    drum.kick(last.t, .9); [...last.c, last.c[0] + 6].forEach(k => play.keys(last.t, hz(k), .1, last.time)); play.sub(last.t, hz(last.c[0]) / 4, .42, 1.6);
  } },
  // Open and curious, for facts and wonder: voices far away, small bells, a slow pulse.
  space: { scale: MAJOR, root: 196, chords: [0, 5, 3, 4], room: 'sky', go({ play, drum, beat, bars, beats, each, last, hz }) {
    bars(b => { b.v.forEach(k => play.choir(b.t, hz(k), .05, b.time + .6, { rise: .5 })); play.pad(b.t, hz(b.c[0]) / 4, .07, b.time + .2, { bright: 4 }); play.strings(b.t, hz(b.c[0]) / 2, .022, b.time + .5, { bright: 4 });
      each(b, 2, (t, i) => play.bell(t, hz([...b.c, b.c[1] + 7][[0, 1, 2, 3, 2, 1][i % 6]]) * 2, .024, 1.2, { pan: i % 2 ? .5 : -.5, echo: .3 })); });
    beats(1, (t, n) => { drum.hat(t, .03, 120); if (n % 4 === 0) drum.kick(t, .45); if (n % 4 === 2) drum.kick(t + beat / 2, .22); });
    last.c.forEach((k, i) => { play.bell(last.t + i * .14, hz(k) * 2, .055, 3, { echo: .4 }); play.choir(last.t, hz(k), .055, last.time, { rise: .4, vowel: 'ah' }); }); play.pad(last.t, hz(last.c[0]) / 4, .08, last.time, { bright: 4 });
  } },
  // An old games machine: two square waves, a triangle bass, and noise for drums.
  chip: { scale: MAJOR, root: 262, chords: [0, 5, 3, 4], room: 'dry', early: ['pulse', 'triangle'], go({ play, drum, beat, bars, each, last, hz, tune }) {
    const notes = tune.notes ?? [4, 2, 4, 7, 6, 4, 2, 4, 5, 3, 5, 7, 8, 7, 6, 4]; let k = 0;
    bars(b => each(b, 4, (t, i) => { play.pulse(t, hz(b.c[i % 3]) * (i % 6 > 2 ? 2 : 1), .035, beat / 4 * .8, { width: .25, pan: -.35 }); if (i % 2) return; const m = tune.lead?.line ? null : notes[k++ % notes.length]; if (m != null) play.pulse(t, hz(m) * 2, .085, beat * .42, { pan: .15 }); play.triangle(t, hz(b.c[0]) / (i % 4 ? 2 : 4), .26, beat * .4); if (i % 8 === 0) drum.kick(t, .5, 60); if (i % 8 === 4) drum.snare(t, .22); drum.hat(t, .05, 90); }));
    [0, 2, 4, 7, 9, 11, 14].forEach((n, i) => play.pulse(last.t + i * .07, hz(last.c[0] + n) * 2, .09, i === 6 ? .9 : .09)); play.triangle(last.t + .42, hz(last.c[0]) / 2, .3, .9);
  } },
  // Made by hand: plucked strings, feet on a wooden floor, a shaker.
  folk: { scale: MAJOR, root: 196, chords: [0, 3, 0, 4], room: 'room', human: .007, soft: 1, warm: .7, go({ play, drum, beat, bars, beats, each, last, hz }) {
    bars(b => { const all = [b.c[0] - 7, b.c[0], b.c[1], b.c[2], b.c[0] + 7]; b.v.forEach(k => play.strings(b.t, hz(k), .013, b.time + .2, { bright: 3, rise: .3 })); play.upright(b.t, hz(b.c[0]) / 2, .22, beat * 1.4);
      each(b, 2, (t, i) => { if ([0, 3, 6].includes(i % 8)) all.forEach((k, j) => play.string(t + j * .012, hz(k), i % 8 ? .1 : .15, 1.6, { pan: j * .12 - .24 })); else play.string(t, hz(all[1 + (i * 2) % 4]), .17, 1.6, { pan: .2 }); }); });
    beats(1, (t, n) => { n % 2 ? drum.clap(t, .1) : drum.stomp(t, .55); drum.shaker(t, .025); drum.shaker(t + beat / 2, .04); });
    drum.stomp(last.t, .5); [-7, 0, 2, 4, 7, 9].forEach((k, i) => play.string(last.t + i * .035, hz(last.c[0] + k), .22, 3, { wet: .4, pan: i * .15 - .35 })); last.c.forEach(k => play.strings(last.t, hz(k), .018, last.time, { bright: 3, rise: .5 }));
  } },
  // A small carousel, three beats to the bar: for shops, sweets and anything with charm.
  waltz: { scale: MAJOR, root: 196, chords: [0, 3, 4, 0], meter: 3, room: 'room', human: .006, soft: 1, warm: .7, go({ play, drum, beat, bars, each, last, hz }) {
    bars(b => { b.v.forEach(k => play.strings(b.t, hz(k), .012, b.time + .1, { bright: 3 })); play.upright(b.t, hz(b.n % 2 ? b.c[2] - 7 : b.c[0]) / 2, .32, beat * 1.2);
      each(b, 1, (t, i) => { if (i % 3) { b.v.forEach(k => play.bow(t, hz(k), .045, beat * .3, { bright: 3.5 })); drum.brush(t, .07, beat * .4); } else drum.stomp(t, .3); }); each(b, 2, (t, i) => play.box(t, hz([b.c[0], b.c[1], b.c[2], b.c[0] + 7, b.c[2], b.c[1]][i % 6]) * 2, .05)); });
    [0, 2, 4, 7, 9, 14].forEach((k, i) => play.box(last.t + i * .09, hz(last.c[0] + k) * 2, .13, 2.4)); play.upright(last.t, hz(last.c[0]) / 2, .32, 1.4); last.c.forEach(k => play.strings(last.t, hz(k), .018, last.time, { bright: 3 }));
  } },
  // A small club at midnight: a double bass that walks, brushes, vibraphone. For dry humour and clever titles.
  jazz: { scale: DORIAN, root: 196, chords: [0, 3, 0, 4], room: 'room', human: .008, soft: 1, early: ['vibes'], go({ play, drum, beat, bars, beats, each, last, hz }) {
    bars(b => { each(b, 1, (t, i) => play.upright(t, hz([b.c[0], b.c[1], b.c[2], b.next + (i % 8 > 3 ? 1 : -1)][i % 4]) / 2, .34, beat * .95)); each(b, 2, (t, i) => { if ([1, 6].includes(i % 8)) [b.c[1], b.c[2], b.c[0] + 6].forEach(k => play.vibes(t + (i % 2 ? beat / 6 : 0), hz(k), .11, 1.2, { pan: k % 2 ? .5 : -.4 })); }); });
    beats(1, (t, n) => { drum.brush(t, .13, beat * .8); drum.hat(t, .035, 26); if (n % 2) { drum.snap(t, .22); drum.hat(t + beat * 2 / 3, .03, 40); } });
    [0, 2, 4, 6, 8].forEach((k, i) => play.vibes(last.t + i * .05, hz(last.c[0] + k), .1, 3.5)); play.upright(last.t, hz(last.c[0]) / 2, .38, 1.6); drum.brush(last.t, .1, .8);
  } },
  // Late and warm: electric piano with rich chords, drums that lean back, a dusty record.
  lofi: { scale: MAJOR, root: 175, chords: [1, 4, 0, 5], room: 'room', human: .005, soft: 1, go({ play, drum, effect, beat, bars, each, last, hz }) {
    bars(b => { effect.crackle(b.t, .7, b.time); [...b.c, b.c[0] + 6].forEach((k, i) => play.keys(b.t + i * .018, hz(k) * (i ? 1 : .5) * (hz(k) < 170 ? 2 : 1), .15, Math.min(b.time, beat * 3.6))); b.v.forEach(k => play.pad(b.t, hz(k), .012, b.time, { bright: 2 })); play.upright(b.t, hz(b.c[0]) / (hz(b.c[0]) < 200 ? 2 : 4), .22, beat * 1.8);
      each(b, 2, (t, i) => { const at = t + (i % 2 ? beat * .09 : 0); if (i % 8 === 0 || i % 8 === 5) drum.kick(at, .6); if (i % 4 === 2) { drum.snare(at + .012, .16); drum.brush(at, .08, .25); } drum.hat(at, i % 2 ? .035 : .055); }); });
    [0, 2, 4, 6, 8].forEach((k, i) => play.keys(last.t + i * .05, hz(last.c[0] + k), .11, last.time)); play.upright(last.t, hz(last.c[0]) / 2, .3, 1.6);
  } },
  // A quiet room: felt between the hammers and the strings, and a few players holding their breath. No drums.
  calm: { scale: MAJOR, root: 175, chords: [0, 5, 3, 4], room: 'hall', human: .012, soft: 1, warm: 1, go({ play, beat, bars, each, last, hz }) {
    const low = f => f < 90 ? f * 2 : f;
    bars(b => { const way = [b.c[0] - 7, b.c[0], b.c[2], b.c[1] + 7, b.c[2], b.c[0] + 7, b.c[1] + 7, b.c[2]]; b.v.forEach(k => play.strings(b.t, hz(k), .02, b.time + .6, { bright: 2.5, rise: .7, wet: .8 })); each(b, 2, (t, i) => { if (i % 8 !== 7) play.piano(t, low(hz(way[i % 8])), i % 4 ? .1 : .16, 2.8, { soft: .9 }); }); });
    [-7, 0, 2, 4, 8].forEach((k, i) => play.piano(last.t + i * .16, low(hz(last.c[0] + k)), .16, 5, { soft: .8 })); last.c.forEach(k => play.strings(last.t, hz(k), .022, last.time, { bright: 2.5, rise: .8, wet: .8 }));
  } },
  // Night, glass and slow light: a felt piano with a lot of room between its notes, over a warm chord that breathes in time. No drums, and nothing high.
  velvet: { scale: MAJOR, root: 175, chords: [5, 3, 0, 4], room: 'hall', human: .008, soft: 1, warm: 1, go({ play, beat, bars, each, last, hz }) {
    const seat = (f, from, to) => { while (f > to) f /= 2; while (f < from) f *= 2; return f; }, deep = k => seat(hz(k), 44, 88);
    bars(b => { const chord = [b.c[0], b.c[2], b.c[0] + 8, b.c[1]];
      chord.forEach((k, i) => play.strings(b.t, seat(hz(k), 130, 330), .015, b.time + .5, { bright: 2.6, rise: .6, wet: .7, pan: [-.5, .5, -.2, .25][i] })); play.pad(b.t, deep(b.c[0]) * 2, .03, b.time + .2, { bright: 2 });
      // The breath: the same chord again on each half beat, soft at the edges, and a little stronger off the beat.
      if (b.time > beat) each(b, 2, (t, i) => chord.slice(0, 3).forEach((k, j) => play.saws(t, seat(hz(k), 130, 330), i % 2 ? .016 : .009, beat * .46, { open: [260 + 60 * Math.min(4, b.n), 420 + 90 * Math.min(4, b.n)], pan: (j - 1) * .5, wet: .35 })));
      play.strings(b.t, deep(b.c[0]), .075, b.time + .2, { bright: 4, rise: .3, wet: .3 });
      each(b, 2, (t, i) => { const k = { 0: b.c[0], 3: b.c[2], 4: b.c[1] + 7, 6: b.c[0] + 8 }[i % 8]; if (k != null) play.piano(t, seat(hz(k), i % 8 ? 200 : 110, i % 8 ? 600 : 230), i % 8 ? .135 : .17, 3.4, { soft: .55, wet: .55 }); }); });
    [last.c[0] - 7, last.c[0], last.c[2], last.c[1] + 7, last.c[0] + 8].forEach((k, i) => play.piano(last.t + i * .045, seat(hz(k), i ? 170 : 80, i ? 600 : 120), i ? .15 : .18, 6, { soft: .5, wet: .6 })); play.strings(last.t, deep(last.c[0]), .085, last.time, { bright: 4, rise: .2, wet: .3 }); last.c.forEach((k, i) => play.strings(last.t, seat(hz(k), 130, 330), .024, last.time, { bright: 2.4, rise: .35, wet: .8, pan: i * .5 - .5 }));
  } },
  // Modern and electric, for reveals: a low pulse that breathes with the kick, and chords that open like a door.
  neon: { scale: MINOR, root: 220, chords: [0, 5, 2, 6], go({ play, drum, beat, bars, beats, each, last, hz }) {
    bars(b => { const open = 500 * 1.45 ** Math.min(5, b.n); b.v.forEach(k => play.saws(b.t, hz(k), .03, b.time, { open: [open, open * 1.5], echo: .08 })); play.sub(b.t, hz(b.c[0]) / 4, .2, b.time * .9, { drive: 1.2 });
      each(b, 4, (t, i) => { play.bass(t, hz(b.c[0]) / 4 * (i % 8 === 6 ? 2 : 1), i % 4 ? .24 : .1, beat * .23, { bright: Math.min(9, 4 + b.n) }); const k = [0, 3, 6, 10, 13].indexOf(i % 16); if (k >= 0) play.pluck(t, hz(b.c[[0, 2, 1, 2, 0][k]]) * 2, .06, .4, { pan: i % 2 ? .5 : -.5 }); }); });
    beats(1, (t, n) => { drum.kick(t, .75); drum.hat(t + beat / 2, .07, 36); if (n % 2) drum.clap(t, .17); });
    last.c.forEach((k, i) => { play.saws(last.t, hz(k), .045, last.time, { open: [4200, 500], wet: .7 }); play.bell(last.t + i * .09, hz(k) * 2, .045, 2.6, { pan: i * .4 - .4, echo: .4 }); }); play.sub(last.t, hz(last.c[0]) / 4, .42, 1.8);
  } },
  // Hard and fast: a kick that is the bass, and a dark chord that ducks under every hit. It is made of drops, so give it silence to drop out of.
  rush: { scale: MINOR, root: 208, chords: [0, 0, 5, 3], room: 'hall', go({ play, drum, beat, bars, beats, each, last, hz, low }) {
    const deep = k => { let f = hz(k); while (f > 66) f /= 2; return f; };
    bars(b => { b.v.forEach((k, i) => { play.saws(b.t, hz(k), .036, b.time, { open: [1100 + (b.n % 4) * 350, 1500 + (b.n % 4) * 450], wet: .5 }); play.choir(b.t, hz(k) * 2, .012, b.time, { rise: .1, vowel: 'ah' }); }); play.sub(b.t, deep(b.c[0]), .16, b.time * .95, { drive: 2 });
      each(b, 4, (t, i) => { const k = [0, 3, 6, 8, 11, 14].indexOf(i % 16); if (k >= 0) play.pluck(t, hz(b.c[[0, 2, 1, 0, 2, 1][k]]) * 2, .07, .3, { open: 7, echo: .35, pan: i % 2 ? .5 : -.4 }); }); });
    beats(1, (t, n) => { drum.slam(t, .85, deep(bass(t)), Math.min(.38, beat * .9)); drum.hat(t + beat / 2, .1, 26); drum.hat(t + beat / 4, .035); drum.hat(t + beat * .75, .045); if (n % 2) { drum.clap(t, .3); drum.snare(t, .16); } if (n % 8 === 7) { drum.kick(t + beat * .5, .5); drum.kick(t + beat * .75, .6); } });
    drum.slam(last.t, 1, deep(last.c[0]), .7); last.v.forEach(k => play.saws(last.t, hz(k), .05, last.time, { open: [5200, 400], wet: .8 })); play.bell(last.t, hz(last.c[0]) * 2, .05, 3, { echo: .5 });
    function bass(t) { let c = 0; bars(b => { if (b.t <= t + .02) c = b.c[0]; }); return c; }
  } },
  // No music. The film is typed on a mechanical keyboard: a key on every cut, the space bar on every big moment, and the name letter by letter at the end.
  // tune.word is what is typed, from tune.from seconds into the last shot. tune.touch is 'crisp' or 'warm'.
  typed: { scale: MAJOR, root: 220, room: 'dry', close: true, go({ effect, cuts, last, tune }) {
    const touch = tune.touch, key = (t, g, more = {}) => effect.thock(t, g, 0, { touch, ...more }), bar = (t, g, pitch = 1) => { key(t, g, { big: 1, pitch, up: .11 }); key(t + .0045, g * .55, { pan: -.35, pitch: pitch * .96, up: 0 }); key(t + .008, g * .45, { pan: .4, pitch: pitch * 1.03, up: 0 }); };
    cuts.forEach(({ t, time, thump }, i) => thump ? bar(t, i ? 1 : 1.15, i ? .98 : .96) : key(t, clamp(.42 + time * .7, .45, .86), { pan: [.2, -.2, .12, -.28, .26][i % 5], pitch: [1.02, .99, .97, 1.03, 1][i % 5], big: time > .5 ? .4 : 0, up: time > .16 ? .08 : 0 }));
    bar(last.t, 1.35, .9);
    // Hands are never even: a capital is pressed harder, and a space is the space bar again.
    const word = [...String(tune.word ?? '')], from = last.t + (tune.from ?? .3), step = Math.min(.045, .9 / Math.max(1, word.length)); word.forEach((c, i) => { const space = c === ' ', hard = c !== c.toLowerCase(); key(from + step * (i + [0, .12, -.1, .06, .14, -.06, .1][i % 7]), space ? .5 : hard ? .68 : .44, { pan: -.45 + .9 * i / Math.max(1, word.length - 1), pitch: hard ? .97 : 1.02 + .01 * (i % 3), big: space ? .5 : 0, up: i % 5 === 3 ? .07 : 0 }); });
    if (word.length) key(from + step * word.length + .14, .8, { pan: .3, big: .6, pitch: .95 });
  } },
  // No music. The film is made of things: each cut is a real object that is touched, and a big moment is the largest of them closing. Like a phrase, it leans on the first beat, answers softer, and never plays the same touch twice.
  // Between plain touches comes one that is played another way (see WAYS), unless tune.ways is false. tune.take: 2, 3 and so on play the same film again with other hands.
  // tune.feel: 'phrase' is quieter and more spoken: a cut that is held is stronger, no two beside each other are equal, small touches hurry into a hit in the rhythm of the name, the biggest moment comes out of silence, and large things settle after they land. The name is said at the end, one touch for each syllable.
  // tune.cast is who plays what: { cut: [...], big: 'door', first: 'latch', end: 'latch' }, each a sound or a material, such as 'latch' or 'stone'. A shot moves the microphone with music: { far: 0 to 1 }, and picks its own thing with music: { of: 'glass' }, or false for none.
  objects: { scale: MAJOR, root: 220, room: 'room', close: 'wide', go({ effect, cuts, last, tune }) {
    const kit = tune.kit || !tune.cast ? kitOf(tune, cuts) : null, cast = { ...(kit ?? { cut: ['card', 'wood', 'stone', 'wood'], big: 'door', first: 'latch', end: 'door', type: 'key' }), ...tune.cast }, PLACE = [-.22, .16, -.08, .26, .04], RISE = [1, 1.06, .95, 1.12, 1.02, .9];
    const touch = (what, t, g, more = {}) => what === false || what == null ? null : what === 'key' ? effect.thock(t, g, 0, { touch: tune.touch, up: 0, ...more, big: more.size > .6 ? 1 : 0 }) : matter.includes(what) && !(kit && REAL.includes(what)) ? effect.knock(t, g, 0, { of: what, ...more }) : need(Object.keys(effect), what, 'thing') && effect[what](t, g, .4, { f: last.v.map(() => 220), ...more });
    const take = Math.max(1, Math.round(tune.take ?? 1)), all = [cast.cut].flat(), list = all.map((_, i) => all[(i + take - 1) % all.length]), name = spoken(tune.word, .15), quiet = kit?.settle ?? list.at(-1), side = take % 2 ? 1 : -1;
    if (tune.feel !== 'phrase') {
      const way = hands(tune.word, take), run = cast.run ?? all[0]; let small = 0;
      cuts.forEach(({ t, time, thump, far = 0, of, size, climax }, i) => {
        const wait = i ? cuts[i - 1].time : 0;
        // Hands get ready before something large: three light touches that hurry into it.
        if (thump) { small = 0; if (kit && wait > .55) [.36, .22, .11].forEach((d, k) => touch(run, t - d, .17 + .08 * k, { size: .2, long: .09, pan: side * (.3 - .2 * k), pitch: 1 + .04 * k })); touch(of ?? (i ? cast.big : cast.first), t, climax ? 1.3 : 1.15, { far, size: size ?? (climax ? .9 : .75), lead: climax ? .012 : Math.max(.12, wait * .8) });
          // The one biggest moment has a second, lower body right behind the first, so nothing else in the film is as large.
          if (climax && i) touch(kit ? cast.big : of ?? cast.big, t + .007, .95, { far, size: 1, pitch: .8, pan: -.1, lead: .012 }); return; }
        const k = small++, what = of ?? list[k % list.length], g = (k % 2 ? .62 : .84) * clamp(.75 + time * .4, .7, 1.05), pan = side * PLACE[i % 5], pitch = RISE[(i + take - 1) % 6], more = { far, size: size ?? (k % 2 ? .3 : .5), hard: .5 + .12 * (k % 3), pitch, pan, lead: Math.max(.12, wait * .8) };
        const how = what === false || !kit || tune.ways === false ? 'touch' : way(wait, time, { real: REAL.includes(what), small: SMALL.includes(what), flow: cast.flow });
        if (how === 'run') [.2, .12, .055].forEach((d, n) => touch(run, t - d, g * (.2 + .09 * n), { far, size: .15, long: .07, pan: pan + side * (.24 - .1 * n), pitch: 1.02 + .05 * n }));
        if (how === 'slide') effect.drag(t - .3, g * .8, 0, { of: what, time: .3, size: more.size, far, pan: [pan - side * .35, pan], pitch, stop: false });
        if (how === 'flow') effect[cast.flow](t, g * .62, 0, { far, size: .4, pan: pan - side * .15, lead: Math.min(.7, wait * .75), long: .03 });
        if (how === 'drop') effect.drop(t, g, 0, { ...more, of: what, gap: Math.min(.14, time * .16) }); else touch(what, t, g, more);
        if (how === 'stack') touch(list[(k + 1) % list.length], t + .011, g * .5, { far, size: .55, pan: -pan, pitch: pitch * .92, long: .16 });
        if (how === 'pair') touch(what, t + Math.min(.12, time * .3), g * .42, { far, size: .2, long: .1, pan: pan + side * .16, pitch: pitch * 1.09 });
      });
      touch(last.of ?? cast.end, last.t, 1.3, { size: .85, far: last.far ?? 0, pitch: .96 });
      if (tune.say !== 'syllables') return letters(); return syllables();
    }
    // Something large does not only hit. The body is a hair behind the edge, and then it settles: two small touches, further apart and softer each time.
    const land = (what, t, g, more, deep) => { touch(what, t, g, more); if (deep) { touch(kit ? cast.big : what, t + .006, g * .6, { ...more, size: 1, pitch: .8, pan: -.1 }); [[.13, .2], [.31, .1]].forEach(([d, s], k) => touch(quiet, t + d, g * s, { size: .3 - .1 * k, long: .12, far: more.far, pan: .25 - .4 * k, pitch: .95 })); } };
    let small = 0, before = 0; cuts.forEach(({ t, time, thump, far = 0, of, size, climax }, i) => {
      const next = cuts[i + 1];
      if (thump) { small = 0; before = 1.1; const wait = i ? cuts[i - 1].time : 0;
        // The biggest moment comes out of nothing. The others are run into: three light touches, in the rhythm of the name if it has one.
        if (kit && i && !climax && wait > .55) { const run = name.length > 2 ? name.slice(0, 3).map(([d], k, a) => (a[2][0] + .13 - d) * .85) : [.36, .22, .11]; run.forEach((d, k) => touch(list[0], t - d, .15 + .08 * k, { size: .2, long: .09, pan: .3 - .2 * k, pitch: 1 + .04 * k })); }
        land(of ?? (i ? cast.big : cast.first), t, climax ? 1.35 : i ? .95 : 1.05, { far, size: size ?? (climax ? .95 : .7), clean: !!climax }, climax); return; }
      // The cut in front of the biggest moment is left silent, unless it is long enough to be a thought of its own.
      if (next?.climax && small > 1 && time < .8) { small++; return; }
      const k = small++; let g = clamp(.42 + .5 * Math.min(1, time / .9), .42, .92) * (k ? 1 : 1.08); if (Math.abs(g - before) < .16) g = before > .66 ? before - .27 : before + .24; before = g;
      touch(of ?? list[k % list.length], t, g, { far, size: size ?? clamp(g * 1.1 - .4, .15, .58), hard: .4 + .35 * g, pitch: RISE[i % 6], pan: PLACE[i % 5] });
      if (kit && time > .7 && g > .7) touch(quiet, t + .15, g * .13, { size: .2, long: .1, far, pan: -PLACE[i % 5] }); });
    land(last.of ?? cast.end, last.t, 1.15, { size: .8, far: last.far ?? 0, pitch: .96 }, false);
    // The name is set down letter by letter, and let go with a clasp. say: 'syllables' says it instead, one touch for each syllable. A phrase does that by itself, unless say is 'letters'.
    if (tune.say !== 'letters') syllables(); else letters();
    function syllables() { const from = last.t + (tune.from ?? .5); name.forEach(([d, g], k) => touch(k === name.length - 1 && name.length > 1 ? quiet : kit?.voice ?? list[0], from + d, .14 + .54 * g, { size: g > .9 ? .42 : .25, long: .16, pan: -.25 + .5 * k / Math.max(1, name.length - 1), pitch: g > .9 ? 1 : 1.06 })); }
    function letters() { const word = [...String(tune.word ?? '')], from = last.t + (tune.from ?? .3), step = Math.min(.045, .9 / Math.max(1, word.length)); word.forEach((c, i) => c !== ' ' && touch(cast.type, from + step * (i + [0, .12, -.1, .06, .14, -.06, .1][i % 7]), c !== c.toLowerCase() ? .6 : .4, { size: .12, long: .07, pan: -.4 + .8 * i / Math.max(1, word.length - 1), pitch: 1 + .012 * (i % 4) }));
      if (word.length) touch(kit ? all.at(-1) : 'latch', from + step * word.length + .14, .6, { size: .25, pan: .2 }); }
  } },
  // A beat played on real things: the kit is what lies on the table. A plucked bass walks under it unless tune.bass is false. energy: 1 is a few small touches, 2 brings the low one and the bass, 3 the back beat, 4 fills every gap.
  found: { scale: DORIAN, root: 196, chords: [0, 0, 3, 4], room: 'room', close: 'wide', from: 1, human: .003, go({ play, effect, beat, bars, each, cuts, last, energy, tune, hz }) {
    const kit = kitOf(tune, cuts), [low, back, small] = kit.beat, late = beat * .05, accents = [kit.cut].flat();
    bars(b => { const g = GROOVES[(b.n >> 1) % GROOVES.length]; each(b, 4, (t, i) => { const k = i % 16, e = energy(t), at = t + (k % 2 ? late : 0);
      if (e > 1 && g.low.includes(k)) effect[low](at, k ? .72 : 1, 0, { size: .8, pan: -.05 });
      if (e > 2 && g.back.includes(k)) effect[back](at, k % 4 ? .42 : .85, 0, { size: .5, pan: .12 });
      if (g.small.includes(k) ? e > 2 || k % 4 === 2 : e > 3 && k % 2) effect[small](at, k % 4 === 2 ? .4 : .24, 0, { size: .12, long: .12, pan: k % 4 === 2 ? -.35 : .35, pitch: 1.04 }); });
      if (tune.bass !== false) [[0, b.c[0], 1.5], [6, b.c[0], .5], [10, b.c[2], 1.4]].forEach(([k, n, long]) => { const t = b.t - b.from + k / 4 * beat; if (t > b.t - .02 && t < b.t + b.time - .05) play.upright(t, hz(n) / 2, k ? .07 : .095, beat * long * .7); }); });
    cuts.forEach(({ t, thump, far = 0, of }, i) => thump ? effect[kit.big](t, 1.2, 0, { size: .9, far }) : effect[of ?? accents[i % accents.length]](t, 1.05, 0, { size: .5, far, pan: i % 2 ? .2 : -.2 }));
    effect[kit.end](last.t, 1.3, 0, { size: .85 }); if (tune.bass !== false) play.upright(last.t, hz(last.c[0]) / 2, .11, 1.2);
    if (tune.say === 'syllables') { spoken(tune.word, .15).forEach(([d, g], k, a) => effect[k && k === a.length - 1 ? accents.at(-1) : accents[0]](last.t + (tune.from ?? .5) + d, .3 + .34 * g, 0, { size: g > .9 ? .42 : .25, long: .16, pan: -.25 + .5 * k / Math.max(1, a.length - 1) })); return; }
    const word = [...String(tune.word ?? '')], from = last.t + (tune.from ?? .3), step = Math.min(.045, .9 / Math.max(1, word.length)); word.forEach((c, i) => c !== ' ' && effect[kit.type](from + step * i, .36, 0, { size: .12, long: .07, pan: -.4 + .8 * i / Math.max(1, word.length - 1) }));
  } },
  // Effects only.
  none: { scale: MAJOR, root: 220, go() {} },
};
const kinds = studio(.01);
export const names = { never: Object.keys(NEVER), styles: Object.keys(STYLES), kits: Object.keys(KITS), real: REAL, effects: Object.keys(kinds.effect), instruments: [...Object.keys(kinds.play), ...Object.keys(kinds.drum)], play: Object.keys(kinds.play), drum: Object.keys(kinds.drum), rooms };
const need = (list, name, what) => { if (!list.includes(name)) throw new Error(`No ${what} called '${name}'. Use one of: ${list.join(', ')}`); return name; };

/** A drummer leans on some sixteenths and barely touches others, and plays a little louder as four bars go by. */
const LEAN = [1.04, .78, .92, .82, 1, .76, .94, .86, 1.04, .78, .92, .84, 1, .82, 1.02, .94], LEANS = ['hat', 'shaker', 'brush', 'snap', 'wood', 'rim'];
/** Who plays the turn at the end of every fourth bar, and how loud. The band leaves it out with { without: ['fill'] }. */
const FILLS = { drive: ['tom', .5], cinema: ['taiko', .4], pulse: ['snare', .3], house: ['rim', .45], beat: ['snare', .4], chip: ['snare', .45], folk: ['wood', .5], jazz: ['brush', .9], lofi: ['rim', .4], neon: ['snare', .32], space: ['tom', .25] };
const TURNS = [[[3, .5], [3.5, .75], [3.75, 1]], [[2.75, .4], [3.25, .6], [3.5, .8], [3.75, 1]], [[3, .45], [3.25, .55], [3.5, .75], [3.75, 1]], [[2.5, .5], [3.25, .6], [3.75, 1]]];
/** The sounds of a shot as a list, however they were written. */
const list = v => v == null ? [] : typeof v === 'string' ? [[v]] : v;
/** What each way from one shot to the next sounds like: [effect, where in the change, how loud]. */
const JOIN_SOUNDS = { whip: [['whoosh', .5, .7]], dive: [['whoosh', .5, .6]], doors: [['whoosh', .5, .45]], slices: [['whoosh', .55, .55]], tear: [['paper', .05, 1], ['paper', .45, .9]], page: [['pages', .3, .8]], ink: [['splash', .02, .4]], melt: [['wave', .45, .5]], leak: [['glow', .1, .5]], blocks: [['notch', .06, .5], ['notch', .2, .6], ['notch', .34, .7], ['blocks', .5, .7]] };

/** Who plays along with the picture in each style, when the tune says follow. Never anything high or hard. */
const FOLLOW = { neon: 'pluck', pulse: 'mallet', house: 'keys', rush: 'pluck', drive: 'bow', cinema: 'bow', beat: 'keys', space: 'vibes', lofi: 'keys', calm: 'piano', velvet: 'piano', folk: 'string', waltz: 'box', jazz: 'vibes', chip: 'pulse', mallet: 'mallet' };

/** A shape for a film that says nothing about its music: it begins small, grows, holds its breath, opens once, and lands softly. Everybody playing all the time is a loop, not a score. */
function shape(shots) {
  const last = shots.length - 1; if (last < 3 || shots.some(s => s.music != null || s.quiet)) return []; let top = climaxOf(shots); if (top < 1) { const all = shots.reduce((a, s) => a + s.frames, 0); let t = 0, best = -1; shots.forEach((s, i) => { const near = 1 - Math.abs(t / all - .6) * 2, v = near * s.frames ** .5; if (i > 1 && i < last && v > best) { best = v; top = i; } t += s.frames; }); }
  return shots.map((_, i) => i === top ? 4 : i === top - 1 && top > 2 ? 1 : i === last ? 2 : i > top ? 3 : i === 0 ? (shots[0].thump ? 2 : 1) : Math.min(3, 1 + Math.ceil(2 * i / Math.max(1, top - 1))));
}
/** What each shot asks of the band, with the gaps filled in. */
function read(shots, tune) {
  // Things and keys are not a band: a quiet shot still gets its touch, so the shape is only for music and for a beat.
  const arc = ['objects', 'typed', 'none'].includes(tune.style) ? [] : shape(shots); return shots.map((s, i) => { const m = typeof s.music === 'number' ? { energy: s.music } : s.music ?? {}, style = need(names.styles, m.style ?? tune.style ?? 'mallet', 'music style'), mood = m.mood ?? tune.mood; // Energy is a step, 0 to 4. A little more than nothing is held notes, played softly, and never silence.
    const asks = m.energy ?? arc[i] ?? (s.quiet ? 2 : 3), energy = asks > 0 ? Math.min(4, Math.max(1, Math.round(asks))) : 0, soft = asks > 0 && asks < 1 ? .6 : 1; return { muffle: 20000, key: 0, ...m, volume: Array.isArray(m.volume) ? m.volume.map((v, i) => i < 2 ? v * soft : v) : (m.volume ?? 1) * soft, energy, style, mood, part: `${style} ${mood ?? ''}` }; });
}

/** The whole soundtrack as a stereo WAV file. With only: 'effects' the music is left out, to lay over a song. Pass notes: [] and it comes back full of [name, seconds, loudness, pitch], so the picture can follow. */
export function score({ cuts, shots, total, tune }, { only, notes, moves = [], dir = '.' } = {}) {
  folder = dir;
  const note = (name, t, g, hz) => { if (notes && t >= 0) notes.push([name, t, g ?? .1, hz]); };
  if (only === 'effects') { tune = { ...tune, style: 'none', lead: null }; shots = shots.map(s => ({ ...s, music: undefined })); }
  // never: what they do not want to hear, ever. A band that is not allowed becomes real things, and a sound that is not allowed is not played.
  const never = [tune.never ?? []].flat(); never.forEach(n => need(Object.keys(NEVER), n, 'word for never')); const gone = new Set(never.flatMap(n => NEVER[n])), dry = s => STYLES[s]?.close || s === 'none';
  if (never.includes('music') || never.includes('keys')) { const other = s => (never.includes('music') && !dry(s ?? 'mallet')) || (never.includes('keys') && s === 'typed') ? 'objects' : s; tune = { ...tune, style: other(tune.style), ...(never.includes('music') ? { lead: null, follow: dry(tune.style) ? tune.follow : 0 } : {}) }; shots = shots.map(s => s.music?.style ? { ...s, music: { ...s.music, style: other(s.music.style) } } : s); }
  if (never.includes('air')) tune = { ...tune, air: false };
  const peak = climaxOf(shots);
  const asked = read(shots, tune), base = STYLES[asked[0].style], home = STYLES[tune.style ?? 'mallet'], length = total / FPS, end = cuts.at(-1) / FPS, beat = 60 / (tune.bpm ?? 120), root = tune.root ?? home.root ?? base.root, start = cuts.map(c => c / FPS), stop = shots.map((s, i) => start[i] + s.frames / FPS);
  let low = root; while (low > 58) low /= 2;
  // The nearest of the five notes that never clash, in the film's key. A thing is moved by less than two semitones, so it still sounds like itself.
  const five = (tune.mood ?? (home.scale === MINOR ? 'dark' : '')) === 'dark' ? [0, 3, 5, 7, 10] : FIVE, near = f => { const s = 12 * Math.log2(f / root), o = Math.floor(s / 12); let best = 1e9; for (const k of [-1, 0, 1]) for (const n of five) { const v = (o + k) * 12 + n; if (Math.abs(v - s) < Math.abs(best - s)) best = v; } return root * 2 ** (best / 12); };
  const desk = studio(length, { room: need(rooms, tune.room ?? home.room ?? 'hall', 'room'), beat, low, fresh: tune.fresh !== false, key: (only === 'effects' || (dry(tune.style) && tune.feel !== 'phrase')) && !tune.root ? null : near }), { play, drum, effect, noise } = desk;
  for (const shelf of [play, drum, effect]) for (const name of Object.keys(shelf)) if (gone.has(name)) shelf[name] = (t, g) => note('never', t, 0, name);
  const at = t => Math.max(0, start.findLastIndex(c => c <= t + .02)), scaleOf = i => tune.scale ?? (asked[i].mood === 'dark' ? MINOR : asked[i].mood === 'bright' ? MAJOR : STYLES[asked[i].style].scale);
  const tone = (n, scale) => root * 2 ** ((scale[((n % scale.length) + scale.length) % scale.length] + 12 * Math.floor(n / scale.length)) / 12), hzAt = (n, i) => tone(n, scaleOf(i)) * 2 ** (asked[i].key / 12);

  // Bars begin again at every big moment, so it always lands on a first beat. A shot can also bring its own chord, and then the bar changes on the cut.
  const fresh = asked.map((m, i) => !i || shots[i].thump || m.energy > asked[i - 1].energy), anchors = start.filter((_, i) => fresh[i]), meter = beat * (tune.meter ?? home.meter ?? 4), lines = [];
  anchors.forEach((a, k) => { const to = Math.min(end, anchors[k + 1] ?? end); for (let n = 0; a + n * meter < to - .05; n++) lines.push(a + n * meter); });
  const changes = start.filter((t, i) => i && t < end && (asked[i].chord != null || asked[i - 1].chord != null || asked[i].part !== asked[i - 1].part)), begins = [...lines.filter(t => !changes.some(c => Math.abs(c - t) < .06)), ...changes].sort((a, b) => a - b), order = tune.chords ?? home.chords ?? [0];
  const triad = (n, i) => { const size = scaleOf(i).length, c = [n, n + 2, n + 4]; return { c, v: c.map(k => (k % size + size) % size).sort((a, b) => a - b) }; }, own = (i, t) => { const c = asked[i].chord; return Array.isArray(c) ? c[Math.min(c.length - 1, Math.floor((t - start[i] + .02) / ((stop[i] - start[i]) / c.length)))] : c; };
  let count = 0; const all = begins.map((t, k) => { const i = at(t), line = lines.findLast(l => l <= t + .06) ?? 0, n = own(i, t) ?? order[count++ % order.length]; return { t, n: k, time: (begins[k + 1] ?? end) - t, from: Math.max(0, t - line), i, ...triad(n, i) }; });
  // A shot with several chords is cut into that many bars.
  const cutUp = all.flatMap(b => { const c = asked[b.i].chord; if (!Array.isArray(c)) return [b]; const step = (stop[b.i] - start[b.i]) / c.length, parts = []; for (let t = b.t; t < b.t + b.time - .05;) { const k = Math.floor((t - start[b.i] + .02) / step), to = Math.min(b.t + b.time, start[b.i] + (k + 1) * step); parts.push({ ...b, t, from: b.from + t - b.t, time: to - t, ...triad(c[Math.min(c.length - 1, k)], b.i) }); t = to; } return parts; });
  cutUp.forEach(b => note('chord', b.t, 1, hzAt(b.c[0], b.i)));
  cutUp.forEach((b, k) => { b.n = k; b.next = cutUp[k + 1]?.c[0] ?? b.c[0]; });
  const finish = shots.length - 1, last = { t: end, time: length - end, ...triad(own(finish, end) ?? 0, finish) }, chordAt = t => t >= end - .02 ? last : cutUp.findLast(b => b.t <= t + .02) ?? cutUp[0] ?? last;

  // The band. A part plays only where the film wants it, and hands keep slightly uneven time.
  for (const part of new Set(asked.map(m => m.part))) {
    const i0 = asked.findIndex(m => m.part === part), style = STYLES[asked[i0].style], human = style.human ?? 0, mine = i => asked[i].part === part;
    const wants = (name, t, needs) => { const i = at(t), m = asked[i]; return mine(i) && (i === finish ? m.energy > 0 : m.energy >= needs) && !(m.without ?? []).includes(name); };
    const seat = (from, needs, tuned) => Object.fromEntries(Object.entries(from).map(([name, sound]) => [name, (t, ...rest) => { if (!wants(name, t, style.early?.includes(name) ? 1 : NEEDS[name] ?? needs)) return; const i = at(t); if (!tuned && t > stop[i] - beat * .6 && shots[i + 1]?.thump && t < end) return; if (tuned) rest[0] *= 2 ** (asked[i].key / 12); const g = tuned ? 1 : 0, s16 = Math.round((t - (anchors.findLast(a => a <= t + .02) ?? 0)) / beat * 4); if (rest[g] && LEANS.includes(name)) rest[g] *= LEAN[s16 % 16] * (.95 + .04 * (s16 / 16 % 4 | 0)); else if (rest[g] && tuned && !HELD.includes(name)) rest[g] *= .93 + .13 * Math.sin(Math.PI * (s16 % 16) / 16); if (human && rest[g]) rest[g] *= 1 + noise() * .12; const when = Math.max(0, t + noise() * human); note(name, when, rest[g], tuned ? rest[0] : undefined); const lead = tuned && OPENS[name] && when > .3 ? Math.min(.2, .45 * (rest[3]?.rise ?? OPENS[name]), .4 * (rest[2] ?? 1)) : 0; if (lead) rest[2] = (rest[2] ?? 2) + lead; sound(when - lead, ...rest); if (tuned && asked[i].energy > 3 && needs === 2 && !HELD.includes(name) && rest[0] > 200 && rest[0] < 900) sound(t, rest[0] * 2, (rest[1] ?? .1) * .35, ...rest.slice(2)); }]));
    const bars = draw => cutUp.filter(b => mine(b.i)).forEach(draw), each = (b, per, draw) => { const from = Math.ceil(b.from / beat * per - .05); for (let i = from; (i / per) * beat < b.from + b.time - .02; i++) draw(b.t - b.from + i / per * beat, i); };
    const beats = (step, draw) => anchors.forEach((a, k) => { const to = Math.min(end, anchors[k + 1] ?? end); for (let n = 0; a + n * beat * step < to - .03; n++) if (mine(at(a + n * beat * step))) draw(a + n * beat * step, n); });
    const kit = seat(drum, 3, false), fill = FILLS[asked[i0].style], meter = style.meter ?? 4;
    // The turn: a few quick hits that lead out of every fourth bar, never the same twice in a row.
    if (fill && meter === 4) anchors.forEach((a, k) => { const to = Math.min(end, anchors[k + 1] ?? end); for (let n = 3; a + (n + 1) * 4 * beat <= to + .02; n += 4) TURNS[(k + (n >> 2)) % TURNS.length].forEach(([b, g]) => { const t = a + (n * 4 + b) * beat; if (!(asked[at(t)].without ?? []).includes('fill')) kit[fill[0]](t, LOUD[fill[0]] * fill[1] * g, ...(fill[0] === 'brush' ? [beat * .3] : [])); }); });
    style.go({ play: seat(play, 2, true), drum: kit, effect: Object.fromEntries(Object.entries(effect).map(([name, f]) => [name, (t, ...rest) => { if (!wants(name, t, style.from ?? 2)) return; if (style.close) note(name, t, rest[0]); f(t, ...rest); }])), beat, length, tune, last: { ...last, far: asked[finish].far, of: asked[finish].of }, cuts: start.slice(0, -1).map((t, i) => ({ ...chordAt(t), t, time: stop[i] - t, thump: shots[i].thump, far: asked[i].far, of: asked[i].of, size: asked[i].size, climax: i === peak })).filter((c, i) => mine(i)), bars, beats, each, energy: t => asked[at(t)].energy, hz: n => tone(n, scaleOf(i0)) });
  }

  // The last chord is held under the name, very softly, until the picture ends.
  if (asked[finish].energy && !['chip', 'typed', 'objects', 'found', 'none'].includes(asked[finish].style)) last.v.forEach(k => play.strings(end, hzAt(k, finish), .03, last.time, { bright: 3, rise: .25, wet: .7 }));

  // The tune somebody could hum. Each mark is half a beat: a number is a step of the scale, - holds it, and . is a rest.
  const sing = (lead, from, to, i0) => { const { play: who = 'flute', line, octave = 0, per = 2, gain = 1, ...more } = typeof lead === 'string' ? { line: lead } : lead, marks = Array.isArray(line) ? line.map(n => String(n ?? '.')) : line.trim().split(/\s+/), step = beat / per; need(Object.keys(play), who, 'instrument'); const grid = []; if (i0 == null) anchors.forEach((a, k) => { const b = Math.min(to, anchors[k + 1] ?? to); for (let n = 0; a + n * step < b - .05; n++) grid.push(a + n * step); }); else for (let n = 0; from + n * step < to - .05 && n < marks.length; n++) grid.push(from + n * step);
    grid.forEach((t, k) => { const mark = marks[k % marks.length], i = at(t); if (mark === '.' || mark === '-' || (i0 == null && (asked[i].lead !== undefined || asked[i].energy < 2))) return; let n = 1; while (marks[(k + n) % marks.length] === '-' && k + n < grid.length) n++; const f = hzAt(+mark, i) * 2 ** octave; if (!(f > 0)) throw new Error(`'${mark}' in a tune is not a step, - or .`); note('tune', t, gain, f); const swell = 1 + .1 * Math.sin(Math.PI * (k % marks.length) / marks.length) + (k % (per * 2) ? -.05 : .05); play[who](t, f, LOUD[who] * gain * swell, HELD.includes(who) ? Math.min(n * step + .06, length - t) : Math.max(n * step, .5), more); }); };
  if (typeof tune.lead === 'string' || tune.lead?.line) sing(tune.lead, 0, end);
  asked.forEach((m, i) => { if (m.lead) sing(typeof m.lead === 'string' && tune.lead?.play ? { ...tune.lead, line: m.lead } : m.lead, start[i], stop[i], i); });

  // A change between two shots brings a sound of its own, soft, and placed on the moment it is fastest. { enterSound: 'wind' } picks another, false is none.
  shots.forEach((s, i) => { const j = s.join; if (!j || !i || j.sound === false) return; const t = start[i], long = j.frames / FPS, list = j.sound ? [[j.sound, .5, .6]] : JOIN_SOUNDS[j.name] ?? [];
    for (const [name, p, gain] of list) { if (!effect[name]) throw new Error(`No effect called '${name}' for the way into shot '${s.name}'.`); note(name, t + p * long, gain); effect[name](t + p * long, gain, long, { f: chordAt(t).v.map(k => hzAt(k, i)) }); } });

  // What the film itself does: hits, and things on screen.
  shots.forEach((s, i) => { const t = start[i], rest = s.frames / FPS, m = asked[i], soft = STYLES[m.style].soft || m.style === 'chip', dry = STYLES[m.style].close, music = only !== 'effects' && m.style !== 'none' && !dry;
    if (s.thump) note('hit', t, 1); if (s.thump && only !== 'effects' && !dry) { effect.hit(t, soft ? .3 : .7); if (music && i && !soft && tune.air !== false && asked[i - 1].energy) { effect.rise(t, .5); effect.swell(t, .8, 0, { f: chordAt(t).v.map(k => hzAt(k, i)), time: Math.min(1.6, stop[i - 1] - start[i - 1]) }); } }
    if (music && !soft && tune.air !== false && i && m.energy >= 3 && (s.thump || asked[i - 1].energy < 3) && m.energy > asked[i - 1].energy) desk.aside(() => drum.crash(t, .07));
    for (const [name, late = 0, more = 1] of !s.sound ? [] : typeof s.sound === 'string' ? [[s.sound]] : s.sound) {
      const { gain = 1, time, note: asks, tone: near, gap = .1, octave = 0, ...rest2 } = typeof more === 'number' ? { gain: more } : more, when = t + late, c = chordAt(when), f = (asks != null ? [asks].flat() : near != null ? [near].flat().map(k => c.c[(k % 3 + 3) % 3] + scaleOf(i).length * Math.floor(k / 3)) : c.v).map(k => k == null ? null : hzAt(k, i) * 2 ** octave), left = Math.max(.1, rest - late);
      const tones = asks == null && near == null ? f.slice(0, 1) : f; note('sound', when, gain, f[0]); if (play[name]) tones.forEach((hz, k) => hz && note(name, when + k * gap, gain, hz)); else note(name, when, gain);
      // run: 6, time: .4 is the same small thing six times, quicker and louder towards the end, like a wheel that is let go. A key has its own way to do it.
      const { run, ...plain } = rest2; if (run > 1 && name !== 'thock' && effect[name]) { for (let k = 0; k < run; k++) { const p = k / (run - 1); effect[name](when + (time ?? .4) * p ** .8, gain * (.4 + .5 * p), undefined, { f, ...plain }); } }
      else if (effect[name]) effect[name](when, gain, time ?? left, { f, time, ...rest2 });
      else if (play[name]) desk.aside(() => tones.forEach((hz, k) => hz && play[name](when + k * gap, hz, LOUD[name] * gain, time ?? (HELD.includes(name) ? left : undefined), rest2)));
      else if (drum[name]) desk.aside(() => drum[name](when, LOUD[name] * gain));
      else throw new Error(`No sound called '${name}' in shot '${s.name}'. Use one of: ${[...names.effects, ...names.instruments].join(', ')}`);
    } });

  // The band follows the picture: { follow: 1 } plays a soft note of the chord at the moment something on screen is there. moves come from the film's own clock. A row of things climbs. Nothing is added where the film already makes a sound, or where it asked for silence.
  if (tune.follow && only !== 'effects') { let past = -1, step = 0; const own = shots.flatMap((s, i) => list(s.sound).map(v => start[i] + ([v].flat()[1] ?? 0)));
    for (const m of moves) { const spread = m.last - m.first, times = spread > .16 ? [m.first, (m.first + m.last) / 2, m.last] : [m.first]; for (const t of times) { const i = at(t), style = asked[i].style, who = FOLLOW[style]; if (t < past + .09 || t > length - .3 || own.some(o => Math.abs(o - t) < .06) || (who && !asked[i].energy)) continue; step = t - past < .6 ? step + 1 : 0; past = t;
      if (!who) { const small = ['objects', 'found'].includes(style) && !tune.cast ? kitOf(tune, start.slice(0, -1)).cut[0] : 'notch'; note(small, t, .5); effect[small](t, .5 * tune.follow, 0, { size: .15 }); continue; } const c = chordAt(t).v; let hz = hzAt(c[step % c.length] + scaleOf(i).length * Math.floor(step % (c.length * 2) / c.length), i); while (hz > 720) hz /= 2; while (hz < 230) hz *= 2; note('follow', t, .5, hz); note(who, t, .5, hz); desk.aside(() => play[who](t, hz, LOUD[who] * 1.3 * tune.follow, undefined, { pan: step % 2 ? .25 : -.25 })); } } }

  // Volume and muffle can be one number, or [from, to], or [from, to, seconds] to get there sooner.
  const curve = (key, bend) => { const line = Float32Array.from({ length: Math.ceil(length * RATE / 64) + 1 }, (_, k) => { const t = k * 64 / RATE, i = at(t - .02), m = asked[i], v = m[key]; if (key === 'volume' && !m.energy) return 0; return Array.isArray(v) ? bend(v[0], v[1], clamp((t - start[i]) / (v[2] ?? stop[i] - start[i]))) : v; }); return t => line[Math.min(line.length - 1, t * RATE / 64 | 0)]; };
  const parts = shots.map((s, i) => ({ from: start[i], to: i === finish ? Math.min(stop[i], start[i] + 1.2) : stop[i], want: WANT[asked[i].energy] ?? 1 })).map(p => ({ ...p, want: p.want || 1 }));
  // A silence runs a hair into a shot without music, unless something is heard right on that cut. The picture never hears what the ear can't.
  const first = i => [shots[i]?.sound ?? []].flat(Array.isArray(shots[i]?.sound) ? 1 : 0).some(v => !Array.isArray(v) || (v[1] ?? 0) < .04), gaps = asked.flatMap((m, i) => m.stop ? [[stop[i] - m.stop, stop[i] + (asked[i + 1]?.energy === 0 && !shots[i + 1].thump && !first(i + 1) ? .03 : -.004)]] : []);
  if (notes) notes.splice(0, notes.length, ...notes.filter(n => !gaps.some(([a, b]) => n[1] > a - .005 && n[1] < b - .005)));
  return wav(sieve(desk.mix({ parts, warm: home.warm ?? 0, close: asked.every(m => STYLES[m.style].close) && home.close, even: tune.feel === 'phrase', volume: curve('volume', (a, b, p) => a + (b - a) * p), top: curve('muffle', (a, b, p) => a * (b / a) ** p),
    // bend: the whole chord climbs or sinks, in semitones: 5, or [0, 7], or [0, 7, seconds]. stop: the last part of the shot, in seconds, is dead silent.
    bends: asked.flatMap((m, i) => { if (m.bend == null) return []; const [a, b, time = stop[i] - start[i]] = Array.isArray(m.bend) ? m.bend : [0, m.bend]; return [{ from: start[i], to: stop[i], at: t => a + (b - a) * clamp((t - start[i]) / time) ** 1.6 }]; }), gaps }), never));
}
/** no boom takes out what is below 110 Hz, and no high softens what is above 5,000. */
function sieve(sides, never) {
  for (const o of sides) { if (never.includes('boom')) for (let r = 0; r < 2; r++) { let a = 0; const k = 1 - Math.exp(-2 * Math.PI * 80 / RATE); for (let i = 0; i < o.length; i++) { a += k * (o[i] - a); o[i] -= a; } } if (never.includes('high')) for (let r = 0; r < 2; r++) { let a = 0; const k = 1 - Math.exp(-2 * Math.PI * 7000 / RATE); for (let i = 0; i < o.length; i++) { a += k * (o[i] - a); o[i] = a; } } }
  return sides;
}

/** Two sides of sound as a WAV file. */
export function wav([l, r]) {
  const n = l.length, file = Buffer.alloc(44 + n * 4); file.write('RIFF', 0); file.writeUInt32LE(36 + n * 4, 4); file.write('WAVEfmt ', 8); file.writeUInt32LE(16, 16); file.writeUInt16LE(1, 20); file.writeUInt16LE(2, 22); file.writeUInt32LE(RATE, 24); file.writeUInt32LE(RATE * 4, 28); file.writeUInt16LE(4, 32); file.writeUInt16LE(16, 34); file.write('data', 36); file.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { file.writeInt16LE(Math.round(clamp(l[i], -1, 1) * 32767), 44 + i * 4); file.writeInt16LE(Math.round(clamp(r[i], -1, 1) * 32767), 46 + i * 4); }
  return file;
}
