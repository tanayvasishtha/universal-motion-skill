# The pencil explainer

A line draws itself and explains something while it does. For "how does it work", science, a process, a story for children. See `examples/sky/film.js`.

## Find the one drawing

Write the answer in one sentence, then find the line that *is* the answer. Red light is a line that gets through. Blue light is a line that bounces. If the drawing still makes sense with the words covered, it is right.

| part | job |
|---|---|
| the question | Somebody asks it, in a place. Draw them |
| what you start with | One picture, one new idea |
| what happens | The line does it, live. This is the longest shot |
| the difference | The same picture again, with one thing changed |
| the answer | Back to the people from the start. Now the world around them has changed |

## Tools

- `pen.line(d, colour, { from, time, width })` draws any SVG path from start to end. Draw in the order a hand would: ground, bodies, heads, then faces.
- `pen.scribble(x, y, w, h, colour, { from, time })` fills a space with side to side strokes.
- `pen.fill(d, colour)` lays flat colour a little off the line, like a cheap print. Give it the same path as the line.
- `pen.tremble(q, drawing)` makes it feel traced again and again, with the rough edge of a crayon. Keep the words outside it, and put `paper.grain()` over everything.

## Rules

- Thick lines: 12 to 20 on a wide page. Thin ones look like a diagram.
- Dark pencil, cream paper, and at most three flat colours. Colour means something and always the same thing.
- **Draw people with care.** From behind is easiest and warmest: hair, ears, shoulders, one arm doing something. Circles for heads look like nobody.
- **The answer should move.** In the example each blue wave hits, knocks and throws off light, and it is still going when the shot ends.
- A line takes .5 to 1 second. Never draw everything at once, and never make people wait for the last bit.
- Get the facts from a good source, and say "mostly" when it is mostly.
- Sound: `tune: { style: 'lofi', bpm: 78 }` with `pencil` while a line is moving.

**Sound:** the pencil is heard whenever it draws. Ask the question with a tune that stops on step 6, and finish it on 7 with the answer.
