#!/usr/bin/env node
// Universal Motion: a film where the mark never moves. No packages: it drives your own Chrome and ffmpeg.
import { spawn, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ENGINE = path.dirname(fileURLToPath(import.meta.url)), FPS = 30, W = 1920, H = 1080;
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
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false }); await send('Page.navigate', { url });
    for (let i = 0; !(await run('document.readyState === "complete" && location.protocol === "file:"').catch(() => false)); i++) { if (i > 100) throw new Error('The film page did not open.'); await sleep(50); }
    if (!(await run('!!window.ready'))) throw new Error('film.js has an error. Open index.html in Chrome and look at the console.');
    const info = await run('window.ready');
    return { info, shoot: async f => { await run(`frame(${f})`); return Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 96, optimizeForSpeed: true })).data, 'base64'); } };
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
  cuts.forEach((c, i) => { const t = c / FPS, s = shots[i], end = i === cuts.length - 1; if (s.thump || end) thump(t, .45); if (s.quiet) return; if (end) { [0, 2, 3, 5, 7].forEach((n, k) => note(t + k * .06, hz(n), .15, 2.4, 1.8)); return; } const n = melody[i % melody.length]; note(t, hz(n), .22); note(t, hz(n - 5), .10, .5, 7); });
  const pcm = Buffer.alloc(out.length * 2), tail = .4 * rate; out.forEach((v, i) => pcm.writeInt16LE(Math.round(Math.tanh(v * 1.4) * .8 * Math.min(1, (out.length - i) / tail) * 32767), i * 2));
  const head = Buffer.alloc(44); head.write('RIFF', 0); head.writeUInt32LE(36 + pcm.length, 4); head.write('WAVEfmt ', 8); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22); head.writeUInt32LE(rate, 24); head.writeUInt32LE(rate * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34); head.write('data', 36); head.writeUInt32LE(pcm.length, 40); return Buffer.concat([head, pcm]);
}

const ffmpeg = args => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { maxBuffer: 2 ** 30 }); if (r.error) stop('ffmpeg was not found. Install it and try again.'); if (r.status) stop(String(r.stderr)); return r.stdout; };
const withFilm = async work => { const dir = path.resolve(folder ?? stop('Name the film folder.')); if (!existsSync(path.join(dir, 'film.js'))) stop(`No film.js in ${dir}`); for (const f of ['index.html', 'kit.js', 'play.js']) cpSync(path.join(ENGINE, f), path.join(dir, f)); mkdirSync(path.join(dir, 'out'), { recursive: true }); const chrome = await openChrome(); try { return await work(chrome, pathToFileURL(path.join(dir, 'index.html')).href + '#render', path.join(dir, 'out')); } finally { await chrome.close(); } };

