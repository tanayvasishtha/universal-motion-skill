// One tree, one bench, a year and a bit. Everything is cut paper, moved twelve times a second.
size('square'); tempo(104);
const YEAR = [
  { sky: '#bfe3ea', far: '#a9d3a0', near: '#7dbb74', sun: '#fff3c4' }, { sky: '#7fc9ea', far: '#5fae6b', near: '#3f9156', sun: '#ffd84f' },
  { sky: '#f4c58a', far: '#d99150', near: '#b86a3a', sun: '#ff8d4a' }, { sky: '#9fb1cc', far: '#dfe7f1', near: '#f7f9fc', sun: '#e9eef6' }, { sky: '#bfe3ea', far: '#a9d3a0', near: '#7dbb74', sun: '#fff3c4' }];
const BARK = '#5a3a2e', C = 620;
const land = ({ sky, far, near, sun }) => bg(sky) + `<g transform="translate(190 330)">${paper.sheet(paper.round(78, 3, 20), sun, { lift: 6 })}</g>` + paper.sheet(paper.torn(x => 760 - 70 * Math.sin(x / 330 + .6), 2), far) + paper.sheet(paper.torn(x => 868 - 34 * Math.sin(x / 260 + 2.2), 5), near, { lift: -9 });
// The trunk and four arms, then where the leaves sit: thick near the arms, thin at the edge.
const TREE = 'M566 905C596 860 602 800 598 720L510 590L436 548L442 530L526 562L592 640L588 520L540 430L556 422L610 508L640 400L658 404L640 560L648 640L720 556L812 520L818 538L736 590L664 724C662 800 672 860 700 905z';
const LEAVES = Array.from({ length: 120 }, (_, i) => { const a = rnd(i + 1) * TAU, r = Math.sqrt(rnd(i + 300)); return { x: C + 10 + Math.cos(a) * r * 265, y: 485 + Math.sin(a) * r * 178, r: 27 + rnd(i + 70) * 20, late: rnd(i + 500), turn: rnd(i + 900) * 360, i }; });
const FLOWER = ['#ffb7c9', '#ff9db6', '#ffd3dd'], GREEN = ['#2f8a4f', '#46a35c', '#6bbb5f'], RUST = ['#e8622c', '#f29a2e', '#c93f2b'];
const leaf = ({ x, y, r, turn, i }, c, k = 1, spin = 0, pointed = true) => k < .03 ? '' : `<g transform="translate(${x} ${y}) rotate(${turn + spin}) scale(${k})">${paper.sheet(pointed ? `M0 ${-r}C${r * .8} ${-r * .5} ${r * .7} ${r * .6} 0 ${r}C${-r * .7} ${r * .6} ${-r * .8} ${-r * .5} 0 ${-r}z` : paper.round(r * .72, i, 9), c, { lift: 5 })}</g>`;
/** What the leaves do in each season. s is the seconds since it began. */
const crown = (n, s) => LEAVES.map(l => { const c = l.i % 3;
  if (n === 0 || n === 4) return leaf(l, FLOWER[c], spring(s, (n ? .35 : .05) + l.late * .8, { stiff: 210, damp: 13 }), 0, false);
  if (n === 1) { const p = spring(s, .1 + l.late * .5, { stiff: 190, damp: 14 }); return p < .5 ? leaf(l, FLOWER[c], 1 - p, 0, false) : leaf(l, GREEN[c], .55 + p * .5, Math.sin(s * 2 + l.i) * 5); }
  if (n === 2) { const turned = s > .1 + l.late * .5, f = Math.max(0, s - .75 - l.late * 1.35), y = Math.min(l.y + 60 * f + 330 * f * f, 880 + l.late * 90), down = y > 879; return leaf({ ...l, x: l.x + (down ? 40 * (l.late - .5) : Math.sin(f * 5 + l.i) * 34 * Math.min(1, f * 3)) - f * 14 * !down, y }, turned ? RUST[c] : GREEN[c], down ? .8 : 1.05, down ? 60 : f * 190); }
  return ''; }).join('');
/** Somebody on the bench. */
const person = (x, coat, hair, skin, up = 0) => up < .02 ? '' : `<g transform="translate(${x} ${mix(1130, 806, up)})">${paper.sheet('M-30 60H22L24 128H4L0 92H-10L-12 128H-32z', '#34405e', { lift: 5 }) + paper.sheet('M-38 70C-42 10-30-18 0-20C30-18 42 10 38 70z', coat, { lift: 6 })}<g transform="translate(0 -46)">${paper.sheet(paper.round(31, x, 16), skin, { lift: 5 }) + paper.sheet('M-33-2C-36-40 36-44 34 0C20-14-14-20-33-2z', hair, { lift: 3 })}</g></g>`;
const bench = snow => paper.sheet('M182 878H494V902H182zM208 902H230V962H208zM446 902H468V962H446z', '#8a4f33', { lift: 7 }), back = snow => paper.sheet('M182 800H494V822H182zM182 834H494V856H182zM204 796H224V884H204zM452 796H472V884H452z', '#a5633f', { lift: 6 }) + (snow > .02 ? paper.sheet(`M176 802C220 ${802 - 26 * snow} 300 ${800 - 34 * snow} 360 ${801 - 25 * snow}S470 ${802 - 28 * snow} 500 802z`, WHITE, { lift: 4 }) : '');
const HER = [270, '#e4572e', '#3a2230', '#d79a72'], HIM = [398, '#2e6fb5', '#6b4a35', '#f0c39c'];

