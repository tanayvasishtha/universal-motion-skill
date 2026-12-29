# The cut paper story

Scissors, coloured card and stop motion. For anything about people, seasons, homes, gifts, charity, children. See `examples/bench/film.js`.

## One place, and time goes by

Paper films work best with **one set that never moves** while the world changes around it: a tree through a year, a shop from morning to night, a table through a childhood. Choose the one thing that stays, such as a bench. Then tell a small human story with who is on it. Faces are small and say one thing at a time: `mood` changes when something happens, and not before. Seen from far away, `face: false` and two coats on a bench say enough. But whoever the story is about is in it, in the first shot and in the last.

The last line names what they have just seen, in five words or fewer, or says what they asked for, such as a name and a wish. It stands above the people of the film, in their place, and never on an empty page.

## Tools

- `paper.sheet(d, colour, { lift })` is one piece of card with a hard shadow. Higher `lift`, bigger shadow.
- `paper.round(r, seed)` is a circle cut by hand. `paper.torn(x => y, seed)` is a torn edge right across the page, for hills, sea and snow.
- `actor.person` `actor.cat` `actor.dog` `actor.tree` `actor.house` `actor.cake` and more are ready cut, from many pieces: see `engine/actors.js`. Give each person their own skin, coat, hair and age (`dye` is the colour of the hair). An arm goes up with `right: spring(q, .5)`, waves with `'wave'`, and `holds` puts something in the hand. **They look at what matters**: `look: -1` to the left, `1` to the right, and it moves with a spring a moment before the body does. `walk: q * 1.5` goes the way they look, so keep the feet from sliding: at `k: 1` a person covers about 150 for each second of `walk`, and a child 100.
- Indoors? `actor.room({ kind: 'kitchen' })` is the set: a window with a tree outside, curtains, a shelf, a lamp, a rug. `season` and `night` change what is outside, so years can go by in the window. A room is full, so words over it stand on a strip: `say.card`, in one line at the `'bottom'`, below everybody's feet, away from faces, candles and hands.
- The set is one function of the second of the film, seen through `camera(set, [[0, 'close'], [1, 'wide']], { hero })`. Then leaves that have fallen stay on the ground after a cut, and no two shots are framed alike.
- `paper.grain()` goes last, over everything.
- `steps(q)` turns time into twelve moves a second. Put it round the time of the whole picture, but not round the words.

## Rules

- **Many small pieces.** A tree is 120 leaves and not a green cloud. Give each one its own delay with `rnd(i)`.
- Pieces arrive with `spring`, as if a hand put them down, **once in the film**: `spring(NOW, 1 + late)` and not `spring(q, late)`, or the whole tree grows again in every shot. They leave by falling or by being slid away.
- A new scene slides across like a fresh sheet, while the thing that stays, stays.
- Two shades of each colour, near and far. Skies are pale and people are the strongest colour.
- Sound: `tune: { style: 'folk', bpm: 104 }`, with `paper` when a sheet moves and `wind` for the lonely part.

**Sound:** `folk` and one short melody. Change the band with the world, such as `style: 'calm'` for winter, and keep the melody.
