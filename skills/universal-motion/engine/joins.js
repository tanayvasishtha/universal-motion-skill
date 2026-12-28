// From one shot to the next: shot(name, frames, draw, { enter: 'whip' }). The old shot keeps moving while the new one comes in.
//   enterFrames  how long it takes. Each has its own natural length, so leave it out first
//   enterColour  for slab, dip and the paper of tear and page
//   enterSound   most bring a soft sound of their own. Name another, or false for none
//   match        for 'match' only: [[x, y, size], [x, y, size]], the same thing in the old shot and in the new one
//   portal       for 'portal' only: [x, y, r], a round hole in the old shot. Or { x, y, r, path }, any shape drawn round 0,0, with r the largest circle that fits in it
// p runs from 0 to 1 over the change, a is the old picture and b the new one.
const JOIN_FRAMES = { fade: 14, dip: 18, whip: 11, dive: 14, doors: 20, slices: 18, tear: 24, page: 26, ink: 28, melt: 22, leak: 24, match: 26, portal: 24, blocks: 20 };
const enter = (() => {
const joinId = () => `j${clips++}`, about = (x, y, k, turn = 0) => `translate(${x} ${y}) rotate(${turn}) scale(${k}) translate(${-x} ${-y})`;
/** Smears a picture along x and y, the way a fast camera does. */
const smeared = (inside, x, y = x, move = '') => { if (x < .5 && y < .5) return `<g transform="${move}">${inside}</g>`; const id = joinId(); return `<filter id="${id}" filterUnits="userSpaceOnUse" x="${-W}" y="${-H}" width="${W * 3}" height="${H * 3}" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${x.toFixed(1)} ${y.toFixed(1)}"/></filter><g filter="url(#${id})"><g transform="${move}">${inside}</g></g>`; };
const cutOut = (shape, inside, move = '') => { const id = joinId(); return `<clipPath id="${id}">${shape}</clipPath><g transform="${move}"><g clip-path="url(#${id})">${inside}</g></g>`; };
/** One picture used in several places is only drawn once. */
const shared = a => { const id = joinId(); return [`<defs><g id="${id}">${a}</g></defs>`, `<use href="#${id}"/>`]; };
const calm = p => p * p * (3 - 2 * p), fast = p => { const e = v => ease.both(clamp(v)); return (e(p + .02) - e(p - .02)) / .04; };

return {
  push: (a, b, p) => { const e = ease.both(p) * W; return `<g transform="translate(${-e} 0)">${a}</g><g transform="translate(${W - e} 0)">${b}</g>`; },
  lift: (a, b, p) => { const e = ease.both(p) * H; return `<g transform="translate(0 ${-e * .35})">${a}</g><g transform="translate(0 ${H - e})">${b}</g>`; },
  iris: (a, b, p) => a + cutOut(`<circle cx="${W / 2}" cy="${H / 2}" r="${ease.both(p) * Math.hypot(W, H) / 2}"/>`, b),
  zoom: (a, b, p) => { const e = ease.both(p); return `<g transform="${about(W / 2, H / 2, mix(.72, 1, e))}">${b}</g><g transform="${about(W / 2, H / 2, 1 + e * 5)}" opacity="${1 - clamp(e * 4)}">${a}</g>`; },
  slab: (a, b, p, c = INK) => { const e = ease.both(p), s = W * .28; return (e < .5 ? a : b) + `<path d="M${mix(-W - s * 2, W, e)} 0h${W + s}l${s} ${H}h${-W - s}z" fill="${c}"/>`; },
  /** One picture melts into the other. For quiet films, and for time passing. */
  fade: (a, b, p) => a + `<g opacity="${p * p * (3 - 2 * p)}">${b}</g>`,
  /** Down to a colour and up again: a blink, or the end of a chapter. */
  dip: (a, b, p, c = '#000000') => (p < .5 ? a : b) + box(0, 0, W, H, c, 0, `opacity="${Math.sin(Math.PI * p) ** .7}"`),
  /** The camera turns so fast that everything smears, and stops on the new shot. */
  whip: (a, b, p) => { const e = ease.both(p) * W, v = fast(p); return smeared(a + `<g transform="translate(${W} 0)">${b}</g>`, v * 26, 0, `translate(${-e} 0)`); },
  /** Straight in through the old shot and out into the new one. */
  dive: (a, b, p) => { const e = ease.both(p), v = fast(p); return smeared(b, v * 4, v * 4, about(W / 2, H / 2, 1.35 - .35 * e)) + (e < 1 ? `<g opacity="${1 - clamp((e - .25) / .4)}">${smeared(a, v * 7, v * 7, about(W / 2, H / 2, 1 + 2.6 * e))}</g>` : ''); },
  /** The old shot is two doors. The new one was behind them all along. */
  doors: (a, b, p) => { const e = ease.both(p) * W * .53, [def, one] = shared(a), side = (x, s) => `<g transform="translate(${s * e} 0)">${box(x - 30, -20, W / 2 + 60, H + 40, '#000', 0, `opacity="${.5 * clamp(p * 4)}" filter="url(#soft)"`)}${cutOut(`<rect x="${x}" width="${W / 2 + .5}" height="${H}"/>`, one)}</g>`; return `${def}<g transform="${about(W / 2, H / 2, 1.12 - .12 * ease.out(p))}">${b}</g>` + side(0, -1) + side(W / 2, 1); },
  /** The old shot is sliced across and the slices are pulled away, left and right. */
  slices: (a, b, p) => { const n = Math.round(H / 180), h = H / n, [def, one] = shared(a); return def + `<g transform="${about(W / 2, H / 2, 1.1 - .1 * ease.out(p))}">${b}</g>` + Array.from({ length: n }, (_, i) => { const e = ease.in(clamp(p * 1.5 - .5 * rnd(i * 7 + 3))) * W * 1.05; return e >= W ? '' : cutOut(`<rect y="${i * h - .5}" width="${W}" height="${h + 1}"/>`, one, `translate(${i % 2 ? e : -e} 0)`); }).join(''); },
  /** Torn down the middle by hand. */
  tear: (a, b, p, c = '#f7f3ea') => {
    const n = 46, line = (seed, far) => Array.from({ length: n + 1 }, (_, i) => [W * (.5 + .035 * Math.sin(i * .21 + 1)) + (rnd(i * 5 + seed) - .5) * W * .014 + (rnd(i + seed) - .5) * W * .008 + far, i / n * H]), at_ = pts => pts.map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join('');
    const go_ = ease.in(clamp(p)), turn = 3.2 * clamp(p * 2.4) ** 1.5 + 9 * go_, away = W * .75 * go_, [def, one] = shared(a), edge = line(1, 0), half = (s, fibre) => { const shape = pts => `<path d="M${s < 0 ? -W : W * 2} 0L${pts[0][0]} 0${at_(pts)}L${pts[n][0]} ${H * 2}L${s < 0 ? -W : W * 2} ${H * 2}z"/>`, move = `translate(${s * away} 0) rotate(${s * turn} ${W / 2} ${H * 1.25})`; return `<g transform="${move}"><g opacity=".45" filter="url(#soft)">${shape(edge)}</g><g fill="${c}">${shape(fibre)}</g>${cutOut(shape(edge), one)}</g>`; };
    return def + b + half(1, line(40, -W * .006)) + half(-1, line(80, W * .009));
  },
  /** A page turns. */
  page: (a, b, p, c = '#f4efe4') => {
    const e = calm(p), fold = mix(W * 1.02, -W * .34, e), roll = Math.min(W * .3, (W - fold) * .5) + 1, lean = W * .05 * Math.sin(Math.PI * clamp(e)), id = joinId(), shape = (x0, x1) => `<path d="M${x0} -5L${x1 + lean} -5L${x1 - lean} ${H + 5}L${x0} ${H + 5}z"/>`;
    return b + `<linearGradient id="${id}"><stop offset="0" stop-color="${c}"/><stop offset=".55" stop-color="#fff"/><stop offset=".8" stop-color="${c}"/><stop offset="1" stop-color="#8d8573"/></linearGradient><linearGradient id="${id}s"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>`
      + `<path d="M${fold + roll * .5 + lean} 0h${W * .16}L${fold + roll * .5 - lean + W * .16} ${H}h${-W * .16}z" fill="url(#${id}s)"/>` + cutOut(shape(-W, fold), a) + `<path d="M${fold - roll * .5 + lean} -5h${roll}L${fold + roll * .5 - lean} ${H + 5}h${-roll}z" fill="url(#${id})"/>`;
  },
  /** Ink lands on the old shot, spreads, and the new one is inside it. */
  ink: (a, b, p) => {
    const id = joinId(), far = Math.hypot(W, H), drops = [[.5, .48, 0, 1], [.2, .27, .16, .62], [.8, .7, .1, .7], [.76, .16, .26, .5], [.17, .82, .22, .55]].map(([x, y, late, big]) => { const e = clamp((p - late) / (1 - late)); return e ? `<circle cx="${W * x}" cy="${H * y}" r="${far * .9 * big * e ** 2 + far * .035 * go(e, 0, .12)}"/>` : ''; }).join('');
    return a + `<filter id="${id}f" filterUnits="userSpaceOnUse" x="${-W * .2}" y="${-H * .2}" width="${W * 1.4}" height="${H * 1.4}" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${far * .012}" result="s"/><feTurbulence type="fractalNoise" baseFrequency="${(9 / far).toFixed(5)}" numOctaves="4" seed="8" result="n"/><feDisplacementMap in="s" in2="n" scale="${far * .2}" xChannelSelector="R" yChannelSelector="G"/><feComponentTransfer><feFuncA type="linear" slope="14" intercept="-6"/></feComponentTransfer></filter><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><g fill="#fff" filter="url(#${id}f)">${drops}</g>${box(0, 0, W, H, '#fff', 0, `opacity="${clamp((p - .84) / .13)}"`)}</mask><g mask="url(#${id})">${b}</g>`;
  },
  /** Both pictures turn to liquid, and it sets as the new one. */
  melt: (a, b, p) => { const id = joinId(), k = Math.sin(Math.PI * p) ** 1.4 * Math.min(W, H) * .5, e = clamp((p - .3) / .4); return `<filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${(3.4 / W).toFixed(5)} ${(7 / H).toFixed(5)}" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${k.toFixed(1)}" xChannelSelector="R" yChannelSelector="G"/></filter>${e < .5 ? a : b}<g transform="${about(W / 2, H / 2, 1 + .3 * Math.sin(Math.PI * p))}"><g filter="url(#${id})">${a}<g opacity="${e * e * (3 - 2 * e)}">${b}</g></g></g>`; },
  /** Light gets into the camera: warm, bright, and gone. */
  leak: (a, b, p) => { const id = joinId(), s = Math.sin(Math.PI * p), e = clamp((p - .32) / .36), glow = (x, y, r, c, o) => `<radialGradient id="${id}${c.slice(1)}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset=".5" stop-color="${c}" stop-opacity="${o * .45}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}${c.slice(1)})"/>`; return a + `<g opacity="${e * e * (3 - 2 * e)}">${b}</g><g style="mix-blend-mode:screen" opacity="${s ** .8}">${glow(mix(-W * .1, W * .9, p), H * .3, W * .75, '#ff5a1f', 1) + glow(mix(W * .05, W * 1.1, p), H * .62, W * .52, '#ffb347', 1) + glow(mix(W * .2, W * .8, p), H * .45, W * .36, '#fff3d6', s)}</g>`; },
  /** Through a hole in something: the o of a word, a window, a ring. The new shot was behind it all along. */
  // Squares in the film's own colours run across, and behind them stands the new shot. Each comes in two sizes, small and then full, so it snaps like a sign at a station and does not slide.
  blocks: (a, b, p, c, s) => { const list = [c ?? ['#0e1514', '#ff5b2e', '#fff6df']].flat(), n = Math.max(4, Math.round(Math.min(W, H) / 90)), k = Math.min(W, H) / n, cols = Math.ceil(W / k), rows = Math.ceil(H / k), seed = Math.round(s?.frames ?? 1); let open = '', on = '';
    for (let i = 0; i < cols * rows; i++) { const x = i % cols, y = Math.floor(i / cols), late = (x / cols * .62 + y / rows * .1 + rnd(i + seed) * .28) * .56, u = p - late, size = u < 0 || u > .44 ? 0 : u < .05 || u > .39 ? .5 : 1; if (u > .39) open += `M${(x * k).toFixed(1)} ${(y * k).toFixed(1)}h${(k + .6).toFixed(1)}v${(k + .6).toFixed(1)}h${(-k - .6).toFixed(1)}z`; if (size) on += `<rect x="${((x + (1 - size) / 2) * k).toFixed(1)}" y="${((y + (1 - size) / 2) * k).toFixed(1)}" width="${(k * size + .6).toFixed(1)}" height="${(k * size + .6).toFixed(1)}" fill="${list[Math.floor(rnd(i * 3 + seed) ** 1.5 * list.length)]}"/>`; }
    return p >= 1 ? b : a + (open ? cutOut(`<path d="${open}"/>`, b) : '') + on; },
  portal: (a, b, p, c, s) => {
    if (!s?.portal) throw new Error("enter: 'portal' needs portal: [x, y, r], the hole in the old shot that you go through.");
    const { x, y, r, path: shape } = Array.isArray(s.portal) ? { x: s.portal[0], y: s.portal[1], r: s.portal[2] } : s.portal, e = p ** 1.7 * (1.7 - .7 * p), far = Math.hypot(W, H) / 2 / r * 1.06, k = far ** e, v = (far ** ((p + .02) ** 1.7 * (1.7 - .7 * (p + .02))) - k) / k, id = joinId(), X = mix(x, W / 2, clamp(e * 1.25)), Y = mix(y, H / 2, clamp(e * 1.25));
    return `<g transform="${about(W / 2, H / 2, 1.16 - .16 * ease.both(p))}">${b}</g><mask id="${id}" maskUnits="userSpaceOnUse" x="${-W}" y="${-H}" width="${W * 3}" height="${H * 3}"><rect x="${-W}" y="${-H}" width="${W * 3}" height="${H * 3}" fill="#fff"/><g transform="translate(${x} ${y})" opacity="${clamp(p * 6)}">${shape ? path(shape, '#000') : dot(0, 0, r, '#000')}</g></mask>` + (p < .985 ? smeared(`<g mask="url(#${id})">${a}</g>`, clamp(v, 0, .3) * 26, clamp(v, 0, .3) * 26, `translate(${X} ${Y}) scale(${k}) translate(${-x} ${-y})`) : '');
  },
  /** The best cut there is: something round, or tall, or just in that place, becomes something else. The camera lines the two up. */
  match: (a, b, p, c, s) => {
    if (!s?.match) throw new Error("enter: 'match' needs match: [[x, y, size], [x, y, size]], the thing in the old shot and in the new one.");
    // Close enough, at every moment, that no edge of either picture comes into view.
    const [[ax, ay, as], [bx, by, bs]] = s.match, e = calm(p), spot = e => [mix(ax, bx, e), mix(ay, by, e)], need = (e, px, py, size) => { const [x, y] = spot(e); return size * Math.max(1, x / px, (W - x) / (W - px), y / py, (H - y) / (H - py)); };
    const top = Math.max(need(.62, ax, ay, as), need(.38, bx, by, bs)), size = e < .5 ? Math.max(as * (top / as) ** calm(e / .5), e < .62 ? need(e, ax, ay, as) : 0, e > .38 ? need(e, bx, by, bs) : 0) : Math.max(bs * (top / bs) ** calm((1 - e) / .5), need(e, bx, by, bs), e < .62 ? need(e, ax, ay, as) : 0);
    const [x, y] = spot(e), onto = (px, py, ps) => `translate(${x} ${y}) scale(${size / ps}) translate(${-px} ${-py})`, f = calm(clamp((e - .38) / .24)); return (f < 1 ? `<g transform="${onto(ax, ay, as)}">${a}</g>` : '') + (f > 0 ? `<g transform="${onto(bx, by, bs)}" opacity="${f}">${b}</g>` : '');
  },
};
})();
