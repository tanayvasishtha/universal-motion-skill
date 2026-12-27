// Three quiet pieces without drums, 10 seconds.
// Taken apart: one note for each picture, so the tune is only there once you have seen them all. Then only take away. All notes are our own.
import { n, grid, tracks } from '../engine/track.mjs';

const BPM = 120, LONG = 10, S = .125, at = grid(BPM);
// Where the picture changes, in sixteenths: opening, the drop at 12, a chorus at 28, a turn at 44, one quiet line at 52, back at 56, and the name at 64.
const DROP = 12, SPEAK = 52, BACK = 56, NAME = 64;

// D major by way of B minor: warm, grown up, and home on the name. [from, low notes, the chord]
const CHORDS = [[0, [38, 50], [57, 62, 66]], [12, [35, 47], [54, 62, 66]], [28, [31, 43], [55, 59, 66]], [44, [40, 52], [55, 59, 66]], [52, [33, 45], [57, 62, 64]], [56, [33, 45], [55, 61, 64]], [64, [38, 50], [57, 62, 66]]];
const until = i => at((CHORDS[i + 1]?.[0] ?? 80) - CHORDS[i][0]);
// One note for each cut. The tune is only there once you have heard them all.
const TUNE = [[0, 66], [6, 69], [7, 71], [8, 73], [10, 74], [11, 76], [12, 78], [15, 74], [18, 73], [20, 69], [24, 71], [26, 74], [28, 78], [31, 79], [34, 83], [38, 81], [41, 78], [44, 79], [47, 76], [52, 74], [56, 73], [59, 76], [61, 79], [64, 78]];
const SONGS = {
  'one note': { room: 'sky', warm: .45, go({ play }) {
    TUNE.forEach(([k, m]) => play.piano(at(k), n(m), k < 12 ? .13 : .19, k > 5 && k < 11 ? .75 : k === 11 ? .5 : k < NAME ? 1.7 : 3.5, { soft: .4, wet: .55 }));
    CHORDS.forEach(([k, low, v]) => { low.forEach((m, i) => play.piano(at(k), n(m), i ? .15 : .1, 3.6, { soft: .5, wet: .5 })); });
    [57, 62, 66].forEach((m, i) => play.piano(at(NAME) + .02 + i * .015, n(m), .1, 3.5, { soft: .5, wet: .6 })); play.piano(at(70), n(81), .11, 3, { soft: .5, wet: .7 }); play.piano(at(73), n(86), .09, 3, { soft: .5, wet: .7 });
  } },
  // A piano that flows, very softly, and a few strings breathing behind it.
  'still water': { room: 'sky', warm: .55, go({ play }) {
    for (let k = 0; k < NAME; k += 2) { const i = CHORDS.findLastIndex(c => c[0] <= k), [from, low, v] = CHORDS[i], s = (k - from) / 2 % 8, m = [low[1], v[0], v[1], v[2], v[1] + 12, v[2], v[1], v[0]][s]; play.piano(at(k), n(m), s ? .085 : .14, 2.4, { soft: .75, wet: .5 }); }
    CHORDS.forEach(([k, low, v], i) => { const long = until(i) + .5; play.strings(at(k), n(low[1]), .03, long, { bright: 3, rise: .4, wet: .8 }); v.forEach(m => play.strings(at(k), n(m), .017, long, { bright: 2.5, rise: .5, wet: .8 })); });
    [[12, 78], [20, 76], [24, 74], [28, 78], [34, 83], [38, 81], [44, 79], [47, 78], [52, 76], [56, 73], [60, 76], [64, 74]].forEach(([k, m]) => play.piano(at(k), n(m), .17, 3.2, { soft: .4, wet: .6 }));
    play.piano(at(NAME), n(38), .13, 3.6, { soft: .5 }); [57, 62, 66].forEach((m, i) => play.piano(at(NAME) + i * .06, n(m), .1, 3.4, { soft: .6, wet: .6 })); [[70, 81], [73, 86]].forEach(([k, m]) => play.piano(at(k), n(m), .09, 3, { soft: .5, wet: .7 }));
  } },
  // A harp opens each chord like a hand, and one low voice sings under it.
  'harp': { room: 'sky', warm: .9, top: () => 2600, go({ play }) {
    const pick = (k, m, g = .24) => play.string(at(k), n(m), g, 2.8, { soft: 24, wet: .55, pan: (m - 64) / 40 });
    CHORDS.forEach(([k, low, v], i) => [...low, ...v, v[0] + 12, v[1] + 12].forEach((m, j) => k !== NAME && pick(k + j * .5, m, .2 - j * .01)));
    TUNE.filter(([k]) => k >= 6 && k < NAME && !CHORDS.some(c => c[0] === k)).forEach(([k, m]) => pick(k, m, .24));
    [[0, 50, 12], [12, 54, 8], [20, 57, 8], [28, 59, 10], [38, 57, 6], [44, 55, 8], [52, 52, 4], [56, 49, 8], [64, 50, 15]].forEach(([k, m, long]) => play.strings(at(k), n(m), .06, at(long) + .25, { bright: 5, rise: .22, wet: .6 }));
    [38, 50, 57, 62, 66, 69, 74, 78, 81, 86].forEach((m, i) => pick(NAME + i * .55, m, .24 - i * .008));
  } },
};

export default tracks({ seconds: LONG, bpm: BPM, low: n(38), parts: [[0, DROP, .75], [DROP, 28, .9], [28, 44, 1], [44, SPEAK, .95], [SPEAK, BACK, .7], [BACK, NAME, .85], [NAME, 76, 1]].map(([a, b, want]) => [at(a), at(b), want]) }, SONGS);
