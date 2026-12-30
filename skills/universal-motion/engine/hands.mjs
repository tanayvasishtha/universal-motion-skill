// The hands: they touch a recorded thing again, never the same way twice. The work is done by hands.wasm, written in Blood (hands.blood has the source). It needs nothing from the outside and gives the same sound on every computer.
let hands = null, open = () => null;
/** Who opens hands.wasm is decided outside: sound.mjs does it in Node, a page can hand over the bytes it fetched. Without it every touch is a recording as it is. */
export const handsFrom = f => { hands = null; open = f; };
function load() {
  if (hands !== null) return hands; let bytes; try { bytes = open(); } catch { bytes = null; } if (!bytes) return hands = false;
  const e = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports; e.__wasm_call_ctors?.(); const ROOM = 48000 * 2, spots = {}, spot = (name, n) => { const had = spots[name]; if (had?.n >= n) return had.p; if (had) e.blood_free(had.p, had.n * 4); const p = e.blood_alloc(n * 4, 16) >>> 0; if (!p) throw new Error('hands: no memory'); spots[name] = { p, n }; return p; };
  const put = (name, x) => { if (!x.length) return 0; const p = spot(name, x.length); new Float32Array(e.memory.buffer, p, x.length).set(x); return p; };
  return hands = (what, a, b, tones, p, seed) => { const pa = put('a', a), pb = put('b', b), pt = put('t', tones), pp = put('p', p), out = spot('out', ROOM), r = what === 'touch' ? e.um_touch(pa, a.length, pb, b.length, pt, tones.length, pp, p.length, out, ROOM, seed) : e.um_let_go(pa, a.length, pt, tones.length, pp, p.length, out, ROOM, seed), n = Number(r & 0xffffffffn); return n ? { x: new Float32Array(e.memory.buffer, out, n).slice(), land: Number(r >> 32n) } : null; };
}
/** A new touch. a is the recording it begins like, b the one it rings like (or null), each { x, hit, tones }. move is how far from the usual place it may be struck, in dB, and hard goes from 0, a fingertip, over .5 to 1, a nail. null when there are no hands. */
export function newTouch(a, b, seed, { speed = 1, move = 6, hard = .5, edge = .012 } = {}) { const h = load(); return h ? h('touch', a.x, b?.x ?? [], (b ?? a).tones ?? [], [a.hit, b?.hit ?? 0, speed, move, hard, edge, 9], seed >>> 0) : null; }
/** A thing that is let go: it lands, and lands again, softer and quicker, until it lies still. With stretch above 1 it rolls and comes to rest. */
export function letGo(a, seed, { speed = 1, move = 7, hard = .5, gap = .13, stretch = .62, keep = .5, most = 8 } = {}) { const h = load(); return h ? h('let go', a.x, [], a.tones ?? [], [a.hit, 0, speed, move, hard, .012, 9, gap, stretch, keep, most], seed >>> 0) : null; }
