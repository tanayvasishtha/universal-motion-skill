// Every instrument, effect and room, made from arithmetic. sound.mjs decides what plays when.
import { handsFrom, letGo, newTouch } from './hands.mjs';
export { handsFrom };
export const RATE = 48000, TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const value = (x, s) => typeof x === 'function' ? x(s) : x;

/** Rooms: how big, how many seconds a clap takes to die away, and how much of it is heard. */
const ROOMS = { dry: [.35, .3, .3], room: [.6, .7, .6], hall: [1.1, 2, .8], sky: [1.7, 4.2, .95] };
export const rooms = Object.keys(ROOMS);

/** The parts of a mechanical keyboard that ring, as [Hz, loudness, how fast it dies]: the case, the plate and the caps. They are fixed, so every key belongs to the same board. */
const BOARD = (() => { let n = 21; const at = (a, b) => a + (b - a) * ((n = n * 16807 % 2147483647) / 2147483647), part = (lo, hi, many, slow, fast) => Array.from({ length: many }, () => { const p = at(0, 1); return [lo * (hi / lo) ** p, at(.35, 1), slow + (fast - slow) * p]; }); for (let k = 0; k < 9; k++) at(0, 1); return { case: part(230, 560, 12, 66, 95), plate: part(520, 1900, 26, 105, 190), caps: part(1900, 5200, 30, 260, 560) }; })();

/**
 * What things are made of. A knock has an edge (the first thousandth of a second), a body (the parts that ring) and a way of dying. from and to are the lowest and highest part that rings, in Hz, slow and fast how quickly those two die,
 * edge the pitch of the first contact and grit how much of it there is. High parts always die first, as they do in the world, and nothing rings long enough to be a note.
 */
const MATTER = (() => { let n = 77; const next = () => (n = n * 16807 % 2147483647) / 2147483647; for (let k = 0; k < 9; k++) next(); const make = (from, to, many, slow, fast, edge, grit, tilt) => ({ edge, grit, parts: Array.from({ length: many }, (_, k) => { const p = (k + .15 + .7 * next()) / many; return [from * (to / from) ** p, (.45 + .55 * next()) * (1 - p) ** (tilt * .7), slow * (fast / slow) ** p]; }) });
  return { wood: make(210, 2700, 18, 46, 300, 1900, .10, .7), stone: make(430, 3900, 22, 95, 330, 3000, .13, .45), card: make(260, 3400, 34, 170, 420, 2300, .34, .5), leather: make(150, 1050, 20, 62, 210, 800, .20, .8), metal: make(340, 4300, 26, 58, 210, 3400, .09, .55), glass: make(620, 3300, 14, 70, 190, 3600, .05, .5) }; })();
export const matter = Object.keys(MATTER);

/**
 * Real things, recorded: 173 takes of 31 things in real.ogg, all of them CC0 or public domain (sounds/real.md says from whom). real.json has the takes of each as [first sample, length, where the hit is, 1 if it is a heavy one, the note it rings at in Hz or 0, its tones as Hz and width, its closest relative or -1].
 * Who opens the files is not decided here. sound.mjs does it in Node. A page can do it too: realFrom(() => ({ samples, takes })).
 */
/** Movements, not touches: they are played as they were recorded. */
const MOVING = ['shuffle', 'rattle'];
export const REAL = ['cards', 'pages', 'book', 'blocks', 'dice', 'chips', 'leather', 'cloth', 'steps', 'lock', 'tools', 'toggle', 'doors', 'cup', 'drops', 'ratchet', 'coins', 'keyring', 'glasses', 'pebbles', 'drawer', 'buckle', 'watch', 'packet', 'catch', 'hammer', 'hinge', 'shuffle', 'rattle', 'crate', 'twig'];
let shelf = null, open = () => { throw new Error('The recordings are not loaded. Call realFrom first.'); }, openOwn = open;
export const realFrom = (all, own) => { shelf = null; open = all; if (own) openOwn = own; };

