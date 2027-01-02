size('wide'); tempo(120);
// ---- The things. All of them are made of the same points.
const RED = '#ff4436', BLUE = '#4f8cff', PALE = '#ffd2b4';
const muscle = swarm.melt([
  [[46, 46, -10], [150, 232, 138], [0, 0, -24]], [[-64, 34, 46], [136, 196, 112], [0, 0, -16]], [[132, 226, -4], 66],
  [[92, -150, -50], [112, 78, 92], [0, 0, 10]], [[-158, -96, 6], [84, 116, 88], [0, 0, 8]],
], { soft: 90, c: RED });
const aorta = swarm.melt([[[-10, -110, 20], [-34, -270, 10], 50, 50], [[-34, -270, 10], [8, -356, -10], 50, 48], [[8, -356, -10], [84, -368, -40], 48, 44], [[84, -368, -40], [146, -306, -78], 44, 40], [[146, -306, -78], [170, -190, -110], 40, 38]], { soft: 18, c: '#ff8463', glow: .05 });
const lungward = swarm.melt([[[-64, -70, 118], [-10, -206, 92], 52, 46], [[-10, -206, 92], [110, -236, 30], 44, 38], [[110, -236, 30], [262, -226, -20], 38, 30, 'end'], [[-10, -206, 92], [-60, -236, -30], 40, 36]], { soft: 30, c: BLUE });
const branches = [[[-22, -344, -4], [-44, -410, 2], [-62, -500, 4]], [[34, -370, -20], [34, -440, -18], [20, -516, -16]], [[92, -366, -44], [112, -430, -44], [138, -496, -46]]].map(p => swarm.vine(swarm.curve(p), 20, 16, { c: '#ff8463', glow: .05 }));
const homeward = [swarm.vine(swarm.curve([[-160, -60, -6], [-182, -220, -10], [-176, -330, -12], [-168, -440, -14]]), 46, 38, { c: '#3f74e6' }), swarm.vine(swarm.curve([[-150, 20, -50], [-172, 150, -60], [-166, 262, -62]]), 38, 34, { c: '#3f74e6' })];
const vein = (pts, r, c = PALE) => swarm.vine(swarm.curve(muscle.cling(pts, 2).filter((_, i) => i % 4 === 0), 6), r, r * .25, { c, glow: .75, dense: 2 });
const VEINS = [
  vein([[-10, -96, 190], [14, 0, 200], [50, 110, 190], [100, 214, 130], [150, 290, 60]], 7.5), vein([[14, 4, 200], [70, 34, 190], [130, 100, 140], [176, 190, 80]], 5), vein([[50, 110, 200], [96, 140, 170], [140, 210, 90]], 4), vein([[34, 66, 200], [6, 140, 190], [20, 226, 150]], 4),
  vein([[-60, -84, 190], [-136, -36, 170], [-184, 50, 110], [-170, 150, 90], [-96, 230, 60]], 6.5), vein([[-160, 0, 150], [-118, 60, 190], [-84, 150, 180]], 4.5), vein([[-186, 70, 120], [-130, 130, 170], [-60, 210, 140]], 3.5),
  vein([[126, -96, 130], [180, -10, 90], [204, 90, 50], [190, 190, 30]], 6, '#8fb4ff'), vein([[-34, -90, 190], [-8, 10, 200], [26, 120, 190], [84, 230, 130]], 4.5, '#8fb4ff'),
];
const HEARTS = [muscle, aorta, lungward, ...branches, ...homeward, ...VEINS];
// It wrings itself, harder at the bottom, and lights up.
const squeeze = (v, k = '1.', x = '0.', y = '0.') => `{ vec3 o = vec3(${x}, ${y}, 0.); p = (p - o) / ${k}; float low_ = smoothstep(-160., 260., p.y); p *= 1. - ${v} * mix(.015, .085, low_); float a_ = ${v} * .12 * low_; p.xz *= mat2(cos(a_), sin(a_), -sin(a_), cos(a_)); p = p * ${k} + o; c.a += ${v} * .3; }`;
const fibres = `if (part < .5) c.rgb *= .72 + .5 * pow(.5 + .5 * sin(p.y * .085 + p.x * .06 + 2.2 * sin(p.x * .012 + p.z * .01)), 2.);`;
const HEART = { parts: HEARTS, move: fibres + squeeze('v.x') };

