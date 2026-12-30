#!/usr/bin/env node
// The sound studio on its own: music, sound effects and a pair of ears, without a film.
//   node audio.mjs new my-sound.mjs          a track to start from
//   node audio.mjs make my-sound.mjs [name]  out/<name>.wav, .mp3 and a picture of it, and what to fix
//   node audio.mjs read song.mp3             how a piece is built: speed, shape, weight, space. Never its notes
//   node audio.mjs effect thock '{"big":1}'  one effect as a file
//   node audio.mjs list                      every instrument, drum, effect and room
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { bands, onsets, sharp, speedOf } from './hear.mjs';
import { names, score } from './sound.mjs';
import { make } from './track.mjs';

const [command, file, ...rest] = process.argv.slice(2), RATE = 16000, stop = message => { console.error(message); process.exit(1); };
const ffmpeg = args => { const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-y', ...args], { maxBuffer: 2 ** 30 }); if (r.error) stop('ffmpeg was not found. Install it and try again.'); if (r.status) stop(String(r.stderr).split('\n').slice(-4).join('\n')); return r; };
const samples = (from, rate = RATE) => { const raw = ffmpeg(['-v', 'error', '-i', from, '-ac', '1', '-ar', String(rate), '-f', 's16le', '-']).stdout; return Float32Array.from({ length: raw.length >> 1 }, (_, i) => raw.readInt16LE(i * 2) / 32768); };
const dB = v => 20 * Math.log10(v + 1e-6), mean = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
/** The picture: loudness on top, pitch below, from low to high. */
const picture = (from, to) => ffmpeg(['-v', 'error', '-i', from, '-filter_complex', '[0]showwavespic=s=1600x220:split_channels=0:colors=0xffb000[a];[0]showspectrumpic=s=1600x420:legend=0:scale=log:fscale=log:start=30:stop=16000[b];[a][b]vstack', '-frames:v', '1', to]);

/** Listens to a file and says how it is built. */
function read(from) {
  const x = samples(from), long = x.length / RATE, b = bands(x, RATE), hits = onsets(b.all, { least: 5 }), said = String(ffmpeg(['-i', from, '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-']).stderr), number = key => +(said.match(new RegExp(`${key}:\\s+(-?[\\d.]+)`, 'g'))?.at(-1)?.match(/-?[\d.]+$/)[0] ?? -70);
  const power = line => line.reduce((a, v) => a + v * v, 0), all = power(b.low) + power(b.mid) + power(b.high) || 1, share = line => Math.round(100 * power(line) / all), top = Math.max(...b.all, 1e-6), part = Math.max(.5, long / 16), rows = [];
  for (let t = 0; t < long - .05; t += part) { const cut = line => line.subarray(Math.round(t * 100), Math.round((t + part) * 100)), level = dB(mean([...cut(b.all)]) / top); rows.push({ t, level, hits: hits.filter(h => h[0] >= t && h[0] < t + part).length / part, low: mean([...cut(b.low)]), high: mean([...cut(b.high)]) }); }
  return { x, long, rows, hits, part, loud: number('I'), peak: number('Peak'), low: share(b.low), mid: share(b.mid), high: share(b.high), sharp: sharp(x, RATE), line: b.all, top };
}
const table = r => { const deep = Math.max(...r.rows.map(q => q.low), 1e-6), air = Math.max(...r.rows.map(q => q.high), 1e-6), dots = (v, n = 6) => '.'.repeat(Math.round(clamp01(v) * n)).padEnd(n);
  console.log('   time  loudness                 hits a second   bass    air'); for (const q of r.rows) console.log(`${q.t.toFixed(1).padStart(6)}s  ${'#'.repeat(Math.max(1, Math.round((q.level + 40) / 1.8))).padEnd(23)}  ${q.hits.toFixed(1).padStart(8)}        ${dots(q.low / deep)}  ${dots(q.high / air)}`); };
const clamp01 = v => Math.max(0, Math.min(1, v));

const COMMANDS = {
  list: () => console.log(`Instruments: ${names.play.join(', ')}\nDrums: ${names.drum.join(', ')}\nEffects: ${names.effects.join(', ')}\nReal things: ${names.real.join(', ')}\nKits: ${names.kits.join(', ')}\nRooms: ${names.rooms.join(', ')}`),
  new: () => {
    const to = path.resolve(file ?? stop('Name the new file, such as my-sound.mjs.')); if (existsSync(to)) stop(`${to} is already there.`); let engine = path.relative(path.dirname(to), path.dirname(fileURLToPath(import.meta.url))).replaceAll('\\', '/'); if (path.isAbsolute(engine)) engine = pathToFileURL(engine).href; else if (!engine.startsWith('.')) engine = `./${engine}`; mkdirSync(path.dirname(to), { recursive: true });
    writeFileSync(to, `// What it should feel like, in one sentence:\n// Taken from three places (see references/steal.md): the rhythm of ___, the room of ___, the shape of ___.\n// What only this one has:\nimport { n, grid, tracks } from '${engine}/track.mjs';\n\nconst BPM = 96, at = grid(BPM, .012), CHORDS = [[0, 43, [59, 62, 66]], [16, 40, [55, 59, 66]], [32, 45, [57, 62, 64]], [48, 38, [57, 62, 66]]];   // [sixteenth, bass, chord]\n\nexport default tracks({ seconds: 10, bpm: BPM, room: 'hall', warm: .4, parts: [[0, at(16), .7], [at(16), at(48), 1], [at(48), 10, .9]] }, {\n  'first idea': { go({ play, drum }) {\n    CHORDS.forEach(([k, low, chord]) => { play.sub(at(k), n(low), .16, 1.4, { drive: 1.1 }); chord.forEach(m => play.pad(at(k), n(m), .04, at(16), { bright: 3 })); });\n    for (let k = 16; k < 48; k += 8) drum.kick(at(k), .3);\n    [[4, 74], [10, 71], [20, 78], [26, 76], [36, 74], [48, 74]].forEach(([k, m]) => play.piano(at(k), n(m), .2, 2.8, { soft: .5 }));\n  } },\n});\n`); console.log(to);
  },
  make: async () => {
    const from = path.resolve(file ?? stop('Name the track file.')); if (!existsSync(from)) stop(`${from} is not there.`); const list = (await import(pathToFileURL(from).href)).default ?? stop('The file has no export default.'), all = typeof list.go === 'function' ? { [path.basename(from, '.mjs')]: list } : list, some = rest.length ? rest : Object.keys(all), out = path.join(path.dirname(from), 'out'); mkdirSync(out, { recursive: true });
    for (const name of some) {
      const t = all[name] ?? stop(`No track called '${name}'. There is: ${Object.keys(all).join(', ')}`), to = path.join(out, name.replaceAll(/\s+/g, '-')), say = (ok, text) => console.log(`${ok ? 'ok  ' : 'LOOK'} ${text}`);
      writeFileSync(`${to}.wav`, make(t)); ffmpeg(['-v', 'error', '-i', `${to}.wav`, '-c:a', 'libmp3lame', '-b:a', '192k', `${to}.mp3`]); picture(`${to}.wav`, `${to}.png`);
      const r = read(`${to}.wav`), levels = r.rows.map(q => q.level).filter(v => v > -45), first = dB(Math.max(...r.line.subarray(0, 15)) / r.top); console.log(`\n${name}: ${to}.mp3`); table(r);
      say(r.loud > -20 && r.loud < -11, `Loudness ${r.loud.toFixed(1)} LUFS, peak ${r.peak.toFixed(1)} dB. Bass ${r.low}%, middle ${r.mid}%, air ${r.high}%.`); say(r.peak < -.3, r.peak < -.3 ? 'It will not crackle.' : 'It touches the ceiling and may crackle.');
      if (!t.close) { say(r.sharp < -11, `${r.sharp.toFixed(0)} dB around 3 kHz, where ears are sharpest. ${r.sharp < -11 ? 'Easy to listen to.' : '-11 is plenty: fewer bells and claps, or play it an octave lower.'}`); say(r.low < 78, r.low < 78 ? 'Small speakers will still hear it.' : 'Most of it is bass, so a phone will play almost nothing. Give the middle something to do.'); }
      else say(r.low < 15, r.low < 15 ? 'The knocks are dry and have no boom under them.' : 'There is bass under the knocks, and that makes them sound cheap.');
      say(Math.max(...levels) - Math.min(...levels) > 4, `From quiet to loud is ${(Math.max(...levels) - Math.min(...levels)).toFixed(0)} dB.${Math.max(...levels) - Math.min(...levels) > 4 ? '' : ' It never breathes. Take something away before the big moment.'}`); say(first > -25, first > -25 ? 'It starts at once.' : 'The first moment is almost silent. A video is judged by its first half second.');
    }
    console.log('\nLook at each .png, then ask them to listen. Only a person can say if it is good.');
  },
  read: () => {
    const from = path.resolve(file ?? stop('Name the sound file.')); if (!existsSync(from)) stop(`${from} is not there.`); const r = read(from), s = speedOf(samples(from, 8000), 8000), quiet = []; for (let i = 0, run = 0; i <= r.line.length; i++) { if (i < r.line.length && r.line[i] < r.top * .012) run++; else { if (run > 6) quiet.push([(i - run) / 100, run / 100]); run = 0; } }
    const steps = r.rows.slice(1).map((q, i) => [q.t, q.level - r.rows[i].level]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 3).filter(v => Math.abs(v[1]) > 3).sort((a, b) => a[0] - b[0]);
    console.log(`${path.basename(from)}: ${r.long.toFixed(1)}s${s ? `, about ${s.bpm} beats a minute (it may be felt at half or double that)` : ', no steady beat'}, ${(r.hits.length / r.long).toFixed(1)} hits a second.`); table(r);
    console.log(`\nWeight: bass ${r.low}%, middle ${r.mid}%, air ${r.high}%. ${r.sharp.toFixed(0)} dB around 3 kHz.\nBiggest changes: ${steps.map(([t, d]) => `${d > 0 ? 'opens' : 'drops away'} at ${t.toFixed(1)}s (${d > 0 ? '+' : ''}${d.toFixed(0)} dB)`).join(', ') || 'none, it is an even bed'}.\nSilences: ${quiet.map(([t, d]) => `${t.toFixed(2)}s for ${d.toFixed(2)}s`).join(', ') || 'none'}.\n\nThis is how it is built, and that is all you may take. Its notes, its hook and its recording belong to somebody. Next: references/steal.md`);
  },
  effect: () => {
    if (!names.effects.includes(file)) stop(`Pick an effect: ${names.effects.join(', ')}`); let more; try { more = rest[0] ? JSON.parse(rest[0]) : {}; } catch { stop("Options are JSON, such as '{\"big\":1}'."); } const to = path.resolve(rest[1] ?? `${file}.wav`), close = ['thock', 'drag', 'latch', 'door'].includes(file) || names.real.includes(file), wait = ['whoosh', 'rise', 'swell', 'roll'].includes(file) ? 60 : 6;
    writeFileSync(to, score({ cuts: [0, 105], total: 120, tune: { style: close ? 'typed' : 'none' }, shots: [{ name: file, frames: 105, music: 0, sound: [[file, wait / 30, more]] }, { name: 'end', frames: 15, music: 0 }] })); console.log(to);
  },
};
if (+process.versions.node.split('.')[0] < 22) stop('Universal Motion needs Node 22 or newer.');
await (COMMANDS[command] ?? (() => stop(`Pick one: ${Object.keys(COMMANDS).join(', ')}`)))();