const commands = {
  new: async () => { const dir = path.resolve(folder ?? stop('Name the new folder.')); if (existsSync(path.join(dir, 'film.js'))) stop('That folder already has a film.js.'); mkdirSync(dir, { recursive: true }); for (const f of ['index.html', 'kit.js', 'play.js']) cpSync(path.join(ENGINE, f), path.join(dir, f)); cpSync(path.join(ENGINE, 'starter.js'), path.join(dir, 'film.js')); console.log(`Edit ${path.join(dir, 'film.js')}, and open index.html beside it to watch.`); },
  sheet: () => withFilm(async (chrome, url, out) => { const p = await chrome.page(url), { cuts, shots, total } = p.info, dir = mkdtempSync(path.join(tmpdir(), 'motion-sheet-')); for (let i = 0; i < cuts.length; i++) writeFileSync(path.join(dir, `${String(i).padStart(3, '0')}.jpg`), await p.shoot(cuts[i] + Math.floor(shots[i].frames * .8))); ffmpeg(['-i', path.join(dir, '%03d.jpg'), '-vf', `scale=480:-1,tile=4x${Math.ceil(cuts.length / 4)}:padding=8:color=0x222222`, '-frames:v', '1', path.join(out, 'sheet.png')]); rmSync(dir, { recursive: true, force: true }); shots.forEach((s, i) => console.log(`${String(i + 1).padStart(2)}  ${(cuts[i] / FPS).toFixed(2)}s  ${String(s.frames).padStart(2)}f  ${s.name}`)); console.log(`${(total / FPS).toFixed(1)}s in all. Look at ${path.join(out, 'sheet.png')}`); }),
  frame: () => withFilm(async (chrome, url, out) => { const p = await chrome.page(url), n = +rest[0]; if (!(n >= 0 && n < p.info.total)) stop(`Pick a frame from 0 to ${p.info.total - 1}.`); writeFileSync(path.join(out, `frame-${n}.jpg`), await p.shoot(n)); console.log(path.join(out, `frame-${n}.jpg`)); }),
  render: () => withFilm(async (chrome, url, out) => {
    const film = await chrome.page(url), { info } = film, wav = path.join(out, 'tune.wav'), mp4 = path.join(out, 'film.mp4'); writeFileSync(wav, score(info));
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', wav, '-c:v', 'libx264', '-crf', '18', '-preset', 'fast', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '160k', '-t', String(info.total / FPS), '-movflags', '+faststart', mp4], { stdio: ['pipe', 'inherit', 'inherit'] }), done = new Promise((ok, no) => { ff.on('error', no); ff.on('close', c => c ? no(new Error('ffmpeg failed')) : ok()); });
    for (let f = 0; f < info.total; f++) { if (f && f % 90 === 0) console.log(`${f} of ${info.total} frames`); if (!ff.stdin.write(await film.shoot(f))) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await done; writeFileSync(path.join(out, 'film.json'), JSON.stringify(info)); console.log(mp4);
  }),
  check: async () => {
    const out = path.join(path.resolve(folder ?? stop('Name the film folder.')), 'out'), mp4 = path.join(out, 'film.mp4'); if (!existsSync(mp4)) stop('Render the film first.');
    const { cuts, shots, total } = JSON.parse(readFileSync(path.join(out, 'film.json'), 'utf8')); let bad = 0; const say = (ok, text) => { bad += !ok; console.log(`${ok ? 'ok  ' : 'FIX '} ${text}`); };
    // The mark: the middle of its square, compared with the first frame. Compression leaves small differences.
    const m = 100, mark = ffmpeg(['-i', mp4, '-vf', `crop=${m}:${m}:${W / 2 - m / 2}:${H / 2 - m / 2}`, '-pix_fmt', 'gray', '-f', 'rawvideo', '-']), n = m * m; let worst = 0, where = 0;
    for (let f = 0; f < Math.min(total, mark.length / n); f++) { let i = cuts.length - 1; while (cuts[i] > f) i--; if (shots[i].alive) continue; let sum = 0; for (let k = 0; k < n; k++) sum += Math.abs(mark[f * n + k] - mark[k]); if (sum / n > worst) { worst = sum / n; where = i; } }
    say(worst < 8, `The mark holds still (largest change ${worst.toFixed(1)} of 255, in "${shots[where].name}").`);
    // Flashing: light-dark-light swings in any one second, over a quarter of the picture. A rough guide only.
    const gw = 32, gh = 18, g = ffmpeg(['-i', mp4, '-vf', `scale=${gw}:${gh}:flags=area`, '-pix_fmt', 'gray', '-f', 'rawvideo', '-']), cells = gw * gh, lum = Float64Array.from({ length: 256 }, (_, v) => (v / 255) ** 2.2), swings = Array.from({ length: cells }, () => []), ref = Array.from({ length: cells }, (_, c) => lum[g[c]]), dir = new Int8Array(cells);
    for (let f = 1; f < g.length / cells; f++) for (let c = 0; c < cells; c++) { const v = lum[g[f * cells + c]], d = v - ref[c]; if (Math.abs(d) >= .1 && Math.min(v, ref[c]) < .8) { if (Math.sign(d) !== dir[c]) { swings[c].push(f); dir[c] = Math.sign(d); } ref[c] = v; } else if (Math.sign(d) === dir[c]) ref[c] = v; }
    let peak = 0, peakAt = 0; for (let f = 0; f < total; f++) { const count = swings.map(s => s.filter(x => x > f && x <= f + FPS).length / 2).sort((a, b) => b - a)[Math.floor(cells / 4)]; if (count > peak) { peak = count; peakAt = f / FPS; } }
    say(peak <= 3, `Flashing stays low (at most ${peak} light-dark swings in one second, near ${peakAt.toFixed(1)}s; the usual limit is 3). This is a rough check, not a medical one.`);
    say(total / FPS <= 15, `Length ${(total / FPS).toFixed(1)}s.`); say(shots.at(-1).frames >= 45, `The last shot holds ${(shots.at(-1).frames / FPS).toFixed(1)}s.`); process.exitCode = bad ? 1 : 0;
  },
};
if (+process.versions.node.split('.')[0] < 22) stop('Universal Motion needs Node 22 or newer.');
await (commands[command] ?? (() => stop('Use: motion.mjs new | sheet | frame | render | check  <folder>')))();