/** The whole picture in season n, s seconds into it. A new season slides across like a fresh sheet. */
const world = (n, s, guests) => { s = steps(s, 12); const over = go(s, 0, .42, ease.both), snow = n === 3 ? go(s, .5, 1.6, ease.line) : n === 4 ? 1 - go(s, 0, .5) : 0, now_ = land(YEAR[n]);
  return (n ? land(YEAR[n - 1]) + mask(W * (1 - over), 0, W, H, now_) : now_) + paper.sheet(TREE, BARK, { lift: 10 })
    + (snow ? ['M436 548L442 530L526 562L560 598Z', 'M588 520L540 430L556 422L600 490Z', 'M720 556L812 520L816 530L730 572Z'].map(d => `<g opacity="${snow > .15 ? 1 : 0}">${paper.sheet(d, WHITE, { lift: 2 })}</g>`).join('') : '')
    + (n === 3 ? LEAVES.filter(l => s < .5).map(l => leaf({ ...l, x: l.x + 40 * (l.late - .5), y: 880 + l.late * 90 }, RUST[l.i % 3], .8, 60)).join('') : '') + crown(n, s)
    + back(snow) + guests(s) + bench(snow)
    + (n === 3 ? many(70, i => { const f = (rnd(i) + s * (.16 + rnd(i + 9) * .12)) % 1; return s > rnd(i + 3) * 1.2 ? `<g transform="translate(${(rnd(i + 60) * W + Math.sin(s * 2 + i) * 26).toFixed(1)} ${(f * 1140 - 30).toFixed(1)})">${paper.sheet(paper.round(6 + rnd(i + 4) * 8, i, 7), WHITE, { lift: 4 })}</g>` : ''; }) : '') + paper.grain(); };

const HOLD = beat(17, 21) / 30;
film({
  font: 'G, sans-serif', fonts: [['G', '../filegizmo/space-grotesk-latin-700-normal.woff2', '700']],
  tune: { style: 'folk', bpm: 104, root: 196, lead: { play: 'flute', line: '4 - 5 4 2 - 4 . 7 - 5 4 2 - . .' } },
  shots: [
    shot('spring', beat(0, 4), q => world(0, q + .25, s => person(...HER, 1)), { music: { energy: 2, chord: 0, lead: '4 - 5 4 2 - 4 .' }, sound: [['paper', .1, .4], ['birds', .2, .8]] }),
    shot('summer', beat(4, 8), q => world(1, q, s => person(...HER, 1) + person(...HIM, spring(s, .55, { stiff: 150, damp: 15 }))), { music: { energy: 3, chord: [3, 0], lead: '7 - 5 4 2 - . .' }, sound: [['paper', 0, .6], ['crickets', .1, .8], ['string', .55, { note: [4, 7], gap: .09 }]] }),
    shot('autumn', beat(8, 12), q => world(2, q, s => person(...HER, 1) + person(...HIM, 1 - go(s, .75, .4, ease.in))), { music: { energy: 2, chord: [5, 1], lead: null }, sound: [['paper', 0, .6], ['wind', .2, .5], ['box', .45, { note: [14, 12, 11, 9, 7, 5, 4, 2, 1], gap: .17, gain: .8 }]] }),
    shot('winter', beat(12, 17), q => world(3, q, s => person(...HER, 1 - go(s, .5, .5, ease.in))), { music: { style: 'calm', energy: 1, chord: [5, 3], lead: { play: 'piano', line: '4 - - 5 4 - - 2 - -', soft: .9 } }, sound: [['paper', 0, .5], ['wind', 0, 1.1]] }),
    shot('spring again', beat(17, 21), q => world(4, q, s => person(...HER, spring(s, .8, { stiff: 150, damp: 15 })) + person(...HIM, spring(s, 1.25, { stiff: 150, damp: 15 }))), { thump: true, music: { energy: 4, chord: [0, 3], lead: '. 4 5 4 2 - 4 .' }, sound: [['paper', 0, .6], ['birds', .2, .9], ['string', .8, { note: 4 }], ['string', 1.25, { note: 7 }]] }),
    shot('come back', 87, q => world(4, HOLD + q, () => person(...HER, 1) + person(...HIM, 1)) + say.rise('Good things', { y: 128, size: 118, c: '#3a2230', from: -.05 })(q) + say.rise('come back.', { y: 240, size: 118, c: '#3a2230', from: .12 })(q), { music: { energy: 3, lead: '7 - 5 4 2 - 4 7 - -' }, sound: [['birds', 1, .7]] }),
  ],
});
