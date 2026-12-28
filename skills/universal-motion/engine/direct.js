// What a director brings: light on every shape, one world that goes on living from shot to shot, a camera that moves through it, and an end worth stopping at.
// Each of these is the strong choice already made, so a film starts from good and not from flat.

/**
 * Shapes with light on them: a bright side, a dark side, an edge that catches it, and a shadow on the ground.
 *   form.planet(x, y, r, 'sea' | 'gas' | 'rock' | 'star' | 'ice' | 'rings')   worlds, each with a surface of its own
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
    /** A world with a surface. c changes its main colour. A star shines, so it has no dark side. */
    planet: (x, y, r, kind = 'rock', c = null, { turn = -14, seed = 1 } = {}) => {
      if (r <= 0) return ''; const base = c ?? { sea: '#2f7fd6', gas: '#cf9a68', rock: '#a9a29a', star: '#ffb52e', ice: '#8fd3e8', rings: '#dcc08a' }[kind]; if (!base) throw new Error(`No planet called '${kind}'. There is: sea, gas, rock, star, ice, rings`);
      const id = `planet${clips++}`, patch = (a, b, w, h, col, o, s) => { const ps = Array.from({ length: 14 }, (_, i) => { const an = i / 14 * TAU, k = .72 + rnd(seed * 91 + s * 17 + i) * .5; return [a + Math.cos(an) * w * k, b + Math.sin(an) * h * k]; }), half = (p, q) => `${((p[0] + q[0]) / 2).toFixed(3)} ${((p[1] + q[1]) / 2).toFixed(3)}`, d = `M${half(ps[13], ps[0])}` + ps.map((p, i) => `Q${p[0].toFixed(3)} ${p[1].toFixed(3)} ${half(p, ps[(i + 1) % 14])}`).join(''); return `<path d="${d}z" fill="${col}" stroke="${col}" stroke-width=".05" stroke-linejoin="round" opacity="${o}"/>`; };
      const band = (v, h, col, o) => `<path d="M-1.1 ${v}C-.5 ${(v - .03).toFixed(3)} .3 ${(v + .05).toFixed(3)} 1.1 ${v}V${(v + h).toFixed(3)}C.4 ${(v + h + .05).toFixed(3)}-.4 ${(v + h - .04).toFixed(3)}-1.1 ${(v + h).toFixed(3)}z" fill="${col}" opacity="${o}"/>`;
      const skin = r < 7 ? '' : kind === 'sea' ? [[-.42, -.42, .4, .26], [-.2, .34, .22, .38], [.5, -.3, .36, .3], [.6, .36, .2, .16], [0, -.98, .5, .14]].map((p, i) => patch(...p, i > 3 ? '#f4fbff' : i % 2 ? '#5aa65c' : '#7fb562', .95, i)).join('') + [[-.5, -.02, .5, .05], [.3, .12, .42, .05], [.1, -.62, .36, .05], [-.1, .74, .4, .05]].map((p, i) => patch(...p, '#ffffff', .72, i + 9)).join('')
        : kind === 'gas' || kind === 'rings' ? [[-.86, .16, '#fff3dc', .35], [-.58, .13, '#7a4527', .34], [-.36, .1, '#fff3dc', .5], [-.16, .2, '#8f4f2c', .42], [.12, .1, '#fff3dc', .45], [.32, .15, '#7a4527', .3], [.6, .1, '#fff3dc', .3], [.78, .2, '#5f3820', .35]].map(b => band(...b)).join('') + (kind === 'gas' ? '<ellipse cx=".34" cy=".26" rx=".21" ry=".115" fill="#fff0da" opacity=".55"/><ellipse cx=".34" cy=".26" rx=".16" ry=".08" fill="#c0522f"/>' : '')
        : kind === 'rock' ? many(16, i => { const a = rnd(seed * 7 + i) * TAU, d = Math.sqrt(rnd(seed * 7 + i + 40)) * .88, k = .05 + rnd(seed + i + 80) * .13; return `<ellipse cx="${(Math.cos(a) * d).toFixed(3)}" cy="${(Math.sin(a) * d).toFixed(3)}" rx="${k.toFixed(3)}" ry="${(k * .9).toFixed(3)}" fill="#1a1420" opacity=".2"/><ellipse cx="${(Math.cos(a) * d + .012).toFixed(3)}" cy="${(Math.sin(a) * d + .014).toFixed(3)}" rx="${(k * .86).toFixed(3)}" ry="${(k * .78).toFixed(3)}" fill="${base}" opacity=".7"/>`; })
        : kind === 'ice' ? [[-.5, .2, '#ffffff', .22], [0, .12, '#ffffff', .16], [.4, .3, '#2a6f9a', .2]].map(b => band(...b)).join('') : many(26, i => { const a = rnd(seed * 5 + i) * TAU, d = Math.sqrt(rnd(seed * 5 + i + 60)) * .92; return patch(Math.cos(a) * d, Math.sin(a) * d, .06 + rnd(i + 3) * .14, .04 + rnd(i + 8) * .08, i % 3 ? '#fff0a8' : '#f0731a', i % 3 ? .3 : .34, i + 20); });
      const inside = `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${r})"><clipPath id="${id}"><circle r="1"/></clipPath><g clip-path="url(#${id})"><circle r="1.02" fill="${base}"/>${skin}</g></g>`, ring = up => kind !== 'rings' ? '' : `<g transform="translate(${x} ${y}) rotate(${turn})" fill="none"><path d="M${-r * 1.62} 0A${r * 1.62} ${r * .42} 0 0 ${up} ${r * 1.62} 0" stroke="#e8d3a6" stroke-width="${r * .2}" opacity=".85"/><path d="M${-r * 1.94} 0A${r * 1.94} ${r * .5} 0 0 ${up} ${r * 1.94} 0" stroke="#bfa273" stroke-width="${r * .1}" opacity=".7"/></g>`;
      if (kind === 'star') return glow(x, y, r * 2.5, base, .75) + inside + `<radialGradient id="${id}s"><stop offset="0" stop-color="#fff8d8" stop-opacity=".85"/><stop offset=".55" stop-color="#ffe08a" stop-opacity=".35"/><stop offset=".86" stop-color="#ff9a2e" stop-opacity=".1"/><stop offset="1" stop-color="#ff6a1a" stop-opacity=".75"/></radialGradient><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}s)"/>`;
      return ring(1) + (kind === 'sea' || kind === 'ice' ? glow(x, y, r * 1.5, base, .5) : '') + inside + `<radialGradient id="${id}d" cx=".3" cy=".24" r=".86"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".36" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#03020c" stop-opacity=".22"/><stop offset="1" stop-color="#03020c" stop-opacity=".86"/></radialGradient><circle cx="${x}" cy="${y}" r="${r * 1.004}" fill="url(#${id}d)"/>` + ring(0);
    },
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

