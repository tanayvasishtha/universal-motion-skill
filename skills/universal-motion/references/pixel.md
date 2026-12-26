# The pixel game

A tiny game that nobody can play, about something real. For launches with a sense of humour, game studios, birthdays, "we fixed the bug". See `examples/monday/film.js`.

## Turn the subject into a game

Fill in the blanks: **you are ___, you collect ___, you dodge ___, the boss is ___.** You are a coffee, you dodge emails, the boss is Monday. The joke is in the choice, so spend your time there. Then follow the order every player knows: press start, level, boss, fight, win, and a last twist.

## Tools

`pixel(g => ...)` gives a page of 320 x 180 big squares, or 180 x 320 when tall.

- `g.box(x, y, w, h, colour)` for everything with straight sides.
- `g.sprite(rows, x, y, ink, { k })` draws a character from lines of letters, one letter per pixel. Twelve to sixteen across is enough. Dark outline, two eyes, one thing that makes it who it is.
- `g.fade([night, purple, orange], 0, 150)` is a sky in the chequered pattern that old games used. `g.disc(x, y, r, colour)` is a moon. Give each part of the story its own sky.
- `g.text('BOSS', x, y, k, colour, { shade })` in capitals. Put a dark box behind small text on a busy ground.

## Rules

- Six to ten colours in all. Shade with a second flat colour, never a blur.
- Everything sits on whole pixels and moves fifteen times a second.
- Two frames of legs are a walk. A jump is one arc of about .6 s, and the next one is already coming.
- When something is hit it turns white for two frames, moves two pixels, and throws sparks.
- Keep the world scrolling and the hero in the same third of the page.
- Only your own characters. No one else's plumber.
- Sound: `tune: { style: 'chip', bpm: 140 }`, with `jump`, `coin`, `splash` and `hit` on the exact moment.

**Sound:** `chip`, and every jump, coin and hit on its own frame. `mood: 'dark'` for the villain, back to normal when they lose.
