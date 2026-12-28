# The data story

One question, one surprise, true numbers. See `examples/sunlight/film.js`.

## Find the surprise first

Look through the numbers and finish this: **"I thought ___, but really ___."** If nothing surprises you, the film is a chart, so give them a chart. Then make one question from it that anyone would want answered: *How old is sunlight?*

## Order

| part | job |
|---|---|
| the question | On screen in the first second, over the most beautiful picture you have |
| one example they know | Earth. It teaches them how to read the rest |
| three or four more | Same layout, same place, so only the number and the picture change. Go faster |
| all of them together | The true scale, in one picture. Hold it longest, 3 to 4 s |
| the last line | What it means, and where the numbers came from |

## Be honest

- Every number on screen has a source, in the film and in a comment at the top of `film.js`. Work numbers out in code from the source figures, so they cannot drift.
- Start bars at zero. Keep one scale for things people will compare. If a drawing is not to scale, as with the size of planets, only let the distances or lengths carry the data.
- Round for people: 8.3 min, 43 min, 4 h 11 min. Not 250.99.
- A sample number says "sample" on screen.

## Draw the thing, not a chart of it

Light takes hours to reach Neptune, so the bar is a beam of light. Queue times can be a queue. Rain can be a glass filling up. Bars are for when nothing in the subject has a length of its own.

- **Sizes?** `show.scale([{ name, said, size, look }, ...], { line: ['Everybody you know', 'is on the small one.'] })` starts on the smallest thing and pulls the camera back until the largest fills the page and the first is a speck. One move, true sizes, and nothing to work out. `look` is `sea` `gas` `rock` `star` `ice` or `rings` for worlds, and `line` says what it means over the last picture, so no empty page follows. For planets, companies, buildings, prices, anything where the surprise is *how much* larger. Give each thing a `draw(r, q)` of its own when a ball is not enough.
- `show.count` for one number, `show.chart` for up to eight values. For anything else, use `box` and `dot` with `track` and `spring`.
- Label the thing itself. A legend makes the eye travel.
- Let the number and the picture arrive together, then keep both still. Counting up takes under a second.
- Highlight one value. The rest stay quiet.

**Sound:** let the numbers play. Each value is a note, higher for more, so people hear the shape before they read it. `space` or `lofi`.
