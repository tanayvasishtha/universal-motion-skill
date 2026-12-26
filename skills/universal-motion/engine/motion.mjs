#!/usr/bin/env node
// Universal Motion: films from code, footage and screenshots. No packages: it drives your own Chrome and ffmpeg.
import { spawn, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ENGINE = path.dirname(fileURLToPath(import.meta.url)), FPS = 30, PARTS = ['index.html', 'kit.js', 'moves.js', 'look.js', 'sights.js', 'play.js'];
const [command, folder, ...rest] = process.argv.slice(2);
const stop = message => { console.error(message); process.exit(1); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

function chromePath() {
  const local = process.env.LOCALAPPDATA ?? '', found = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', local && `${local}/Google/Chrome/Application/chrome.exe`, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => p && existsSync(p));
  return found ?? stop('Google Chrome was not found. Set CHROME to its full path.');
}

async function openChrome() {
  const profile = mkdtempSync(path.join(tmpdir(), 'motion-'));
  // CDPScreenshotNewSurface makes each frame about 14 times faster to capture.
  const child = spawn(chromePath(), ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--hide-scrollbars', '--no-first-run', '--force-color-profile=srgb', '--enable-features=CDPScreenshotNewSurface', 'about:blank'], { stdio: 'ignore' });
  const portFile = path.join(profile, 'DevToolsActivePort');
  for (let i = 0; !existsSync(portFile) || !readFileSync(portFile, 'utf8').includes('\n'); i++) { if (i > 100) { child.kill(); stop('Chrome did not start.'); } await sleep(100); }
  const base = `http://127.0.0.1:${readFileSync(portFile, 'utf8').split('\n')[0]}`;
  const connect = async url => { const ws = new WebSocket(url), waiting = new Map(); let id = 0; await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; }); ws.onmessage = m => { const d = JSON.parse(m.data), w = waiting.get(d.id); if (w) { waiting.delete(d.id); d.error ? w.no(new Error(d.error.message)) : w.ok(d.result); } }; return (method, params = {}) => new Promise((ok, no) => { waiting.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params })); }); };
  const page = async url => {
    // The tab Chrome opened with. A new tab would sit behind it, and Chrome updates a hidden tab only once a second.
    const target = (await (await fetch(`${base}/json/list`)).json()).find(t => t.type === 'page'), send = await connect(target.webSocketDebuggerUrl);
    const run = async code => { const r = await send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
    await send('Page.navigate', { url: 'about:blank' }); await send('Page.navigate', { url });
    for (let i = 0; !(await run('document.readyState === "complete" && location.protocol === "file:"').catch(() => false)); i++) { if (i > 600) throw new Error('The film page did not open.'); await sleep(50); }
    if (!(await run('!!window.ready'))) throw new Error(`film.js has an error: ${(await run('window.trouble ?? []')).join('; ')}`);
    const info = await run('window.ready'); if (info.width) await send('Emulation.setDeviceMetricsOverride', { width: info.width, height: info.height, deviceScaleFactor: 1, mobile: false });
    return { info, run, shoot: async f => { await run(`frame(${f})`); return Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 96, optimizeForSpeed: true })).data, 'base64'); } };
  };
  const close = async () => { try { const v = await (await fetch(`${base}/json/version`)).json(); await (await connect(v.webSocketDebuggerUrl))('Browser.close'); } catch { child.kill(); } await Promise.race([new Promise(r => child.exitCode === null ? child.on('exit', r) : r()), sleep(3000)]); try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {} };
  return { page, close };
}

