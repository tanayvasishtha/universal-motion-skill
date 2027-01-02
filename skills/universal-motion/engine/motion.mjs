#!/usr/bin/env node
// Universal Motion: films from code, footage and screenshots. No packages: it drives your own Chrome and ffmpeg.
import { spawn, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism, freemem, tmpdir } from 'node:os';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dry } from './dry.mjs';
import { KITS, climaxOf, names, score, takesOf } from './sound.mjs';
import { page, think, unfinished } from './think.mjs';
import { hear, phrase, sharp, sync, speedOf, timing } from './hear.mjs';
import { PER, WIDE, judge, glance } from './eye.mjs';
import { reading } from './read.mjs';
import { ask, report, tidy } from './brand.mjs';

const DRY = ['typed', 'objects', 'found'], ENGINE = path.dirname(fileURLToPath(import.meta.url)), FPS = 30, PARTS = ['index.html', 'kit.js', 'moves.js', 'joins.js', 'look.js', 'sights.js', 'handmade.js', 'matter.js', 'sculpt.js', 'swarm.js', 'cutout.js', 'eyes.js', 'toy.js', 'stage.js', 'cast.js', 'clash.js', 'city.js', 'monument.js', 'lamplit.js', 'direct.js', 'actors.js', 'play.js', 'notes.js'];
const [command, folder, ...rest] = process.argv.slice(2);
const stop = message => { console.error(message); process.exit(1); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

function chromePath() {
  const local = process.env.LOCALAPPDATA ?? '', found = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', local && `${local}/Google/Chrome/Application/chrome.exe`, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => p && existsSync(p));
  return found ?? stop('Google Chrome was not found. Set CHROME to its full path.');
}

async function openChrome({ live = false } = {}) {
  const profile = mkdtempSync(path.join(tmpdir(), 'motion-'));
  // CDPScreenshotNewSurface makes each frame about 14 times faster to capture. On a live site it can wait for ever, so not there.
  const child = spawn(chromePath(), ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--hide-scrollbars', '--no-first-run', '--force-color-profile=srgb', ...(live ? [] : ['--enable-features=CDPScreenshotNewSurface']), 'about:blank'], { stdio: 'ignore' });
  const portFile = path.join(profile, 'DevToolsActivePort');
  for (let i = 0; !existsSync(portFile) || !readFileSync(portFile, 'utf8').includes('\n'); i++) { if (i > 100) { child.kill(); stop('Chrome did not start.'); } await sleep(100); }
  const base = `http://127.0.0.1:${readFileSync(portFile, 'utf8').split('\n')[0]}`;
  const connect = async url => { const ws = new WebSocket(url), waiting = new Map(); let id = 0; await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; }); ws.onmessage = m => { const d = JSON.parse(m.data), w = waiting.get(d.id); if (w) { waiting.delete(d.id); d.error ? w.no(new Error(d.error.message)) : w.ok(d.result); } }; return (method, params = {}) => new Promise((ok, no) => { waiting.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params })); }); };
  const page = async (url, clear) => {
    // The tab Chrome opened with. A new tab would sit behind it, and Chrome updates a hidden tab only once a second.
    const target = (await (await fetch(`${base}/json/list`)).json()).find(t => t.type === 'page'), send = await connect(target.webSocketDebuggerUrl);
    const run = async code => { const r = await send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
    await send('Page.navigate', { url: 'about:blank' }); await send('Page.navigate', { url });
    for (let i = 0; !(await run('document.readyState === "complete" && location.protocol === "file:"').catch(() => false)); i++) { if (i > 600) throw new Error('The film page did not open.'); await sleep(50); }
    if (!(await run('!!window.ready'))) throw new Error(`film.js has an error: ${whatIsWrong() ?? (await run('window.trouble ?? []')).join('; ')}`);
    const info = await run('window.ready'); if (info.width) await send('Emulation.setDeviceMetricsOverride', { width: info.width, height: info.height, deviceScaleFactor: 1, mobile: false }); if (clear) { await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } }); await run("document.body.style.background = 'none'; 0"); }
    return { info, run, shoot: async f => { await run(`frame(${f})`); return Buffer.from((await send('Page.captureScreenshot', { ...(clear ? { format: 'png' } : { format: 'jpeg', quality: 96 }), optimizeForSpeed: true })).data, 'base64'); } };
  };
  /** Opens a real web page, for `brand`. Nothing from it is run here. Twice as sharp makes Chrome wait for ever on some sites. */
  const visit = async (url, width, height, sharp = 1) => {
    const target = (await (await fetch(`${base}/json/list`)).json()).find(t => t.type === 'page'), raw = await connect(target.webSocketDebuggerUrl);
    // A page on the net can keep Chrome waiting for ever. A film never does.
    const send = (method, params) => Promise.race([raw(method, params), sleep(20000).then(() => { throw new Error(`${url} did not answer in 20 seconds (${method}).`); })]); await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: sharp, mobile: false }); const went = await send('Page.navigate', { url }); if (went.errorText) throw new Error(`${url} did not open: ${went.errorText}`);
    const run = async code => { const r = await send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
    for (let i = 0; i < 200 && !(await run('document.readyState === "complete" && location.protocol.startsWith("http")').catch(() => false)); i++) await sleep(100); await sleep(1500);
    return { run, shoot: async (clip, scale = 1) => Buffer.from((await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: !!clip, ...(clip ? { clip: { ...clip, scale } } : {}) })).data, 'base64') };
  };
  const close = async () => { try { const v = await (await fetch(`${base}/json/version`)).json(); await (await connect(v.webSocketDebuggerUrl))('Browser.close'); } catch { child.kill(); } await Promise.race([new Promise(r => child.exitCode === null ? child.on('exit', r) : r()), sleep(3000)]); try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {} };
  return { page, visit, close };
}

