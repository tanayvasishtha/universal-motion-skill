// Two shapes that act. A pair of eyes is the smallest cast there is: they wake up, look, listen, think, work and are glad, and they can turn into other pairs, such as a pause button, two reels or the two l's of a word.
//
//   shot('it wakes', 90, q => bg('#d8371f') + eyes([[0, 'shut'], [.6, 'open'], [1.3, 'blink'], [1.7, 'open', { look: [-1, 0] }], [2.3, 'glad']])(q))
//
// Each step is [second, pose, { look, size, apart, c }]. apart is how far from each other they are, 1 is normal. Keep them in the same place from shot to shot while the world behind them changes: then everybody watches the eyes, and one drawing carries a whole film. Give each change a sound of its own.
const DOTS_ = 64, loop_ = f => Array.from({ length: DOTS_ }, (_, i) => f(i / DOTS_)), there_ = p => p < .5 ? p * 2 : 2 - p * 2;
/** A line through these corners, there and back. */
const fold_ = pts => loop_(p => { const k = there_(p) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(k)); return [mix(pts[i][0], pts[i + 1][0], k - i), mix(pts[i][1], pts[i + 1][1], k - i)]; });
/** A closed shape through these corners, from the top and round by the right. */
const ring_ = pts => loop_(p => { const k = p * pts.length, i = Math.floor(k) % pts.length, a = pts[i], b = pts[(i + 1) % pts.length]; return [mix(a[0], b[0], k - Math.floor(k)), mix(a[1], b[1], k - Math.floor(k))]; });
const upright_ = (h, x = 0, y = 0) => fold_([[x, y - h / 2], [x, y + h / 2]]);
// Each pose gives one eye. s is -1 for the left one and 1 for the right, t the seconds since it began. 100 is the height of an open eye, line is how thick it is, hole is 1 when you can see through the middle.
const POSES = {
  open: s => ({ x: s * 48, line: 44, pts: upright_(56) }),
  wide: s => ({ x: s * 54, line: 54, pts: upright_(74) }),
  small: s => ({ x: s * 40, line: 34, pts: upright_(16) }),
  shut: s => ({ x: s * 48, line: 10, pts: fold_([[22 * s, 0], [-22 * s, 0]]) }),
  sleepy: s => ({ x: s * 48, line: 26, pts: fold_([[-9, 10], [9, 10]]) }),
  glad: s => ({ x: s * 50, line: 17, pts: loop_(p => { const a = Math.PI * (1 + there_(p)); return [Math.cos(a) * 26, 16 + Math.sin(a) * 34]; }) }),
  wink: s => s < 0 ? POSES.open(s) : POSES.glad(s),
  stern: s => ({ x: s * 52, line: 32, pts: fold_([[s * 26, -14], [-s * 26, 14]]) }),
  cross: s => ({ x: s * 48, line: 20, pts: fold_([[-s * 20, -22], [s * 20, 0], [-s * 20, 22]]) }),
  listen: (s, t) => ({ x: s * 48, line: 44, pts: upright_(34 + 62 * (HEARD ? hear.level(s < 0 ? 'low' : 'high') : .5 + .5 * Math.sin(t * 9 + s))) }),
  think: (s, t) => { const a = t * 5.2 + (s > 0 ? 0 : Math.PI); return { x: Math.cos(a) * 42, y: Math.sin(a) * 42, line: 42, pts: upright_(1) }; },
  work: (s, t) => ({ x: s * 48, y: -14 * Math.max(0, Math.sin(t * 13 + (s > 0 ? Math.PI : 0))), line: 44, pts: upright_(30) }),
  done: s => ({ x: s * 56, line: 19, pts: fold_([[-28, 2], [-8, 23], [30, -25]]) }),
  pause: s => ({ x: s * 40, line: 26, pts: ring_([[-8, -60], [8, -60], [8, 60], [-8, 60]]) }),
  play: s => ({ x: 0, line: 20, pts: s < 0 ? ring_([[-42, -56], [6, -29], [6, 29], [-42, 56]]) : ring_([[4, -30], [54, 0], [54, 0], [4, 30]]) }),
  equals: s => ({ x: 0, y: s * 24, line: 24, pts: fold_([[-46, 0], [46, 0]]) }),
  code: s => ({ x: s * 60, line: 20, pts: fold_([[-s * 16, -36], [s * 20, 0], [-s * 16, 36]]) }),
  round: s => ({ x: s * 66, line: 18, hole: 1, pts: loop_(p => { const a = p * TAU - Math.PI / 2; return [Math.cos(a) * 46, Math.sin(a) * 46]; }) }),
  one: () => ({ x: 0, line: 100, pts: upright_(1) }),
};
/**
 * x, y      the middle of the pair.   size   the height of an open eye, 260 for a hero
 * c         the colour. A step can change it: [2, 'done', { c: '#ffd24a' }]
 * look      [-1 to 1, -1 to 1], where they look. The far eye gets narrower, and what they sit `on` leans along
 * on        a picture round 0,0 behind them, such as an app icon 2.6 times as wide as `size`. Your logo wakes up
 * soft      a glow round them, 0 to 1
 * Two steps called 'blink' are blinks. All others change the shape in about a quarter of a second. With no blink of yours they blink by themselves, now and then.
 */
