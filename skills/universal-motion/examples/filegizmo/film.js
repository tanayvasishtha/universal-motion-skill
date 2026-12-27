// The FileGizmo film. The robot never moves, and neither do your files.
const RED = '#ff3b4f', ORANGE = '#ff7a30', YELLOW = '#ffd21f', BLUE = '#2b59ff', PINK = '#ff7ccb', VIOLET = '#6d4bff', GREEN = '#0f9d58', MINT = '#45d6b0';

// He smiles the whole time. q is null in every shot but the last, where he may wink.
const robot = q => { const happy = q !== null && q > 1.05, wink = happy && q < 1.45, L = WHITE;
  const eye = (x, shut) => !happy ? `<circle cx="${x}" cy="14" r="1.300" fill="${L}" stroke="none"/>` : shut ? `<path d="M${x - 1.5} 14.200h3"/>` : `<path d="M${x - 1.3} 14.700c.5-1.500 2.100-1.500 2.600 0"/>`;
  const body = '<path d="M8 9V4.500M16 9V4.500M8.500 20v2M15.500 20v2"/><circle cx="8" cy="3.600" r="1.150"/><circle cx="16" cy="3.600" r="1.150"/><rect x="3" y="8.500" width="18" height="12" rx="3.600"/>';
  // Just him, no tile. A dark edge around the white, like a sticker, so he reads on any colour.
  return `<g transform="scale(11.500) translate(-12 -12.500)" stroke-linecap="round" stroke-linejoin="round"><g fill="${INK}" stroke="${INK}" stroke-width="3.300">${body}</g><g fill="${L}" stroke="${L}" stroke-width="1.700">${body}</g><rect x="3.850" y="9.350" width="16.300" height="10.300" rx="2.800" fill="#10201c"/><g fill="none" stroke="${L}" stroke-width="1.500">${eye(8.300, false)}${eye(15.700, wink)}<path d="M10 16.600c.9 1.500 3.100 1.500 4 0"/></g></g>`; };

// The page is the D in PDF.
const pdf = () => { const bar = (x, y, w, c = '#c9d1cd', h = 20) => box(x, y, w, h, c, h / 2); return bg(RED) + word(30, 846, 880, 'P', WHITE, 'start') + word(1880, 846, 880, 'F', WHITE, 'end') + path('M664 216H1000A324 324 0 0 1 1000 864H664z', WHITE, 'stroke="#fff" stroke-width="40" stroke-linejoin="round"') + bar(700, 260, 300, INK, 40) + bar(700, 340, 440) + bar(700, 690, 480) + bar(700, 734, 420) + bar(700, 778, 260); };

// Home: the colours of the whole film, far away and out of focus.
const home = air('haze', ['#fff4dc', '#ffc9a3', '#e3d3ff', '#ffffff'], { speed: 1.6, from: 4 });
const subtitles = q => bg('#3a1022') + dot(960, 560, 430, PINK) + box(0, 0, 1920, 130, '#000') + box(0, 950, 1920, 130, '#000') + word(960, 880, 170, ['¡Hola!', 'Bonjour !', 'नमस्ते', 'こんにちは'][Math.min(3, Math.floor(q * 30 / 5))], YELLOW, 'middle', 'stroke="#000" stroke-width="30" stroke-linejoin="round" paint-order="stroke"');

// A real code: it opens filegizmo.com. Error level H leaves room for the robot.
const QR = '1111111001000010010000111111110000010011101000110001000001101110100000111100010010111011011101000100101010000101110110111010110011101001001011101100000100110101011111010000011111111010101010101010111111100000000110010010000100000000001100111100001000100110100000101110010010100101011111010111001011001010010001101111110111101000100100111001001100010001101111011111111101010111111110000111111100011001101101000101100001010011110011110111010100111001100000110101100100101111010011101100110111010011111000110111101110000011001011001010000001001010110010000111001101000001100011011110011011111110101010101111111110000000010001011110010001101111111110110100011101101010110100000100101000000101000100111011101000111110011011111110010111010101000001101000011010101110101111001101101001000011000001001101000111010101101011111110010101101011111100010', N = 29;
const qr = () => { const u = 34, x0 = 960 - N * u / 2, y0 = 540 - N * u / 2; return bg(MINT) + box(x0 - 60, y0 - 60, N * u + 120, N * u + 120, WHITE, 30) + many(N * N, i => QR[i] === '1' ? box(x0 + i % N * u, y0 + Math.floor(i / N) * u, u + .5, u + .5, INK) : ''); + box(960 - 4 * u - u / 2, 540 - 4 * u - u / 2, 9 * u, 9 * u, WHITE, 24); };