/** A studio with everything set up. room is one of the rooms, beat is in seconds, and low is the note that kicks and hits are tuned to. key gets a pitch and gives the nearest one that fits: real things that ring are tuned to it, so wood and glass belong to the same film. */
export function studio(length, { room = 'hall', beat = .5, low = 48, key = null, fresh = true } = {}) {
  const size = Math.ceil(length * RATE), bus = () => [new Float32Array(size), new Float32Array(size)];
  const music = bus(), drums = bus(), effects = bus(), hall = bus(), far = bus(), repeat = bus(), kicks = [];
  let band = music, kit = drums;
  let seed = 1; const noise = () => (seed = seed * 16807 % 2147483647) / 1073741823.5 - 1, luck = () => (noise() + 1) / 2;

  /** Writes one voice. wave gets the seconds since it began. pan runs from -1 to 1 and may move. wet goes to the room, echo to the repeats. */
  const voice = (to, t, time, wave, { gain = 1, pan = 0, wet = 0, echo = 0 } = {}) => {
    const from = Math.round(t * RATE), n = Math.round(time * RATE), send = to === effects ? far : hall;
    let left = 0, right = 0; const moves = typeof pan === 'function', turn = s => { const p = (clamp(moves ? pan(s) : pan, -1, 1) + 1) * Math.PI / 4; left = gain * Math.cos(p) * 1.414; right = gain * Math.sin(p) * 1.414; }; turn(0);
    for (let i = Math.max(0, -from); i < n && from + i < size; i++) {
      const s = i / RATE; if (moves && i % 16 === 0) turn(s);
      const v = i > n - 240 ? wave(s, i) * (n - i) / 240 : wave(s, i), l = v * left, r = v * right, k = from + i;
      to[0][k] += l; to[1][k] += r; if (wet) { send[0][k] += l * wet; send[1][k] += r * wet; } if (echo) { repeat[0][k] += l * echo; repeat[1][k] += r * echo; }
    }
  };
  /** A filter that can move. kind: 0 low, 1 band, 2 high. Smaller narrow rings more. */
  const filter = (hz, kind = 1, narrow = .7) => { let a = 0, b = 0, f = 0, n = 0; return (x, s) => { if (n++ % 8 === 0) f = 2 * Math.sin(Math.PI * Math.min(value(hz, s), 7500) / RATE); const high = x - a - narrow * b; b += f * high; a += f * b; return kind ? kind === 1 ? b : high : a; }; };
  const air = (hz, kind, narrow) => { const f = filter(hz, kind, narrow); return s => f(noise(), s); };
  /** A gentle filter for tones: it only takes the top off. */
  const dull = hz => { let a = 0, b = 0, k = 1, n = 0; return (x, s) => { if (n++ % 16 === 0) k = 1 - Math.exp(-TAU * value(hz, s) / RATE); a += k * (x - a); b += k * (a - b); return b; }; };
  /** A sawtooth with its corners rounded, so high notes stay clean. */
  const saw = f => { let p = luck(); return (k = 1) => { const d = f * k / RATE; p += d; if (p >= 1) p--; const x = p < d ? p / d : p > 1 - d ? (p - 1) / d : 0; return 2 * p - 1 - (p < d ? 2 * x - x * x - 1 : p > 1 - d ? x * x + 2 * x + 1 : 0); }; };
  /** Plays one recorded take, so that its hit is on t. A softer touch is also duller, as it is in the world, and so is one that is far away. size 1 is heavy and slow, 0 is small and quick. long cuts it short, in seconds. */
  const tape = (x, [from, count, hit, , rings = 0], t, g, { size: big = .4, far: away = 0, pitch = 1, pan = 0, long = 9, tuned = true, clean = false, lead = clean ? .012 : 9 } = {}) => {
    // lead: how many seconds of it may be heard before its hit. A shuffle or a rattle grows for up to a second and lands on t. clean leaves out all of it, so a thing that creaks before it lands starts right at the landing.
    const skip = Math.max(0, hit - Math.round(lead * RATE)), grow = skip && lead > .05 ? lead * .6 : 0; from += skip; count -= skip; hit -= skip;
    const free = pitch * 2 ** ((.4 - big) * .3) * (1 + noise() * .025), speed = rings && key && tuned ? key(rings * free) / rings : free, time = Math.min(count / RATE / speed, long + hit / RATE / speed), top = dull(15000 * (.3 + .7 * Math.min(1, g)) * (1 - .8 * clamp(away))), at = i => i < count && i >= 0 ? x[from + i] : 0;
    voice(effects, t - hit / RATE / speed, time, s => { const p = s * RATE * speed, i = Math.floor(p), k = p - i, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); return top(b + .5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a))), s) * Math.min(1, (time - s) / .012) * (grow ? Math.min(1, s / grow) : 1); }, { gain: .62 * g * (1 - .5 * away), pan, wet: .05 + .4 * away });
  };
  /** A thing with several takes. The last one is never played twice, and a heavy touch gets a heavy take. */
  // Every touch is a new one: hands.mjs strikes the same thing somewhere else, and a hard touch is also a sharper one. A shuffle, a rattle, a take somebody asked for, and fresh: false stay as they were recorded.
  let hand = 40503; const cut = ([a, n, hit, , , tones]) => ({ x: shelf.samples.subarray(a, a + n), hit, tones }), anew = (all, v, g, { hard, pitch = 1 }) => { hand = Math.imul(hand, 48271) + 11 >>> 0; const kin = all[v[6]], m = newTouch(cut(v), kin && hand % 5 > 2 ? cut(kin) : null, hand, { move: 6, hard: clamp((hard ?? .5) * .5 + .12 + .26 * Math.min(1.2, g), .2, .8) }); return m && [m.x, [0, m.x.length, m.land, v[3], v[4]]]; };
  const lately = {}, thing = name => (t, g, _, { take, fresh: mine = fresh, ...more } = {}) => { shelf ??= open(); const all = shelf.takes[name], heavy = all.filter(v => v[3]), light = all.filter(v => !v[3]), some = (more.size ?? .4) > .6 ? heavy.length ? heavy : light : light.length ? light : heavy, free = some.length > 1 ? some.filter(v => v !== lately[name]) : some; const v = lately[name] = take == null ? free[Math.floor(luck() * free.length) % free.length] : all[take % all.length], m = mine && take == null && !MOVING.includes(name) ? anew(all, v, g, more) : null; tape(m ? m[0] : shelf.samples, m ? m[1] : v, t, g, more); };
  const env = (s, rise, fall) => Math.min(1, s / rise) * Math.exp(-s * fall);
  const held = (s, time, rise, fall = .4) => Math.sin(Math.PI / 2 * Math.min(1, s / rise)) ** 2 * Math.min(1, (time - s) / Math.min(fall, time / 3));
  const player = () => { const speed = 4.7 + luck() * 1.3, from = luck() * TAU; return (s, deep) => 1 + deep * Math.min(1, s / .7) * Math.sin(TAU * speed * s + from); };

  // Tuned instruments: when, which note in Hz, how loud, how long, and what else.
  const play = {
    mallet: (t, f, gain = .22, time = .9, { wet = .3, echo = 0, pan = noise() * .3 } = {}) => voice(band, t, time, s => env(s, .003, 5) * (Math.sin(TAU * f * s) + .3 * Math.sin(TAU * f * 3.93 * s) * Math.exp(-22 * s) + .1 * Math.sin(TAU * f * 9.2 * s) * Math.exp(-60 * s)), { gain, wet, echo, pan }),
    // A plucked string: a burst of noise going round a short loop that dulls it. soft is the finger: 2 is a steel pick, 22 the side of a thumb. The last step tunes the part of a sample a loop cannot hold.
    string: (t, f, gain = .3, time = 1.6, { pan = 0, wet = .2, echo = 0, soft = 22 } = {}) => { const n = Math.floor(RATE / f - .6), part = RATE / f - .5 - n, tune = (1 - part) / (1 + part), loop = Float32Array.from({ length: n }, noise), keep = .5 ** (1 / (f * .42)); for (let r = 0; r < soft; r++) for (let i = n - 1; i > 0; i--) loop[i] = (loop[i] + loop[i - 1]) / 2; const even = .35 / (Math.sqrt(loop.reduce((a, v) => a + v * v, 0) / n) || 1); for (let i = 0; i < n; i++) loop[i] *= even; let last = 0, was = 0, tuned = 0; voice(band, t, time, (s, i) => { const k = i % n, v = loop[k], d = keep * (v + last) / 2; tuned = tune * d + was - tune * tuned; was = d; last = v; loop[k] = tuned; return v * Math.min(1, (time - s) / .2); }, { gain: gain * 1.6, pan, wet, echo }); },
    keys: (t, f, gain = .16, time = 1.8, { wet = .25, echo = 0 } = {}) => voice(band, t, time, s => { const sway = f * .0004 * Math.sin(TAU * 5 * s); return env(s, .005, 2.2) * (Math.sin(TAU * f * s + sway + 1.5 * Math.exp(-7 * s) * Math.sin(TAU * f * s)) + .12 * Math.sin(TAU * f * 14 * s) * Math.exp(-30 * s)) * Math.min(1, (time - s) / .15); }, { gain, wet, echo, pan: s => .35 * Math.sin(TAU * 1.1 * (t + s)) }),
    // soft goes from 0, a concert piano, to 1, felt between the hammer and the string.
    piano: (t, f, gain = .2, time = 2.6, { soft = .3, wet = .4, echo = 0 } = {}) => { const knock = air(f * 1.5 + 200, 0, 1); voice(band, t, time, s => { let v = 0; for (let h = 1; h < 9 && f * h < 9000; h++) v += Math.sin(TAU * f * h * Math.sqrt(1 + .0004 * h * h) * s) * Math.exp(-s * (.9 + h * (.55 + soft * .5))) * (.85 + .15 * Math.cos(TAU * .31 * h * s)) / h ** (1.2 + soft * 1.1); return (v * Math.min(1, s / (.003 + soft * .008)) + knock(s) * (.25 + soft * .3) * Math.exp(-s * 55)) * Math.min(1, (time - s) / .3); }, { gain, wet, echo, pan: clamp(Math.log2(f / 330) * .28, -.6, .6) }); },
    bell: (t, f, gain = .1, time = 2.4, { pan = 0, wet = .6, echo = 0 } = {}) => voice(band, t, time, s => Math.min(1, s / .003) * (Math.sin(TAU * f * s) * Math.exp(-2.4 * s) + .5 * Math.sin(TAU * f * 2.76 * s) * Math.exp(-5 * s) + .25 * Math.sin(TAU * f * 5.4 * s) * Math.exp(-9 * s)), { gain, wet, pan, echo }),
    // A music box: a steel tooth and the little tap that lets it go.
    box: (t, f, gain = .13, time = 1.6, { pan = noise() * .3, wet = .35, echo = 0 } = {}) => { const tap = air(2600, 1, .6); voice(band, t, time, s => Math.min(1, s / .001) * (Math.sin(TAU * f * s) * Math.exp(-3.2 * s) + .35 * Math.sin(TAU * f * 2 * s) * Math.exp(-5 * s) + .09 * Math.sin(TAU * f * 6.27 * s) * Math.exp(-24 * s)) + tap(s) * .15 * Math.exp(-s * 260), { gain, pan, wet, echo }); },
    vibes: (t, f, gain = .14, time = 2.4, { wet = .35, echo = 0, pan = .2 } = {}) => voice(band, t, time, s => env(s, .003, 1.5) * (1 - .35 * (.5 + .5 * Math.sin(TAU * 5.2 * s))) * (Math.sin(TAU * f * s) + .22 * Math.sin(TAU * f * 4 * s) * Math.exp(-5 * s) + .08 * Math.sin(TAU * f * 10.2 * s) * Math.exp(-28 * s)) * Math.min(1, (time - s) / .2), { gain, wet, echo, pan }),
    flute: (t, f, gain = .11, time = .8, { wet = .45, echo = 0, pan = 0 } = {}) => { const breath = air(f * 2, 1, .35), sway = player(); let a = 0; voice(band, t, time, s => { a += TAU * f * sway(s, .006) * (1 - .012 * Math.exp(-s * 28)) / RATE; return (Math.sin(a) + .24 * Math.sin(2 * a) + .07 * Math.sin(3 * a) + breath(s) * (.09 + .3 * Math.exp(-s * 30))) * held(s, time, .05, .12); }, { gain, wet, echo, pan }); },
    // A bright synth note whose filter snaps shut.
    pluck: (t, f, gain = .13, time = .4, { open = 9, wet = .2, echo = .3, pan = 0 } = {}) => { const a = saw(f * .9985), b = saw(f * 1.0015), low = dull(s => Math.min(11000, f * (1 + open * Math.exp(-11 * s)))); voice(band, t, time, s => low(a() + b(), s) * env(s, .002, 4.5) * Math.min(1, (time - s) / .05), { gain, wet, echo, pan }); },
    pulse: (t, f, gain = .1, time = .15, { width = .5, pan = 0, slide = 0, echo = 0, wet = .06 } = {}) => voice(band, t, time, s => { let v = 0; const w = f * s + slide * s * s; for (let h = 1; h < 24 && f * h < 11000; h++) v += Math.sin(Math.PI * h * width) * Math.cos(TAU * h * w) / h; return v * Math.min(1, s / .002) * Math.min(1, (time - s) / .01) * (1 - .5 * s / time); }, { gain, pan, wet, echo }),
    // Bows on strings, short. Many of these in a row push a film forward.
    bow: (t, f, gain = .12, time = .2, { bright = 6, wet = .35, pan = 0 } = {}) => { const all = [-.003, .0012, .0027].map(d => saw(f * (1 + d))), low = dull(Math.min(9000, 300 + f * bright)), grit = air(2600, 1, .8); voice(band, t, time, s => (low(all[0]() + all[1]() + all[2](), s) * .5 + grit(s) * .06 * Math.exp(-s * 40)) * Math.min(1, s / .012) * Math.exp(-s * 5) * Math.min(1, (time - s) / .06), { gain, wet, pan }); },
    // Held notes. bright is how many overtones they keep.
    pad: (t, f, gain = .06, time = 2, { bright = 6, rise = .25, wet = .5 } = {}) => [-1, 1].forEach(side => voice(band, t, time, s => { const w = f * (1 + side * .0035) * s; let v = 0; for (let h = 1; h <= bright && f * h < 8000; h++) v += Math.sin(TAU * w * h + h * side) / h ** 1.2; return v * Math.min(1, s / rise) * Math.min(1, (time - s) / Math.min(.35, time / 3)); }, { gain, pan: side * .7, wet })),
    // A string section: six players, none of them quite together.
    strings: (t, f, gain = .06, time = 2, { bright = 5, rise = .4, wet = .5 } = {}) => [-1, 1].forEach(side => { const all = [.0011, -.0023, .0038].map(d => [saw(f * (1 + side * d)), player()]), low = dull(Math.min(9000, 350 + f * bright)); voice(band, t, time, s => { let v = 0; for (const [o, sway] of all) v += o(sway(s, .0035)); return low(v, s) * .5 * held(s, time, rise); }, { gain, pan: side * .65, wet }); }),
    // A wide wall of saws. open moves the filter from one brightness to another while it plays.
    saws: (t, f, gain = .05, time = 2, { open = [900, 900], rise = .03, wet = .35, echo = 0 } = {}) => [-1, 1].forEach(side => { const all = [.001, -.0042, .0068, -.0095].map(d => saw(f * (1 + side * d))), low = dull(s => open[0] * (open[1] / open[0]) ** (s / time)); voice(band, t, time, s => { let v = 0; for (const o of all) v += o(); return low(v, s) * .4 * Math.min(1, s / rise) * Math.min(1, (time - s) / .06); }, { gain, pan: side * .8, wet, echo }); }),
    // Voices. vowel is 'oo' or 'ah'.
    choir: (t, f, gain = .07, time = 2, { vowel = 'oo', rise = .6, wet = .7 } = {}) => [-1, 1].forEach(side => { const all = [.0016, -.0034].map(d => [saw(f * (1 + side * d)), player()]), mouth = (vowel === 'ah' ? [[720, 1, .14], [1180, .55, .1], [2700, .2, .08]] : [[340, 1, .2], [780, .4, .12], [2500, .06, .08]]).map(([hz, k, n]) => [filter(hz, 1, n), k * n * 2.2]), body = dull(f * 2); voice(band, t, time, s => { let v = noise() * .05; for (const [o, sway] of all) v += o(sway(s, .006)); let x = body(v, s) * .5; for (const [m, k] of mouth) x += m(v, s) * k; return x * held(s, time, rise, .5); }, { gain, pan: side * .55, wet }); }),
    // Brass: the louder it gets, the brighter it gets.
    brass: (t, f, gain = .1, time = 1.2, { rise = .18, wet = .45, pan = 0 } = {}) => { const all = [-.0022, .0004, .0025].map(d => saw(f * (1 + d))), sway = player(), low = dull(s => f * (1.2 + 7 * held(s, time, rise, .5) ** 2)); voice(band, t, time, s => { const k = sway(s, .002); return low(all[0](k) + all[1](k) + all[2](k), s) * .5 * held(s, time, rise, .35); }, { gain, wet, pan }); },
    bass: (t, f, gain = .3, time = .3, { bright = 5, wet = 0 } = {}) => voice(band, t, time, s => { let v = 0; for (let h = 1; h <= bright; h++) v += Math.sin(TAU * f * h * s) / h ** (1.1 + 2.5 * s); return v * Math.min(1, s / .005) * Math.min(1, (time - s) / .03) * Math.exp(-1.2 * s); }, { gain, wet }),
    // A deep bass that starts with a drop. It is pushed a little, so small speakers can hear it too. to is where it slides.
    sub: (t, f, gain = .4, time = .8, { to = f, drive = 2.2 } = {}) => { let a = 0; voice(band, t, time, s => { a += TAU * (f + (to - f) * clamp((s / time - .55) * 3) + f * 1.4 * Math.exp(-34 * s)) / RATE; return Math.tanh(drive * Math.sin(a)) * Math.min(1, s / .003) * Math.exp(-1.6 * s) * Math.min(1, (time - s) / .05); }, { gain }); },
    // A double bass, plucked.
    upright: (t, f, gain = .34, time = .7, { wet = .1 } = {}) => { const finger = air(700, 1, .7); voice(band, t, time, s => (Math.sin(TAU * f * s) * Math.exp(-2 * s) + .55 * Math.sin(TAU * f * 2 * s) * Math.exp(-3.4 * s) + .3 * Math.sin(TAU * f * 3 * s) * Math.exp(-6 * s) + .14 * Math.sin(TAU * f * 5 * s) * Math.exp(-11 * s) + finger(s) * .3 * Math.exp(-s * 60)) * Math.min(1, s / .006) * Math.min(1, (time - s) / .06), { gain, wet }); },
    triangle: (t, f, gain = .3, time = .2) => voice(band, t, time, s => (Math.asin(Math.sin(TAU * f * s)) * .637) * Math.min(1, s / .003) * Math.min(1, (time - s) / .01), { gain }),
  };

  // Drums: when, and how loud.
  const drum = {
    kick: (t, gain = .8, f = low) => { let a = 0; const tap = air(3000, 1, .9); kicks.push([t, gain]); voice(kit, t, .42, s => { a += TAU * (f + 120 * Math.exp(-32 * s) + 260 * Math.exp(-150 * s)) / RATE; return Math.tanh(1.4 * Math.sin(a)) * env(s, .001, 8) + tap(s) * .12 * Math.exp(-s * 280); }, { gain: gain * .9 }); },
    snare: (t, gain = .35) => { const n = air(2400, 1, .9), top = air(5200, 2, 1); voice(kit, t, .3, s => n(s) * env(s, .001, 17) * 1.1 + top(s) * .25 * env(s, .001, 24) + .5 * Math.sin(TAU * 185 * s) * env(s, .001, 26), { gain, wet: .16 }); },
    // A kick that is also the bass: it falls a long way, growls, and pushes everything else out of its way.
    slam: (t, gain = .8, f = low, time = .36) => { let a = 0; const tap = air(2400, 1, .8); kicks.push([t, gain * 1.2, .82, time]); voice(kit, t, time, s => { a += TAU * f * (1 + 2.6 * Math.exp(-13 * s) + 5 * Math.exp(-90 * s)) / RATE; const x = Math.sin(a) + .25 * Math.sin(2 * a + .4); return Math.tanh(3.2 * x) * .8 * Math.min(1, s / .001) * Math.min(1, (time - s) / .09) * Math.exp(-s * 1.6) + tap(s) * .3 * Math.exp(-s * 160); }, { gain }); },
    clap: (t, gain = .3) => { const n = air(1500, 1, .6); voice(kit, t, .3, s => n(s) * (s < .03 ? Math.exp(-(s % .011) * 260) : Math.exp(-(s - .03) * 17)), { gain: gain * 1.5, wet: .25 }); },
    snap: (t, gain = .25) => { const n = air(2300, 1, .28); voice(kit, t, .2, s => n(s) * (s < .012 ? .4 * Math.exp(-s * 300) : Math.exp(-(s - .012) * 46)), { gain, wet: .4, pan: -.15 }); },
    hat: (t, gain = .1, fall = 60) => { const n = air(7400, 2, 1); voice(kit, t, 6 / fall, s => n(s) * env(s, .001, fall), { gain, pan: .25 }); },
    shaker: (t, gain = .08) => { const n = air(5600, 1, .8); voice(kit, t, .13, s => n(s) * Math.sin(Math.PI * clamp(s / .12)) ** 2, { gain, pan: -.3 }); },
    // A wire brush drawn over a snare drum.
    brush: (t, gain = .12, time = .3) => { const n = air(s => 2600 + 1200 * Math.sin(Math.PI * s / time), 1, 1); voice(kit, t, time, s => n(s) * Math.sin(Math.PI * clamp(s / time)) ** 1.5, { gain, wet: .15, pan: s => .4 * Math.sin(Math.PI * s / time) - .2 }); },
    rim: (t, gain = .2) => voice(kit, t, .06, s => (Math.sin(TAU * 1650 * s) + .7 * Math.sin(TAU * 2480 * s)) * Math.exp(-s * 95), { gain, wet: .3, pan: .3 }),
    wood: (t, gain = .2, f = 780) => voice(kit, t, .12, s => (Math.sin(TAU * f * s) + .4 * Math.sin(TAU * f * 2.57 * s)) * Math.min(1, s / .001) * Math.exp(-s * 48), { gain, wet: .25, pan: .35 }),
    tom: (t, gain = .5, f = low * 2) => { let a = 0; const n = air(900, 0, 1); voice(kit, t, .5, s => { a += TAU * f * (1 + .5 * Math.exp(-20 * s)) / RATE; return Math.sin(a) * env(s, .002, 8) + n(s) * .5 * env(s, .001, 38); }, { gain, wet: .3 }); },
    // A drum as big as a door, in a hall.
    taiko: (t, gain = .7) => { let a = 0; const n = air(s => 1400 * Math.exp(-14 * s) + 160, 0, 1); kicks.push([t, gain * .7]); voice(kit, t, .9, s => { a += TAU * low * (1.15 + .7 * Math.exp(-16 * s)) / RATE; return Math.tanh(1.5 * Math.sin(a)) * env(s, .002, 4.6) + 1.2 * n(s) * env(s, .001, 15); }, { gain: gain * .85, wet: .5 }); },
    stomp: (t, gain = .7) => { const n = air(240, 0, .9); let a = 0; kicks.push([t, gain * .6]); voice(kit, t, .4, s => { a += TAU * (62 + 40 * Math.exp(-30 * s)) / RATE; return .8 * Math.sin(a) * env(s, .003, 11) + n(s) * env(s, .001, 22); }, { gain, wet: .15 }); },
    crash: (t, gain = .12, time = 1.8) => [-.6, .6].forEach(pan => { const n = air(6200, 2, 1), m = air(3400, 1, .5); voice(kit, t, time, s => (n(s) + m(s) * .35) * env(s, .003, 2.6) * Math.min(1, (time - s) / .3), { gain, pan, wet: .3 }); }),
  };

  // Effects. Each gets the moment it should land, how loud, how long the shot still has, and f: notes that fit the music at that moment.
  const effect = {
    whoosh: (t, g) => { const n = air(s => 350 + 3200 * Math.exp(-(((s - .32) / .13) ** 2)), 1, .5), body = air(s => 160 + 500 * Math.exp(-(((s - .32) / .15) ** 2)), 0, .9); voice(effects, t - .32, .75, s => (n(s) + body(s) * .7) * Math.exp(-(((s - .32) / .14) ** 2)), { gain: .42 * g, pan: s => clamp((s - .32) * 4, -1, 1) * .8, wet: .2 }); },
    rise: (t, g) => { const n = air(s => 300 + 4200 * (s / 1.4) ** 3, 1, .5); voice(effects, t - 1.4, 1.4, s => n(s) * (s / 1.4) ** 3, { gain: .4 * g, wet: .3 }); },
    // The chord played backwards: it grows out of nothing and stops dead on the moment.
    swell: (t, g, _, { f, time = 1.6 }) => { f.forEach((hz, i) => voice(effects, t - time, time, s => { let v = 0; for (let h = 1; h < 7 && hz * h < 7000; h++) v += Math.sin(TAU * hz * h * s + i) * Math.exp((s - time) * (1 + h * 1.1)) / h; return v * Math.min(1, s / .2); }, { gain: .11 * g, wet: .35, pan: (i % 3 - 1) * .6 })); },
    // Drums that run faster and faster into the moment.
    roll: (t, g, _, { time = .7, hits = 6 }) => aside(() => { for (let k = 0; k < hits; k++) { const p = k / hits; drum.tom(t - time * (1 - p) ** 1.35, (.22 + .4 * p) * g, low * (1.6 + p * 1.2)); drum.kick(t - time * (1 - p) ** 1.35, (.25 + .45 * p) * g); } }),
    hit: (t, g) => { let a = 0; const n = air(s => 900 * Math.exp(-3 * s) + 90, 0, 1), top = air(2600, 1, .9); kicks.push([t, .8 * g]); voice(effects, t, 1.8, s => { a += TAU * low * (.75 + 1.5 * Math.exp(-12 * s)) / RATE; return Math.tanh(1.5 * Math.sin(a)) * env(s, .003, 2.6) + 1.1 * n(s) * env(s, .001, 5) + top(s) * .3 * Math.exp(-s * 60); }, { gain: .68 * g, wet: .5 }); },
    // Light coming on: the chord, warm and very soft, for as long as it shines.
    glow: (t, g, time, { f }) => f.forEach((hz, i) => [-1, 1].forEach(side => voice(effects, t, time, s => (Math.sin(TAU * hz * (1 + side * .0016) * s) + .4 * Math.sin(TAU * hz * 2.001 * s + i) * (.6 + .4 * Math.sin(s * (1.3 + i * .4)))) * held(s, time, Math.min(.5, time / 3), .6), { gain: .045 * g, pan: side * .6, wet: .5 }))),
    // One tone that travels from the first note to the last.
    slide: (t, g, time, { f }) => { let a = 0; const from = f[0], to = f.at(-1); voice(effects, t, time, s => { const p = clamp(s / time); a += TAU * from * (to / from) ** (p * p * (3 - 2 * p)) / RATE; return (Math.sin(a) + .3 * Math.sin(2 * a) + .12 * Math.sin(3 * a)) * held(s, time, .03, .12); }, { gain: .16 * g, wet: .35 }); },
    // Weather
    thunder: (t, g) => { const n = air(s => 1800 * Math.exp(-5 * s) + 110, 0, 1), roll = air(5, 0, 1); voice(effects, t, 3.4, s => n(s) * env(s, .004, .95) * (1 + clamp(roll(s) * 40, -.7, 1.5)) * 1.8, { gain: .75 * g, wet: .5 }); },
    rain: (t, g, time) => [-.8, .8].forEach(pan => { const n = air(3600, 1, 1.1); let drop = 0; voice(effects, t, time, s => { if (luck() < .0009) drop = 1; drop *= .994; return n(s) * (.3 + drop) * Math.min(1, s / .25) * Math.min(1, (time - s) / .25); }, { gain: .16 * g, pan }); }),
    sea: (t, g, time) => [-.7, .7].forEach(pan => { const n = air(s => 420 + 300 * Math.sin(s * 1.5 + pan), 0, 1.1), foam = air(3800, 1, 1.2); voice(effects, t, time, s => (n(s) + foam(s) * .12 * Math.max(0, Math.sin(s * 1.5 + pan - .6)) ** 2) * (.55 + .45 * Math.sin(s * 1.5 + pan)) * Math.min(1, s / .3) * Math.min(1, (time - s) / .3), { gain: .42 * g, pan }); }),
    // One wave: it comes in, breaks at 45 hundredths of its time, and hisses away over the sand.
    wave: (t, g, time) => [-.6, .6].forEach(pan => { const n = air(s => 250 + 2600 * Math.exp(-(((s / time - .45) / .2) ** 2)), 0, 1), foam = air(5000, 1, 1.3); voice(effects, t, time, s => { const p = s / time, up = p < .45 ? (p / .45) ** 2 : Math.exp(-(p - .45) * 4.5); return (n(s) * up + foam(s) * .3 * (p < .45 ? 0 : (p - .45) * 6 * Math.exp(-(p - .45) * 6))) * Math.min(1, (time - s) / .3); }, { gain: .5 * g, pan, wet: .2 }); }),
    wind: (t, g, time) => { const n = air(s => 480 + 260 * Math.sin(s * 1.1) + 120 * Math.sin(s * 2.7), 1, .16); voice(effects, t, time, s => n(s) * (.6 + .4 * Math.sin(s * 1.7)) * Math.min(1, s / .5) * Math.min(1, (time - s) / .4), { gain: .13 * g, pan: s => .6 * Math.sin(s * .9), wet: .3 }); },
    fire: (t, g, time) => { const n = air(260, 0, 1); let snap = 0; voice(effects, t, time, s => { if (luck() < .0003) snap = luck(); snap *= .985; return (n(s) * .5 + noise() * snap * .5) * Math.min(1, s / .2) * Math.min(1, (time - s) / .2); }, { gain: .4 * g }); },
    splash: (t, g) => { const n = air(s => 700 + 3000 * Math.exp(-4 * s), 1, .9), deep = air(300, 0, 1); voice(effects, t, 1.3, s => n(s) * env(s, .015, 4.5) + deep(s) * .9 * env(s, .02, 5), { gain: .45 * g, wet: .35 }); },
    // Under the water: a slow, low murmur.
    deep: (t, g, time) => [-.6, .6].forEach(pan => { const n = air(s => 170 + 60 * Math.sin(s * 1.9 + pan * 3), 0, .5); voice(effects, t, time, s => n(s) * Math.min(1, s / .15) * Math.min(1, (time - s) / .25), { gain: .6 * g, pan }); }),
    // Living things
    birds: (t, g, time) => { for (let s = .1 + luck() * .2; s < time - .4; s += .5 + luck() * .7) { const f = 2600 + luck() * 1300, n = 2 + Math.floor(luck() * 3), pan = noise() * .8, up = luck() > .5 ? 1 : -1; for (let k = 0; k < n; k++) { let a = 0; voice(effects, t + s + k * .11, .08, x => { a += TAU * (f + up * 700 * Math.sin(Math.PI * x / .08) + k * 90) / RATE; return Math.sin(a) * Math.sin(Math.PI * clamp(x / .08)) ** 2; }, { gain: .05 * g, pan, wet: .5 }); } } },
    crickets: (t, g, time) => [[-.6, 4150, 0], [.7, 4420, .23]].forEach(([pan, f, late]) => voice(effects, t, time, s => { const p = (s + late) % .62; return p > .26 ? 0 : Math.sin(TAU * f * s) * Math.sin(Math.PI * p / .26) * Math.max(0, Math.sin(TAU * 31 * p)) * Math.min(1, s / .4) * Math.min(1, (time - s) / .4); }, { gain: .035 * g, pan, wet: .3 })),
    wings: (t, g, time) => { const n = air(620, 1, .8); voice(effects, t, time, s => n(s) * Math.max(0, Math.sin(TAU * (15 + 3 * Math.sin(s * 5)) * s)) ** 3 * Math.min(1, s / .08) * Math.min(1, (time - s) / .2), { gain: .5 * g, pan: s => .7 * Math.sin(s * 3 - .8), wet: .2 }); },
    step: (t, g) => { const n = air(s => 900 * Math.exp(-12 * s) + 180, 0, 1), sand = air(3000, 1, 1); voice(effects, t, .2, s => n(s) * env(s, .008, 24) + sand(s) * .2 * env(s, .02, 26), { gain: .5 * g, wet: .06 }); },
    whisper: (t, g, time) => { const n = air(s => 1500 + 900 * Math.sin(s * 9), 1, .3), hiss = air(5800, 1, .7); voice(effects, t, time, s => (n(s) * (.35 + .65 * Math.max(0, Math.sin(s * 11 - .6))) + hiss(s) * .5 * Math.exp(-(((s / time - .5) / .13) ** 2))) * Math.sin(Math.PI * clamp(s / time)) ** .7, { gain: .2 * g, wet: .3, pan: s => .6 * Math.sin(s * 4) }); },
    // Things
    click: (t, g) => [0, .07].forEach((d, i) => { const n = air(3000 - i * 700, 1, .35); voice(effects, t + d, .03, s => n(s) * Math.exp(-s * 330), { gain: (.8 - i * .35) * g, wet: .06 }); }),
    // A real switch: a spring, then the weight behind it.
    switch: (t, g) => { const a = air(2700, 1, .3), b = air(420, 0, .5); voice(effects, t, .16, s => a(s) * Math.exp(-s * 260) + b(s) * 1.6 * env(s, .002, 46) + (s > .045 ? a(s) * .5 * Math.exp(-(s - .045) * 200) : 0), { gain: .75 * g, wet: .14 }); },
    // A key on a mechanical keyboard: the switch gives, the cap hits the plate, and the cap snaps back up. big is 0 for a letter and 1 for the space bar.
    // touch is 'crisp' or 'warm'. up is when it comes back, and 0 leaves that out. run: 14 types that many keys, louder and louder, in time seconds.
    thock: (t, g, _, { big = 0, pitch = 1, pan = 0, touch = 'crisp', up = .09, run = 0, time = .4 }) => {
      if (!['crisp', 'warm'].includes(touch)) throw new Error("The touch of a thock is 'crisp' or 'warm'.");
      if (run) { for (let k = 0; k < run; k++) { const p = k / Math.max(1, run - 1); effect.thock(t + time * p + noise() * Math.min(.006, time / run / 5) * (k ? 1 : 0), g * (.26 + .34 * p), 0, { pitch: pitch * (.98 + .05 * p), pan: k % 2 ? -.6 + 1.2 * p : .5 - .9 * p, touch, up: k < run - 3 ? .055 : 0 }); } return; }
      const crisp = touch === 'crisp', tone = pitch * (1 - .2 * big), dullness = (1.3 - .35 * Math.min(1, g)) / (crisp ? 8200 : 5200);
      const knock = (when, long, parts, side) => { const all = parts.flatMap(([part, gain, tune]) => BOARD[part].map(([hz, a, fall]) => { const f = hz * tune * (1 + noise() * .012); const w = TAU * f / RATE, keep = Math.exp(-fall / RATE), from = noise() * .5, v = a * gain * (.92 + noise() * .32) * Math.exp(-((f * dullness) ** 2)); return [2 * keep * Math.cos(w), keep * keep, v * Math.sin(from), v * Math.sin(from - w) / keep]; })), grit = air(crisp ? 3000 : 2100, 1, .9); voice(effects, when, long, s => { let v = grit(s) * .02 * Math.exp(-s * 520); for (const m of all) { const x = m[2]; v += x; m[2] = m[0] * x - m[1] * m[3]; m[3] = x; } return v * (1 - Math.exp(-s * 5200)); }, { gain: g, pan: clamp(side, -1, 1), wet: .12 }); };
      knock(t, .14, [['case', .062 * (1 + .75 * big), tone], ['plate', crisp ? .118 : .112, tone], ['caps', crisp ? .063 : .037, tone]], pan);
      knock(t - .017, .02, [['caps', crisp ? .038 : .011, 1.12 * pitch]], pan);
      if (big) { knock(t + .007, .06, [['plate', .058 * big, tone * 1.13]], pan + .25); knock(t + .0125, .06, [['plate', .046 * big, tone * 1.07]], pan - .25); }
      if (up) knock(t + up + .03 * big + noise() * .008, .05, [['plate', .029, 1.2 * pitch], ['caps', crisp ? .026 : .015, 1.15 * pitch]], pan + .05);
    },
    // Something touches something. of is what it is made of, size 0 (a coin) to 1 (a table), hard 0 (a fingertip) to 1 (a nail), far 0 (in your hand) to 1 (across the street): duller, softer, and more of the room.
    knock: (t, g, _, { of = 'wood', size: big = .4, hard = .6, far: away = 0, pitch = 1, pan = 0 } = {}) => {
      const m = MATTER[of]; if (!m) throw new Error(`No material called '${of}'. Use one of: ${matter.join(', ')}`);
      const tone = pitch * 1.42 * .5 ** (clamp(big) * 1.05), top = (1900 + 8200 * hard) * (1 - .72 * clamp(away)) * (.8 + .3 * Math.min(1, g)), long = .1 + .16 * big, slack = .95 - .5 * big, open = 1 / (.00012 + .0011 * (1 - hard) + .0012 * away);
      // Every touch finds another spot, so the parts are never equally loud twice.
      const all = m.parts.map(([hz, a, fall]) => { const f = hz * tone * (1 + noise() * .006), w = TAU * f / RATE, d = fall * slack, keep = Math.exp(-d / RATE), from = noise() * .4, v = a * (.72 + .56 * luck()) * Math.exp(-((f / top) ** 2)); return [2 * keep * Math.cos(w), keep * keep, v * Math.sin(from), v * Math.sin(from - w) / keep]; }), power = Math.sqrt(all.length), edge = air(Math.min(top, m.edge * (1.25 - .4 * big)), 1, .8);
      voice(effects, t, long, s => { let v = edge(s) * m.grit * 2.6 * (1 - .6 * away) * Math.exp(-s * (of === 'card' ? 150 : 420)); for (const q of all) { const x = q[2]; v += x / power * 1.5; q[2] = q[0] * x - q[1] * q[3]; q[3] = x; } return v * (1 - Math.exp(-s * open)); }, { gain: .5 * g * (1 - .5 * away), pan, wet: .07 + .4 * away });
    },
    // Something heavy or soft is pulled over a table, and stops. It is made of tiny pieces of a real thing, closer and louder while it goes fast, so it is dry and never sounds like wind. of is the thing, time how long it travels, and stop: false leaves out the touch at the end.
    drag: (t, g, left, { of = 'leather', time = Math.min(left ?? .6, .6), size: big = .4, far: away = 0, pan = 0, pitch = 1, stop = true } = {}) => {
      if (!REAL.includes(of)) throw new Error(`Nothing called '${of}' to drag. Use one of: ${REAL.join(', ')}`); shelf ??= open(); const all = shelf.takes[of], side = typeof pan === 'number' ? [pan - .2, pan + .2] : pan;
      for (let s = .01; s < time - .02;) { const p = s / time, fast = Math.sin(Math.PI * p ** .6) ** 1.3, [from, count, hit] = all[Math.floor(luck() * all.length) % all.length], piece = Math.round(.045 * RATE), room = Math.max(1, Math.min(count - hit, .12 * RATE) - piece), a = from + hit + Math.floor(luck() * room); tape(shelf.samples, [a, piece, Math.round(.012 * RATE)], t + s, g * .5 * fast ** 1.5 * (.6 + .5 * luck()), { size: big, far: Math.max(away, .42 - .2 * fast), pan: clamp(side[0] + (side[1] - side[0]) * p, -1, 1), pitch: pitch * (.58 + .24 * fast), tuned: false }); s += .011 + .03 * (1 - fast) + .008 * luck(); }
      if (stop) effect[of](t + time, g * .75, 0, { size: big, far: away, pan: side[1], pitch });
    },
    // Something small is let go: it lands on t, lands again, softer and quicker, and lies still. of is the thing. tumble does not bounce but rolls: the knocks come slower and slower until it rests.
    drop: (t, g, _, { of = 'dice', gap = .13, stretch = .62, keep = .46, fresh: mine = fresh, ...more } = {}) => { if (!REAL.includes(of)) throw new Error(`Nothing called '${of}' to drop. Use one of: ${REAL.join(', ')}`); shelf ??= open(); const all = shelf.takes[of], light = all.filter(v => !v[3]), some = light.length ? light : all, v = some[Math.floor(luck() * some.length) % some.length]; hand = Math.imul(hand, 48271) + 11 >>> 0; const m = mine && letGo(cut(v), hand, { gap, stretch, keep, hard: .55 }); if (m) tape(m.x, [0, m.x.length, m.land, 0, v[4]], t, g, more); else [0, gap, gap * (1 + stretch)].forEach((d, i) => effect[of](t + d, g * keep ** i, 0, { ...more, fresh: mine, long: i ? .08 : more.long })); },
    tumble: (t, g, _, more = {}) => effect.drop(t, g, 0, { gap: .07, stretch: 1.17, keep: .8, ...more }),
    // A recording of their own: { file: 'my-door.mp3' }, from the film's folder. It starts at its first sound and is as loud as the rest.
    own: (t, g, _, { file, ...more } = {}) => { if (!file) throw new Error("The effect own needs a file: ['own', 0, { file: 'my-door.mp3' }]."); const x = openOwn(file); tape(x, [0, x.length, 0], t, g, more); },
    // Two parts that catch: a lighter, a clasp, a seat belt. The small one gives, the large one closes, and it settles.
    latch: (t, g, _, { size: big = .35, far: away = 0, pitch = 1, pan = 0 } = {}) => { const part = (late, gain, more) => effect.knock(t + late, g * gain, 0, { far: away, pan, pitch, ...more }); part(-.031 - .012 * big, .3, { of: 'metal', size: big * .4, hard: .8 }); part(0, .85, { of: 'metal', size: big, hard: .62 }); part(.003, .6, { of: 'wood', size: big + .15, hard: .4 }); part(.017 + .008 * big, .24, { of: 'metal', size: big * .6, hard: .7, pan: pan + .15 }); },
    // The door of a very good car: air first, then weight, then the lock, and nothing after it.
    door: (t, g, _, { far: away = 0, pitch = 1, pan = 0 } = {}) => { const part = (late, gain, more) => effect.knock(t + late, g * gain, 0, { far: away, pan, pitch, ...more }); part(-.02, .22, { of: 'card', size: .9, hard: .1 }); part(0, 1.35, { of: 'leather', size: .72, hard: .5 }); part(.002, .8, { of: 'wood', size: .95, hard: .35 }); part(.013, .42, { of: 'metal', size: .7, hard: .55, pan: pan - .12 }); part(.034, .2, { of: 'metal', size: .35, hard: .5, pan: pan + .15 }); },
    // Something enormous comes down: the weight, the ground that gives, and the pieces that keep falling. It is heavy between 90 and 400 Hz and not below, so it is a stone and not a trailer.
    fall: (t, g, _, { of = 'stone', size: big = .8, far: away = 0, pan = 0 } = {}) => { const part = (late, gain, more) => effect.knock(t + late, g * gain, 0, { of, far: away, pan, ...more }), ground = air(330 - 110 * big, 1, 1.1);
      part(0, 2.1, { size: 1, hard: .5, pitch: .66 - .26 * big }); part(.011, 1.7, { size: 1, hard: .22, pitch: .44 - .16 * big, pan: pan - .15 }); part(.026, .9, { of: 'leather', size: 1, hard: .2, pitch: .8 });
      voice(effects, t, .7, s => Math.tanh(ground(s) * 5) * env(s, .005, 13 - 5 * big), { gain: .42 * g * (1 - .5 * away), pan, wet: .12 + .3 * away });
      for (let i = 0, n = 10 + 26 * big; i < n; i++) { const d = .05 + luck() ** 1.7 * (.5 + .9 * big); part(d, .42 * (1 - d / 1.7) * (.35 + .65 * luck()), { size: .1 + .5 * luck() * (1 - d / 1.6), hard: .3 + .35 * luck(), pitch: .7 + .6 * luck(), pan: clamp(pan + noise() * .6, -1, 1) }); } },
    // Wheels over a joint in the road: the front pair, then the back pair.
    wheels: (t, g, _, { far: away = 0, gap = .085, pan = 0 } = {}) => [0, gap].forEach((d, k) => effect.knock(t + d, g * (k ? .8 : 1), 0, { of: 'leather', size: .45, hard: .35, far: away, pan: pan + (k ? .12 : -.12), pitch: k ? .94 : 1 })),
    // One tooth of a dial.
    notch: (t, g) => { const n = air(1300, 1, .3); voice(effects, t, .06, s => n(s) * Math.exp(-s * 190) + .35 * Math.sin(TAU * 310 * s) * Math.exp(-s * 90), { gain: .6 * g, wet: .12, pan: .12 }); },
    typing: (t, g, time) => { for (let s = 0; s < time - .15; s += .075 + luck() * .07) { const n = air(1700 + luck() * 1500, 1, .4); voice(effects, t + s, .035, x => n(x) * Math.exp(-x * 230), { gain: (.3 + luck() * .25) * g, pan: noise() * .25, wet: .05 }); } },
    tick: (t, g) => voice(effects, t, .05, s => Math.sin(TAU * 2300 * s) * Math.exp(-s * 160) + .5 * Math.sin(TAU * 3700 * s) * Math.exp(-s * 260), { gain: .2 * g, wet: .12 }),
    clock: (t, g, time) => { for (let s = 0, n = 0; s < time - .05; s += .5, n++) voice(effects, t + s, .05, x => Math.sin(TAU * (n % 2 ? 1700 : 2100) * x) * Math.exp(-x * 170), { gain: .22 * g, wet: .15 }); },
    shutter: (t, g) => [0, .085].forEach((d, i) => { const n = air(i ? 1900 : 3300, 1, .7); voice(effects, t + d, .07, s => n(s) * Math.exp(-s * 90), { gain: .5 * g, wet: .08 }); }),
    paper: (t, g) => { const n = air(s => 2500 + 1800 * Math.sin(s * 23), 1, .8); let grain = 1; voice(effects, t, .34, (s, i) => { if (i % 190 === 0) grain = luck() ** 2; return n(s) * grain * Math.sin(Math.PI * clamp(s / .34)) ** .7; }, { gain: .55 * g, pan: s => s * 1.5 - .25 }); },
    // A pencil: short strokes back and forth.
    pencil: (t, g, time) => { const n = air(s => 2600 + 700 * Math.sin(TAU * 3.1 * s), 1, .5); voice(effects, t, time, s => n(s) * (.25 + .75 * Math.abs(Math.sin(TAU * 1.55 * s))) ** 2 * (.7 + .3 * noise()) * Math.min(1, s / .04) * Math.min(1, (time - s) / .08), { gain: .13 * g, pan: s => .4 * Math.sin(TAU * 1.55 * s) }); },
    // A spoon against a cup.
    spoon: (t, g) => [0, .16, .29].forEach((d, i) => voice(effects, t + d, .7, s => (Math.sin(TAU * 1870 * s) * Math.exp(-7 * s) + .6 * Math.sin(TAU * 3310 * s) * Math.exp(-11 * s) + .3 * Math.sin(TAU * 5200 * s) * Math.exp(-20 * s)) * Math.min(1, s / .001), { gain: .05 * g * [1, .55, .75][i], wet: .4, pan: .25 })),
    // Old wood that takes the weight of a wave.
    creak: (t, g, time) => { const n = Math.min(time, 1.1), a = filter(520, 1, .1), b = filter(1150, 1, .1); let p = 0; voice(effects, t, n, s => { p += (34 + 26 * Math.sin(s * 5) + 9 * Math.sin(s * 23)) / RATE; const x = p >= 1 ? 1 : 0; if (x) p -= 1 + luck() * .12; return (a(x, s) + b(x, s) * .6) * Math.sin(Math.PI * clamp(s / n)) ** 1.5; }, { gain: 1.1 * g, wet: .35, pan: -.3 }); },
    // A ship's horn, far off, on a low note of the chord.
    horn: (t, g, time, { f }) => { let hz = f[0]; while (hz > 130) hz /= 2; const was = band; band = effects; [1, 1.5].forEach((k, i) => play.brass(t, hz * k, (i ? .1 : .2) * g, Math.min(time, 1.9), { rise: .22, wet: .9 })); band = was; },
    shimmer: (t, g, _, { f }) => { const was = band; band = effects; for (let i = 0; i < 12; i++) play.bell(t + i * .055, f[i % f.length] * 4 * 2 ** Math.floor(i / f.length / 2), .018 * g, 1.4, { pan: noise() * .8 }); band = was; },
    ding: (t, g, _, { f }) => { const was = band; band = effects; play.bell(t, f[0] * 4, .11 * g, 1.8); band = was; },
    crackle: (t, g, time) => { let v = 0; voice(effects, t, time, () => { if (luck() < .00022) v = noise(); v *= .8; return v + noise() * .012; }, { gain: .16 * g }); },
    // Games
    coin: (t, g, _, { f }) => { const was = band; band = effects; play.pulse(t, f[1] * 2, .12 * g, .08); play.pulse(t + .08, f[2] * 2 * (f[2] < f[1] ? 2 : 1), .12 * g, .32); band = was; },
    jump: (t, g) => { const was = band; band = effects; play.pulse(t, 260, .13 * g, .2, { slide: 1500, width: .25 }); band = was; },
    zap: (t, g) => { const was = band; band = effects; play.pulse(t, 1500, .1 * g, .16, { slide: -4000, width: .25 }); band = was; },
    burst: (t, g) => { let v = 0; voice(effects, t, .5, (s, i) => { if (i % Math.round(6 + 60 * s) === 0) v = noise(); return v * Math.exp(-s * 7); }, { gain: .3 * g }); },
  };

  /** How loud a stretch is to an ear, which hears little of the lowest bass. */
  const heard = (pairs, from, to) => { let e = 0, n = 0; for (const side of [0, 1]) { let a = 0; for (let i = Math.max(0, from | 0); i < Math.min(size, to | 0); i++) { let x = 0; for (const p of pairs) x += p[side][i]; a += .016 * (x - a); e += (x - a) ** 2 + .12 * a * a; n++; } } return Math.sqrt(e / Math.max(1, n)); };
  /**
   * The mix engineer. volume and top are curves over the whole film for the music: how loud, and the highest pitch let through.
   * parts are the shots, each with how loud its music should be next to the loudest one: the fader is moved until it is.
   */
  /** Moves the pitch of a stretch of sound and keeps its length: two short pieces of tape take turns, each fading in as the other fades out. */
  const shift = (o, from, to, ratio) => { const long = Math.round(.085 * RATE), start = Math.max(0, from - long), was = o.slice(start, to); let p = 0; for (let i = Math.max(0, from); i < Math.min(size, to); i++) { const r = ratio(i); p += (r - 1) / long; p -= Math.floor(p); let v = 0; for (const h of [p, (p + .5) % 1]) { const at = i - start - (1 - h) * long, k = Math.floor(at), part = at - k; v += Math.sin(Math.PI * h) ** 2 * ((was[k] ?? 0) * (1 - part) + (was[k + 1] ?? 0) * part); } o[i] = v; } };
  const mix = ({ volume, top, parts = [], warm = 0, bends = [], gaps = [], close = false, even = false }) => {
    for (const b of bends) for (const pair of [music, hall, repeat]) for (const o of pair) shift(o, Math.round(b.from * RATE), Math.round(b.to * RATE), i => 2 ** (b.at(i / RATE) / 12));
    // A dead stop: nothing at all is heard, and the room forgets what was in it.
    const off = new Uint8Array(size); for (const [a, b] of gaps) off.fill(1, Math.max(0, Math.round(a * RATE)), Math.round(b * RATE));
    // Muffled before the room, and turned down before it too, so the room keeps ringing when the music stops. The fader is set by what is left after muffling.
    const step = 64, blocks = Math.ceil(size / step), dulled = Float32Array.from({ length: blocks }, (_, k) => { const hz = top(k * step / RATE); return hz >= 16000 ? 1 : 1 - Math.exp(-TAU * hz / RATE); });
    if (dulled.some(k => k < 1)) for (const pair of [music, drums, hall, repeat]) for (const o of pair) { let a = 0, b = 0; for (let i = 0; i < size; i++) { const k = dulled[i / step | 0]; a += k * (o[i] - a); b += k * (a - b); if (k < 1) o[i] = b; } }
    const levels = parts.map(p => heard([music, drums], p.from * RATE, p.to * RATE)), full = Math.max(...levels.map((l, i) => l / parts[i].want), 1e-6), ride = levels.map((l, i) => l < 1e-5 ? 1 : clamp(full * parts[i].want / l, .35, 9));
    const fader = new Float32Array(size), goals = Float32Array.from({ length: blocks }, (_, k) => { const t = k * step / RATE; let i = parts.length - 1; while (i > 0 && parts[i].from > t + .005) i--; return volume(t) * (ride[i] ?? 1); }); { let v = goals[0]; for (let i = 0; i < size; i++) { v += (off[i] ? 1 : .0012) * (goals[i / step | 0] - v); fader[i] = v; } }
    for (const pair of [music, drums, hall, repeat]) for (const o of pair) for (let i = 0; i < size; i++) o[i] *= fader[i];
    // The repeats: three quarters of a beat apart, side to side, each duller than the last.
    const gap = Math.round(beat * .75 * RATE), lines = [new Float32Array(gap), new Float32Array(gap)], soft = [0, 0], thin = [0, 0];
    for (let i = 0, p = 0; i < size; i++, p = (p + 1) % gap) { if (off[i]) { lines[0][p] = lines[1][p] = 0; continue; } const l = lines[0][p], r = lines[1][p]; [l, r].forEach((v, s) => { soft[s] += .28 * (v - soft[s]); thin[s] += .03 * (soft[s] - thin[s]); }); lines[0][p] = (repeat[0][i] + repeat[1][i]) * .6 + (soft[1] - thin[1]) * .42; lines[1][p] = (soft[0] - thin[0]) * .62; for (const s of [0, 1]) { const v = s ? r : l; music[s][i] += v * .7; hall[s][i] += v * .25; } }
    // The room: eight paths of different length that feed each other and lose their top as they go round.
    const [big, seconds, level] = ROOMS[room], wet = bus(), paths = [1427, 1777, 1973, 2099, 2539, 2843, 3257, 3517].map(n => { const n2 = Math.round(n * big); return { line: new Float32Array(n2), keep: 10 ** (-3 * n2 / RATE / seconds), low: 0, p: 0 }; }), spread = [[113, 337], [131, 359]].map(d => d.map(n => ({ line: new Float32Array(n), p: 0 }))), cut = [0, 0], wait = Math.round((.006 + .014 * big) * RATE);
    const come = [0, 0];
    for (let i = 0; i < size; i++) {
      for (let s = 0; s < 2; s++) { let x = i < wait || off[i - wait] ? 0 : hall[s][i - wait] + far[s][i - wait]; cut[s] += .021 * (x - cut[s]); x -= cut[s]; for (let n = 0; n < 2; n++) { const d = spread[s][n], v = d.line[d.p], y = x + v * .6; d.line[d.p] = y; if (++d.p === d.line.length) d.p = 0; x = v - y * .6; } come[s] = x; }
      let sum = 0; for (let n = 0; n < 8; n++) { const q = paths[n]; q.low += .42 * (q.line[q.p] - q.low); sum += q.low; } sum *= .25;
      for (let n = 0; n < 8; n++) { const q = paths[n]; wet[n % 2][i] += q.low * (n % 4 < 2 ? .5 : -.5); q.line[q.p] = off[i] ? 0 : come[n % 2] * .6 + (q.low - sum) * q.keep; if (++q.p === q.line.length) q.p = 0; }
    }
    // The music makes way for each kick. That is the breathing in electronic music.
    const dip = new Float32Array(size).fill(1); for (const [t, g, deep = .42, time = .22] of kicks) for (let i = Math.round(t * RATE), n = 0; n < time * RATE && i < size; n++, i++) if (i >= 0) dip[i] = Math.min(dip[i], 1 - deep * Math.min(1, g) * (1 - n / (time * RATE)) ** 1.5);
    // Width. The band is spread to both sides above 250 Hz and the bass stays in the middle. What goes left is taken from the right, so on one small speaker it cancels out and nothing is lost.
    { const runs = [241, 397, 613].map(n => ({ line: new Float32Array(n), p: 0 })), k = 1 - Math.exp(-TAU * 250 / RATE); let a = 0, b = 0; for (let i = 0; i < size; i++) { let x = (music[0][i] + music[1][i]) / 2; a += k * (x - a); x -= a; b += k * (x - b); x -= b; for (const d of runs) { const v = d.line[d.p], y = x + v * .55; d.line[d.p] = y; if (++d.p === d.line.length) d.p = 0; x = v - y * .55; } x *= .42; music[0][i] += x; music[1][i] -= x; } }
    const out = [0, 1].map(s => Float32Array.from(wet[s], (v, i) => music[s][i] * dip[i] + Math.tanh(drums[s][i] * 1.15) * .95 + effects[s][i] + v * level * (.5 + .5 * dip[i])));
    if (gaps.length) for (const o of out) { let v = 1; for (let i = 0; i < size; i++) { v += (off[i] ? .02 : .2) * (1 - off[i] - v); o[i] *= v; } }
    // Rumble below 28 Hz only eats headroom. Then every film ends up about as loud as the next.
    for (const o of out) { let a = 0; for (let i = 0; i < size; i++) { a += .0037 * (o[i] - a); o[i] -= a; } }
    // A close microphone: for sound made of short knocks. Its balance is left alone, quiet knocks come forward, and the peaks are held. Mastering made for a band would pump the bass up under it.
    // 'wide' keeps a light touch light and a heavy one heavy.
    if (close) { for (const o of out) { const a = filter(150, 2, 1.4), b = filter(150, 2, 1.4), top = dull(12000); for (let i = 0; i < size; i++) o[i] = top(b(a(o[i]))); }
      // Real things can bite around 3 kHz, where ears are sharpest. When the whole film has too much there, that range is turned down by as much as it sticks out, and nothing else is touched.
      if (close === 'wide') { const w = Math.tan(Math.PI * 3000 / RATE), k = 1.5, a1 = 1 / (1 + w * (w + k)), a2 = w * a1, a3 = w * a2, split = (o, f) => { let p = 0, q = 0; for (let i = 0; i < size; i++) { const v3 = o[i] - q, v1 = a1 * p + a2 * v3, v2 = q + a2 * p + a3 * v3; p = 2 * v1 - p; q = 2 * v2 - q; f(i, k * v1); } }; let some = 1e-12, rest = 1e-12; for (const o of out) split(o, (i, v) => { some += v * v; rest += (o[i] - v) ** 2; }); const g = clamp(Math.sqrt((even ? .082 : .17) * rest / some), .4, 1); if (g < 1) for (const o of out) split(o, (i, v) => { o[i] -= v * (1 - g); }); }
      const long = Math.round(.004 * RATE), env = new Float32Array(size); let e = 0, top = 1e-6; const next = new Float32Array(Math.ceil(size / long) + 2); for (let i = 0; i < size; i++) { const v = Math.max(Math.abs(out[0][i]), Math.abs(out[1][i])), k = i / long | 0; if (v > next[k]) next[k] = v; if (v > top) top = v; }
      for (let i = 0; i < size; i++) { const k = i / long | 0, goal = Math.max(next[k], next[k + 1], k ? next[k - 1] : 0) / top; e += .05 * (goal - e); env[i] = Math.max(e, .02) ** (close === 'wide' ? -.16 : -.36); }
      let most = 1e-6; for (const o of out) for (let i = 0; i < size; i++) { o[i] *= env[i]; most = Math.max(most, Math.abs(o[i])); } for (const o of out) for (let i = 0; i < size; i++) o[i] = .84 * Math.tanh(o[i] * (close === 'wide' ? even ? 1.7 : 2.5 : 3.9) / most) * Math.min(1, (size - i) / (.3 * RATE)); return out; }
    // Mastering. Four bands are weighed and nudged towards the balance of a finished record, so it also works on a phone. warm keeps soft music soft.
    const [k0, k1, k2] = [170, 750, 2800].map(hz => 1 - Math.exp(-TAU * hz / RATE)), power = [0, 0, 0, 0], eq = [1, 1, 1, 1];
    const bands = write => { for (const o of out) { let a = 0, b = 0, c = 0; for (let i = 0; i < size; i++) { let x = o[i]; a += k0 * (x - a); x -= a; b += k1 * (x - b); x -= b; c += k2 * (x - c); x -= c; if (write) o[i] = a * eq[0] + b * eq[1] + c * eq[2] + x * eq[3]; else { power[0] += a * a; power[1] += b * b; power[2] += c * c; power[3] += x * x; } } } };
    bands(false); const all = power.reduce((a, b) => a + b, 0) || 1; [-3.4, -4.6, -9.5 - warm * 4, -15 - warm * 9].forEach((want, k) => { eq[k] = 10 ** (clamp((want - 10 * Math.log10(power[k] / all + 1e-9)) * .7, -6, 7) / 20); }); bands(true);
    // The ear guard. Between 1.5 and 6 kHz ears are sharpest, so whenever that range sticks out of the mix it is turned down for that moment, and only that range.
    { const w = Math.tan(Math.PI * 3000 / RATE), k = 1.5, a1 = 1 / (1 + w * (w + k)), a2 = w * a1, a3 = w * a2, st = [[0, 0], [0, 0]], sharp = [0, 0], most = 10 ** (-(17 + warm * 3) / 10); let e = 0, all = 0, g = 1;
      for (let i = 0; i < size; i++) { let a = 0, b = 0; for (let s = 0; s < 2; s++) { const x = out[s][i], [p, q] = st[s], v3 = x - q, v1 = a1 * p + a2 * v3, v2 = q + a2 * p + a3 * v3; st[s][0] = 2 * v1 - p; st[s][1] = 2 * v2 - q; sharp[s] = k * v1; a += sharp[s] ** 2; b += x * x; }
        e += (a > e ? .006 : .0004) * (a - e); all += (b > all ? .006 : .00012) * (b - all); if (i % 16 === 0) g += .4 * (clamp((most * all / (e + 1e-12)) ** .4, .25, 1) - g); out[0][i] -= sharp[0] * (1 - g); out[1][i] -= sharp[1] * (1 - g); } }
    // Glue: a slow hand on the whole mix when it gets loud.
    { let e = 0, g = 1; const mean = Math.sqrt(out.reduce((a, o) => a + o.reduce((x, v) => x + v * v, 0), 0) / size / 2) * 1.5; for (let i = 0; i < size; i++) { const x = (out[0][i] ** 2 + out[1][i] ** 2) / 2; e += (x > e ? .0009 : .00012) * (x - e); if (i % 32 === 0) g = Math.min(1, (mean / Math.sqrt(e + 1e-12)) ** .4); out[0][i] *= g; out[1][i] *= g; } }
    const loud = []; for (let i = 0; i + 19200 <= size; i += 9600) { let e = 0; for (let k = i; k < i + 19200; k += 4) e += out[0][k] ** 2 + out[1][k] ** 2; loud.push(e / 9600); }
    const peak = loud.filter(e => e > 1e-7).sort((a, b) => b - a), count = Math.ceil(peak.length * .6), gain = Math.min(12, .17 / (Math.sqrt(peak.slice(0, count).reduce((a, b) => a + b, 0) / Math.max(1, count)) || 1));
    for (const o of out) for (let i = 0; i < size; i++) o[i] = .9 * Math.tanh(o[i] * gain / .9) * Math.min(1, (size - i) / (.35 * RATE));
    return out;
  };
  /** Sends the instruments to the effects, for things on screen that play a note. They are heard even when the music is silent. */
  const aside = work => { band = kit = effects; work(); band = music; kit = drums; };
  for (const name of REAL) effect[name] = thing(name);
  return { play, drum, effect, mix, aside, noise, luck };
}