// A honeybee. It looks left. The wings are parts 0 to 11.
const wing = (side, x, long, wide_, lean) => { const edge = u => wide_ * Math.sin(Math.PI * Math.min(1, u * .96 + .03) ** .62) ** .7, where = (u, v) => [x + (v - .38) * edge(u) + u * lean, 0, side * (30 + u * long)]; return [
  { ...swarm.field((u, v) => [...where(u, v), 0, 1, 0], { area: long * wide_ * .8 })[0], c: '#a8c8ff', glow: .16, clear: true },
  swarm.vine(Array.from({ length: 40 }, (_, i) => where(i < 20 ? i / 19 : (39 - i) / 19, i < 20 ? 0 : 1)), 2.6, 2.6, { c: '#e4efff', glow: .7, clear: true, dense: 2 }),
  swarm.vine([0, .25, .5, .75, .97].map(u => where(u, .34 + u * .1)), 2.4, 1.5, { c: '#e4efff', glow: .5, clear: true, dense: 2 })]; };
const WINGS = [...wing(1, -6, 380, 150, 60), ...wing(1, 78, 250, 112, 86), ...wing(-1, -6, 380, 150, 60), ...wing(-1, 78, 250, 112, 86)];
const belly = Array.from({ length: 6 }, (_, i) => { const a = 84 + i * 52, r = x => 104 * Math.sqrt(Math.max(.02, 1 - ((x - 205) / 212) ** 2)); return model.body(Array.from({ length: 5 }, (_, k) => { const x = a + k * 12.6; return [x, 22 + (x - 84) * .22, r(x) + (k === 2 ? 4 : 0), r(x) + (k === 2 ? 4 : 0)]; }), { square: 0, c: i % 2 ? '#7a4a1c' : '#ffb020', glow: i % 2 ? 0 : .12 }); });
const BEE = { parts: [...WINGS,
  model.ball([112, 104, 100], { c: '#ffb648', glow: .38, dense: 2.4 }), ...belly, model.ball([58, 80, 82], { at: [-142, 30, 0], c: '#d98a34', glow: .08 }),
  ...[1, -1].map(k => model.ball([32, 58, 26], { at: [-160, 14, k * 62], turn: [0, 0, 12], c: '#8f6bff', glow: .3, dense: 1.5 })),
  ...[1, -1].map(k => swarm.vine(swarm.curve([[-184, -18, k * 22], [-226, -84, k * 44], [-292, -70, k * 72]]), 5, 4, { c: '#ffcf7a', glow: .5, dense: 2 })),
  ...[1, -1].flatMap(k => [[-50, -110, -150], [10, -10, -40], [60, 110, 120]].map(([x, dx, ex]) => swarm.vine(swarm.curve([[x, 78, k * 56], [x + dx * .5, 112, k * 128], [x + dx * .9, 190, k * 132], [ex, 262, k * 112]]), 11, 4, { c: '#c98634', glow: .15, dense: 1.6 }))),
], move: `if (part < 11.5) { float side_ = part < 5.5 ? 1. : -1., back_ = mod(floor(part / 3.), 2.); float a_ = v.y + v.z * sin(hash1(float(gl_VertexID) * .37) * TAU) - .16 - back_ * .12; vec3 h = vec3(p.x, 0., abs(p.z)); p = vec3(h.x - sin(a_) * h.z * .12, -84. - sin(a_) * h.z, side_ * (cos(a_) * h.z + 26.)); n = vec3(0., cos(a_), side_ * sin(a_)); c.a *= mix(1., .6, v.z); } else if (part < 12.5) p += n * pow(hash1(float(gl_VertexID) * .71), 3.) * 20.;` };

