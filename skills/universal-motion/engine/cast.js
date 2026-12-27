// Many things at once, and one thing in pieces. A crowd is how a film says "a lot" without a number, and pieces are how it says "look what is inside".

/**
 * The same things, arranged again and again: a wall of screens becomes a ring round a sentence, and the ring gives way to the one that matters.
 * items: picture names, or drawings q => svg round 0,0. All of them are w by h, so crop pictures to one shape first.
 * steps: [seconds, arrangement, options]. The first one is how it starts, and each thing sets off a moment after its neighbour.
 *   wall   fills the page and slides, every other row the other way     { speed }
 *   grid   all of them, neat, inside the page                           { room: [w, h] }
 *   ring   they turn round the middle, small behind and large in front   { speed, wide, high }
 *   fan    a hand of cards                                              { spread }
 *   pile   dropped on a table
 *   row    side by side, the picked one largest                         { pick, gap }
 *   one    the picked one comes to you and the rest leave                { pick, size, x, y }
 *   away   all of them leave
 * Any of them also takes x and y, the middle, and size, how large they are.
 * count repeats the items until there are that many. middle: q => svg is drawn inside a ring, between the far half and the near half.
 * crowd(['a.png', 'b.png', 'c.png'], [[0, 'wall'], [1.6, 'ring'], [3.4, 'one', { pick: 2 }]], { w: 480, h: 300, count: 40 })
 */
const crowd = (() => {
  // How each thing stands: x, y, size, turn, how near it is, how much of it shows. n things, i is this one, z the size of one thing.
  const middle = o => [o.x ?? W / 2, o.y ?? H / 2];
  const rows = (n, i, z, wide, high) => { const down = clamp(Math.round(Math.sqrt(n * (high / z.h) / (wide / z.w))), 1, n), across = Math.ceil(n / down), r = Math.floor(i / across), left = Math.min(across, n - r * across); return { r, c: i % across - (left - 1) / 2, down: Math.ceil(n / across), across }; };
  const stand = {
    wall: (i, n, q, z, o) => { const [x, y] = middle(o), wide = W * 1.36, high = H * 1.1, g = rows(n, i, z, wide, high), k = o.size ?? Math.max(wide / g.across / z.w, high / g.down / z.h) * .92, gap = k * z.w * 1.07; return [x + g.c * gap + (g.r % 2 ? 1 : -1) * (gap * .25 + (o.speed ?? 60) * (q - 1)), y + (g.r - (g.down - 1) / 2) * (k * z.h + k * z.w * .07), k, 0, .5, 1]; },
    grid: (i, n, q, z, o) => { const [x, y] = middle(o), [wide, high] = o.room ?? [W * .88, H * .8], g = rows(n, i, z, wide, high), k = o.size ?? Math.min(wide / g.across / z.w, high / g.down / z.h) * .9; return [x + g.c * k * z.w * 1.1, y + (g.r - (g.down - 1) / 2) * k * (z.h + z.w * .1), k, 0, .5, 1]; },
    // More than sixteen would be crumbs, so they stand on two or three rings, one above the other, each turning against its neighbour.
    ring: (i, n, q, z, o) => { const [x, y] = middle(o), floors = Math.min(3, Math.ceil(n / 16)), floor = i % floors, m = Math.ceil((n - floor) / floors), a = (Math.floor(i / floors) + floor * .5) / m * TAU + (floor % 2 ? -1 : 1) * q * (o.speed ?? .32), near = (Math.sin(a) + 1) / 2, k = (o.size ?? Math.min(.9, W * 2.1 / m / z.w, H * .5 / floors / z.h)) * mix(.5, 1.15, near); return [x + Math.cos(a) * (o.wide ?? W * .42), y + (floor - (floors - 1) / 2) * H * .3 + Math.sin(a) * (o.high ?? H * (floors > 1 ? .1 : .3)), k, 0, near, mix(.5, 1, near)]; },
    fan: (i, n, q, z, o) => { const [x, y] = middle(o), step = Math.min(11, (o.spread ?? 76) / n), a = (i - (n - 1) / 2) * step, k = o.size ?? Math.min(1, H * .52 / z.h), far = z.h * k * 2.1, r = a * Math.PI / 180; return [x + Math.sin(r) * far, y + (1 - Math.cos(r)) * far, k, a, i / n, 1]; },
    pile: (i, n, q, z, o) => { const [x, y] = middle(o), k = o.size ?? Math.min(1, H * .5 / z.h), s = z.w * k * .16; return [x + (rnd(i * 7 + 1) - .5) * s * 2, y + (rnd(i * 11 + 3) - .5) * s * 1.3, k, (rnd(i * 5 + 2) - .5) * 26, i / n, 1]; },
    row: (i, n, q, z, o) => { const [x, y] = middle(o), d = i - (o.pick ?? (n - 1) / 2), k = (o.size ?? Math.min(1, W * .42 / z.w)) * mix(1, .72, clamp(Math.abs(d))); return [x + d * (o.gap ?? z.w * (o.size ?? Math.min(1, W * .42 / z.w)) * .92), y, k, 0, 1 - clamp(Math.abs(d) / n), mix(1, .45, clamp(Math.abs(d)))]; },
    away: (i, n, q, z, o, was) => { const [x, y] = middle(o), [a, b, k, turn] = was ?? stand.grid(i, n, q, z, {}), dx = a - x || rnd(i) - .5, dy = b - y || rnd(i + 9) - .5, far = Math.hypot(dx, dy), out = Math.hypot(W, H) * .75; return [a + dx / far * out, b + dy / far * out, k * 1.25, turn + (rnd(i * 3) - .5) * 20, 1, 1]; },
    one: (i, n, q, z, o, was) => i === (o.pick ?? 0) ? [...middle(o), o.size ?? Math.min(W * .7 / z.w, H * .72 / z.h) * (1 + q * .004), 0, 2, 1] : stand.away(i, n, q, z, o, was),
  };
  return (items, steps, { w = 480, h = 300, r = 22, count = items.length, quick = 7, middle: inside, dark = .2 } = {}) => q => {
    const z = { w, h }, id = `crowd${clips++}`, n = Math.max(count, 1), gap = Math.min(.035, .5 / n); for (const [, name] of steps) if (!stand[name]) throw new Error(`No arrangement called '${name}'. There is: ${Object.keys(stand).join(', ')}`);
    const all = Array.from({ length: n }, (_, i) => {
      let now = stand[steps[0][1]](i, n, q, z, steps[0][2] ?? {});
      // The picked one goes first, and the others follow it in a loose order, never like a machine.
      for (const [t, name, o = {}] of steps.slice(1)) { const late = i === o.pick ? 0 : gap * (i + (rnd(i * 13 + 4) - .5) * 3), p = glide(q - t - Math.max(0, late), quick); if (p > 0) { const next = stand[name](i, n, q, z, o, now); now = now.map((v, j) => mix(v, next[j], p)); } }
      return { i, now };
    }).filter(({ now: [x, y, k, , , show_] }) => { const far = Math.hypot(w, h) * k / 2; return show_ > .01 && k > .01 && x > -far && x < W + far && y > -far && y < H + far; }).sort((a, b) => a.now[4] - b.now[4]);
    const one = ({ i, now: [x, y, k, turn, , show_] }) => { const it = items[i % items.length]; return at(x, y, (dark ? box(-w / 2 + 3, -h / 2 + h * .035, w, h, '#05050c', r, `opacity="${dark * .6}"`) + box(-w / 2 - 2, -h / 2 + h * .015, w + 4, h, '#05050c', r, `opacity="${dark * .5}"`) : '') + `<g clip-path="url(#${id})">${typeof it === 'function' ? it(q) : `<image href="${it}" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`}</g>`, { k, turn, fade: show_ }); };
    const split = inside ? all.findIndex(a => a.now[4] > .5) : -1, at_ = split < 0 ? all.length : split;
    return `<clipPath id="${id}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${r}"/></clipPath>` + all.slice(0, at_).map(one).join('') + (inside?.(q) ?? '') + all.slice(at_).map(one).join('');
  };
})();

