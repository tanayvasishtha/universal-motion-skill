// A pencil explainer: the question, the line that answers it, the answer. Guide: references/pencil.md.
tempo(78);
const PAGE = '#f8f1e1', LEAD = '#23263a', HOT = '#ff4f38', COOL = '#2f6bff', C = W / 2, MID = H * .62;
const ring = (x, y, r) => `M${x + r} ${y}a${r} ${r} 0 1 1 ${-2 * r} 0a${r} ${r} 0 1 1 ${2 * r} 0`;
const draw = (q, lines) => pen.tremble(q, lines.map(f => f(q)).join(''));
const title = (text, o = {}) => say.rise(text, { y: H * .2, size: 150, c: LEAD, ...o });
const box_ = from => pen.line(`M${C - 160} ${MID - 160}h320v320h-320z`, LEAD, { from, time: .7, width: 15 });

film({
  tune: { style: 'lofi', bpm: 78, lead: { play: 'vibes' }, follow: 1 },
  shots: [
    shot('question', beat(0, 3), q => bg(PAGE) + draw(q, [box_(-.3)]) + title('What is in the box?', { from: .2 })(q), { music: { energy: 1, chord: 4, lead: '. 4 5 - 6 -' }, sound: [['pencil', 0, { time: .7 }]] }),
    shot('what happens', beat(3, 7), q => bg(PAGE) + draw(q, [box_(-3), pen.line(`M-20 ${MID}H${C - 175}`, HOT, { from: .2, time: .6, width: 20 }), pen.line(`M${C + 175} ${MID}C${C + 300} ${MID - 260} ${C + 420} ${MID + 260} ${W + 30} ${MID}`, COOL, { from: 1, time: .8, width: 20 })]) + title('One thing goes in.', { from: 0 })(q), { music: { energy: 2, chord: [3, 1] }, sound: [['pencil', .2, { time: .6 }], ['slide', .2, { note: [0, 4], time: .6, gain: .6 }], ['pencil', 1, { time: .8 }], ['slide', 1, { note: [4, 9], time: .8, gain: .6 }]] }),
    shot('answer', 90, q => bg(PAGE) + draw(q, [pen.scribble(-60, H * .36, W + 160, H * .7, COOL, { from: -.1, time: 1.1, width: 60, gap: 40 }), pen.line(ring(C, MID, 170), WHITE, { from: .7, time: .6, width: 22 })]) + title('Another comes out.', { from: .9 })(q), { music: { energy: 3, chord: 0, lead: '. 4 5 6 7 - -' }, sound: [['pencil', 0, { time: 1.2 }]] }),
  ],
});
