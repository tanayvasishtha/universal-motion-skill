// A boat, a storm, and somebody keeping a light on. No footage: the sea, the sky and the lamp are painted by sights.js.
tempo(96);
const GOLD = '#ffc53d';

// A small fishing boat, about 420 wide, sitting on 0,0.
const HULL = new Path2D('M-215-46C-150-34 60-34 214-78C196-30 168 22 130 40H-150C-186 26-204-8-215-46z'), CABIN = new Path2D('M-112-44V-128H-14L4-44zM-124-128H-4V-140H-124z'), RIG = new Path2D('M46-46V-262M46-250L206-80M46-250L-108-138M46-200L118-150');
const boat = (c, x, y, k, turn, lamp) => { c.save(); c.translate(x, y); c.rotate(turn); c.scale(k, k); c.fillStyle = c.strokeStyle = '#000'; c.fill(HULL); c.fill(CABIN); c.lineWidth = 6; c.stroke(RIG);
  if (lamp) { const g = c.createRadialGradient(46, -268, 0, 46, -268, 210); g.addColorStop(0, `rgba(255,255,255,${lamp})`); g.addColorStop(.09, `rgba(255,255,255,${lamp * .55})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-170, -480, 432, 432); c.fillStyle = '#fff'; c.beginPath(); c.arc(46, -268, 9, 0, TAU); c.fill(); c.fillRect(-92, -112, 26, 30); c.fillRect(-52, -112, 26, 30); } c.restore(); };
/** Up the face of a wave and down the back. */
const ride = (x, k, lamp) => (c, t) => { boat(c, x + t * 60, 70 - Math.sin(t * 2.3 + .4) * 74, k, Math.cos(t * 2.3 + .4) * -.24, lamp);
  // The near wave hides the keel.
  const g = c.createLinearGradient(0, 80, 0, 420); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.25, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-W, 420); for (let i = -W; i <= W; i += 40) c.lineTo(i, 128 + 34 * Math.sin(i * .006 + t * 2.6) + 9 * Math.sin(i * .023 - t * 3)); c.lineTo(W, 420); c.fill(); };

// The last beam uncovers the line, and then it stays lit.
// The storm is over. The same boat, small and safe, under the same light. The beam writes the words, and the glow stays on the water.
const calm = drawn((c, t) => boat(c, 430 - t * 26, 262 - Math.sin(t * 1.5) * 9, .5, Math.cos(t * 1.5) * -.05, 1), { under: sight.sea(.34, '.42 + .1 * sin(t * .8)'), look: 'heat', cut: .5, hard: .35, zoom: q => 1.04 + q * .012 });
const last = q => { const x = mix(-60, W + 700, go(q, -.25, 1.5, ease.both)); return calm(q) + `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22030f" stop-opacity=".96"/><stop offset=".5" stop-color="#22030f" stop-opacity=".8"/><stop offset=".78" stop-color="#22030f" stop-opacity="0"/></linearGradient>` + box(0, 0, W, H, 'url(#sky)') + `<defs><linearGradient id="sweep" gradientUnits="userSpaceOnUse" x1="${x - 760}" y1="0" x2="${x + 200}" y2="0"><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="lit"><rect width="${W}" height="${H}" fill="url(#sweep)"/></mask><linearGradient id="ray" gradientUnits="userSpaceOnUse" x1="${x - 420}" y1="0" x2="${x + 220}" y2="0"><stop offset="0" stop-color="${GOLD}" stop-opacity="0"/><stop offset=".6" stop-color="${GOLD}" stop-opacity=".55"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#ray)"/><g mask="url(#lit)">${word(W / 2, 430, fit('Keep the light on.', 230, W * .88), 'Keep the light on.', '#fff8c9')}</g>`; };

film({
  font: 'G, sans-serif', fonts: [['G', '../filegizmo/space-grotesk-latin-700-normal.woff2', '700']],
  tune: { style: 'cinema', bpm: 96, root: 174, lead: { play: 'flute' } },
  shots: [
    shot('it breaks', beat(0, 2), painted(sight.clouds('exp(-max(t - .3, 0.) * 5.) * step(.3, t)', true), { cut: .38, hard: .5, zoom: q => 1 + q * .08 }), { thump: true, music: { energy: 1, chord: 0 }, sound: [['thunder', .3, 1.1], ['rain', 0, .5]] }),
    shot('the sea', beat(2, 5), painted(sight.sea(1.15, .12, '.13 * sin(t * 1.7)'), { cut: .3, hard: .55, zoom: q => 1.05 + q * .05 }), { music: { energy: 3, chord: 0 }, sound: [['sea', 0, 1], ['wind', 0, .7]] }),
    shot('someone is out there', beat(5, 8), drawn(ride(-60, 1.25, .8), { under: sight.sea(1, .1), look: 'night', cut: .32, hard: .7, zoom: q => 1 + q * .07 }), { music: { energy: 3, chord: 5, lead: '4 - - 5 4 -' }, sound: [['creak', .2, .8], ['sea', 0, .8], ['rain', 0, .4]] }),
    // Everything stops. One small light.
    shot('dark', beat(8, 9.5), drawn((c, t) => boat(c, 0, 60 - Math.sin(t * 2.3) * 20, .5, Math.cos(t * 2.3) * .1, .8 - t * .5), { ground: '#000', look: 'night', hard: .7, grain: .12 }), { music: 0, sound: [['wind', 0, .5], ['creak', .1, .5], ['piano', .45, { note: 4, gain: .7, wet: .9 }]] }),
    shot('the lamp', beat(9.5, 11.5), painted(sight.lens('smoothstep(.02, .3, t)'), { look: 'heat', zoom: q => 1 + q * .2 }), { thump: true, music: { energy: 1, chord: 2 }, sound: [['switch', .05, 1], ['glow', .08, { tone: [0, 1, 2, 3], gain: 1.6 }]] }),
    shot('the lighthouse', beat(11.5, 15.5), painted(sight.lighthouse('3.6 - t * .62'), { cut: .36, hard: .55, zoom: q => 1.12 - q * .04 }), { music: { energy: 3, chord: [5, 6] }, sound: [['horn', .5, .9], ['rain', 0, .5], ['sea', 0, .4]] }),
    shot('found', beat(15.5, 18), drawn(ride(-40, 1.5, 1), { under: sight.sea(.8, '.25 + .75 * smoothstep(.2, .7, t)'), look: 'heat', cut: .4, zoom: q => 1.05 + q * .06 }), { music: { energy: 4, chord: 2, lead: '7 - 6 7 9' }, sound: [['sea', 0, .6]] }),
    shot('keep it on', 96, last, { thump: true, music: { energy: 2, chord: 2 }, sound: [['glow', 0, { tone: [0, 2, 4], gain: 1.2 }]] }),
  ],
});