// A storm at sea. One bolt on every beat: v.w counts them, v.x is how bright the last one still is.
const ragged = (x, z, seed, long = 660, wild = 92) => Array.from({ length: 15 }, (_, i) => [x + (i ? (rnd(seed + i) - .5) * wild : 0) + (rnd(seed + 50) - .5) * 20 * i, -290 + long * i / 14, z + (i ? (rnd(seed + i + 30) - .5) * 60 : 0)]);
const BOLTS = [[330, 160, 19], [-620, -420, 3], [760, -260, 41], [60, -760, 67], [-160, -60, 83], [1080, -700, 97]].flatMap(([x, z, seed]) => { const m = ragged(x, z, seed), f = m[5], g = m[8]; return [swarm.vine(m, 11, 4, { c: '#e6edff', glow: 4, clear: true, dense: 5 }), swarm.vine([f, ...[1, 2, 3, 4, 5].map(k => [f[0] + k * 50 + (rnd(seed + k) - .3) * 60, f[1] + k * 44, f[2] + (rnd(seed + k + 9) - .5) * 60])], 6, 1.5, { c: '#c4d4ff', glow: 3, clear: true, dense: 5 }), swarm.vine([g, ...[1, 2, 3, 4].map(k => [g[0] - k * 46 - (rnd(seed + k) - .3) * 60, g[1] + k * 40, g[2]])], 5, 1.5, { c: '#c4d4ff', glow: 3, clear: true, dense: 5 })]; });
const cloud = swarm.melt(Array.from({ length: 64 }, (_, i) => { const a = rnd(i + 5), big = .55 + rnd(i + 8) * .75, up = rnd(i + 6) ** 1.6; return [[(i / 63 - .5) * 3000 + (a - .5) * 160, -400 - up * 190, -420 + (rnd(i + 7) - .5) * 900], [150 * big, 104 * big, 140 * big]]; }), { soft: 54, coarse: 26, c: '#92a6f0', glow: .03 });
const STORM = { parts: [...BOLTS, cloud, { ...swarm.field((u, v) => { const z = 1150 - v ** 1.35 * 3400; return [(u - .5) * (2300 - z * .9), 380, z, 0, -1, 0]; }, { area: 1900 * 1500 })[0], dense: 1, c: '#2f7dff', glow: .26 }],
  move: `float bolt = floor(part / 3.), turn_ = mod(floor(v.w) * 5., 6.), when = fract(v.w); if (part < 17.5) { float mine = step(abs(bolt - turn_), .5) + .55 * step(abs(bolt - mod(turn_ + 2., 6.)), .5) * step(.3, when), on = step(0., v.w) * mine * exp(-when * 2.4) * 1.5 * (.75 + .25 * sin(when * 70.)); c.rgb *= min(on, 1.); c.a *= on; } else if (part > 18.5) { float w = sin(p.x * .006 + t * 1.3) * 26. + sin(p.x * .013 - p.z * .011 + t * 1.9) * 15. + sin(p.z * .008 + p.x * .003 - t * 1.1) * 30.; n = normalize(vec3(-cos(p.x * .006 + t * 1.3) * .5 - cos(p.x * .013 - p.z * .011 + t * 1.9) * .5, -1., cos(p.z * .008 - t * 1.1) * .6)); p.y += w; float crest = smoothstep(22., 62., -w); c.rgb = mix(c.rgb, vec3(.85, .95, 1.), crest * .85); c.a += crest * .5 + v.x * .35; } else { p.x += sin(t * .3 + p.z * .01) * 14.; c.a += v.x * (.10 + .75 * max(0., n.y)); }` };

