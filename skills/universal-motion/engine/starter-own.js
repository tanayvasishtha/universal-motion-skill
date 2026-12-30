// A film with a look of its own. Fill in idea.md first (references/think.md), then copy its laws here, so that you see them while you draw.
//   made of:           ...
//   moves like:        ...
//   camera:            ...
//   colour and light:  ...
//   never:             ...
// There is nothing here to keep but the order of things. references/own.md says which tool makes which material, and how a law becomes a function.
size('wide'); tempo(110);
const GROUND = '#d9d4c7', FIGURE = '#26221c', SAVED = '#e2572b';   // SAVED is for the big moment, and nobody sees it before

// 1. The law of motion. Everything that moves in this film goes through this one function.
const lawful = (q, from = 0) => go(q, from, .5, ease.out);

// 2. The world: one function of the second of the film. Draw the big moment first, at full size, before you write any other shot.
const everything = t => bg(GROUND) + word(W / 2, H / 2, 60, 'Draw the big moment here first.', FIGURE, 'middle');

film({
  font: 'Georgia, serif',
  tune: { style: 'objects', kit: 'library', bpm: 110 },   // or whatever this world sounds like
  shots: [
    shot('what is that?', beat(0, 3), q => everything(NOW)),
    shot('the law, seen once', beat(3, 7), q => everything(NOW)),
    shot('the big moment', beat(7, 12), q => everything(NOW), { thump: true }),
    shot('the name', beat(12, 19), q => everything(NOW)),
  ],
});
