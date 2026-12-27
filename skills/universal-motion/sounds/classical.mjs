// Three old ideas on a new beat, 120 beats a minute, 10 seconds.
// Taken apart: a theme that comes back dressed differently, a piano that races and lands, and strings that never stop while the top note sinks. Under them, a clean club kick. All notes are our own.
import { n, grid, tracks } from '../engine/track.mjs';

const BPM = 120, LONG = 10, S = .125, at = grid(BPM);
// Where the picture changes, in sixteenths: opening, the drop at 12, a chorus at 28, a turn at 44, one quiet line at 52, back at 56, and the name at 64.
const CUTS = [0, 6, 7, 8, 10, 11, 12, 15, 18, 20, 24, 26, 28, 31, 38, 41, 44, 47, 52, 56, 64];
const DROP = 12, SPEAK = 52, BACK = 56, NAME = 64;
// D minor. The bass walks down a step at a time, leans on a strange chord just before the break, and comes home on the name.
const CHORDS = [[0, 38, [62, 65, 69]], [20, 36, [60, 65, 69]], [28, 34, [62, 65, 70]], [36, 31, [62, 67, 70]], [44, 39, [63, 67, 70]], [48, 33, [61, 64, 69]], [52, 33, [62, 64, 69]], [56, 33, [61, 64, 67]], [60, 33, [61, 67, 70]], [64, 38, [62, 65, 69]]];
const chord = k => CHORDS.findLast(c => c[0] <= k), playing = k => (k >= DROP && k < SPEAK) || (k >= BACK && k < NAME);
const each = (from, to, draw) => { for (let k = from; k < to; k++) draw(at(k), k, k - DROP); };

// The beat under all three: a clean kick, a bass that answers it, a light clap, and air.
const pulse = ({ play, drum }, { kick = .74, clap = .13, bass = .24, hats = 1 } = {}) => each(DROP, NAME, (t, k, b) => { if (!playing(k)) return; const low = chord(k)[1];
  if (b % 4 === 0) { drum.kick(t, kick, n(38)); play.sub(t, n(low < 36 ? low + 12 : low), .16, .3, { drive: 1.6 }); } if (b % 4 === 2) { play.bass(t, n(low < 36 ? low + 12 : low), bass, .2, { bright: 5 }); drum.hat(t, .07 * hats, 28); } if (b % 4 === 3) play.bass(t, n((low < 36 ? low + 12 : low)), bass * .55, .1, { bright: 4 });
  if (b % 8 === 4) { drum.clap(t, clap); drum.snap(t, clap * .8); } drum.shaker(t, (b % 2 ? .016 : .026) * hats); });