// The Earth, from a map drawn by hand: longitude, latitude.
const LAND = [
  [[-168,66],[-156,71],[-141,70],[-125,70],[-110,68],[-95,69],[-82,68],[-81,62],[-94,60],[-92,57],[-82,55],[-79,52],[-77,58],[-78,62],[-70,61],[-65,58],[-61,55],[-56,52],[-65,49],[-61,46],[-67,44],[-70,42],[-74,40],[-76,36],[-81,31],[-80,26],[-82,28],[-84,30],[-90,29],[-97,27],[-97,22],[-94,18],[-90,21],[-87,21],[-88,16],[-83,15],[-83,10],[-78,9],[-80,7],[-85,10],[-92,14],[-105,20],[-110,27],[-114,31],[-110,23],[-117,33],[-124,40],[-124,48],[-132,55],[-145,60],[-152,59],[-165,55],[-158,59],[-165,62]],
  [[-78,9],[-72,12],[-62,10],[-52,5],[-50,0],[-35,-6],[-39,-14],[-41,-22],[-48,-26],[-54,-34],[-58,-38],[-65,-42],[-68,-50],[-69,-55],[-74,-51],[-73,-40],[-71,-30],[-70,-18],[-76,-14],[-81,-5],[-79,1]],
  [[-17,15],[-16,21],[-10,30],[-6,36],[10,37],[11,33],[20,31],[32,31],[35,28],[37,21],[43,12],[51,12],[47,4],[40,-3],[40,-15],[35,-20],[33,-27],[27,-34],[18,-34],[15,-27],[12,-17],[13,-6],[9,0],[9,4],[4,6],[-8,4],[-13,9]],
  [[-10,36],[-9,43],[-2,43],[-5,48],[2,51],[8,54],[9,57],[12,54],[20,55],[24,59],[30,60],[22,61],[25,65],[18,61],[12,56],[6,58],[5,62],[14,67],[25,71],[40,67],[44,66],[55,68],[68,69],[75,73],[90,75],[105,77],[115,74],[130,71],[150,71],[170,69],[180,68],[178,63],[163,60],[162,56],[156,51],[155,59],[142,59],[135,54],[141,49],[132,43],[128,38],[127,35],[125,40],[121,39],[119,35],[122,30],[117,23],[109,21],[106,18],[109,12],[105,9],[100,13],[103,2],[99,8],[98,16],[91,22],[87,21],[80,15],[78,8],[73,17],[70,21],[66,25],[57,26],[51,30],[48,30],[52,25],[56,26],[59,22],[52,16],[43,13],[39,21],[35,28],[35,32],[36,36],[28,37],[27,41],[23,38],[20,40],[14,45],[18,40],[16,38],[9,44],[3,42],[-1,37]],
  [[114,-22],[114,-34],[124,-33],[131,-31],[138,-35],[146,-39],[150,-37],[153,-29],[146,-19],[142,-11],[139,-17],[136,-12],[130,-12],[122,-18]],
  [[-55,60],[-44,60],[-22,70],[-20,80],[-35,83],[-60,81],[-70,77],[-54,71]], [[44,-16],[50,-15],[47,-25],[44,-24]], [[-5,50],[1,51],[-2,56],[-5,58],[-4,54]], [[131,32],[140,35],[142,40],[144,44],[140,41],[136,36]], [[96,5],[104,-2],[106,-6],[101,-2]], [[109,1],[117,7],[118,0],[115,-4],[110,-2]], [[132,-1],[141,-3],[150,-10],[141,-9],[134,-4]], [[167,-46],[174,-41],[178,-38],[173,-35],[173,-41]], [[-24,64],[-14,65],[-16,66],[-23,66]], [[-180,-72],[-120,-74],[-70,-66],[-60,-75],[0,-70],[60,-67],[120,-66],[180,-71],[180,-90],[-180,-90]],
];
const dry = (lon, lat) => LAND.some(p => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > lat) !== (p[j][1] > lat) && lon < (p[j][0] - p[i][0]) * (lat - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) on = !on; return on; });
const globe = (r, keep) => ({ make: s => model.ball(r).make(s).filter(p => { const lon = Math.atan2(p[3], p[5]) * 57.2958, lat = -Math.asin(clamp(p[4], -1, 1)) * 57.2958; return keep === dry(lon + Math.sin(lat * .9) * 1.4, lat + Math.sin(lon * .8) * 1.2); }) });
const EARTH = { parts: [{ ...globe(330, false), c: '#1f63d8', dense: .5 }, { ...globe(336, true), c: '#7ff0b0', glow: .10, dense: 1.6 }, { ...swarm.field((u, v, r) => { const a = v * TAU, d = 420 + r[0] ** .6 * 1500; return [(u - .5) * 5200, Math.sin(a) * d, Math.cos(a) * d - 500, 0, 0, 1]; }, { area: 900 * 700 })[0], c: '#9fc4ff', glow: .7, clear: true }],
  move: `if (part > 1.5) { float id = floor(hash1(float(gl_VertexID)) * 900.); float y_ = hash1(id + .3) * TAU, d_ = 400. + 1500. * hash1(id + .7), long_ = 260. + 700. * hash1(id + .9); p = vec3(mod(hash1(id) * 5200. + t * (1500. + 900. * hash1(id + .5)), 5200.) - 2600. + long_ * hash1(float(gl_VertexID) * .77), sin(y_) * d_, cos(y_) * d_ - 300.); c.a *= hash1(float(gl_VertexID) * .77); } else { float s_ = t * .32, cs = cos(s_), sn = sin(s_); p.xz = mat2(cs, -sn, sn, cs) * p.xz; n.xz = mat2(cs, -sn, sn, cs) * n.xz; }` };

// Four new ones.
const SMALL = [[-630, 30], [-214, -40], [214, 30], [630, -30]], PER = HEARTS.length;
const FOUR = { parts: SMALL.flatMap(([x, y]) => swarm.copy(HEARTS, .44, [x, y, 0])), move: SMALL.map(([x, y], i) => `if (part > ${i * PER - .5} && part < ${(i + 1) * PER - .5}) ${squeeze(`v.${'xyzw'[i]}`, '.44', `${x}.`, `${y}.`)}`).join(' ') };