// One soft mallet note per cut. The cuts play a tune, so the timing of the edit is the score.
function score({ cuts, shots, total, tune }) {
  const rate = 48000, out = new Float64Array(Math.ceil(total / FPS * rate)), scale = tune.scale ?? [0, 2, 4, 7, 9], root = tune.root ?? 262, melody = tune.notes ?? [0, 2, 4, 2, 5, 4, 2, 3, 5, 7, 5, 4, 6, 7, 9];
  const hz = n => root * 2 ** ((scale[((n % scale.length) + scale.length) % scale.length] + 12 * Math.floor(n / scale.length)) / 12);
  const note = (t, f, gain, length = .55, fade = 6) => { const from = Math.floor(t * rate), n = Math.floor(length * rate); for (let i = 0; i < n && from + i < out.length; i++) { const s = i / rate, e = Math.min(1, s / .012) * Math.exp(-fade * s) * Math.min(1, (length - s) / .03); out[from + i] += gain * e * (Math.sin(TAU * f * s) + .18 * Math.sin(2 * TAU * f * s) * Math.exp(-14 * s)); } };
  const thump = (t, gain) => { const from = Math.floor(t * rate); let phase = 0; for (let i = 0; i < .35 * rate && from + i < out.length; i++) { const s = i / rate; phase += TAU * (55 + 65 * Math.exp(-14 * s)) / rate; out[from + i] += gain * Math.sin(phase) * Math.min(1, s / .008) * Math.exp(-9 * s); } };
  const TAU = Math.PI * 2;
  // tune: { style: 'drive', bpm: 120 } is a heartbeat, a low string that follows the notes, and air that gathers before each thump.
  if (tune.style === 'drive') {
    const beat = 60 / (tune.bpm ?? 120), length = total / FPS, last = cuts.at(-1) / FPS, hits = [...cuts.filter((c, i) => shots[i].thump).map(c => c / FPS), last]; let soft = 0, softer = 0, seed = 1; const air = () => (seed = seed * 16807 % 2147483647) / 1073741823.5 - 1;
    for (let t = 0, n = 0; t < last - .01; t += beat, n++) if (!shots[Math.max(0, cuts.findLastIndex(c => c / FPS <= t + .01))].quiet) { thump(t, n % 4 ? .5 : .75); if (n >= 4) thump(t + beat * .5, .16); }
    cuts.forEach((c, i) => { const from = c / FPS, long = (shots[i].frames / FPS) + .1, f = hz(melody[i % melody.length]) / 4, a = Math.floor(from * rate), n = Math.floor(Math.min(long, length - from) * rate); for (let k = 0; k < n; k++) { const x = k / rate, e = Math.min(1, x / .04) * Math.min(1, (long - x) / .1) * (.7 + .3 * Math.exp(-3 * x)); let v = 0; for (let h = 1; h < 7; h++) v += Math.sin(TAU * f * h * x + h * .4 * Math.sin(TAU * .7 * x)) / h ** 1.5; if (a + k < out.length) out[a + k] += .13 * e * v; } });
    for (const t of hits) { thump(t, .9); const from = Math.max(0, t - beat * 3); for (let k = Math.floor(from * rate); k < Math.min(out.length, (t + 1.6) * rate); k++) { const x = k / rate, e = x < t ? ((x - from) / (t - from)) ** 3 * .22 : .2 * Math.exp(-3.2 * (x - t)); soft += .12 * (air() - soft); softer += .12 * (soft - softer); out[k] += softer * e * 4; } }
    [0, 2, 4, 5].forEach((n, k) => note(last + k * .09, hz(n), .1, 3, 1.3));
  } else cuts.forEach((c, i) => { const t = c / FPS, s = shots[i], end = i === cuts.length - 1; if (s.thump || end) thump(t, .45); if (s.quiet) return; if (end) { [0, 2, 3, 5, 7].forEach((n, k) => note(t + k * .06, hz(n), .15, 2.4, 1.8)); return; } const n = melody[i % melody.length]; note(t, hz(n), .22); note(t, hz(n - 5), .10, .5, 7); });
  const pcm = Buffer.alloc(out.length * 2), tail = .4 * rate; out.forEach((v, i) => pcm.writeInt16LE(Math.round(Math.tanh(v * 1.4) * .8 * Math.min(1, (out.length - i) / tail) * 32767), i * 2));
  const head = Buffer.alloc(44); head.write('RIFF', 0); head.writeUInt32LE(36 + pcm.length, 4); head.write('WAVEfmt ', 8); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22); head.writeUInt32LE(rate, 24); head.writeUInt32LE(rate * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34); head.write('data', 36); head.writeUInt32LE(pcm.length, 40); return Buffer.concat([head, pcm]);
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
const withFilm = async work => { const dir = path.resolve(folder ?? stop('Name the film folder.')); if (!existsSync(path.join(dir, 'film.js'))) stop(`No film.js in ${dir}`); for (const f of PARTS) cpSync(path.join(ENGINE, f), path.join(dir, f)); mkdirSync(path.join(dir, 'out'), { recursive: true }); const chrome = await openChrome(), url = pathToFileURL(path.join(dir, 'index.html')).href; try { prepare(dir, (await chrome.page(url + '#needs')).info); return await work(chrome, url + '#render', path.join(dir, 'out'), dir); } finally { await chrome.close(); } };