const ffmpeg = args => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { maxBuffer: 2 ** 30 }); if (r.error) stop('ffmpeg was not found. Install it and try again.'); if (r.status) stop(String(r.stderr)); return r.stdout; };
// A page opened from disk may not read its own pictures back, so pictures and footage travel inside a script.
function prepare(dir, { pictures, clips }) {
  const file = path.join(dir, 'out', 'media.js'), names = Object.entries(clips); if (!pictures.length && !names.length) { rmSync(file, { force: true }); return; }
  const open = name => { const p = path.resolve(dir, name); return existsSync(p) ? p : stop(`${name} is not in the film folder.`); }, type = name => ({ '.png': 'png', '.webp': 'webp', '.gif': 'gif' })[path.extname(name).toLowerCase()] ?? 'jpeg', data = (kind, bytes) => `data:image/${kind};base64,${bytes.toString('base64')}`;
  const media = { pictures: Object.fromEntries(pictures.map(p => [p, data(type(p), readFileSync(open(p)))])), clips: {} };
  for (const [name, c] of names) { const temp = mkdtempSync(path.join(tmpdir(), 'motion-clip-')); ffmpeg(['-ss', String(c.from ?? 0), '-t', String(c.time ?? 5), '-i', open(c.file), '-an', '-vf', `fps=${FPS},scale='min(1280,iw)':-2`, '-q:v', '4', path.join(temp, '%05d.jpg')]); media.clips[name] = readdirSync(temp).sort().map(f => data('jpeg', readFileSync(path.join(temp, f)))); rmSync(temp, { recursive: true, force: true }); if (!media.clips[name].length) stop(`${c.file} has nothing at ${c.from ?? 0}s.`); }
  writeFileSync(file, `window.MEDIA = ${JSON.stringify(media)};`);
}
/** Whether a film is still a starter with other words in it. It compares how things are drawn, five pieces of code at a time, so new names for the shots change nothing. */
const starterLeft = dir => { if (path.dirname(path.resolve(dir)) === path.join(ENGINE, '..', 'examples')) return null; const five = s => { const t = s.replace(/\/\/.*$/gm, '').replace(/'[^']*'/g, "''").match(/[A-Za-z_]\w*|\d+(?:\.\d+)?|[^\s\w]/g) ?? [], out = new Set(); for (let i = 0; i + 5 <= t.length; i++) out.add(t.slice(i, i + 5).join(' ')); return out; }, mine = five(readFileSync(path.join(dir, 'film.js'), 'utf8')); let worst = null;
  for (const f of readdirSync(ENGINE).filter(f => f.startsWith('starter-'))) { const theirs = five(readFileSync(path.join(ENGINE, f), 'utf8')); let same = 0; for (const v of theirs) same += mine.has(v); const much = same / theirs.size; if (much > (worst?.much ?? .45)) worst = { much, name: f.slice(8, -3) }; }
  return worst && `LOOK ${Math.round(worst.much * 100)}% of the "${worst.name}" starter is still in this film. Keep how it is built, and draw what this person talked about: their thing, their place, their moment. New names for the shots do not count.`; };
/** What can be seen to be weak before anything is rendered: one picture from each shot, and the very first one. */
const early = (files, first, shots) => { const h = 36, w = 64, small = f => ffmpeg(['-i', f, '-vf', `scale=${w}:${h}:flags=area`, '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-']), pics = files.map(small); return glance(pics, small(first), w, h, shots.map(s => s.name)); };
/** The browser hides mistakes in local files behind "Script error", so read the film again here for the real message. A name the engine already uses is the usual one. */
const whatIsWrong = () => { const dir = path.resolve(folder); try { new vm.Script(PARTS.filter(f => f.endsWith('.js') && f !== 'play.js').map(f => readFileSync(path.join(ENGINE, f), 'utf8')).join('\n'), { filename: 'engine' }); new vm.Script([...PARTS.filter(f => f.endsWith('.js')), 'film.js'].map(f => readFileSync(path.join(f === 'film.js' ? dir : ENGINE, f), 'utf8')).join('\n'), { filename: 'film.js' }); } catch (e) { return /already been declared/.test(e.message) ? `${e.message}. The engine uses that name, so pick another.` : e.message; } };
const withFilm = async work => {
  const dir = path.resolve(folder ?? stop('Name the film folder.')); if (!existsSync(path.join(dir, 'film.js'))) stop(`No film.js in ${dir}`); for (const f of PARTS) cpSync(path.join(ENGINE, f), path.join(dir, f)); mkdirSync(path.join(dir, 'out'), { recursive: true });
  const open = [await openChrome()], url = pathToFileURL(path.join(dir, 'index.html')).href, out = path.join(dir, 'out'), listens = /\bhear\./.test(readFileSync(path.join(dir, 'film.js'), 'utf8')); let wav;
  const start = async (chrome, u, clear) => { const p = await chrome.page(u, clear); if (listens) { wav ??= soundtrack(p.info, dir, out); p.wav = wav; await p.run(`HEARD = ${readFileSync(path.join(out, 'heard.js'), 'utf8').match(/^window\.HEARD_BEFORE = (.*);$/m)[1]}; 0`); } return p; };
  // Every frame can be drawn on its own, so a few browsers can share the work. Each needs about a gigabyte.
  const crew = async (first, u, asked, clear) => { const n = asked || Math.max(1, Math.min(4, Math.floor(availableParallelism() / 3), Math.floor(freemem() / 1.2e9))); return [first, ...await Promise.all(Array.from({ length: n - 1 }, async () => { const c = await openChrome(); open.push(c); return start(c, u, clear); }))]; };
  try { prepare(dir, (await open[0].page(url + '#needs')).info); return await work({ page: (u, clear) => start(open[0], u, clear), crew }, url + '#render', out, dir); } finally { await Promise.all(open.map(c => c.close())); }
};
/** Draws the moments in `times` with every browser at once, and hands them over in the right order. `order` may use a picture more than once. */
async function draw(films, times, order, write) {
  const ready = new Map(); let next = 0, need = 0, wake = () => {}, news = new Promise(r => wake = r); const tell = () => { wake(); news = new Promise(r => wake = r); };
  await Promise.all([...films.map(async film => { while (next < times.length) { const i = next++; while (i > need + films.length * 4) await news; ready.set(i, await film.shoot(times[i])); tell(); } }),
    (async () => { for (let k = 0; k < order.length; k++) { need = order[k]; while (!ready.has(need)) await news; await write(ready.get(need), k); if (order[k + 1] !== need) { ready.delete(need); tell(); } } })()]);
}

/** Brings a soundtrack to the loudness that video sites play at, so it is not quieter than the film before it. The limiter keeps the tops clean. */
function level(wav, want = -14) { const heard = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', wav, '-af', 'ebur128', '-f', 'null', '-']), loud = +(String(heard.stderr).match(/I:\s+(-?[\d.]+) LUFS/g)?.at(-1)?.match(/-?[\d.]+/)[0] ?? -70); if (loud < -50) return wav; const next = wav.replace(/\.wav$/, '-level.wav'); ffmpeg(['-i', wav, '-af', `volume=${(want - loud).toFixed(2)}dB,alimiter=limit=.79:attack=3:release=60:level=disabled`, '-ar', '48000', next]); return next; }
/** The soundtrack: a song of theirs, or music made in code. Effects on the shots are laid over either. */
/** What they never want to hear, from a line such as 'never: air, boom' in taste.md, in the film's folder or the one above it. A film can say it too, with tune: { never: ['air'] }. */
function tasteOf(info, dir) {
  const said = [dir, path.dirname(dir)].map(d => path.join(d, 'taste.md')).filter(existsSync).flatMap(f => [...readFileSync(f, 'utf8').matchAll(/^\W*never\W*:\W*(.+)$/gim)].flatMap(m => m[1].toLowerCase().split(/[^a-z]+/).filter(w => names.never.includes(w)))); const never = [...new Set([info.tune?.never ?? [], said].flat())]; if (!never.length) return info; if (said.length) console.log(`From taste.md: never ${never.join(', ')}.`); return { ...info, tune: { ...info.tune, never } };
}
function soundtrack(film, dir, out) {
  const info = tasteOf(film, dir), all = [], wav_ = mix(info, dir, out, all), left = all.filter(n => n[0] === 'never'), notes = all.filter(n => n[0] !== 'never'); if (left.length) console.log(`Left out, because of never: ${[...new Set(left.map(n => n[3]))].join(', ')}. Nothing else took their place.`);
  const wav = level(wav_, !info.music && DRY.includes(info.tune?.style) ? -17 : -14), x = mono(wav, 16000), own = !!info.music;
  if (!own) { const same = oneSound(notes); if (same) console.log(same); }
  writeFileSync(path.join(out, 'heard.js'), `window.HEARD_SONG = 'out/${path.basename(wav)}';\nwindow.HEARD_BEFORE = ${JSON.stringify(hear(x, 16000, own ? null : notes))};\n`); return wav;
}
const mono = (file, rate) => { const raw = ffmpeg(['-i', file, '-vn', '-ac', '1', '-ar', String(rate), '-f', 's16le', '-']); return Float32Array.from({ length: raw.length >> 1 }, (_, i) => raw.readInt16LE(i * 2) / 32768); };
/** One sound doing all the work is a metronome, however good it is. Counts the touches, not the music, and says so when most of them are the same. */
function oneSound(notes) {
  const count = {}, skip = new Set(['chord', 'sound', 'hit', 'tune', 'follow', 'knock', 'typing', ...names.instruments]); for (const [name] of notes) if (!skip.has(name)) count[name] = (count[name] ?? 0) + 1;
  const all = Object.values(count).reduce((a, b) => a + b, 0), [most, n] = Object.entries(count).sort((a, b) => b[1] - a[1])[0] ?? []; if (all < 8 || n / all < .7) return '';
  return `LOOK ${n} of the ${all} sounds in this film are the same one: ${most}. That tires people quickly.\n     Give other things in the picture their own sound, or take a kit: tune: { style: 'objects', kit: '${most === 'thock' ? 'workshop' : 'library'}' }. Kits: ${names.kits.join(', ')}. Leave it only if the film is about that one thing.`;
}
function mix(info, dir, out, notes) {
  const length = info.total / FPS, own = info.music && (typeof info.music === 'string' ? { file: info.music } : info.music), wav = path.join(out, 'tune.wav'); if (!own) { writeFileSync(wav, score(info, { notes, dir, moves: info.tune?.follow ? dry(dir, parts(), { watch: true }).moves : [] })); return wav; }
  const song = path.resolve(dir, own.file), over = path.join(out, 'effects.wav'), some = info.shots.some(s => s.sound), end = `afade=t=out:st=${Math.max(0, length - .8)}:d=0.8`; if (!existsSync(song)) stop(`${own.file} is not in the film folder.`); if (some) writeFileSync(over, score(info, { only: 'effects', dir }));
  ffmpeg(['-ss', String(own.from ?? 0), '-i', song, ...(some ? ['-i', over] : []), '-filter_complex', some ? `[0:a]aresample=48000,apad[a];[1:a]volume=${own.effects ?? .6}[b];[a][b]amix=2:duration=first:normalize=0,alimiter=limit=.95,${end}[o]` : `[0:a]aresample=48000,apad,${end}[o]`, '-map', '[o]', '-t', String(length), '-ac', '2', wav]); return wav;
}

/** Every pitch over time as a picture: one row for each quarter of a semitone, from a low A to eight octaves above it, bright where it is loud. */
function pitches(x, rate, wide, high) {
  const n = 4096, half = n / 2, picture = Buffer.alloc(wide * high * 3), re = new Float32Array(n), im = new Float32Array(n), db = new Float32Array(wide * high), shades = [[8, 6, 24], [86, 20, 110], [214, 60, 90], [252, 160, 70], [255, 250, 200]];
  for (let c = 0; c < wide; c++) {
    const at = Math.round(c / wide * x.length) - half; for (let i = 0; i < n; i++) { re[i] = (x[at + i] ?? 0) * (.5 - .5 * Math.cos(2 * Math.PI * i / n)); im[i] = 0; }
    for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) [re[i], re[j]] = [re[j], re[i]]; }
    for (let size = 2; size <= n; size *= 2) { const a = -2 * Math.PI / size; for (let k = 0; k < size / 2; k++) { const wr = Math.cos(a * k), wi = Math.sin(a * k); for (let i = k; i < n; i += size) { const j = i + size / 2, tr = re[j] * wr - im[j] * wi, ti = re[j] * wi + im[j] * wr; re[j] = re[i] - tr; im[j] = im[i] - ti; re[i] += tr; im[i] += ti; } } }
    for (let r = 0; r < high; r++) { const f = 27.5 * 2 ** (8 * (1 - r / high)) * n / rate, a = Math.max(1, Math.floor(f)), b = Math.min(half - 1, Math.max(a + 1, Math.floor(f * 1.014))); let e = 0; for (let k = a; k <= b; k++) e = Math.max(e, re[k] ** 2 + im[k] ** 2); db[r * wide + c] = f < half ? 10 * Math.log10(e + 1e-6) + 3 * Math.log2(f / 60) : -60; }
  }
  const top = Math.max(...Array.from({ length: high }, (_, r) => db.subarray(r * wide, (r + 1) * wide).reduce((a, b) => Math.max(a, b), -99)));
  db.forEach((v, i) => { const p = Math.max(0, Math.min(.999, 1 + (v - top) / 62)) * 4, k = Math.floor(p); for (let ch = 0; ch < 3; ch++) picture[i * 3 + ch] = shades[k][ch] + (shades[k + 1][ch] - shades[k][ch]) * (p - k); });
  return Buffer.concat([Buffer.from(`P6\n${wide} ${high}\n255\n`), picture]);
}