// ---- The story. Everything between two beats of one heart.
const B1 = .5, B2 = 22.5, TEXT = '#f4f6fb';
const thud = (q, at_) => { const e = (q, a) => q < a ? go(q, a - .09, .09, ease.in) : Math.exp(-(q - a) * 6.5); return Math.max(e(q, at_), .55 * e(q, at_ + .3)); };
const pulse = q => Math.max(thud(q, B1), ...[0, 1, 2, 3, 4, 5, 6, 7].map(n => thud(q, B2 + n)));
const since = q => q < B2 ? 9 : (q - B2) % 1;
const small = (q, i) => q > 16 && q < 20.6 ? Math.max(0, ...[18, 19, 20].map(s => thud(q, s + [0, .25, .5, .125][i] * .9 - .2))) : 0;
const strike = q => q < 9 ? -1 : (q - 9.5) * 2, lit = q => q > 9.5 && q < 13.4 ? Math.exp(-(strike(q) % 1) * 3.4) : 0;
const SIDE = 1230;
// The last heart stands over a floor of points, and every beat runs out across it. v.y is the seconds since the last beat.
const FLOOR = HEARTS.length, AGAIN = { parts: [...HEARTS, { ...swarm.field((u, v) => { const d = 40 + v ** .75 * 2600; return [Math.cos(u * TAU) * d, 345, Math.sin(u * TAU) * d, 0, -1, 0]; }, { area: 1300 * 1000 })[0], dense: 1, c: '#c8324a', glow: .05, clear: true }], move: `if (part < ${FLOOR}. - .5) { ${HEART.move} } else { float far_ = length(p.xz * vec2(1., .9)), ring = exp(-pow((far_ - 120. - v.y * 1500.) / 120., 2.)) * exp(-v.y * 1.1) + .55 * exp(-pow((far_ - 120. - max(v.y - .3, 0.) * 1500.) / 90., 2.)) * step(.3, v.y) * exp(-v.y * 1.3); p.y += sin(p.x * .006 + t) * 7. + sin(p.z * .008 - t * .8) * 7. - ring * 62.; float near_ = exp(-far_ / 620.); c.rgb = mix(c.rgb * (.10 + .75 * near_), vec3(1., .62, .52), min(ring, 1.)); c.a += ring * 2.2; }` };
const WORLD = swarm([
  [0, HEART, { see: { turn: q => -24 + q * 7, tilt: 3, k: q => 1.06 + q * .035, x: SIDE, y: 590 } }],
  [4.5, BEE, { fly: 1.2, wander: 330, see: { turn: q => 30 + q * 7, tilt: q => 20 - q * 1.5, k: q => 1.42 + q * .05, x: SIDE + 70, y: q => 590 + Math.sin(q * 2.2) * 14 } }],
  [8.5, STORM, { fly: 1.2, wander: 420, see: { turn: q => -3 + q * 1.4, tilt: 5, k: q => .94 + q * .02, y: 540 } }],
  [12.5, EARTH, { fly: 1.2, wander: 380, see: { turn: q => 14 - q * 3, tilt: 14, k: q => 1.2 + q * .03, x: SIDE + 90, y: 560 } }],
  [16.5, FOUR, { fly: 1.2, wander: 340, see: { turn: q => -7 + q * 3.2, tilt: 3, k: q => 1.06 + q * .02, y: 470 } }],
  [20.5, AGAIN, { fly: 1.3, wander: 260, lag: .3, see: { turn: q => -16 + q * 6, tilt: 9, k: q => 1.06 + q * .02, x: 1180, y: 540 } }],
  [25, AGAIN, { fly: 1.6, wander: 0, lag: 0, see: { turn: q => 11 + q * 3, tilt: 13, k: q => .70 - q * .004, y: 372 } }],
], { many: 190000, grain: 2.2, v: q => q > 8.4 && q < 13.8 ? [lit(q), .28, .8, strike(q)] : q > 16 && q < 20.55 ? [0, 1, 2, 3].map(i => small(q, i)) : q < 9 ? [pulse(q), .28 + .05 * Math.sin(q * 3), .8, 0] : [pulse(q), since(q), 0, 0], floor: null, bright: q => 1 + .25 * pulse(q) * (q > 21 ? 1 : .6), lens: q => q > 8.5 && q < 12.5 ? .5 : 1, dust: .035 });
// Words stand on the left, and only ever say one thing.
const saying = (y, size_, text, from, out, o = {}) => q => say.rise(text, { x: 150 + (o.in ?? 0) + wide(text, size_) / 2, y, size: size_, c: TEXT, from, out })(q);
const scene_ = (...lines) => q => WORLD(NOW) + lines.map(l => l(q)).join('');
const seconds = (a, b) => Math.round((b - a) * 30);
film({
  font: 'Grotesk, sans-serif', fonts: [['Grotesk', 'space-grotesk-latin-500-normal.woff2', '700']],
  tune: { style: 'velvet', bpm: 60, root: 230, never: ['air', 'high'] },   // a bee beats its wings 230 times a second, and 230 a second is a note. The whole film is in the key of the bee, and one beat is one second
  shots: [
    shot('a heart beats', seconds(0, 2.5), scene_(saying(520, 92, 'Your heart', -.2, 2.1), saying(630, 92, 'just beat.', .5, 2.1)), { music: { energy: 1, chord: 0 }, sound: [['knock', 0.5, { of: 'leather', size: .9, hard: .12, gain: 2.4 }], ['knock', 0.8, { of: 'leather', size: .6, hard: .1, gain: 1.5 }]] }),
    shot('one second until the next', seconds(2.5, 4.5), scene_(saying(520, 92, 'In one second', .0, 1.75), saying(630, 92, 'it beats again.', .12, 1.75)), { music: { energy: 1, chord: 4, volume: [1, .6, 1.8] } }),
    shot('a bee', seconds(4.5, 8.5), scene_(saying(520, 230, '230', 1.0, 3.6), saying(620, 60, 'wingbeats of a bee', 1.15, 3.6)), { music: { energy: 2, chord: 0, volume: .78 }, sound: [['bow', 1.1, { note: 0, time: 2.6, gain: .5 }]] }),
    shot('a storm', seconds(8.5, 12.5), scene_(saying(560, 230, '44', 1.0, 3.6), saying(660, 60, 'flashes of lightning', 1.15, 3.6)), { music: { energy: 2, chord: 3, volume: .74 }, sound: [1, 1.5, 2, 2.5, 3, 3.5].map((t, i) => ['twig', t, { far: .5 - i * .04, gain: .42 }]) }),
    shot('the Earth', seconds(12.5, 16.5), scene_(saying(520, 230, '30 km', 1.0, 3.6), saying(620, 60, 'further around the Sun', 1.15, 3.6)), { music: { energy: 2, chord: [5, 3], volume: .78 } }),
    shot('four people', seconds(16.5, 20.5), scene_(saying(900, 230, '4', 1.0, 3.6), saying(900, 60, 'people are born', 1.15, 3.6, { in: 190 })), { music: { energy: 2, chord: 4, volume: [1, .5, 3.6] }, sound: [0, 2, 4, 7].map((note, i) => ['piano', 1.3 + [0, .25, .5, .125][i] * .9, { note, gain: .8 }]) }),
    shot('and again', seconds(20.5, 25), scene_(q => saying(520, 92, 'And it', 2.0, 4.1)(q) + saying(630, 92, 'beats again.', 2.12, 4.1)(q)), { music: { energy: 1, chord: 0, volume: [.1, 1.5, 2] }, climax: true, sound: [['knock', 2, { of: 'leather', size: .9, hard: .12, gain: 2.6 }], ['knock', 2.3, { of: 'leather', size: .6, hard: .1, gain: 1.6 }], ['knock', 3, { of: 'leather', size: .9, hard: .12, gain: 2.6 }], ['knock', 3.3, { of: 'leather', size: .6, hard: .1, gain: 1.6 }], ['knock', 4, { of: 'leather', size: .9, hard: .12, gain: 2.6 }], ['knock', 4.3, { of: 'leather', size: .6, hard: .1, gain: 1.6 }]] }),
    shot('the name', seconds(25, 30), scene_(q => say.rise('Universal Motion', { y: 800, size: 150, c: '#ffffff', from: .75 })(q), q => say.rise('Make the next second move.', { y: 884, size: 52, c: TEXT, from: 1.15 })(q), q => say.rise('github.com/tanayvasishtha/universal-motion-skill', { y: 984, size: 38, c: '#d5dbea', from: 1.5 })(q)), { music: { energy: 2, chord: [3, 0], volume: 1.15 }, sound: [.5, 1.5, 2.5, 3.5].flatMap((t, i) => [['knock', t, { of: 'leather', size: .9, hard: .1, gain: 1.9 - i * .35 }], ['knock', t + .3, { of: 'leather', size: .6, hard: .1, gain: 1.2 - i * .22 }]]) }),
  ],
});