/**
 * A real screenshot lies down in space and comes apart: the pieces that matter lift off, and the place each one came from stays marked, so it is still the same screen.
 * parts: [{ at: [x, y, w, h], up, label }]. at is where it is, in shares of the screenshot. up is how high, 1 to 3. label is said beside it, facing you.
 * open and close are the seconds it comes apart and goes back. Leave out close and it stays open.
 * The screenshot is also named in film({ pictures: ['app.png'] }). Labels are c on plate.
 * ui.apart('app.png', [{ at: [.3, .1, .6, .2], up: 1, label: 'Search' }, { at: [.3, .4, .6, .3], up: 2 }], { open: .6, close: 3.4, ground: air('haze', [...]) })
 */
ui.apart = (file, parts, { open = .5, close = 99, ground = air('haze', ['#17142b', '#3a2f63', '#7d5a9c', '#f0c9a8']), w = W * .62, x = W / 2, y = H * .54, r = 14, high = 130, c = WHITE, plate: plate_ = '#0d0b1a', side = '#8f8aa8', sheet = [1600, 1000], size = Math.min(W, H) * .042, flat = 1.18 } = {}) => q => {
  const drawn_ = typeof file === 'function', picture = drawn_ ? { width: sheet[0], height: sheet[1] } : PICTURES.get(file); if (!picture) throw new Error(`Add '${file}' to pictures in film({ ... })`);
  const h = w * picture.height / picture.width, id = `apart${clips++}`, p = glide(q - open, 4.6) - glide(q - close, 5.4), k = mix(flat, 1, p) * (1 + q * .005);
  // Two directions on the page, for across and for down the screenshot. Lying down, they are the two sides of a table seen from a corner.
  const a = [mix(1, .86, p) * k, mix(0, .34, p) * k], b = [mix(0, -.66, p) * k, mix(1, .5, p) * k], place = (u, v, z = 0) => [x + a[0] * (u - .5) * w + b[0] * (v - .5) * h, y + a[1] * (u - .5) * w + b[1] * (v - .5) * h - z];
  const lie = (z, inside) => { const [X, Y] = place(.5, .5, z); return `<g transform="matrix(${a[0]} ${a[1]} ${b[0]} ${b[1]} ${X} ${Y})">${inside}</g>`; }, screen = drawn_ ? `<g transform="translate(${-w / 2} ${-h / 2}) scale(${w / sheet[0]})">${file(q)}</g>` : `<image href="${file}" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
  /** One plate: its shadow on what is below, its edge, and its piece of the picture. */
  const plate = ([u, v, pw, ph], z, n, thick, corner) => { const X = (u - .5) * w, Y = (v - .5) * h, PW = pw * w, PH = ph * h; return Array.from({ length: 5 }, (_, i) => lie(z - thick * (1 - i / 5), box(X, Y, PW, PH, side, corner))).join('') + `<clipPath id="${id}${n}"><rect x="${X}" y="${Y}" width="${PW}" height="${PH}" rx="${corner}"/></clipPath>` + lie(z, `<g clip-path="url(#${id}${n})">${screen}</g><rect x="${X}" y="${Y}" width="${PW}" height="${PH}" rx="${corner}" fill="none" stroke="#fff" stroke-opacity="${.55 * p}" stroke-width="2"/>`); };
  let out = ground(q) + `<g opacity="${mix(.26, .34, p)}" filter="url(#soft)">${(([X, Y]) => `<g transform="matrix(${a[0]} ${a[1]} ${b[0]} ${b[1]} ${X} ${Y + 34})">${box(-w / 2, -h / 2, w, h, '#0a0a14', r)}</g>`)(place(.5, .5))}</g>` + plate([0, 0, 1, 1], 0, 'all', 10 * p, r);
  const lifted = parts.map((part, i) => ({ ...part, i, z: (part.up ?? 1) * high * k * Math.max(0, glide(q - open - .28 - i * .11 - rnd(i * 3 + 1) * .04, 6.5) - glide(q - close + .1 + i * .04, 8)) }));
  // What is higher is drawn later, so it covers what is below it.
  for (const { at: [u, v, pw, ph], i, z, up = 1 } of lifted.toSorted((m, n) => (m.up ?? 1) - (n.up ?? 1))) { if (z < .5) continue; const on = clamp(z / (up * high * .6)), X = (u - .5) * w, Y = (v - .5) * h;
    out += lie(0, box(X, Y, pw * w, ph * h, '#14102a', r * .7, `opacity="${.3 * on}"`)) + `<g filter="url(#soft)" opacity="${.3 * on}">${lie(z * .22, box(X, Y, pw * w, ph * h, '#0a0a14', r))}</g>` + [[u, v + ph], [u + pw, v + ph], [u + pw, v]].map(([m, n]) => { const [x0, y0] = place(m, n), [x1, y1] = place(m, n, z); return `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="${c}" stroke-opacity="${.45 * on}" stroke-width="2.500" stroke-dasharray="3 9" stroke-linecap="round"/>`; }).join('') + plate([u, v, pw, ph], z, i, 9, r * .7); }
  // Labels stand up and face you, on whichever side has more room.
  for (const { at: [u, v, pw, ph], i, z, label } of lifted) { if (!label) continue; const on = go(q, open + .75 + i * .11, .45) * (1 - go(q, close - .1, .2)); if (on <= 0) continue; const right = u + pw / 2 >= Math.min(.6, v + ph / 2), [px, py] = place(right ? u + pw : u, right ? v + ph * .3 : v + ph * .7, z), s = right ? 1 : -1, long = 70 * on, room = right ? W * .97 - px - 90 : px - 90 - W * .03, big = fit(label, size, Math.max(60, room));
    out += `<g opacity="${on}">${dot(px, py, 7, c)}<path d="M${px} ${py}h${s * long}" stroke="${c}" stroke-width="3" stroke-linecap="round"/>${box(right ? px + long : px - long - wide(label, big) - 36, py - big * .82, wide(label, big) + 36, big * 1.64, plate_, big * .82, 'opacity=".82"')}${word(px + s * (long + 18), py + big * .34, big, label, c, right ? 'start' : 'end')}</g>`; }
  return out;
};