/** What would stop this film, found without a browser. */
const parts = () => PARTS.filter(p => p.endsWith('.js') && !['play.js', 'notes.js'].includes(p)).map(p => [p, readFileSync(path.join(ENGINE, p), 'utf8')]), dryRun = dir => dry(dir, parts());

const commands = {
  // Before a style, a starter or an example: six cards against the first idea that comes to mind, and a page to fill in.
  think: () => {
    const dir = path.resolve(folder ?? stop('Name the new folder, then what the film is about: think my-film "an app that finds a quiet table".')), [words, hand = String(1 + Math.floor(Math.random() * 999))] = rest;
    // Without words it reads the page that was filled in, before any code is written.
    if (!words && existsSync(path.join(dir, 'idea.md'))) { const back = unfinished(dir); back.forEach(b => console.log(`BACK  ${b}`)); console.log(back.length ? '\nChange idea.md and run this again. It costs a minute now, and a whole film later.' : 'The page is full, and nothing in it is the film everybody makes. It cannot tell if the idea is good: read it to yourself in one sentence. Then make one frame.'); return; }
    if (!words || /^\d+$/.test(words)) stop('Say in a few words what the film is about: think my-film "an app that finds a quiet table".'); const { cards, text } = think(dir, words, hand), file = path.join(dir, 'idea.md'), was = existsSync(file) ? readFileSync(file, 'utf8') : '';
    console.log(text); mkdirSync(dir, { recursive: true }); if (!was) writeFileSync(file, page(path.basename(dir), words, cards)); console.log(was ? `\n${file} is already there and was not changed.` : `\nNow fill in ${file}. Every line, before any code.`);
  },
  dry: () => { const dir = path.resolve(folder ?? stop('Name the folder of the film.')); if (!existsSync(path.join(dir, 'film.js'))) stop(`There is no film.js in ${dir}`); const { bad, dull = [], shots } = dryRun(dir); dull.push(...unfinished(dir)); let t = 0; shots.forEach(([name, long], i) => { console.log(`${String(i + 1).padStart(2)}  ${t.toFixed(2)}s  ${long.toFixed(1)}s  ${name}`); t += long; }); bad.forEach(b => console.log(`FIX  ${b}`)); dull.forEach(b => console.log(`LOOK  ${b}`)); console.log(bad.length ? `${bad.length} to fix.` : `It runs from start to finish, ${t.toFixed(1)}s. Nobody has seen it yet: that is what sheet is for.`); process.exitCode = bad.length ? 1 : 0; },
  new: async () => { const dir = path.resolve(folder ?? stop('Name the new folder.')); const from = path.join(ENGINE, `starter-${rest[0] ?? 'scene'}.js`); if (!existsSync(from)) stop(`Pick a style: ${readdirSync(ENGINE).filter(f => f.startsWith('starter-')).map(f => f.slice(8, -3)).join(', ')}.`); if (existsSync(path.join(dir, 'film.js'))) stop('That folder already has a film.js.'); mkdirSync(dir, { recursive: true }); for (const f of PARTS) cpSync(path.join(ENGINE, f), path.join(dir, f)); cpSync(from, path.join(dir, 'film.js')); if (!existsSync(path.join(dir, 'idea.md'))) writeFileSync(path.join(dir, 'idea.md'), page(path.basename(dir), '', null)); console.log(`Edit ${path.join(dir, 'film.js')}, and open index.html beside it to watch.`); },
  sheet: () => { try { const d = dryRun(path.resolve(folder)); d.bad.forEach(b => console.log(`FIX  ${b}`)); [...d.dull ?? [], ...unfinished(path.resolve(folder))].forEach(b => console.log(`LOOK  ${b}`)); } catch { /* the browser has the last word */ } return withFilm(async (chrome, url, out) => { const p = await chrome.page(url), { cuts, shots, total } = p.info, dir = mkdtempSync(path.join(tmpdir(), 'motion-sheet-')); for (let i = 0; i < cuts.length; i++) writeFileSync(path.join(dir, `${String(i).padStart(3, '0')}.jpg`), await p.shoot(cuts[i] + Math.floor(shots[i].frames * .8))); writeFileSync(path.join(dir, 'first.jpg'), await p.shoot(0)); const weak = early(cuts.map((_, i) => path.join(dir, `${String(i).padStart(3, '0')}.jpg`)), path.join(dir, 'first.jpg'), shots); ffmpeg(['-i', path.join(dir, '%03d.jpg'), '-vf', `scale=480:-1,tile=4x${Math.ceil(cuts.length / 4)}:padding=8:color=0x222222`, '-frames:v', '1', path.join(out, 'sheet.png')]); rmSync(dir, { recursive: true, force: true }); shots.forEach((s, i) => console.log(`${String(i + 1).padStart(2)}  ${(cuts[i] / FPS).toFixed(2)}s  ${String(s.frames).padStart(2)}f  ${s.name}`)); console.log(`${(total / FPS).toFixed(1)}s in all. Look at ${path.join(out, 'sheet.png')}. It has one picture from near the end of each shot, so use strip to see what happens in between.`); for (const [saw, fix] of weak) console.log(`LOOK ${saw}\n     ${fix}`); const left = starterLeft(path.dirname(out)); if (left) console.log(left); }); },
  // One number of the film at several values, side by side, so it is chosen by eye: try my-film 120 LIGHT .3 .6 .9. The name is a const, or an option such as bend. film.js itself is not touched.
  try: async () => {
    const dir = path.resolve(folder ?? stop('Name the film folder.')), [n, name, ...values] = rest, file = path.join(dir, 'film.js'); if (!existsSync(file)) stop(`No film.js in ${dir}`); if (!(+n >= 0) || !name || values.length < 2 || values.length > 6) stop('Like this: try my-film <frame> <NAME> <value> <value> ..., with two to six values.');
    const code = readFileSync(file, 'utf8'), spot = new RegExp(String.raw`((?<![\w$.])${name.replace(/[^\w$]/g, '')}\s*[=:]\s*)(-?\d*\.?\d+|'[^']*'|"[^"]*")`), was = code.match(spot)?.[2]; if (was === undefined) stop(`There is no ${name} with a number or a text in film.js. Put the number in a const with a name first.`);
    await withFilm(async (chrome, url, out) => { const temp = mkdtempSync(path.join(tmpdir(), 'motion-try-')), made = []; try {
      for (const [i, v] of values.entries()) { const js = path.join(dir, `try-${i}.tmp.js`), html = path.join(dir, `try-${i}.tmp.html`); made.push(js, html); writeFileSync(js, code.replace(spot, (_, a) => a + (/^['"]/.test(was) ? JSON.stringify(v) : +v))); writeFileSync(html, readFileSync(path.join(dir, 'index.html'), 'utf8').replace('src="film.js"', `src="${path.basename(js)}"`)); const p = await chrome.page(pathToFileURL(html).href + '#render'); writeFileSync(path.join(temp, `${i}.jpg`), await p.shoot(Math.min(+n, p.info.total - 1))); }
      const cols = values.length > 4 ? 3 : 2; ffmpeg(['-i', path.join(temp, '%d.jpg'), '-vf', `scale=640:-1,tile=${cols}x${Math.ceil(values.length / cols)}:padding=8:color=0x222222`, '-frames:v', '1', path.join(out, 'try.png')]); console.log(`${name}, now ${was}: ${values.join(', ')}, from left to right and then down. Look at ${path.join(out, 'try.png')}`);
    } finally { made.forEach(f => rmSync(f, { force: true })); rmSync(temp, { recursive: true, force: true }); } });
  },
  // Six moments of each shot in a row, first frame to last. Name some shots by number to see only those: strip my-film 3 5
  strip: () => withFilm(async (chrome, url, out) => { const p = await chrome.page(url), { cuts, shots } = p.info, pick = rest.length ? rest.map(n => +n - 1).filter(n => shots[n]) : shots.map((_, i) => i), dir = mkdtempSync(path.join(tmpdir(), 'motion-strip-')); if (!pick.length) stop(`Shots go from 1 to ${shots.length}.`); let n = 0; for (const i of pick) for (let k = 0; k < 6; k++) writeFileSync(path.join(dir, `${String(n++).padStart(3, '0')}.jpg`), await p.shoot(cuts[i] + Math.round((shots[i].frames - 1) * k / 5))); ffmpeg(['-i', path.join(dir, '%03d.jpg'), '-vf', `scale=${p.info.width > p.info.height ? 320 : 230}:-1,tile=6x${pick.length}:padding=6:color=0x222222`, '-frames:v', '1', path.join(out, 'strip.png')]); rmSync(dir, { recursive: true, force: true }); console.log(`Rows: ${pick.map(i => `${i + 1} ${shots[i].name}`).join(', ')}. Look at ${path.join(out, 'strip.png')}`); }),
  frame: () => withFilm(async (chrome, url, out) => { const p = await chrome.page(url), n = +rest[0]; if (!(n >= 0 && n < p.info.total)) stop(`Pick a frame from 0 to ${p.info.total - 1}.`); writeFileSync(path.join(out, `frame-${n}.jpg`), await p.shoot(n)); console.log(path.join(out, `frame-${n}.jpg`)); }),
  // render my-film 60 draws twice as many pictures, for very smooth motion. render my-film 30 2 uses two browsers, for a small computer.
  render: () => withFilm(async (chrome, url, out, dir) => {
    const fps = +(rest[0] ?? FPS); if (![30, 60].includes(fps)) stop('A film is 30 or 60 frames a second.');
    const film = await chrome.page(url), { info } = film, wav = film.wav ?? soundtrack(info, dir, out), mp4 = path.join(out, 'film.mp4'), length = info.total / FPS;
    // Motion blur: a shot marked { blur: true }, or { blur: 1.2 } for its first 1.2 seconds, is drawn six times inside each frame, while the shutter is open, and the six become one.
    const blurs = info.shots.some(s => s.blur), n = blurs ? 6 : 1, ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps * n), '-c:v', 'mjpeg', '-i', '-', '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-crf', '18', '-preset', 'fast', '-vf', (blurs ? `tmix=frames=${n},select='eq(mod(n,${n}),${n - 1})',settb=1/${fps},setpts=N,` : '') + 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-r', String(fps), '-c:a', 'aac', '-b:a', '320k', '-t', String(length), '-movflags', '+faststart', mp4], { stdio: ['pipe', 'inherit', 'inherit'] }), done = new Promise((ok, no) => { ff.on('error', no); ff.on('close', c => c ? no(new Error('ffmpeg failed')) : ok()); });
    const step = FPS / fps, times = [], order = [], films = await chrome.crew(film, url, +rest[1]), began = Date.now();
    for (let f = 0; f < info.total; f += step) { let i = info.cuts.length - 1; while (info.cuts[i] > f) i--; for (let k = 0; k < n; k++) { if (!k || (f - info.cuts[i]) / FPS < info.shots[i].blur) times.push(f + k * .55 * step / n); order.push(times.length - 1); } }
    await draw(films, times, order, async (picture, k) => { const f = k / n * step; if (f && f % 90 === 0) console.log(`${f} of ${info.total} frames`); if (!ff.stdin.write(picture)) await new Promise(r => ff.stdin.once('drain', r)); });
    console.log(`Drawn in ${((Date.now() - began) / 1000).toFixed(0)}s with ${films.length} browser${films.length > 1 ? 's' : ''}.`);
    ff.stdin.end(); await done; info.read = reading((await Promise.all(films.map(f => f.run('READ.splice(0)')))).flat().sort((a, b) => a[0] - b[0]), info); info.words = await film.run('words()'); writeFileSync(path.join(out, 'film.json'), JSON.stringify(info)); console.log(mp4);
  }),
  /** What a company looks like, from its own site: pictures, colours, letters, logo and words, in brand/. brand my-film https://example.com */
  brand: async () => {
    const dir = path.resolve(folder ?? stop('Name the film folder, then the site: brand my-film https://example.com')), site = /^https?:\/\//i.test(rest[0] ?? '') ? rest[0] : `https://${rest[0] ?? stop('Name the site too: brand my-film https://example.com')}`; if (!URL.canParse(site)) stop(`${rest[0]} is not the address of a site.`);
    const to = path.join(dir, 'brand'), save = (name, bytes) => { writeFileSync(path.join(to, name), bytes); return name; }, chrome = await openChrome({ live: true }); mkdirSync(to, { recursive: true });
    try {
      const p = await chrome.visit(site, 1440, 900), found = await p.run(`(${ask})()`), brand = tidy(found), files = [save('screen.png', await p.shoot())];
      files.push(save('page.png', await p.shoot({ x: 0, y: 0, width: 1440, height: Math.min(found.tall, 7000) }, .5)));
      if (found.logo) { if (found.logo.svg) files.push(save('logo.svg', found.logo.svg)); files.push(save('logo.png', await p.shoot(found.logo.box, 3))); }
      files.push(save('brand.json', JSON.stringify({ site, ...brand }, null, 2))); console.log(report(brand, files.map(f => `brand/${f}`)));
    } catch (e) { console.error(e.message.split('\n')[0]); process.exitCode = 1; } finally { await chrome.close(); }
  },
  /** Makes 3D keys from keys.json in the film folder, one clear picture for each. */
  keys: async () => {
    const dir = path.resolve(folder ?? stop('Name the film folder.')), file = path.join(dir, 'keys.json'); if (!existsSync(file)) stop(`Write ${file} first. references/materials.md shows how.`);
    let plan; try { plan = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { stop(`keys.json is not JSON: ${e.message}`); }
    const { keys = {}, ...all } = plan, wanted = Object.entries(keys).filter(([name]) => !rest.length || rest.includes(name)); if (!wanted.length) stop('keys.json has no keys with that name.');
    const chrome = await openChrome();
    try {
      const p = await chrome.page(pathToFileURL(path.join(ENGINE, 'keys.html')).href);
      for (const [name, own] of wanted) {
        const key = { ...all, ...(typeof own === 'string' ? { made: own } : own), name }; if (!/^[\w-]+$/.test(name)) throw new Error(`"${name}" cannot be a file name. Use letters, numbers and dashes.`); if (!p.info.kinds.includes(key.made)) throw new Error(`"${name}" is made of "${key.made}". Pick one of: ${p.info.kinds.join(', ')}.`);
        for (const c of ['colour', 'ink']) if (key[c] && !/^#[\da-f]{6}$/i.test(key[c])) throw new Error(`The ${c} of "${name}" must look like #ff5a1f.`);
        if (key.icon?.endsWith('.svg')) { const svg = path.resolve(dir, key.icon); if (!existsSync(svg)) throw new Error(`${key.icon} is not in the film folder.`); key.icon = readFileSync(svg, 'utf8').replace(/^[\s\S]*?(?=<svg)/, ''); }
        writeFileSync(path.join(dir, `key-${name}.webp`), Buffer.from((await p.run(`make(${JSON.stringify(key)})`)).split(',')[1], 'base64')); console.log(`key-${name}.webp  ${key.made}`);
      }
    } catch (e) { console.error(e.message.replace(/^Error: /, '').split('\n')[0]); process.exitCode = 1; } finally { await chrome.close(); }
  },
  // A film with nothing behind it, to lay over other footage or a web page: out/film.webm. Leave out bg() and anything else that fills the page.
  clear: () => withFilm(async (chrome, url, out, dir) => {
    const film = await chrome.page(url, true), { info } = film, wav = film.wav ?? soundtrack(info, dir, out), webm = path.join(out, 'film.webm'), ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-crf', '24', '-b:v', '0', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', '-c:a', 'libopus', '-b:a', '192k', '-t', String(info.total / FPS), webm], { stdio: ['pipe', 'inherit', 'inherit'] }), done = new Promise((ok, no) => { ff.on('error', no); ff.on('close', c => c ? no(new Error('ffmpeg failed')) : ok()); });
    const times = Array.from({ length: info.total }, (_, f) => f); await draw(await chrome.crew(film, url, +rest[0], true), times, times, async (picture, f) => { if (f && f % 90 === 0) console.log(`${f} of ${info.total} frames`); if (!ff.stdin.write(picture)) await new Promise(r => ff.stdin.once('drain', r)); }); ff.stdin.end(); await done; console.log(webm);
  }),
  // New sound under a film that is already rendered. Takes seconds, since no picture is drawn again.
  sound: () => withFilm(async (chrome, url, out, dir) => {
    const mp4 = path.join(out, 'film.mp4'), { info, wav: made } = await chrome.page(url), was = existsSync(mp4) && JSON.parse(readFileSync(path.join(out, 'film.json'), 'utf8')), wav = made ?? soundtrack(info, dir, out); if (!was) { console.log(`${wav}\nNo film is rendered yet, so this is the sound alone.`); return; }
    if (String(was.cuts) !== String(info.cuts) || was.total !== info.total) stop('The shots have changed since the last render, so render the film again.');
    const next = path.join(out, 'next.mp4'); ffmpeg(['-i', mp4, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-t', String(info.total / FPS), '-movflags', '+faststart', next]); cpSync(next, mp4); rmSync(next); writeFileSync(path.join(out, 'film.json'), JSON.stringify({ ...info, words: was.words, read: was.read })); console.log(mp4);
  }),
  // The same film with several soundtracks, to choose from by ear: takes my-film, or takes my-film 8. Your film is not changed.
  takes: () => withFilm(async (chrome, url, out, dir) => {
    const mp4 = path.join(out, 'film.mp4'), info = tasteOf((await chrome.page(url)).info, dir), to = path.join(out, 'takes'), tune = info.tune ?? {}, many = Math.max(2, Math.min(names.kits.length, Math.round(+rest[0]) || 5)); if (info.music || !['objects', 'found'].includes(tune.style)) stop("Takes are for a film that is played on real things: tune: { style: 'objects' } or 'found'."); if (tune.cast) console.log('This film has a cast of its own. The takes use whole kits instead.');
    const was = existsSync(mp4) && JSON.parse(readFileSync(path.join(out, 'film.json'), 'utf8')), seen = was && String(was.cuts) === String(info.cuts) && was.total === info.total; mkdirSync(to, { recursive: true });
    takesOf(tune, info.cuts, many).forEach(({ kit, take }, i) => { const file = path.join(to, `${i + 1}-${kit}${take > 1 ? `-take-${take}` : ''}`), wav = level(mix({ ...info, tune: { ...tune, cast: undefined, kit, take } }, dir, to, []), -17), end = file + (seen ? '.mp4' : '.wav'); if (seen) ffmpeg(['-i', mp4, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-t', String(info.total / FPS), '-movflags', '+faststart', end]); else cpSync(wav, end); console.log(`${end}\n     ${[...new Set([KITS[kit].cut, KITS[kit].big].flat())].join(', ')}. To keep it: kit: '${kit}'${take > 1 ? `, take: ${take}` : ''}`); });
    for (const f of ['tune.wav', 'tune-level.wav']) rmSync(path.join(to, f), { force: true }); if (!seen) console.log('No film of these shots is rendered yet, so these are the sounds alone.');
  }),
  // Every music style as it grows from its held notes to the whole band, and one of each effect, to choose from by ear: sounds my-sounds
  sounds: () => {
    const dir = path.resolve(folder ?? stop('Name a folder for the sounds.')), speed = { cinema: 84, pulse: 118, beat: 92, space: 90, chip: 140, folk: 104, lofi: 78, calm: 76, neon: 116, rush: 150, house: 120, waltz: 150, jazz: 132 }; mkdirSync(dir, { recursive: true });
    for (const style of names.styles.filter(s => s !== 'none')) { const bpm = speed[style] ?? 120, bar = Math.round((style === 'waltz' ? 3 : 4) * 60 / bpm * FPS), cuts = [0, bar, bar * 2, bar * 4], total = bar * 4 + 90; writeFileSync(path.join(dir, `music-${style}.wav`), score({ cuts, total, tune: { style, bpm }, shots: cuts.map((c, i) => ({ name: '', frames: (cuts[i + 1] ?? total) - c, music: [1, 2, 3, 3][i], thump: i > 1 })) })); }
    for (const sound of names.effects.filter(e => e !== 'own')) writeFileSync(path.join(dir, `effect-${sound}.wav`), score({ cuts: [0, 45, 135], total: 150, tune: { style: 'none' }, shots: [{ frames: 45 }, { frames: 90, sound }, { frames: 15 }] })); console.log(`Music: ${names.styles.join(', ')}\nEffects: ${names.effects.join(', ')}\nListen in ${dir}`);
  },
  // You cannot hear, so look: the film, its loudness and its pitches in one picture, with a line on every cut. Then a table of how the sound follows the shots.
  listen: () => {
    const out = path.join(path.resolve(folder ?? stop('Name the film folder.')), 'out'), mp4 = path.join(out, 'film.mp4'), about = path.join(out, 'film.json'); if (!existsSync(about)) stop('Render the film first.');
    const { cuts, shots, total, width: W, height: H, tune } = JSON.parse(readFileSync(about, 'utf8')), wide = 1800, rate = 16000, n = W > H ? 10 : 18, w = wide / n, h = Math.round(w * H / W / 2) * 2, png = path.join(out, 'listen.png'), lines = cuts.slice(1).map(c => `drawbox=x=${Math.round(c / total * wide)}:y=0:w=2:h=ih:color=white@.8:t=fill`).join(',');
    const raw = ffmpeg(['-i', mp4, '-vn', '-ac', '1', '-ar', String(rate), '-f', 's16le', '-']), x = Float32Array.from({ length: raw.length / 2 }, (_, i) => raw.readInt16LE(i * 2) / 32768), notes = path.join(out, 'notes.ppm'); writeFileSync(notes, pitches(x, rate, wide, 400));
    ffmpeg(['-i', mp4, '-i', notes, '-filter_complex', `[0:v]fps=${n * FPS / total},scale=${w}:${h},tile=${n}x1[a];[0:a]showwavespic=s=${wide}x160:colors=0xffb000|0xff6a3d:split_channels=0[b];[b][1:v]vstack=2${lines ? ',' + lines : ''}[d];[a]format=rgb24[e];[d]format=rgb24[f];[e][f]vstack=2[o]`, '-map', '[o]', '-frames:v', '1', png]);
    rmSync(notes); const loud = (from, to) => { let e = 0, low = 0, k = 0; for (let i = Math.max(0, from | 0); i < Math.min(x.length, to | 0); i++) { low += .05 * (x[i] - low); e += (x[i] - low) ** 2 + .15 * low * low; k++; } return 10 * Math.log10(e / Math.max(1, k) + 1e-9); };
    const all = shots.map((s, i) => { const a = cuts[i] / FPS * rate, b = (cuts[i] + s.frames) / FPS * rate; return { level: loud(a, b), first: loud(a, a + .35 * rate), before: loud(a - .35 * rate, a) }; }), quiet = Math.min(...all.map(a => a.level)), top = Math.max(...all.map(a => a.level)); let bad = 0; const say = (ok, text) => { bad += !ok; console.log(`${ok ? 'ok  ' : 'LOOK'} ${text}`); };
    shots.forEach((s, i) => console.log(`${String(i + 1).padStart(2)}  ${(cuts[i] / FPS).toFixed(1).padStart(4)}s  ${'#'.repeat(Math.max(1, Math.round((all[i].level - top + 24) / 1.2))).padEnd(21)} ${all[i].level.toFixed(0)} dB  ${s.name}${s.thump ? ' (big moment)' : ''}${s.sound ? `: ${[...new Set([s.sound].flat(Array.isArray(s.sound) ? 1 : 0).map(v => Array.isArray(v) ? v[0] : v))].filter(v => typeof v === 'string').join(', ')}` : ''}`));
    say(top - quiet >= 4 || shots.length < 3, `From the quietest shot to the loudest is ${(top - quiet).toFixed(0)} dB${top - quiet < 4 ? '. It never breathes: give a shot { music: 1 }, or hold everything back before the big moment' : ''}.`);
    shots.forEach((s, i) => { if (s.thump && i && i < shots.length - 1 && (s.music?.energy ?? s.music) !== 0 && all[i].first < all[i].before + 1) say(false, `"${s.name}" is a big moment, but it starts no louder than what came before it. Make the shot before it quieter.`); if (all[i].level < -45) say(false, `"${s.name}" is almost silent. Fine if you meant it.`); });
    shots.forEach((s, i) => { const v = sharp(x, rate, cuts[i] / FPS * rate, (cuts[i] + s.frames) / FPS * rate); if (!DRY.includes(tune?.style) && v > -11 && all[i].level > -30) say(false, `"${s.name}" is sharp on the ears (${v.toFixed(0)} dB around 3 kHz, and -11 is plenty). Use fewer bells, ticks and claps, play it an octave lower, or give it a muffle of 5000.`); });
    if (!shots.some(s => s.sound) && !DRY.includes(tune?.style)) say(false, 'Nothing on screen makes a sound.');
    const dry_ = DRY.includes(tune?.style) || tune?.style === 'none'; for (const [ok, text] of phrase(x, rate, cuts, shots, climaxOf(shots))) if (dry_ || (/moment/.test(text) && !/before the big moment/.test(text))) say(ok, text); console.log(`Look at ${png}: the film above, how loud it is, then every pitch from low to high. White lines are the cuts.`);
  },
  // Whether the picture moves with the sound. First from the film's own clock, which needs no render: every move, against every note. Then, in a finished film, every jump in the picture against what is really heard.
  sync: () => {
    const dir = path.resolve(folder ?? stop('Name the film folder.')), out = path.join(dir, 'out'), { bad, moves, film: F } = dry(dir, parts(), { watch: true }); if (bad.length) stop(`${bad.join('\n')}\nMake it run first: motion.mjs dry ${folder}`);
    const cuts = []; let total = 0; for (const s of F.shots) { cuts.push(total); total += s.frames; } const name = (i, t) => `"${F.shots[i].name}" at q = ${Math.max(0, t - cuts[i] / FPS).toFixed(2)}`, notes = [];
    if (F.music) { const file = path.join(out, 'heard.js'); if (existsSync(file)) for (const [k, hits] of Object.entries(JSON.parse(readFileSync(file, 'utf8').match(/^window\.HEARD_BEFORE = (.*);$/m)[1]).hits)) hits.forEach(h => notes.push([h[0], k])); }
    else score({ cuts, total, tune: tasteOf({ tune: F.tune ?? {} }, dir).tune, shots: F.shots.map(s => ({ ...s, join: s.enter && { name: s.enter, frames: s.enterFrames ?? 14, sound: s.enterSound } })) }, { dir, moves: F.tune?.follow ? moves : [], notes: { length: 0, push: n => { if (!['never', 'chord', 'sound', 'pad', 'strings', 'choir', 'saws'].includes(n[0])) notes.push([n[1], n[0]]); }, splice() {}, filter: () => [], [Symbol.iterator]: function* () {} } });
    const { list, share, luck } = timing(moves, notes, total / FPS), pc = v => `${Math.round(v * 100)}%`;
    if (list.length && notes.length) { console.log(`${list.length} moves in the film. ${pc(share)} set off or arrive on a sound. By luck it would be ${pc(luck)}.`);
      if (list.length > 5 && share < luck + .1 && luck < .85) console.log('LOOK The picture and the sound live next to each other. Take the three moves people look at most and let them arrive on a beat: arrive(q, onbeat(2)) in place of spring(q, 1). For the rest let the band follow the picture: tune: { follow: 1 }.');
      const miss = list.filter(m => !m.ok && Math.abs(m.there.ms) <= 150).sort((a, b) => Math.abs(a.there.ms) - Math.abs(b.there.ms)).slice(0, 5); miss.forEach(m => console.log(`     ${name(m.shot, m.first)}: something is there ${Math.abs(m.there.ms)} ms ${m.there.ms > 0 ? 'after' : 'before'} the ${m.there.name}. arrive(q, ${(m.there.s - cuts[m.shot] / FPS).toFixed(2)}) puts it on it.`)); }
    const mp4 = path.join(out, 'film.mp4'), about = path.join(out, 'film.json'); if (!existsSync(about)) { console.log('Render the film to measure what is really seen and heard as well.'); return; }
    const was = JSON.parse(readFileSync(about, 'utf8')); if (String(was.cuts) !== String(cuts)) { console.log('The shots have changed since the last render, so render again to measure the finished film.'); return; }
    const g = ffmpeg(['-i', mp4, '-vf', `fps=${FPS},scale=64:64:flags=area`, '-pix_fmt', 'gray', '-f', 'rawvideo', '-']), found = sync(g, 64 * 64, mono(mp4, 16000), 16000, cuts), on = found.filter(j => j.ms != null && Math.abs(j.ms) <= 45), off = found.filter(j => j.ms != null && Math.abs(j.ms) > 45), alone = found.filter(j => j.ms == null), where = f => { let i = cuts.length - 1; while (cuts[i] > f) i--; return name(i, f / FPS); };
    console.log(`${found.length} sudden jumps in the finished picture. ${on.length} land on a sound${on.length ? `, ${Math.round(on.reduce((a, j) => a + Math.abs(j.ms), 0) / on.length)} ms away on average` : ''}. ${alone.length} have no sound near them.`);
    off.forEach(j => console.log(`LOOK ${where(j.frame)}: the sound is ${Math.abs(j.ms)} ms ${j.ms > 0 ? 'late' : 'early'}. Move one of them.`)); alone.forEach(j => console.log(`     ${where(j.frame)}: silent. Fine if you meant it.`)); if (!off.length) console.log('ok   Nothing is almost in time.');
  },
  // The art director: what makes this film look cheap, and what to do about it. out/judge.jpg shows every shot small, and again with the eyes half closed.
  judge: () => {
    const out = path.join(path.resolve(folder ?? stop('Name the film folder.')), 'out'), mp4 = path.join(out, 'film.mp4'), about = path.join(out, 'film.json'); if (!existsSync(about)) stop('Render the film first.');
    const info = JSON.parse(readFileSync(about, 'utf8')), h = Math.round(WIDE * info.height / info.width / 2) * 2, small = ffmpeg(['-i', mp4, '-an', '-vf', `fps=${PER},scale=${WIDE}:${h}:flags=area`, '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-']), notes = judge(small, WIDE, h, info), bad = notes.filter(v => !v[0]);
    for (const [ok, text, fix] of notes) console.log(ok ? `ok   ${text}` : `LOOK ${text}\n     ${fix}`);
    const picks = info.shots.map((s, i) => Math.min(info.total - 1, Math.round(info.cuts[i] + s.frames * .7))), across = info.width > info.height ? 6 : 10, wide = Math.round(1800 / across / 2) * 2, down = Math.ceil(picks.length / across), jpg = path.join(out, 'judge.jpg');
    ffmpeg(['-i', mp4, '-an', '-vf', `fps=${FPS},select='${picks.map(f => `eq(n,${f})`).join('+')}',scale=${wide}:-2,tile=${across}x${down}:padding=6:color=white,format=yuv444p,split[a][b];[b]hue=s=0,boxblur=9:2[c];[a][c]vstack,format=yuvj420p`, '-fps_mode', 'passthrough', '-frames:v', '1', '-q:v', '3', jpg]);
    console.log(`\n${bad.length ? `${bad.length} thing${bad.length > 1 ? 's' : ''} to fix or to defend.` : 'Nothing cheap was found.'} It measures and has no taste, so now look at ${jpg} and answer references/judge.md.`);
  },
  // Where the beats of a song are, so cuts can land on them.
  beats: () => {
    const raw = ffmpeg(['-i', path.resolve(folder ?? stop('Name the song.')), '-ac', '1', '-ar', '8000', '-f', 's16le', '-']), best = speedOf(Float32Array.from({ length: raw.length >> 1 }, (_, i) => raw.readInt16LE(i * 2) / 32768), 8000);
    if (!best) stop('No beat was found.'); const frames = 60 / best.bpm * FPS; console.log(`${best.bpm} beats a minute, the first at ${best.first.toFixed(2)}s. One beat is ${frames.toFixed(2)} frames.\nUse music: { file: '${path.basename(folder)}', from: ${best.first.toFixed(2)} } then tempo(${best.bpm}) at the top of film.js, and give each shot beat(from, to) frames.`);
  },
  check: async () => {
    const out = path.join(path.resolve(folder ?? stop('Name the film folder.')), 'out'), mp4 = path.join(out, 'film.mp4'); if (!existsSync(path.join(out, 'film.json'))) stop('Render the film first, and wait for it to finish.');
    const { cuts, shots, total, width: W, height: H, mark: hasMark, words, read } = JSON.parse(readFileSync(path.join(out, 'film.json'), 'utf8')); let bad = 0; const say = (ok, text) => { bad += !ok; console.log(`${ok ? 'ok  ' : 'FIX '} ${text}`); };
    // The mark: the middle of its square, compared with the first frame. Compression leaves small differences.
    if (hasMark) { const m = 100, mark = ffmpeg(['-i', mp4, '-vf', `fps=${FPS},crop=${m}:${m}:${W / 2 - m / 2}:${H / 2 - m / 2}`, '-pix_fmt', 'gray', '-f', 'rawvideo', '-']), n = m * m; let worst = 0, where = 0;
    for (let f = 0; f < Math.min(total, mark.length / n); f++) { let i = cuts.length - 1; while (cuts[i] > f) i--; if (shots[i].alive) continue; let sum = 0; for (let k = 0; k < n; k++) sum += Math.abs(mark[f * n + k] - mark[k]); if (sum / n > worst) { worst = sum / n; where = i; } }
    say(worst < 8, `The mark holds still (largest change ${worst.toFixed(1)} of 255, in "${shots[where].name}").`); }
    // Flashing: light-dark-light swings in any one second, over a quarter of the picture. The squares are large, so letters that slide past are not counted as flashes. A rough guide only.
    const gw = W > H ? 16 : W < H ? 9 : 12, gh = W > H ? 9 : W < H ? 16 : 12, g = ffmpeg(['-i', mp4, '-vf', `fps=${FPS},scale=${gw}:${gh}:flags=area`, '-pix_fmt', 'gray', '-f', 'rawvideo', '-']), cells = gw * gh, lum = Float64Array.from({ length: 256 }, (_, v) => (v / 255) ** 2.2), swings = Array.from({ length: cells }, () => []), ref = Array.from({ length: cells }, (_, c) => lum[g[c]]), dir = new Int8Array(cells);
    for (let f = 1; f < g.length / cells; f++) for (let c = 0; c < cells; c++) { const v = lum[g[f * cells + c]], d = v - ref[c]; if (Math.abs(d) >= .1 && Math.min(v, ref[c]) < .8) { if (Math.sign(d) !== dir[c]) { swings[c].push(f); dir[c] = Math.sign(d); } ref[c] = v; } else if (Math.sign(d) === dir[c]) ref[c] = v; }
    let peak = 0, peakAt = 0; for (let f = 0; f < total; f++) { const count = swings.map(s => s.filter(x => x > f && x <= f + FPS).length / 2).sort((a, b) => b - a)[Math.floor(cells / 4)]; if (count > peak) { peak = count; peakAt = f / FPS; } }
    say(peak <= 3, `Flashing stays low (at most ${peak} light-dark swings in one second, near ${peakAt.toFixed(1)}s; the usual limit is 3). This is a rough check, not a medical one.`);
    { const last = (g.length / cells - 1) * cells; let far = 0; for (let c = 0; c < cells; c++) far += Math.abs(g[c] - g[last + c]); if (far / cells < 7) say(true, 'It loops: the last picture is the first one.'); }
    const heard = ffmpeg(['-i', mp4, '-vn', '-ac', '1', '-ar', '16000', '-f', 's16le', '-']); let loudest = 0, power = 0; for (let i = 0; i + 1 < heard.length; i += 2) { const v = heard.readInt16LE(i) / 32768; loudest = Math.max(loudest, Math.abs(v)); power += v * v; } const level = 10 * Math.log10(power / (heard.length / 2) + 1e-12);
    say(loudest < .999 && level > -32, `Sound: average ${level.toFixed(0)} dB, loudest ${(loudest * 100).toFixed(0)}% of full${loudest >= .999 ? ', so it may crackle' : level <= -32 ? ', which is very quiet' : ''}.`);
    say(total / FPS <= 60, `Length ${(total / FPS).toFixed(1)}s.`); say(!words.length, words.length ? `Words to look at: ${words.map(([s, t, why]) => `"${t}" in "${s}" ${why}`).join('; ')}.` : 'Every word is on the page and big enough to read.'); say(shots.at(-1).frames >= 45, `The last shot holds ${(shots.at(-1).frames / FPS).toFixed(1)}s.`);
    // Reading. Measured in every frame that was drawn. It cannot know what is meant to flash past, so it asks.
    if (read) { const look = (list, line, fine) => { if (!list.length) console.log(`ok   ${fine}`); list.slice(0, 6).forEach(v => console.log(`LOOK ${line(...v)}`)); if (list.length > 6) console.log(`     and ${list.length - 6} more like it.`); };
      look(read.short, (shot, text, has, want) => `"${text}" in "${shot}" can be read for ${has.toFixed(1)}s and needs about ${want.toFixed(1)}s. Hold it longer, or use fewer words.`, 'Every line stays long enough to read.'); look(read.over, (shot, a, b, q) => `"${a}" and "${b}" are printed over each other in "${shot}", from q = ${q.toFixed(2)}. Let one leave first.`, 'No words land on other words.'); } const left = starterLeft(path.dirname(out)); if (left) console.log(left); process.exitCode = bad ? 1 : 0;
  },
};
if (+process.versions.node.split('.')[0] < 22) stop('Universal Motion needs Node 22 or newer.');
await (commands[command] ?? (() => stop('Use: motion.mjs think <folder> "what it is about", motion.mjs brand <folder> <site>, motion.mjs new <folder> own | scene | launch | product | demo | edit | manifesto | aesthetic | words | data | still | pencil | pixel | paper, motion.mjs dry | sheet | strip | frame | render | clear | sound | takes | listen | sync | judge | check <folder>, motion.mjs keys <folder>, motion.mjs sounds <folder>, or motion.mjs beats <song>')))();