const commands = {
  new: async () => { const dir = path.resolve(folder ?? stop('Name the new folder.')); const from = path.join(ENGINE, `starter-${rest[0] ?? 'edit'}.js`); if (!existsSync(from)) stop('Pick a style: edit, product, words, data or still.'); if (existsSync(path.join(dir, 'film.js'))) stop('That folder already has a film.js.'); mkdirSync(dir, { recursive: true }); for (const f of PARTS) cpSync(path.join(ENGINE, f), path.join(dir, f)); cpSync(from, path.join(dir, 'film.js')); console.log(`Edit ${path.join(dir, 'film.js')}, and open index.html beside it to watch.`); },
  sheet: () => withFilm(async (chrome, url, out) => { const p = await chrome.page(url), { cuts, shots, total } = p.info, dir = mkdtempSync(path.join(tmpdir(), 'motion-sheet-')); for (let i = 0; i < cuts.length; i++) writeFileSync(path.join(dir, `${String(i).padStart(3, '0')}.jpg`), await p.shoot(cuts[i] + Math.floor(shots[i].frames * .8))); ffmpeg(['-i', path.join(dir, '%03d.jpg'), '-vf', `scale=480:-1,tile=4x${Math.ceil(cuts.length / 4)}:padding=8:color=0x222222`, '-frames:v', '1', path.join(out, 'sheet.png')]); rmSync(dir, { recursive: true, force: true }); shots.forEach((s, i) => console.log(`${String(i + 1).padStart(2)}  ${(cuts[i] / FPS).toFixed(2)}s  ${String(s.frames).padStart(2)}f  ${s.name}`)); console.log(`${(total / FPS).toFixed(1)}s in all. Look at ${path.join(out, 'sheet.png')}`); }),
  // Six moments of each shot in a row, first frame to last. Name some shots by number to see only those: strip my-film 3 5
  strip: () => withFilm(async (chrome, url, out) => { const p = await chrome.page(url), { cuts, shots } = p.info, pick = rest.length ? rest.map(n => +n - 1).filter(n => shots[n]) : shots.map((_, i) => i), dir = mkdtempSync(path.join(tmpdir(), 'motion-strip-')); if (!pick.length) stop(`Shots go from 1 to ${shots.length}.`); let n = 0; for (const i of pick) for (let k = 0; k < 6; k++) writeFileSync(path.join(dir, `${String(n++).padStart(3, '0')}.jpg`), await p.shoot(cuts[i] + Math.round((shots[i].frames - 1) * k / 5))); ffmpeg(['-i', path.join(dir, '%03d.jpg'), '-vf', `scale=${p.info.width > p.info.height ? 320 : 230}:-1,tile=6x${pick.length}:padding=6:color=0x222222`, '-frames:v', '1', path.join(out, 'strip.png')]); rmSync(dir, { recursive: true, force: true }); console.log(`Rows: ${pick.map(i => `${i + 1} ${shots[i].name}`).join(', ')}. Look at ${path.join(out, 'strip.png')}`); }),
  frame: () => withFilm(async (chrome, url, out) => { const p = await chrome.page(url), n = +rest[0]; if (!(n >= 0 && n < p.info.total)) stop(`Pick a frame from 0 to ${p.info.total - 1}.`); writeFileSync(path.join(out, `frame-${n}.jpg`), await p.shoot(n)); console.log(path.join(out, `frame-${n}.jpg`)); }),
  render: () => withFilm(async (chrome, url, out, dir) => {
    const film = await chrome.page(url), { info } = film, own = info.music && (typeof info.music === 'string' ? { file: info.music } : info.music), wav = own ? path.resolve(dir, own.file) : path.join(out, 'tune.wav'), mp4 = path.join(out, 'film.mp4'), length = info.total / FPS; if (own && !existsSync(wav)) stop(`${own.file} is not in the film folder.`); if (!own) writeFileSync(wav, score(info));
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', ...(own ? ['-ss', String(own.from ?? 0)] : []), '-i', wav, '-map', '0:v', '-map', '1:a', ...(own ? ['-af', `apad,afade=t=out:st=${Math.max(0, length - .8)}:d=0.8`] : []), '-c:v', 'libx264', '-crf', '18', '-preset', 'fast', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '160k', '-t', String(length), '-movflags', '+faststart', mp4], { stdio: ['pipe', 'inherit', 'inherit'] }), done = new Promise((ok, no) => { ff.on('error', no); ff.on('close', c => c ? no(new Error('ffmpeg failed')) : ok()); });
    for (let f = 0; f < info.total; f++) { if (f && f % 90 === 0) console.log(`${f} of ${info.total} frames`); if (!ff.stdin.write(await film.shoot(f))) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await done; info.words = await film.run('words()'); writeFileSync(path.join(out, 'film.json'), JSON.stringify(info)); console.log(mp4);
  }),
  // Where the beats of a song are, so cuts can land on them.
  beats: () => {
    const rate = 8000, hop = 80, step = rate / hop, raw = ffmpeg(['-i', path.resolve(folder ?? stop('Name the song.')), '-ac', '1', '-ar', String(rate), '-f', 's16le', '-']), n = Math.floor(raw.length / 2 / hop); let low = 0;
    const bass = new Float64Array(n), all = new Float64Array(n); for (let i = 0; i < n; i++) { for (let k = 0; k < hop; k++) { const v = raw.readInt16LE((i * hop + k) * 2) / 32768; low += .1 * (v - low); bass[i] += low * low; all[i] += v * v; } }
    const rise = Float64Array.from({ length: n }, (_, i) => i < 3 ? 0 : Math.max(0, Math.log1p(300 * bass[i]) - Math.log1p(300 * bass[i - 3])) + .4 * Math.max(0, Math.log1p(300 * all[i]) - Math.log1p(300 * all[i - 3])));
    const mean = rise.reduce((a, b) => a + b, 0) / n; let best = { score: -1 };
    for (let bpm = 70; bpm < 180; bpm += .25) { const gap = 60 / bpm * step; for (let p = 0; p < gap; p += 2) { let sum = 0, count = 0; for (let t = p; t < n; t += gap) { const i = Math.round(t); sum += Math.max(rise[i] ?? 0, rise[i + 1] ?? 0, rise[i - 1] ?? 0) - mean; count++; } const score = sum / count * Math.sqrt(count); if (score > best.score) best = { score, bpm, first: p / step }; } }
    if (!(best.score > 0)) stop('No beat was found.'); const frames = 60 / best.bpm * FPS; console.log(`${best.bpm} beats a minute, the first at ${best.first.toFixed(2)}s. One beat is ${frames.toFixed(2)} frames.\nUse music: { file: '${path.basename(folder)}', from: ${best.first.toFixed(2)} } then tempo(${best.bpm}) at the top of film.js, and give each shot beat(from, to) frames.`);
  },
  check: async () => {
    const out = path.join(path.resolve(folder ?? stop('Name the film folder.')), 'out'), mp4 = path.join(out, 'film.mp4'); if (!existsSync(mp4)) stop('Render the film first.');
    const { cuts, shots, total, width: W, height: H, mark: hasMark, words } = JSON.parse(readFileSync(path.join(out, 'film.json'), 'utf8')); let bad = 0; const say = (ok, text) => { bad += !ok; console.log(`${ok ? 'ok  ' : 'FIX '} ${text}`); };
    // The mark: the middle of its square, compared with the first frame. Compression leaves small differences.
    if (hasMark) { const m = 100, mark = ffmpeg(['-i', mp4, '-vf', `crop=${m}:${m}:${W / 2 - m / 2}:${H / 2 - m / 2}`, '-pix_fmt', 'gray', '-f', 'rawvideo', '-']), n = m * m; let worst = 0, where = 0;
    for (let f = 0; f < Math.min(total, mark.length / n); f++) { let i = cuts.length - 1; while (cuts[i] > f) i--; if (shots[i].alive) continue; let sum = 0; for (let k = 0; k < n; k++) sum += Math.abs(mark[f * n + k] - mark[k]); if (sum / n > worst) { worst = sum / n; where = i; } }
    say(worst < 8, `The mark holds still (largest change ${worst.toFixed(1)} of 255, in "${shots[where].name}").`); }
    // Flashing: light-dark-light swings in any one second, over a quarter of the picture. A rough guide only.
    const gw = W > H ? 32 : 18, gh = W >= H ? 18 : 32, g = ffmpeg(['-i', mp4, '-vf', `scale=${gw}:${gh}:flags=area`, '-pix_fmt', 'gray', '-f', 'rawvideo', '-']), cells = gw * gh, lum = Float64Array.from({ length: 256 }, (_, v) => (v / 255) ** 2.2), swings = Array.from({ length: cells }, () => []), ref = Array.from({ length: cells }, (_, c) => lum[g[c]]), dir = new Int8Array(cells);
    for (let f = 1; f < g.length / cells; f++) for (let c = 0; c < cells; c++) { const v = lum[g[f * cells + c]], d = v - ref[c]; if (Math.abs(d) >= .1 && Math.min(v, ref[c]) < .8) { if (Math.sign(d) !== dir[c]) { swings[c].push(f); dir[c] = Math.sign(d); } ref[c] = v; } else if (Math.sign(d) === dir[c]) ref[c] = v; }
    let peak = 0, peakAt = 0; for (let f = 0; f < total; f++) { const count = swings.map(s => s.filter(x => x > f && x <= f + FPS).length / 2).sort((a, b) => b - a)[Math.floor(cells / 4)]; if (count > peak) { peak = count; peakAt = f / FPS; } }
    say(peak <= 3, `Flashing stays low (at most ${peak} light-dark swings in one second, near ${peakAt.toFixed(1)}s; the usual limit is 3). This is a rough check, not a medical one.`);
    say(total / FPS <= 60, `Length ${(total / FPS).toFixed(1)}s.`); say(!words.length, words.length ? `Words to look at: ${words.map(([s, t, why]) => `"${t}" in "${s}" ${why}`).join('; ')}.` : 'Every word is on the page and big enough to read.'); say(shots.at(-1).frames >= 45, `The last shot holds ${(shots.at(-1).frames / FPS).toFixed(1)}s.`); process.exitCode = bad ? 1 : 0;
  },
};
if (+process.versions.node.split('.')[0] < 22) stop('Universal Motion needs Node 22 or newer.');
await (commands[command] ?? (() => stop('Use: motion.mjs new <folder> edit | product | words | data | still, motion.mjs sheet | strip | frame | render | check <folder>, or motion.mjs beats <song>')))();