const line = (notes, draw) => notes.forEach(([k, m, long = 1, g = 1]) => draw(at(k), n(m), g, at(long)));
const under = (play, g = 1) => CHORDS.forEach(([k, low, v], i) => { const long = at((CHORDS[i + 1]?.[0] ?? 80) - k) + .12; play.strings(at(k), n(low < 36 ? low + 12 : low), .05 * g, long, { bright: 6, rise: .05 }); v.forEach(m => play.strings(at(k), n(m), .016 * g, long, { bright: 4, rise: .1, wet: .6 })); });
const SONGS = {
  // One small theme, and a new way of playing it every few seconds. First plucked, then sung by a violin, then racing, then in octaves on the piano.
  'variations': { room: 'hall', warm: .1, go(desk) { const { play, drum } = desk; pulse(desk); under(play);
    const violin = (t, f, g, long) => { play.strings(t, f, .075 * g, long + .1, { bright: 7, rise: .025, wet: .55 }); play.bow(t, f, .12 * g, .25, { bright: 8, wet: .5 }); }, crisp = (t, f, g) => play.bow(t, f, .13 * g, .16, { bright: 7, wet: .4, pan: .25 }), plucked = (t, f, g) => play.string(t, f, .3 * g, .7, { wet: .45, soft: 14 });
    line([[0, 74], [2, 69], [3, 70], [4, 69], [6, 77], [7, 76], [8, 77], [9, 79], [10, 81], [11, 85]], plucked); line([[0, 50], [4, 57], [8, 53]], plucked);
    // The theme: a leap up, then a turn that steps back down.
    line([[12, 74, 3], [15, 81, 2], [17, 82, 1, .8], [18, 81, 1], [19, 79, 1, .8], [20, 77, 3], [23, 76, .5, .7], [23.5, 77, .5, .7], [24, 79, 2], [26, 81, 1.5], [27.5, 84, .5, .8]], violin);
    each(12, 28, (t, k) => { const v = chord(k)[2]; k % 4 && play.bow(t, n(v[[0, 1, 2, 1][k % 4]]), .06, .13, { bright: 5, pan: -.4 }); });
    // Racing: the same leap and turn in small notes, up to the moment the count lands.
    line([[28, 86], [28.5, 85], [29, 86], [29.5, 82], [30, 77], [30.5, 82], [31, 74], [31.5, 77], [32, 82], [32.5, 86], [33, 89], [33.5, 91]].map(([k, m]) => [k, m, .5, .9]), crisp); violin(at(34), n(94), 1, at(2)); violin(at(34), n(86), .8, at(2));
    line([[36, 91], [36.5, 90], [37, 91], [37.5, 86], [38, 82], [38.5, 86], [39, 79], [39.5, 82], [40, 86], [40.5, 82], [41, 91], [41.5, 89], [42, 87], [42.5, 86], [43, 84], [43.5, 82]].map(([k, m]) => [k, m, .5, .9]), crisp);
    line([[44, 79], [47, 87], [48, 85], [49, 81], [50, 76], [51, 73]], (t, f, g) => [1, .5, .25].forEach((o, i) => play.piano(t, f * o, .2 - i * .04, 1.4, { soft: .15, wet: .4 })));
    violin(at(52), n(74), .9, at(3.8)); line([[56, 73], [57, 76], [58, 79], [58.5, 81], [59, 82], [59.5, 85], [60, 88], [60.5, 85], [61, 82], [61.5, 79], [62, 81], [62.5, 82], [63, 85], [63.5, 88]], (t, f, g) => { crisp(t, f, 1.1); play.piano(t, f / 2, .11, .6, { soft: .2 }); });
    ending(desk); violin(at(64), n(86), 1.1, 1.5); violin(at(64), n(74), .8, 1.7); line([[67, 81], [68, 82], [69, 81], [72, 86]], plucked);
  } },
  // The piano races up and lands on two chords, again and again, each time from a lower step.
  'midnight': { room: 'hall', warm: .05, go(desk) { const { play, drum } = desk; pulse(desk, { kick: .78 }); under(play, .8);
    const key = (t, m, g, long = .7) => play.piano(t, n(m), g, long, { soft: .12, wet: .38 }), slam = (k, g = 1) => [0, 1].forEach(d => { const [, low, v] = chord(k + d); v.forEach(m => key(at(k + d), m + 12, .13 * g * (d ? .85 : 1), .9)); key(at(k + d), v[2] + 24, .12 * g, .9); key(at(k + d), (low < 36 ? low + 12 : low), .2 * g, .9); }), race = (from, to, start = 0) => { const count = Math.round((to - from) * 1.5); for (let i = 0; i < count; i++) { const k = from + i / 1.5, v = chord(k)[2], s = start + i; key(at(k), v[s % 3] - 12 + 12 * Math.floor(s / 3), .1 + .06 * i / count + (i % 3 ? 0 : .025)); } };
    race(0, 6); slam(6, .8); race(8, 11, 1); key(at(11), 73, .14); key(at(11), 85, .14);
    race(12, 18); slam(18); race(20, 26); slam(26); race(28, 34); slam(34, 1.15); race(36, 41); slam(41); race(44, 47); slam(47, .9); race(49, 52, 2);
    [[52, 57], [52.7, 62], [53.4, 64], [54.1, 69], [54.8, 74], [55.4, 76]].forEach(([k, m]) => play.piano(at(k), n(m), .13, 1.6, { soft: .4, wet: .6 }));
    for (let i = 0; i < 16; i++) { const m = [57, 58, 61, 62, 64, 65, 67, 69, 70, 73, 74, 76, 77, 79, 81, 85][i]; key(at(56 + i / 2), m, .13 + i * .004); key(at(56 + i / 2), m + 12, .1); }
    [12, 20, 28, 36, 44, 56, 60].forEach(k => { const low = chord(k)[1]; key(at(k), low < 33 ? low + 12 : low, .24, 1.2); });
    ending(desk); [[67, 77], [68, 81], [70, 86]].forEach(([k, m]) => play.piano(at(k), n(m), .16, 2.4, { soft: .3, wet: .6, echo: .2 }));
  } },
  // A storm of strings. The top note sinks a step at a time while the bows never stop, with a harpsichord glittering inside.
  'storm': { room: 'hall', warm: .1, go(desk) { const { play, drum } = desk; pulse(desk, { clap: .11 }); under(play, 1.2);
    const TOP = [[0, 86], [12, 86], [16, 88], [20, 89], [24, 84], [28, 86], [31, 89], [34, 94], [38, 91], [41, 86], [44, 87], [48, 85], [52, 86], [56, 85], [58, 88], [60, 91], [62, 94], [64, 86]], top = k => TOP.findLast(c => c[0] <= k)[1];
    const storm = (k, g) => { const v = chord(k)[2], m = [top(k), v[2] + 12, v[1] + 12, v[2] + 12][k % 4]; play.bow(at(k), n(m), .14 * g, .15, { bright: 8, pan: .3, wet: .4 }); play.bow(at(k + .5), n(k % 4 ? m : v[1] + 12), .08 * g, .1, { bright: 6, pan: .4 }); play.bow(at(k), n(v[k % 3]), .1 * g, .15, { bright: 6, pan: -.35, wet: .35 }); play.string(at(k), n(m), .1 * g, .3, { soft: 3, pan: -.15, wet: .3 }); };
    for (let k = 0; k < SPEAK; k++) storm(k, k < DROP ? .5 + k * .04 : 1); for (let k = BACK; k < NAME; k++) storm(k, 1.1);
    TOP.filter(c => c[0] < NAME).forEach(([k, m], i) => k !== SPEAK && play.strings(at(k), n(m), k < DROP ? .015 : .04, at(TOP[i + 1][0] - k) + .06, { bright: 6, rise: .03, wet: .6 }));
    CUTS.filter(k => k >= DROP && k < NAME && k !== SPEAK).forEach(k => { const low = chord(k)[1]; play.bow(at(k), n(low < 36 ? low + 12 : low), .22, .3, { bright: 9 }); drum.tom(at(k), .16, n(38)); });
    play.strings(at(SPEAK), n(74), .06, .55, { bright: 6, rise: .1, wet: .8 }); play.strings(at(SPEAK), n(69), .04, .55, { bright: 5, rise: .1, wet: .8 });
    ending(desk); [74, 81, 86].forEach(m => play.strings(at(NAME), n(m), .04, 1.7, { bright: 6, rise: .03, wet: .7 })); [[67, 81], [68, 77], [69, 74], [72, 86]].forEach(([k, m]) => play.string(at(k), n(m), .24, 1.2, { soft: 4, wet: .5 }));
  } },
};
function ending({ play, drum }) { const t = at(NAME); drum.kick(t, .75, n(38)); play.sub(t, n(38), .26, 1.5, { drive: 1.4 }); [38, 50, 57, 62, 65, 69, 74].forEach((m, i) => play.piano(t + i * .006, n(m), .15, 3.2, { soft: .15, wet: .5 })); }

export default tracks({ seconds: LONG, bpm: BPM, low: n(38), parts: [[0, DROP, .55], [DROP, 28, 1], [28, 44, 1.04], [44, SPEAK, 1.04], [SPEAK, BACK, .45], [BACK, NAME, 1.1], [NAME, 76, .95]].map(([a, b, want]) => [at(a), at(b), want]),
  // Heard through a door that opens, then nothing at all for a moment, then the drop.
  top: t => t < at(DROP) ? 700 * 12 ** (t / at(DROP)) : 20000, gaps: [[at(DROP) - .07, at(DROP) - .003]] }, SONGS);
