// What a director brings: light on every shape, one world that goes on living from shot to shot, a camera that moves through it, and an end worth stopping at.
// Each of these is the strong choice already made, so a film starts from good and not from flat.

/**
 * Shapes with light on them: a bright side, a dark side, an edge that catches it, and a shadow on the ground.
 *   form.glow(x, y, r, colour, strong)   form.shadow(x, y, w)
 *   form.ball(x, y, r, colour)   form.block(x, y, w, h, colour, round)   form.cut(d, colour)   any path, drawn round 0,0 or anywhere
 * light is where it comes from, [-1, -1] is up and to the left. deep is how dark the other side gets, 0 to 1. rim: a colour for light that comes from behind.
 */
const form = (() => {
  const glow = (x, y, r, c, strong = .8) => { const id = `glow${clips++}`; return r <= 0 || strong <= 0 ? '' : `<radialGradient id="${id}">${[[0, 1], [.12, .72], [.3, .36], [.55, .12], [.8, .025], [1, 0]].map(([o, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${(a * clamp(strong)).toFixed(3)}"/>`).join('')}</radialGradient><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`; };
  const lit = (tag, c, { light = [-.6, -.8], deep = .5, rim = null, soft = false } = {}) => {
    const id = `form${clips++}`, [u, v] = light, end = (s, k) => `${(.5 + s * k).toFixed(2)}`, line = `x1="${end(u, .5)}" y1="${end(v, .5)}" x2="${end(-u, .5)}" y2="${end(-v, .5)}"`, stops = list => list.map(([o, col, a]) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${a}"/>`).join('');
    return `<defs>${soft ? `<radialGradient id="${id}a" cx="${end(u, .24)}" cy="${end(v, .24)}" r=".78">` : `<linearGradient id="${id}a" ${line}>`}${stops([[0, '#fff', .42], [.28, '#fff', .1], [.5, '#000', 0], [1, '#05030f', deep]])}</${soft ? 'radial' : 'linear'}Gradient><linearGradient id="${id}b" ${line}>${stops(rim ? [[0, rim, 0], [.55, rim, 0], [1, rim, .95]] : [[0, '#fff', .75], [.4, '#fff', .06], [1, '#fff', 0]])}</linearGradient></defs>${tag(`fill="${c}"`)}${tag(`fill="url(#${id}a)"`)}${tag(`fill="none" stroke="url(#${id}b)" stroke-width="2.500"`)}`;
  };
  return {
    /** Soft light in the air, bright in the middle and gone at the edge. A circle in a see-through colour has an edge, and light never does. */
    glow,
    ball: (x, y, r, c, o) => lit(s => `<circle cx="${x}" cy="${y}" r="${Math.max(0, r)}" ${s}/>`, c, { soft: true, ...o }),
    block: (x, y, w, h, c, round = 0, o) => lit(s => `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${round}" ${s}/>`, c, o),
    cut: (d, c, o) => lit(s => `<path d="${d}" ${s}/>`, c, o),
    /** Where it touches the ground: x and y are the middle of the touching line, w how wide the thing is. Draw it before the thing. */
    shadow: (x, y, w, dark = .55) => `<g transform="translate(${x} ${y}) scale(1 .16)">${glow(0, 0, w * .85, '#04020c', dark)}${glow(0, 0, w * .5, '#04020c', dark)}</g>`,
  };
})();

/**
 * One world, and a camera in it. The world is drawn once, as large as the page, and lives by NOW, the second of the whole film. So what has grown stays grown, and what is lit stays lit, whichever shot is on.
 * hero: [x, y, width, height] of the thing that matters, x and y its middle. Then a framing is one word, and nobody has to work out numbers:
 *   'close'  larger than the page, a little to one side     'whole'  all of it, large, in the middle     'wide'  the whole world
 *   'left', 'right', 'top', 'bottom'  the hero stands on that half of the page, and the other half is free for words: say.beside
 * moves: [second in this shot, framing]. It glides from one to the next and never quite stands still. For any other spot a framing can be { x, y, k }: what it looks at, and how close, where 1 is everything.
 * behind: q => svg stays outside the camera, for a sky or an air that is too far away to move.
 *   camera(room, [[0, 'close'], [1.2, 'wide']], { hero: [1300, 560, 300, 520] })
 */
