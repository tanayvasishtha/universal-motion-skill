// Three elegant club tracks, 120 beats a minute, 10 seconds.
// Taken apart: the even kick of a club, the ending of old church music, where the fifth step pulls home, and the space of an empty office at night. All notes are our own.
import { n, grid, tracks } from '../engine/track.mjs';

const BPM = 120, LONG = 10, S = .125, at = grid(BPM);
// Where the picture changes, in sixteenths: opening, the drop at 12, a chorus at 28, a turn at 44, one quiet line at 52, back at 56, and the name at 64.
const CUTS = [0, 6, 7, 8, 10, 11, 12, 15, 18, 20, 24, 26, 28, 31, 38, 41, 44, 47, 52, 56, 64];
const DROP = 12, SPEAK = 52, BACK = 56, NAME = 64, COUNT = 34;
// D minor, and the oldest ending in music: the fifth pulls home exactly when the name appears.
const CHORDS = [[0, 38, [57, 60, 64, 65]], [28, 34, [57, 60, 62, 65]], [44, 43, [58, 62, 65, 69]], [52, 45, [57, 61, 64, 67]], [64, 38, [57, 60, 64, 65]]];
const chord = k => CHORDS.findLast(c => c[0] <= k), playing = k => (k >= DROP && k < SPEAK) || (k >= BACK && k < NAME);
const each = (from, to, draw) => { for (let k = from; k < to; k++) draw(at(k), k, k - DROP); };