/**
 * Anything as a sticker: a thick pale edge cut round it, and a soft shadow. Put it on a person, a cat, a picture, a word. edge is how wide, c its colour. peel: 0 is flat, 1 is just lifted off the sheet, so 1 - spring(q, .2) sticks it down.
 *   at(500, 700, form.sticker(actor.cat({ how: 'flat' }), { peel: 1 - spring(q, .2) }), { turn: -6 })
 */
form.sticker = (inside, { edge = 9, c = '#ffffff', peel = 0 } = {}) => { const id = `stick${clips++}`, up = Math.max(0, peel); return `<filter id="${id}" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="${edge}" result="wide"/><feGaussianBlur in="wide" stdDeviation="1.6"/><feComponentTransfer result="cut"><feFuncA type="linear" slope="6" intercept="-2.4"/></feComponentTransfer><feFlood flood-color="${c}"/><feComposite in2="cut" operator="in" result="edge"/><feGaussianBlur in="cut" stdDeviation="${3 + up * 12}"/><feOffset dx="${2 + up * 10}" dy="${5 + up * 26}"/><feComponentTransfer result="shade"><feFuncR type="linear" slope="0"/><feFuncG type="linear" slope="0"/><feFuncB type="linear" slope="0"/><feFuncA type="linear" slope="${.34 - Math.min(1, up) * .12}"/></feComponentTransfer><feMerge><feMergeNode in="shade"/><feMergeNode in="edge"/><feMergeNode in="SourceGraphic"/></feMerge></filter><g transform="scale(${1 + up * .12}) rotate(${up * -7})"><g filter="url(#${id})">${inside}</g></g>`; };

