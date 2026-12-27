// A made-up bakery. Its bun costs the same every day, so the bun never moves.
const CRUST = '#c9762b', BUTTER = '#ffd76a', TOMATO = '#e8472b', NIGHT = '#1d2a4a', SAGE = '#5f8f6b', SKY = '#9fd3e6';

const bun = q => { const steam = q === null ? 0 : q; return (steam ? many(3, i => `<path d="M${-46 + i * 46} ${-112 - (steam * 40 + i * 13) % 50}q16-18 0-36t0-36" fill="none" stroke="${CRUST}" stroke-width="10" stroke-linecap="round" opacity="${Math.min(.95, steam)}"/>`) : '')
  + `<circle r="108" fill="#fff"/><path d="M-82 30C-82-34-44-66 0-66S82-34 82 30C82 52 60 58 0 58S-82 52-82 30z" fill="${CRUST}"/><path d="M-44-14l22 30M-6-26l22 30M32-20l20 28" stroke="${BUTTER}" stroke-width="12" stroke-linecap="round"/>`; };

const plate = () => bg(TOMATO) + many(24 * 14, i => (i % 24 + Math.floor(i / 24)) % 2 ? box(i % 24 * 80, Math.floor(i / 24) * 80, 80, 80, '#fff', 0, 'opacity=".9"') : '') + dot(960, 540, 400, WHITE) + dot(960, 540, 300, '#eef0ee');
const oven = () => bg(NIGHT) + box(420, 90, 1080, 900, '#39456a', 50) + box(520, 240, 880, 600, INK, 40) + `<ellipse cx="960" cy="560" rx="400" ry="250" fill="#ff8b2b"/>` + many(6, i => box(560 + i * 152, 700, 60, 14, '#8893b5', 7)) + many(4, i => dot(620 + i * 226, 165, 34, WHITE));
const scale = () => bg(SAGE) + box(620, 672, 680, 46, INK, 23) + box(900, 710, 120, 120, INK) + path('M640 1080L720 820H1200L1280 1080z', WHITE) + dot(960, 950, 88, BUTTER) + path('M952 950L960 880L968 950z', TOMATO);
const prices = q => bg(INK) + [['RENT', 210], ['MILK', 380], ['BUS', 700], ['COFFEE', 880]].map(([t, y], i) => word(560, y + 34, 120, t, WHITE, 'end') + `<g transform="translate(1320 ${y - q * (30 + i * 14)})">${path('M0 40L70-50L140 40H95V90H45V40z', TOMATO)}</g>`).join('');

// The bun has one note, and it never changes. Everything else climbs.
// The sun comes through the shop window.
const morning = air('window', ['#e3bd8c', '#f6dcb0', '#fff6dd', '#ffffff'], { from: 1 });
const SAME = ['box', 0, { note: 8, gain: 1.2 }];

film({
  font: 'Georgia, serif', mark: bun, tune: { style: 'mallet', root: 220, notes: [0, 2, 4, 2, 5, 4, 7, 5, 4, 2, 0, 4] },
  shots: [
    shot('one bun', 18, scene.line('One', 'bun.', INK, PAPER), { sound: [SAME] }), shot('plate', 10, plate, { sound: [SAME] }), shot('oven', 10, oven, { sound: [SAME] }), shot('scale', 10, scale, { sound: [SAME] }), shot('photo', 10, scene.photo({ on: BUTTER, sky: SKY, sun: TOMATO, hill: CRUST, near: SAGE }), { sound: [SAME, ['shutter', 0, .6]] }), shot('window', 11, scene.window(NIGHT, '#8a4b2b', BUTTER), { sound: [SAME] }), shot('today', 12, scene.calendar(SAGE, BUTTER), { sound: [SAME] }), shot('lighthouse', 12, scene.lighthouse(NIGHT, TOMATO), { sound: [SAME] }),
    shot('prices climb', 42, prices, { thump: true, music: 0, sound: [['bow', 0, { note: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], gap: .125, gain: 2.6 }], ['slide', 0, { note: [0, 10], time: 1.35, gain: .8 }]] }), shot('it all went up', 36, scene.say('Everything', 'went up.', WHITE, TOMATO, 170), { thump: true, music: 0, sound: [['bow', 0, { note: [10, 11, 12, 13, 14, 15, 16, 17], gap: .09, gain: 2.4 }], ['crash', 0, .8]] }), shot('we did not', 36, scene.say('Our bun', "didn't.", INK, BUTTER, 170), { thump: true, music: 0, sound: [['box', 0, { note: 8, gain: 2.4 }], ['box', .55, { note: 8, gain: 1.7 }]] }),
    shot('end', 78, q => morning(q) + scene.end('Penny Bun', 'Same price as yesterday.', 'an imaginary bakery', INK, 'none', TOMATO)(q), { alive: true, music: { style: 'waltz', energy: 3 }, sound: [['box', 0, { note: 11, gain: 1.2 }]] }),
  ],
});
