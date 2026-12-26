# The still mark

Plenty of clips keep a logo still while pictures flash past. They look good and say nothing. Here **the stillness is the story**: people notice that the mark never moved, and the last lines say why that matters. See `examples/filegizmo/film.js`.

## Find the twist first

Finish this sentence with them: **"It never moved, because ___."** It has to be true for the whole product, about this product only, and short.

| product | why it holds still | the last lines |
|---|---|---|
| files stay on your device | nothing leaves | He never moved. / Neither do your files. |
| a price that does not rise | the number is fixed | Everything went up. / We didn't. |
| a backup tool | it is always there | Everything changed. / It was still there. |
| a calm to-do app | it does not nag | All that noise. / Not one ping. |

If you cannot fill the blank, ask one question: *what do you promise that never changes?* Do not draw anything until you have the line.

## Give the mark a job in every shot

What is the mark here? The label of the record. The photo in the passport. The one lit window. If it is only sitting on a pattern, cut the scene. Write 12 to 18 shots, and make at least half of them things only this product touches.

- Give the film a `mark: q => svg`, drawn around 0,0. The engine adds it at the centre of every shot, so no shot can move it. Leave the middle 260 x 260 clear. `{ bare: true }` leaves it out of a shot.
- Mark one shot `{ alive: true }`, normally the last. Only there may it blink, smile or wink.
- Stock scenes, wide size only: `line say photo record filmstrip sheet wave selected passport calendar lighthouse window cards screens tug end`, and in 3D `documents city tunnel`. Use them to fill gaps, not to carry the film.
- Five scenes are made from the mark itself: `pattern` `orbit` `contours` `wheel` `wall`. Use two or three of them, where the crowd of marks shows how still the real one is.
- **Or change what it is made of.** `matter(path, { as })` turns the mark into dust, dots, letters, fur or shards, and `studio`, `painted`, pencil and paper give more. One shape, a new material on every beat, two colours and black for the whole film. Keep it the same size in the same place, so only the material changes. Let the letters be real words from the product. At the end it turns, or shrinks, and becomes a letter of the name. See `examples/play`.
- **After the last fast shot, hold.** The mark alone on one flat colour for a second and a half, and then it does one small thing: a blink, a look, a smile. People watch to the end for that.
- Mix flat and deep. Every four or five flat shots, use one lit 3D shot and hold it for 16 to 20 frames.
- Each shot lands with a small kick. `{ calm: true }` turns it off. `pixels(q, colours)` makes a picture arrive in blocks, once per film.
- Each cut plays one soft note. `tune.notes` are steps of a five-note scale, so nothing clashes: go up through the build and come home at the end.

## Building up to the twist

The film has four parts. Lengths are a guide.

| part | time | job |
|---|---|---|
| Hello | 0.6 s | One clean line with the mark inside it. This is also the thumbnail |
| The world | 4 to 6 s | 10 to 14 quick shots, 9 to 14 frames each. The mark has a job in each |
| The test | 1.5 s | Something tries to move the mark, and fails |
| The reason | 2.5 s, then 2.5 s | Two short lines, one after the other, then the name |

**The test is what makes the twist land.** Without it, people have not noticed the stillness yet. Fit it to the promise: a cursor drags at it, a price tag tries to climb, notifications pile up, a storm blows past. `scene.tug` is one way. Your own will be better.

**Two lines, not one.** The first says what they just saw. The second turns it into the promise. Each fits in five words, and the second uses the same grammar as the first.

**Hold the lines long enough.** Three words need about a second. If you have to choose, cut a pretty shot and give the time to the last line.

**Then let it move once.** A blink, a wink, a door opening. After ten seconds of stillness the smallest movement is an event, so do not spend it early.

### Colour

Pick five or six strong flat colours, with near-black and off-white between them. Never put two neighbours on the same ground. If the mark is a coloured tile, avoid that colour behind it.

### Pace

Nine frames is quick but fair. Under seven, people see flicker and not pictures, and it starts to be unkind to anyone sensitive to flashing. Words need more: nine frames for one word, twenty for a short line.

**Sound:** `mallet` plays one note on every cut. Give the mark one note of its own that never changes, and stop the music for the twist.