/**
 * Words on a strip of card, for a picture that is full: a room, a landscape, footage. They can be read whatever is behind them. lines come one after another, `gap` seconds apart. at: 'top' 'bottom' 'top left' 'bottom left' 'bottom right' and so on.
 *   say.card(['Happy birthday,', 'Nani.'], { at: 'top', on: '#fff6df', c: '#3a2230' })(q)
 */
say.card = (lines, { at: where = 'bottom left', c = '#ffffff', on = '#14121c', size = Math.min(W, H) * .1, from = .15, gap = .6, round = 6 } = {}) => q => {
  const list = [lines].flat(), pad = .26, k = Math.min(...list.map(t => fit(t, size, W * .84))), step = k * 1.44, edge = Math.min(W, H) * .075, left = where.includes('left'), right = where.includes('right'), top = where.includes('top') ? edge : where.includes('bottom') ? H - edge - step * list.length + step - k * 1.34 : H / 2 - step * list.length / 2;
  return list.map((t, i) => { const p = spring(q, from + i * gap, { stiff: 260, damp: 22 }), w = wide(t, k) + k * pad * 2, x = left ? edge : right ? W - edge - w : W / 2 - w / 2, y = top + i * step; return p > .01 ? mask(x - 4, y - 4, (w + 8) * clamp(p), k * 1.34 + 12, `<g transform="translate(${((p - 1) * k * .3).toFixed(1)} 0)">${box(x, y, w, k * 1.34, on, round)}${word(x + k * pad, y + k * .99, k, t, c, 'start')}</g>`) : ''; }).join('');
};

/** A fat word with a solid side, like a sign in a sweet shop. Each letter lands on its own, a little crooked. deep is how thick it is, side the colour of the side. One or two short words. */
say.block = (text, { x = W / 2, y = H / 2, size = 300, c = '#ffffff', side = '#6a4fd8', deep = .1, gap = .05, from = 0, room = W * .84 } = {}) => q => { const k = fit(text, size, room), list = [...text], total = wide(text, k); let left = x - total / 2;
  const put = list.map((t, i) => { const w = wide(text.slice(0, i + 1), k) - wide(text.slice(0, i), k), p = spring(q, from + i * gap, { stiff: 240, damp: 15 }), here = left + w / 2; left += w; return [here, w, p, t, i]; }).filter(v => v[2] > .02 && v[3] !== ' ');
  const layer = (dy, colour, line) => put.map(([a, , p, t, i]) => `<g transform="translate(${a} ${y + dy - k * .35}) rotate(${((rnd(i * 5 + 3) - .5) * 7).toFixed(2)}) scale(${p})"><g stroke="${line}" stroke-width="${k * .075}" stroke-linejoin="round" paint-order="stroke">${word(0, k * .35, k, t, colour)}</g></g>`).join('');
  return Array.from({ length: 6 }, (_, i) => layer(k * deep * (1 - i / 6), side, side)).join('') + layer(0, c, side); };

/**
 * One shape opens into a tunnel of itself, turning as it comes: a button, a tile, a badge that was pressed. A new one is born every `every` seconds, so give it the beat, 60 / bpm, and each lands on the music.
 * shape is a path round 0,0, about 100 from the middle to the edge. mark is drawn on top, still, round 0,0. It covers the page after about two seconds and is a good way into the next place.
 *   form.nest('M-70-70H70V70H-70z', ['#ff5b2e', '#ffd9c7', '#0e1514'], { every: 60 / 124, mark: logo })(q)
 */