const SONGS = {
  // Grand piano and low strings over a clean club beat.
  'boardroom': { room: 'hall', warm: .15, go({ play, drum }) {
    const TUNE = { 0: 62, 6: 65, 7: 67, 8: 69, 10: 72, 11: 73, 12: 74, 15: 69, 18: 77, 20: 76, 24: 74, 26: 72, 28: 74, 31: 77, 34: 81, 38: 79, 41: 77, 44: 74, 47: 70, 49: 74, 56: 76, 59: 73, 61: 76 };
    for (const [k, m] of Object.entries(TUNE)) { const big = [0, 12, 28, 34, 44, 56].includes(+k), g = +k < DROP ? .13 : big ? .24 : .19; play.piano(at(+k), n(m), g, 2.4, { soft: .22, wet: .45, echo: .12 }); play.piano(at(+k), n(m - 12), g * .7, 2.2, { soft: .3 }); if (big) play.piano(at(+k), n(chord(+k)[1]), .22, 2.6, { soft: .3 }); }
    each(0, SPEAK, (t, k) => { if (k % 2 === 0) { const c = chord(k), m = [c[1] + 12, c[2][0], c[1] + 12, c[2][1]][k / 2 % 4]; play.bow(t, n(m), (k < DROP ? .05 + k * .004 : .1) * (k % 4 ? .8 : 1.1), .22, { bright: 5, pan: k % 4 ? .35 : -.35 }); } });
    each(BACK, NAME, (t, k) => { if (k % 2 === 0) play.bow(t, n([57, 61, 64, 61][k / 2 % 4]), .12, .22, { bright: 6, pan: k % 4 ? .35 : -.35 }); });
    CHORDS.forEach(([k, low, v], i) => { const long = at((CHORDS[i + 1]?.[0] ?? 80) - k) + .15; play.strings(at(k), n(low), .07, long, { bright: 5, rise: .12 }); if (k || i) v.forEach(m => play.strings(at(k), n(m), .02, long, { bright: 4, rise: .25, wet: .6 })); });
    each(DROP, NAME, (t, k, b) => { if (!playing(k)) return; if (b % 4 === 0) drum.kick(t, .62, n(26 + 12)); if (b % 4 === 2) { play.bass(t, n(chord(k)[1]), .22, .2, { bright: 4 }); drum.hat(t, .055, 34); } if (b % 8 === 4) drum.brush(t, .07, .16); drum.shaker(t, b % 2 ? .016 : .024); });
    [57, 61, 64, 69].forEach((m, i) => play.piano(at(SPEAK) + i * .02, n(m), .13, 1.6, { soft: .5, wet: .6 }));
    const t = at(NAME); drum.kick(t, .6, n(38)); play.sub(t, n(38), .22, 1.7, { drive: 1.2 }); [38, 50, 57, 62, 65, 76].forEach((m, i) => play.piano(t + i * .012, n(m), .16, 3.4, { soft: .25, wet: .5 })); [[3, 74], [5, 76], [8, 81]].forEach(([k, m]) => play.piano(t + k * S, n(m), .15, 2.6, { soft: .3, wet: .6, echo: .2 }));
  } },
  // Minimal techno: one dark chord with a long echo, a bass that rolls under it, and air.
  'glass tower': { room: 'hall', warm: 0, go({ play, drum }) {
    const stab = (t, k, g, open = 4) => chord(k)[2].forEach((m, i) => { play.pluck(t, n(m), .075 * g, .42, { open, echo: .42, wet: .35, pan: i * .3 - .45 }); play.keys(t, n(m), .05 * g, .5, { echo: .2 }); });
    CUTS.filter(k => k < NAME && k !== SPEAK).forEach(k => stab(at(k), k, k < DROP ? .75 : k % 4 ? 1.2 : 1.45, k < DROP ? 2 + k * .3 : 8)); stab(at(COUNT), COUNT, 1.5, 11);
    each(0, SPEAK, (t, k) => { if (k < DROP ? k % 2 === 0 : k % 4) { const low = chord(k)[1]; play.bass(t, n(k % 16 === 11 ? low + 12 : low), k < DROP ? .12 : k % 4 === 2 ? .3 : .2, .11, { bright: k < DROP ? 2 : 5 }); } }); each(BACK, NAME, (t, k) => k % 4 && play.bass(t, n(45), k % 4 === 2 ? .3 : .2, .11, { bright: 6 }));
    each(DROP, NAME, (t, k, b) => { if (!playing(k)) return; if (b % 4 === 0) drum.kick(t, .72, n(38)); if (b % 4 === 2) drum.hat(t, .075, 26); drum.hat(t, b % 2 ? .014 : .02, 90); if (b % 16 === 7 || b % 16 === 10) drum.rim(t, .055); if (b % 8 === 4) drum.snap(t, .1); });
    CHORDS.forEach(([k, low, v], i) => { const long = at((CHORDS[i + 1]?.[0] ?? 80) - k) + .2; play.pad(at(k), n(low + 12), .022, long, { bright: 4, rise: .1 }); v.slice(1).forEach(m => play.choir(at(k), n(m), .012, long, { rise: .3, wet: .8 })); });
    [[14, 81], [22, 77], [30, 81], [36, 84], [42, 81], [46, 77], [58, 85], [62, 81]].forEach(([k, m], i) => play.bell(at(k), n(m), .045, 1.6, { echo: .5, pan: i % 2 ? .5 : -.5 }));
    stab(at(SPEAK), SPEAK, .7, 1.2);
    const t = at(NAME); drum.kick(t, .7, n(38)); play.sub(t, n(38), .3, 1.6, { drive: 1.4 }); [50, 57, 60, 64, 65].forEach((m, i) => { play.saws(t, n(m), .024, LONG - t, { open: [2600, 300], rise: .01, wet: .5 }); play.keys(t, n(m), .07, LONG - t, { echo: .2 }); }); [[3, 69], [6, 72], [8, 76]].forEach(([k, m]) => play.bell(t + k * S, n(m), .04, 1.8, { echo: .45 }));
  } },
  // Melodic techno: a fast, soft pattern that opens slowly, and long strings above it.
  'skyline': { room: 'sky', warm: .1, go({ play, drum }) {
    each(0, NAME, (t, k) => { const quiet = k < DROP || (k >= SPEAK && k < BACK), v = chord(k)[2], up = [v[0], v[2], v[3], v[1] + 12, v[3], v[2], v[0] + 12, v[1]][k % 8]; play.pluck(t, n(up), quiet ? .06 : k % 4 ? .085 : .11, .26, { open: quiet ? 1 + k * .1 : 4 + (k - DROP) * .1, echo: .22, pan: k % 2 ? .4 : -.4 }); });
    CHORDS.slice(0, 4).forEach(([k, low, v], i) => { const long = at(CHORDS[i + 1][0] - k) + .25; play.strings(at(k), n(low), .045, long, { bright: 5, rise: .1 }); v.forEach(m => play.strings(at(k), n(m), k ? .026 : .012, long, { bright: 4.5, rise: .2, wet: .7 })); });
    // The lead: one long line, moving only on the big cuts.
    [[12, 8, 74], [20, 8, 77], [28, 6, 81], [34, 10, 79], [44, 8, 77], [56, 4, 76], [60, 4, 73]].forEach(([k, long, m]) => { play.strings(at(k), n(m), .05, at(long) + .12, { bright: 4, rise: .06, wet: .8 }); play.flute(at(k), n(m), .035, at(long), { wet: .7 }); });
    CUTS.filter(k => k >= DROP && k < NAME && k !== SPEAK).forEach(k => play.piano(at(k), n(chord(k)[1] + 24), .13, 1.4, { echo: .25, wet: .5 }));
    each(DROP, NAME, (t, k, b) => { if (!playing(k)) return; if (b % 4 === 0) drum.kick(t, .7, n(38)); else play.bass(t, n(chord(k)[1]), b % 4 === 2 ? .24 : .15, .12, { bright: 4 }); if (b % 4 === 2) drum.hat(t, .06, 28); if (b % 8 === 4) drum.brush(t, .08, .14); drum.shaker(t, .018); });
    const t = at(NAME); drum.kick(t, .65, n(38)); play.sub(t, n(38), .26, 1.7, { drive: 1.2 }); [50, 57, 62, 65, 69].forEach(m => play.strings(t, n(m), .034, LONG - t, { bright: 5, rise: .03, wet: .7 })); [[0, 62], [0, 74], [3, 77], [6, 81], [8, 86]].forEach(([k, m]) => play.piano(t + k * S, n(m), .14, 2.8, { wet: .6, echo: .25 }));
  } },
};

export default tracks({ seconds: LONG, bpm: BPM, low: n(38), parts: [[0, DROP, .55], [DROP, 28, 1], [28, 44, 1.04], [44, SPEAK, 1.04], [SPEAK, BACK, .45], [BACK, NAME, 1.1], [NAME, 76, .95]].map(([a, b, want]) => [at(a), at(b), want]),
  // Heard through a door that opens, then nothing at all for a moment, then the drop.
  top: t => t < at(DROP) ? 700 * 12 ** (t / at(DROP)) : 20000, gaps: [[at(DROP) - .07, at(DROP) - .003]] }, SONGS);