const eyes = (steps, o = {}) => q => {
  const v = (name, other) => { const x = o[name] ?? other; return typeof x === 'function' ? x(q) : x; }, X = v('x', W / 2), Y = v('y', H / 2), size = v('size', 260), poses = steps.filter(s => s[1] !== 'blink'), winks = steps.filter(s => s[1] === 'blink').map(s => s[0]), f = size / 100;
  for (const [, name] of poses) if (!POSES[name]) throw new Error(`No pose called '${name}'. There is: ${Object.keys(POSES).join(', ')}, and blink.`);
  let n = 0; poses.forEach((s, i) => { if (q >= s[0]) n = i; }); const [now_, was] = [poses[n], poses[Math.max(0, n - 1)]], p = n ? spring(q, now_[0], { stiff: 520, damp: 30 }) : 1, even = clamp(p), last = (i, name) => { for (let j = i; j >= 0; j--) if (poses[j][2]?.[name] !== undefined) return poses[j][2][name]; return name === 'look' ? v('look', [0, 0]) : name === 'c' ? v('c', '#ffffff') : 1; };
  const a = last(Math.max(0, n - 1), 'look'), b = last(n, 'look'), look = [mix(a[0], b[0], p), mix(a[1], b[1], p)], k = f * mix(last(Math.max(0, n - 1), 'size'), last(n, 'size'), p), c = tint_(last(Math.max(0, n - 1), 'c'), last(n, 'c'), even), apart = mix(last(Math.max(0, n - 1), 'apart'), last(n, 'apart'), p), own = !winks.length && ['open', 'wide'].includes(now_[1]) && q > now_[0] + .5 ? Math.abs(((q + .9) % 2.9) - 2.8) : 9, dip = [...winks.map(t => Math.abs(q - t - .07)), own].reduce((m, d) => Math.min(m, d), 9), lid = dip < .1 ? Math.max(.07, (dip / .1) ** 1.5) : 1;
  let paint = '';
  for (const s of [-1, 1]) { const A = POSES[was[1]](s, q - was[0]), B = POSES[now_[1]](s, q - now_[0]), m = (i, j) => mix(i, j, p), x = m(A.x ?? 0, B.x ?? 0), y = m(A.y ?? 0, B.y ?? 0), line = Math.max(1, m(A.line, B.line)), hole = mix(A.hole ?? 0, B.hole ?? 0, even), thin = 1 - Math.max(0, look[0] * Math.sign(x || s)) * .3, dx = look[0] * 40, dy = look[1] * 34, pts = A.pts.map((u, i) => [m(u[0], B.pts[i][0]), m(u[1], B.pts[i][1])]);
    paint += `<g transform="translate(${((x * apart + dx) * k).toFixed(2)} ${((y + dy) * k).toFixed(2)}) scale(${(k * thin * (1 + (1 - lid) * .18)).toFixed(4)} ${(k * lid).toFixed(4)})"><path d="M${pts.map(u => `${u[0].toFixed(2)} ${u[1].toFixed(2)}`).join('L')}Z" fill="${c}" fill-opacity="${(1 - hole).toFixed(3)}" stroke="${c}" stroke-width="${line.toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"/></g>`; }
  const id = `eyes${Math.round(X)}_${Math.round(Y)}`, soft = v('soft', 0), on = v('on', null);
  return `<g transform="translate(${X} ${Y})">${on ? `<g transform="translate(${look[0] * size * .06} ${look[1] * size * .05}) skewY(${(look[0] * 2.5).toFixed(2)}) scale(${(1 - Math.abs(look[0]) * .05).toFixed(4)} ${(1 - Math.abs(look[1]) * .04).toFixed(4)})">${on}</g>` : ''}${soft ? `<filter id="${id}" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="${size * .22}"/></filter><g filter="url(#${id})" opacity="${soft}">${paint}</g>` : ''}${paint}</g>`;
};
/** One colour on its way to another. Anything that is not #rrggbb, such as a gradient, changes at once. */
const tint_ = (a, b, p) => a === b || !/^#[\da-f]{6}$/i.test(a) || !/^#[\da-f]{6}$/i.test(b) ? (p < .5 ? a : b) : `#${[1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(p))).toString(16).padStart(2, '0')).join('')}`;