form.nest = (shape, colours, { x = W / 2, y = H / 2, every = .48, first = 1, speed = 2.3, turn = 24, from = 0, mark = '' } = {}) => q => {
  const u = q - from; if (u < 0) return ''; const born = Math.floor(u / every), far = Math.hypot(W, H) / 60; let s = '';
  for (let i = Math.max(0, born - 14); i <= born; i++) { const age = u - i * every, k = first * spring(age, 0, { stiff: 260, damp: 19 }) * Math.exp(speed * Math.max(0, age - .1)); if (k > far * 3 || k < .01) continue; s += `<g transform="translate(${x} ${y}) rotate(${((i % 2 ? -1 : 1) * turn * (.35 + age * .55) + i * 11).toFixed(2)}) scale(${k.toFixed(4)})"><path d="${shape}" transform="translate(3 5)" fill="#05030f" opacity=".22"/><path d="${shape}" fill="${colours[i % colours.length]}"/></g>`; }
  return s + (mark ? at(x, y, mark, { k: 1 + .06 * Math.max(0, 1 - (u % every) / .18) }) : '');
};

/**
 * One line that runs through a film and carries the eye with it. Give every point the second at which the line is there: [x, y, second]. Corners are round. Points may lie far outside the page, and form.follow takes the camera along.
 *   const rope = form.thread([[200, 800, 0], [900, 800, onbeat(2)], [900, 300, onbeat(3)], [1900, 300, onbeat(4)]], { c: '#ff5b2e', width: 22 });
 *   rope(q) draws it. rope.tip(q) is { x, y, turn }, so something can ride on the end. tail: 600 lets go of everything more than 600 behind.
 * Put a sound on the corners, with the same seconds, and the picture plays the line.
 */
form.thread = (points, { c = '#ff5b2e', width = 20, round = 90, tail = 0 } = {}) => {
  const way = [], stops = []; let long = 0; const put = (x, y) => { const last = way.at(-1); if (last) long += Math.hypot(x - last[0], y - last[1]); way.push([x, y, long]); };
  points.forEach(([x, y, t], i) => { const a = points[i - 1], b = points[i + 1]; if (!a || !b) { put(x, y); stops.push([t, long]); return; }
    const da = Math.hypot(x - a[0], y - a[1]), db = Math.hypot(b[0] - x, b[1] - y), r = Math.min(round, da / 2, db / 2), p = [x + (a[0] - x) * r / (da || 1), y + (a[1] - y) * r / (da || 1)], n = [x + (b[0] - x) * r / (db || 1), y + (b[1] - y) * r / (db || 1)];
    for (let k = 0; k <= 12; k++) { const u = k / 12; put((1 - u) ** 2 * p[0] + 2 * u * (1 - u) * x + u * u * n[0], (1 - u) ** 2 * p[1] + 2 * u * (1 - u) * y + u * u * n[1]); if (k === 6) stops.push([t, long]); } });
  const reach = q => { let i = stops.findIndex(s => s[0] > q); if (i === 0) return 0; if (i < 0) return long; const [t0, a] = stops[i - 1], [t1, b] = stops[i], p = (q - t0) / (t1 - t0); return mix(a, b, mix(p, 1 - (1 - p) ** 3, .55)); };
  const spot = far => { let i = way.findIndex(w => w[2] >= far); if (i < 1) i = 1; const a = way[i - 1], b = way[i] ?? a, p = clamp((far - a[2]) / Math.max(1e-6, b[2] - a[2])); return { x: mix(a[0], b[0], p), y: mix(a[1], b[1], p), turn: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI }; };
  const rope = q => { const far = reach(q), from = tail ? Math.max(0, far - tail) : 0; if (far <= from) return ''; if (WATCH) for (const [t] of stops) WATCH.push([NOW - q + t, NOW - q + t]); const s = spot(from), e = spot(far); return `<path d="M${s.x.toFixed(1)} ${s.y.toFixed(1)}${way.filter(w => w[2] > from && w[2] < far).map(w => `L${w[0].toFixed(1)} ${w[1].toFixed(1)}`).join('')}L${e.x.toFixed(1)} ${e.y.toFixed(1)}" fill="none" stroke="${c}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`; };
  rope.tip = q => spot(reach(q)); rope.stops = stops.map(s => s[0]); return rope;
};
/** The camera runs beside the end of a thread, a breath behind it, through a world that may be much larger than the page. world: q => svg. to: 'wide' at the end pulls back to { x, y, k } from that second on. */
form.follow = (world, rope, { k = 1, lag = .16, wide: back = null, from = 99, time = .9 } = {}) => q => {
  let x = 0, y = 0; for (let i = 0; i < 7; i++) { const t = rope.tip(Math.max(0, q - lag * i / 3)); x += t.x / 7; y += t.y / 7; } let near = k;
  if (back) { const p = go(q, from, time, ease.both); x = mix(x, back.x, p); y = mix(y, back.y, p); near = k * (back.k / k) ** p; }
  return `<g transform="translate(${(W / 2 - x * near).toFixed(2)} ${(H / 2 - y * near).toFixed(2)}) scale(${near.toFixed(4)})">${world(q)}</g>`;
};

