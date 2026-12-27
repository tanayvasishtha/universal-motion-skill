// Three modern, unhurried tracks, 96 beats a minute, four bars, 10 seconds.
// Taken apart: the slow confidence of a product launch, the lean of a drummer who is in no hurry, and machines that answer each other politely. All notes are our own.
import { n, grid, tracks } from '../engine/track.mjs';

const BPM = 96, LONG = 10, S = .15625, at = grid(BPM, .018);
const DROP = 16, SPEAK = 44, BACK = 48, NAME = 52;
// [from, bass, chord]: hopeful, a little wistful, and wide open on the name.
const CHORDS = [[0, 43, [59, 62, 66, 69]], [16, 35, [57, 62, 66, 73]], [24, 42, [57, 62, 64, 69]], [32, 43, [59, 62, 66, 69]], [40, 40, [55, 59, 62, 66]], [44, 45, [55, 59, 62, 64]], [52, 38, [57, 61, 66, 76]]];
const chord = k => CHORDS.findLast(c => c[0] <= k), until = i => (CHORDS[i + 1]?.[0] ?? 64) * S - CHORDS[i][0] * S, playing = k => (k >= DROP && k < SPEAK) || (k >= BACK && k < NAME), each = (from, to, draw) => { for (let k = from; k < to; k++) draw(at(k), k); };

const SONGS = {
  // Warm chords that breathe, a round bass, a slow easy groove, and a tune of five notes.
  'daylight': { room: 'room', warm: .45, go({ play, drum }) {
    CHORDS.forEach(([k, low, v], i) => { const long = until(i) + .2; v.forEach(m => play.saws(at(k), n(m), .036, long, { open: k < DROP ? [500, 1500] : [1500, 950], rise: .09, wet: .45 })); play.pad(at(k), n(low + 12), .02, long, { bright: 3, rise: .12 }); });
    each(DROP, NAME, (t, k) => { if (!playing(k)) return; const b = k % 16, low = chord(k)[1]; if ([0, 7, 10].includes(b)) { drum.kick(t, b ? .2 : .3, n(38)); play.sub(t, n(low), .19, b === 7 ? .4 : .75, { drive: 1.1 }); } if (b % 8 === 4) { drum.snap(t, .13); drum.clap(t, .05); } if (b % 4 === 2) drum.brush(t, .035, .12); if (b % 2) drum.shaker(t, .014);
      if ([3, 6, 11, 14].includes(b)) chord(k)[2].forEach((m, i) => play.keys(t, n(m), .065, .34, { echo: .22 })); });
    play.sub(at(0), n(43), .14, 2.2, { drive: 1 }); play.sub(at(SPEAK), n(45), .13, .6, { drive: 1 });
    [[2, 74], [6, 76], [10, 78], [18, 74], [20, 76], [22, 78], [27, 73], [30, 69], [34, 74], [36, 76], [38, 81], [43, 78], [46, 76], [49, 74], [52, 78], [55, 76], [58, 74]].forEach(([k, m]) => { play.keys(at(k), n(m), .17, 1.2, { echo: .28, wet: .35 }); play.pluck(at(k), n(m), .07, .5, { open: 2.2, echo: .2 }); });
    const t = at(NAME); drum.kick(t, .3, n(38)); play.sub(t, n(38), .2, 1.6, { drive: 1.1 }); [62, 69, 73].forEach(m => play.keys(t, n(m), .1, 1.8));
  } },
  // Machines being polite: a low pulse, small round blips that answer each other, soft clicks, then everything opens.
  'signal': { room: 'room', warm: .45, go({ play, drum, effect }) {
    each(0, NAME, (t, k) => { if (k >= SPEAK && k < BACK) return; const low = chord(k)[1], g = k < DROP ? .5 + k * .025 : 1; if (k % 2 === 0) play.bass(t, n(low < 38 ? low + 12 : low), .17 * g * (k % 4 ? .75 : 1), .16, { bright: 3 + Math.min(3, k / 12) }); });
    const blip = (k, m, g = 1) => { play.keys(at(k), n(m), .19 * g, .3, { echo: .4, wet: .25 }); play.triangle(at(k), n(m), .05 * g, .09); };
    [[4, 66], [7, 69], [12, 66], [15, 74], [18, 69], [21, 66], [23, 74], [26, 69], [29, 76], [34, 66], [35, 69], [37, 74], [39, 78], [42, 74], [49, 71], [50, 74], [51, 76]].forEach(([k, m]) => blip(k, m));
    each(DROP, NAME, (t, k) => { if (!playing(k)) return; const b = k % 16; if (b % 8 === 0 || b === 11) drum.kick(t, b === 11 ? .2 : .32, n(38)); if (b % 8 === 4) { drum.wood(t, .06, 420); drum.snap(t, .09); } if ([2, 6, 7, 10, 14].includes(b)) effect.notch(t, .07); if (b % 4 === 2) drum.hat(t, .018, 50); });
    CHORDS.forEach(([k, low, v], i) => v.forEach(m => play.saws(at(k), n(m), k === NAME ? .045 : k ? .022 : .015, until(i) + .15, { open: k === NAME ? [700, 2200] : [600, 1200], rise: k === NAME ? .12 : .3, wet: .5 })));
    const t = at(NAME); drum.kick(t, .32, n(38)); play.sub(t, n(38), .2, 1.7, { drive: 1.1 }); [[52, 74], [55, 78], [57, 81]].forEach(([k, m]) => blip(k, m, 1.1));
  } },
  // Almost nothing: slow light, a heartbeat, and a few piano notes with air around them.
  'first light': { room: 'sky', warm: .45, go({ play, drum }) {
    CHORDS.forEach(([k, low, v], i) => { const long = until(i) + .55; v.forEach((m, j) => { play.saws(at(k), n(m), .024, long, { open: [600, k === NAME ? 2000 : 1500], rise: k ? .3 : .06, wet: .7 }); play.choir(at(k), n(m), .012, long, { rise: k ? .4 : .08, wet: .8 }); }); play.pad(at(k), n(low), .05, long, { bright: 4, rise: .2 }); });
    for (let k = 16; k < SPEAK; k += 8) { drum.kick(at(k), .24, n(38)); play.sub(at(k), n(chord(k)[1]), .16, 1, { drive: 1 }); drum.kick(at(k + 3), .12, n(38)); }
    [[0, 74], [5, 78], [10, 76], [16, 74], [22, 69], [26, 76], [32, 78], [38, 81], [42, 78], [46, 76], [52, 74], [55, 78], [58, 86]].forEach(([k, m]) => play.piano(at(k), n(m), .2, 2.8, { soft: .6, wet: .6, echo: .2 }));
    const t = at(NAME); drum.kick(t, .25, n(38)); play.sub(t, n(38), .18, 1.7, { drive: 1 }); [50, 57, 62].forEach((m, i) => play.piano(t + i * .02, n(m), .12, 3, { soft: .6 }));
  } },
};

export default tracks({ seconds: LONG, bpm: BPM, low: n(38), parts: [[0, DROP, .75], [DROP, 32, 1], [32, SPEAK, 1.04], [SPEAK, BACK, .7], [BACK, NAME, .95], [NAME, 60, 1]].map(([a, b, want]) => [at(a), at(b), want]) }, SONGS);
