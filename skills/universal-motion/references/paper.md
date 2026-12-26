# The cut paper story

Scissors, coloured card and stop motion. For anything about people, seasons, homes, gifts, charity, children. See `examples/bench/film.js`.

## One place, and time goes by

Paper films work best with **one set that never moves** while the world changes around it: a tree through a year, a shop from morning to night, a table through a childhood. Choose the one thing that stays, such as a bench. Then tell a small human story with who is on it. No faces are needed: two coats on a bench say enough.

The last line names what they have just seen, in five words or fewer.

## Tools

- `paper.sheet(d, colour, { lift })` is one piece of card with a hard shadow. Higher `lift`, bigger shadow.
- `paper.round(r, seed)` is a circle cut by hand. `paper.torn(x => y, seed)` is a torn edge right across the page, for hills, sea and snow.
- `paper.grain()` goes last, over everything.
- `steps(q)` turns time into twelve moves a second. Put it round the time of the whole picture, but not round the words.

## Rules

- **Many small pieces.** A tree is 120 leaves and not a green cloud. Give each one its own delay with `rnd(i)`.
- Pieces arrive with `spring`, as if a hand put them down. They leave by falling or by being slid away.
- A new scene slides across like a fresh sheet, while the thing that stays, stays.
- Two shades of each colour, near and far. Skies are pale and people are the strongest colour.
- Sound: `tune: { style: 'folk', bpm: 104 }`, with `paper` when a sheet moves and `wind` for the lonely part.

**Sound:** `folk` and one short melody. Change the band with the world, such as `style: 'calm'` for winter, and keep the melody.