/**
 * One becomes many. Copies of a thing are dealt out behind it, one on each half beat, wait long enough to be counted, and fold back into the first: "one file, forty formats", "one prompt, eight shots".
 * inside is svg round 0,0, or (i) => svg to give each copy its own. to: [x, y] is how far the last one goes. back: the second when they are all home again.
 *   form.copies(card, { count: 7, to: [620, -260], from: onbeat(1), gap: onbeat(.5), back: onbeat(7) })(q)
 */
form.copies = (inside, { x = W / 2, y = H / 2, count = 7, to = [W * .3, -H * .2], from = .2, gap = .12, back = 99, small = .62, how = { stiff: 260, damp: 20 } } = {}) => q => {
  const draw = typeof inside === 'function' ? inside : () => inside, home = back < 99 ? go(q, back - .34, .34, ease.in) : 0; let s = '';
  for (let i = count; i > 0; i--) { const p = arrive(q, from + (i - 1) * gap, how) * (1 - home); if (p <= .004) continue; const u = i / count * p; s += at(x + to[0] * u, y + to[1] * u, draw(i), { k: mix(1, small, u), fade: Math.min(1, p * 3) }); }
  const hit = back < 99 && q >= back ? .09 * Math.exp(-(q - back) * 9) * Math.cos((q - back) * 26) : 0; return s + at(x, y, draw(0), { k: 1 + hit });
};

/**
 * How large things really are, in one move. The camera starts on the smallest and pulls back, and back, until the largest fills the page and the first is a speck beside it. The sizes are true: nobody draws them, they come from the numbers.
 * things: [{ name, said, size, look }], smallest first. look is 'sea', 'gas', 'rock', 'star', 'ice' or 'rings' for a world with a surface. size is the width in any unit, the same for all. said is that number for people. For anything else draw(r, q) gives a drawing round 0,0 with a radius of r, or give only c for a lit ball.
 * line: what it means, as one or two short lines, said over the last picture while the first thing is still a speck in it. Then you need no other end.
 * It takes (hold + move) seconds for each thing, so three things need about 9 seconds, and 3 more with a line: shot('how large', 360, show.scale([...], { line: [...] })).
 *   show.scale([{ name: 'Earth', said: '12,742 km', size: 12742, look: 'sea' }, { name: 'Jupiter', said: '139,820 km', size: 139820, look: 'gas' }], { line: ['Everybody you know', 'is on the small one.'] })
 */