const camera = (world, moves, { hero = null, behind = () => '', quick = 3.2, drift = .022 } = {}) => {
  const frame_ = m => {
    if (typeof m !== 'string') return [m.x ?? W / 2, m.y ?? H / 2, Math.log(m.k ?? 1)]; if (m === 'wide') return [W / 2, H / 2, 0];
    // where the hero stands on the page, and how much of the page it may fill
    const how = { close: [.62, .56, 1.15, 1.3], whole: [.5, .52, .6, .7], left: [.27, .52, .4, .74], right: [.73, .52, .4, .74], top: [.5, .3, .74, .44], bottom: [.5, .68, .74, .46] }[m]; if (!how) throw new Error(`No framing called '${m}'. There is: close, whole, wide, left, right, top, bottom, or { x, y, k }`); if (!hero) throw new Error(`camera(..., { hero: [x, y, width, height] }) is missing, so '${m}' has nothing to look at`);
    const [x, y, w, h] = hero, [u, v, fw, fh] = how, k = Math.max(1, m === 'close' ? Math.min(5, Math.max(fw * W / w, fh * H / h) * .8) : Math.min(fw * W / w, fh * H / h)); return [x - (u - .5) * W / k, y - (v - .5) * H / k, Math.log(k)];
  };
  return q => {
    let v = frame_(moves[0][1]), last = moves[0][1]; for (const [t, m] of moves.slice(1)) { last = typeof m === 'string' || typeof last === 'string' ? m : { ...last, ...m }; const to = frame_(last), p = glide(q - t, quick); v = v.map((a, i) => mix(a, to[i], p)); }
    const k = Math.exp(v[2]) * (1 + drift * q), room = 1 / k / 2, x = k >= 1 ? clamp(v[0], W * room, W * (1 - room)) : W / 2, y = k >= 1 ? clamp(v[1], H * room, H * (1 - room)) : H / 2; // never past the edge of the world
    return `${behind(q)}<g transform="translate(${(W / 2 - x * k).toFixed(2)} ${(H / 2 - y * k).toFixed(2)}) scale(${k.toFixed(4)})">${world(NOW)}</g>`;
  };
};

/**
 * Words on the free side of a picture, one line after another, as large as fits and never off the page. side is where the words go: 'left', 'right', 'top' or 'bottom'.
 *   shot('it dims', 100, q => camera(room, [[0, 'right']], { hero })(q) + say.beside(['Yawn,', 'it dims.'], { side: 'left', c: CREAM })(q))
 */
say.beside = (lines, { side = 'left', c = '#ffffff', size = Math.min(W, H) * .15, from = .15, gap = .6, out = 99 } = {}) => q => {
  const list = [lines].flat(), across = side === 'left' || side === 'right', room = across ? W * .4 : W * .86, x = side === 'left' ? W * .25 : side === 'right' ? W * .75 : W / 2, k = Math.min(...list.map(t => fit(t, size, room))), step = k * 1.16, middle = across ? H * .5 : side === 'top' ? H * .17 : H * .84;
  return list.map((t, i) => say.rise(t, { x, y: middle + (i - (list.length - 1) / 2) * step + k * .34, size: k, c, from: from + i * gap, out })(q)).join('');
};

/**
 * The end, all of it: the thing from the film, its light behind the name, one true line, and the address large enough to read. Give the shot 90 frames or more.
 *   say.end({ name: 'Lull', line: 'Dims when you yawn.', address: 'lull.example', thing: lamp, ground: air('dawn', [...]), glow: '#ffb46b' })
 * thing: q => svg, drawn round 0,0 and about 300 high. It comes from the last shot, so give it from: [x, y, k], where it stood there, and it travels to its place.
 */
/** A long line in two, as even as it can be. */
const halves = t => { const w = t.split(' '), at_ = w.map((_, i) => i).slice(1), off = i => Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (!at_.length) return [t]; const i = at_.reduce((a, b) => off(b) < off(a) ? b : a); return [w.slice(0, i).join(' '), w.slice(i).join(' ')]; };
say.end = ({ name, line = '', address = '', thing = null, from = null, ground = null, c = '#ffffff', glow = '#ffd9a0', size = Math.min(W, H) * .27 }) => q => {
  const tall = H > W, set = thing ? (tall ? [.27, .53, .6, .7] : [.24, .635, .745, .875]) : (tall ? [0, .47, .55, .65] : [0, .52, .655, .82]), S = fit(name, size, W * .84), small = Math.min(W, H) * .052, two = line && fit(line, small, W * .84) < small * .8 ? halves(line) : [line], L = line && Math.min(...two.map(t => fit(t, small, W * .84))), A = address && fit(address, Math.min(W, H) * .048, W * .7);
  const p = glide(q, 5), stand = [W / 2, H * set[0], Math.min(tall ? 1.6 : 1, H * (tall ? .28 : .27) / 300)], now = from ? stand.map((v, i) => mix(from[i], v, p)) : stand, up = (at_, y, inside) => { const g = glide(q - at_, 7); return at(W / 2, y + (1 - g) * S * .18, inside, { fade: clamp(g * 1.6) }); }, w = address ? wide(address, A) + A * 1.9 : 0;
  return (ground ? ground(q) : bg('#0c0a14')) + form.glow(W / 2, H * (thing ? set[0] : set[1] - .06), Math.min(W, H) * mix(.5, .85, p), glow, .5 * mix(.5, 1, p)) + (thing ? at(now[0], now[1] - Math.sin(q * 1.5) * 4 * p, thing(q), { k: now[2] }) : '')
    + up(.12, H * set[1], word(0, 0, S, name, c)) + (line ? up(.42, H * set[2], two.map((t, i) => word(0, (i - (two.length - 1) / 2) * L * 1.3, L, t, c, 'middle', 'opacity=".86"')).join('')) : '')
    + (address ? up(.72, H * set[3], box(-w / 2, -A * 1.32, w, A * 2, c, A, 'fill-opacity=".12"') + box(-w / 2, -A * 1.32, w, A * 2, 'none', A, `stroke="${c}" stroke-opacity=".4" stroke-width="2"`) + word(0, 0, A, address, c)) : '');
};
