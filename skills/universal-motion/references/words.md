# Moving words

Type is the whole film: a quote, a slogan, a lyric you wrote, a list of promises. See `examples/words/film.js`.

## The rule: the word does what it says

"Fall" drops a letter. "Heavy" lands and squashes. "Whisper" is tiny and fades. If a word only slides in, it is a slide. Go through the script and ask of each strong word: **what would it do if it were a body?**

| the word is about | let it |
|---|---|
| weight | fall fast, squash on landing, throw up dust, shake the ground and not the word |
| size | stretch from a fixed foot, or shrink until people lean in |
| time | hold perfectly still for a beat longer than feels right |
| more, again | stack up until the page is full |
| breaking | go off fast, then drift. The slow part is the good part |
| choice, change | let the ground sweep across and turn one word into the other |

Not every word needs a trick. Set the plain words plainly and quickly, and spend the time on the ones that carry the meaning.

## Craft

- **One typeface, one weight, three colours.** The movement is the decoration.
- **Fill the page.** `fit(text, size, room)` finds the biggest size that fits. Then have one word that is very small.
- **Use the letters.** `wide('fal', 430)` gives the width up to a letter, so the last `l` can leave alone.
- **Scale from the right place.** Stretch from the baseline, spin from a corner. Wrap it: `translate(x y) scale(sx sy)` with the word drawn at `0,0`.
- **Watch the tails** of g, p and y. They need a fifth of the size below the line.
- **Reading time.** One word needs .4 s before it starts to change. A line of four needs a full second at rest.
- Loud, loud, quiet, loud. A silent shot (`music: 0`) in the middle makes the next one hit.
- **Each word sounds like itself.** Falling is a `slide` down, heavy is `brass` and a `hit`, again is one note with `echo`, left and right use `pan`.
- Only use lyrics or quotes you have the right to use, and name who said a quote.