show.scale = (things, { hold = 1.4, move = 1.5, gap = .1, c = '#ffffff', ground = air('haze', ['#090a18', '#191b38', '#372d60', '#8d7fd6']), size = Math.min(W, H) * .13, from = 0, line = [] } = {}) => q => {
  if (things.some((t, i) => !(t.size > 0) || i && t.size < things[i - 1].size)) throw new Error('show.scale needs a size for each thing, the smallest first');
  const tall = H > W, even = W === H, D = Math.min(W * .56, H * .56) * (even && [line].flat().length ? .74 : 1), Y = H * (tall ? .5 : even && [line].flat().length ? .53 : .6), spots = []; things.forEach((t, i) => spots.push(i ? spots[i - 1] + things[i - 1].size / 2 + t.size * (.5 + gap) : 0));
  // Which two things the camera is between, and how far along. The view grows evenly to the eye, and the place it looks at grows with it, so the pull back is one straight line.
  const u = Math.max(0, q - from), n = Math.min(things.length - 1, Math.floor(u / (hold + move))), p = n < things.length - 1 ? ease.both(clamp((u - n * (hold + move) - hold) / move)) : 0, a = things[n].size, b = things[Math.min(n + 1, things.length - 1)].size, seen = a * (b / a) ** p, s = D / seen * (1 + .008 * u); // and it never quite stands still
  const eye = p && b > a * 1.001 ? mix(spots[n], spots[n + 1], (1 - a / seen) / (1 - a / b)) : mix(spots[n], spots[Math.min(n + 1, things.length - 1)], p);
  const drawn_ = things.map((t, i) => { const r = t.size * s / 2, x = W / 2 + (spots[i] - eye) * s; if (x - r > W || x + r < 0 || r < .4) return ''; return at(x, Y, t.draw ? t.draw(r, q) : t.look ? form.planet(0, 0, r, t.look, t.c) : form.glow(0, 0, r * 1.5, t.c ?? c, .22) + form.ball(0, 0, r, t.c ?? c)); }).join('');
  // The one from before is named below, and the very first above, so nobody forgets what the speck is.
  const tags = things.map((t, i) => { const r = t.size * s / 2, x = W / 2 + (spots[i] - eye) * s, on = clamp(n === i ? (p - .7) / .3 : n === i + 1 ? (i === 0 && things.length === 3 ? 1 : 1 - p * 4) : i === 0 && n > 1 ? 1 : 0) * (r < D * .3 ? 1 : 0), k = Math.min(W, H) * .036; if (!on || x < 0) return ''; const room = wide(t.name, k) / 2 + W * .025; const up = i === 0 && n > 0 && things.length > 2 ? -1 : 1; return at(0, 0, `<path d="M${x} ${Y + (r + 10) * up}V${Y + (r + 60) * up}" stroke="${c}" stroke-width="3" stroke-linecap="round"/>` + word(Math.max(room, x), Y + (up > 0 ? r + 64 + k : -r - 78), k, t.name, c), { fade: on * .85 }); }).join('');
  const said = things.map((t, i) => { const t0 = i * (hold + move), on = (i ? clamp((u - t0 + .3) / .35) : 1) * (i < things.length - 1 ? 1 - clamp((u - t0 - hold - .1) / .3) : 1); return on ? at(0, (1 - on) * 20, word(W / 2, H * (tall ? .165 : .115), size * .5, t.name, c, 'middle', 'opacity=".8"') + word(W / 2, H * (tall ? .165 : .115) + size * 1.02, fit(t.said ?? '', size, W * .86), t.said ?? '', c), { fade: on }) : ''; }).join('');
  const when = (things.length - 1) * (hold + move) + 1.5, lines = [line].flat(), side = W > H, room = side ? W * .27 : W * .86, big = lines.length ? Math.min(...lines.map(t => fit(t, Math.min(W, H) * (even ? .078 : .1), room))) : 0;
  const meant = lines.map((t, i) => say.rise(t, { x: side ? W * .84 : W / 2, y: (side ? Y : H * (tall ? .77 : .855)) + (i - (side ? (lines.length - 1) / 2 : 0)) * big * 1.14 + (side ? big * .34 : 0), size: big, c, from: from + when + i * .45 })(q)).join('');
  return ground(q) + drawn_ + tags + said + meant;
};