const maths = () => bg(WHITE) + `<g fill="${INK}"><text x="640" y="790" font-size="760" text-anchor="middle" font-family="Cambria Math, Cambria, serif">∫</text><text x="1120" y="620" font-size="270" font-family="Cambria, serif" font-style="italic">dx = ?</text></g>`;

film({
  font: 'G, "Nirmala UI", "Yu Gothic UI", sans-serif',
  fonts: [['G', 'space-grotesk-latin-700-normal.woff2', '700'], ['G', 'space-grotesk-latin-500-normal.woff2', '500']],
  mark: robot,
  tune: { root: 262, notes: [0, 2, 4, 5, 4, 2, 3, 4, 5, 7, 5, 4, 5, 7, 9, 5, 4, 2, 4] },
  shots: [
    shot('any file', 18, scene.line('Any', 'file.', INK, PAPER)),
    shot('photo', 9, scene.photo({ on: YELLOW, sky: '#7fd0ff', sun: ORANGE, hill: VIOLET, near: GREEN }), { sound: [['shutter', 0, .7]] }),
    shot('record', 9, scene.record(ORANGE, YELLOW), { sound: [['crackle', 0, 1.5]] }),
    shot('documents', 18, scene.documents([RED, BLUE, '#ffb400', GREEN], '#f3ead6'), { sound: [['paper', 0, .5], ['paper', .25, .4]] }),
    shot('pdf', 10, pdf, { sound: [['paper', 0, .5]] }),
    shot('spreadsheet', 9, scene.sheet(GREEN, '#c5efd6'), { sound: [['click', 0, .7]] }),
    shot('film', 9, scene.filmstrip([BLUE, PINK, YELLOW]), { sound: [0, .1, .2].map(t => ['notch', t, .5]) }),
    shot('city', 16, scene.city([VIOLET, PINK, '#3a2a9e', ORANGE]), { sound: [['wind', 0, .5]] }),
    shot('formats', 12, scene.cards(PAPER, [['PDF', RED], ['JPG', BLUE], ['MP4', VIOLET], ['CSV', GREEN], ['MP3', ORANGE], ['DOCX', '#1c6fe0'], ['PNG', '#d63492'], ['XLSX', '#0b7a43']]), { sound: [['wood', 0, 1], ['wood', .13, .8], ['wood', .26, .8]] }),
    shot('passport', 11, scene.passport('#0b2f6b', 'P<FILE<<GIZMO<<<<<<<<<<<', '<<<NO<SMILING<<<<NO<HATS<<<'), { sound: [['switch', .06, .9]] }),
    shot('subtitles', 20, subtitles, { sound: [['typing', 0, .6]] }),
    shot('qr', 10, qr, { sound: [['tick', 0, .7], ['tick', .12, .7]] }),
    shot('tunnel', 18, scene.tunnel([BLUE, YELLOW, '#1b2f9c', MINT]), { sound: [['whoosh', .3, .6]] }),
    shot('maths', 10, maths, { sound: [['pencil', 0, 1]] }),
    shot('wave', 9, scene.wave(VIOLET, YELLOW, WHITE), { sound: [['slide', 0, { note: [0, 5], time: .28, gain: .6 }]] }),
    shot('selected', 9, scene.selected(PINK), { sound: [['click', 0, .7]] }),
    shot('real tools', 26, q => scene.screens(INK, ['ui/0.jpg', 'ui/1.jpg', 'ui/2.jpg', 'ui/3.jpg'])(q) + pixels(q, [MINT, INK, PINK]), { sound: [['whoosh', .1, .5]] }),
    shot('tug', 48, scene.tug('Upload', 'Nope.', WHITE, RED), { thump: true, music: 0, sound: [['creak', .05, 1], ['slide', .75, { note: [2, -3], time: .4, gain: 1.3 }]] }),
    shot('never moved', 34, scene.say('He never', 'moved.', INK, YELLOW, 190), { thump: true, music: 0, sound: [['vibes', .05, { note: [0, 3], gap: .12, gain: 2 }]] }),
    shot('neither do your files', 40, scene.say('Neither do', 'your files.', WHITE, INK, 190), { thump: true, music: 0, sound: [['vibes', .05, { note: [2, 5], gap: .12, gain: 2 }]] }),
    shot('end', 80, q => home(q) + scene.end('FileGizmo', 'Any file. Never uploaded to our servers.', 'filegizmo.com', INK, 'none', '#0a6b54')(q), { alive: true }),
  ],
});
