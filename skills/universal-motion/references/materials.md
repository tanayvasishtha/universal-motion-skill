# Keys made of something

A flat icon is a label. An icon stitched into denim, sunk into chrome or dyed into fur is a thing, and people want to touch it. `motion.mjs keys` models each key in 3D, lights it like a studio photo and saves it with a clear background. It runs in your own Chrome. Nothing is downloaded.

## Make them

Write `keys.json` in the film folder:

```json
{
  "colour": "#ff5a1f",
  "keys": {
    "send": { "made": "denim", "icon": "<path d='M4 12l16-8-6 16-3-7z'/>" },
    "logo": { "made": "chrome", "icon": "logo.svg", "corner": 0.5 },
    "blank": "fur"
  }
}
```

```bash
MOTION keys my-film            # all of them: twenty-six take about a minute
MOTION keys my-film send logo  # only these
```

Each one becomes `key-send.webp`, and so on. Look at every picture before you use it.

| | |
|---|---|
| `made` | `fur` `denim` `glass` `chrome` `knit` `candy` `puffer` `paper` `marble` `sequin` `gloss` |
| `icon` | What goes inside an SVG with `viewBox="0 0 24 24"`, drawn as lines, or an `.svg` file. A file becomes one flat shape in one colour, so cut real holes where the inside should show. Leave it out for a blank key |
| `colour` | The brand colour. The darker and lighter ones are mixed from it |
| `ink` | The colour of the icon. Each material has one that reads well |
| `corner` | .25 is a key, .5 is round, .1 is a tile |
| `deep` | How tall it stands: .42 is a key, .15 is a badge |
| `line` | How thick the icon's lines are, for an icon that is not a file |
| `size` | The picture's width, 840 if you say nothing. The key fills about 70% of it |

Anything above `keys` counts for all of them, and a key's own value wins.

## Use them

```js
film({ pictures: ['key-send.webp'], ... })
realKey(960, 540, 520, 'send', { down: realKey.press(q, .3) })
```

`down` goes from 0 to 1, and the key sinks behind its own base. `realKey.press(q, when)` is one press: quick down, slower up. If something sits on the key, move it down by `realKey.sink * size * down` as well. For more than about forty at once, save small copies first.

## What works

- **Say the word with the stuff.** Paper for documents, denim for something that lasts, glass for private, fur for friendly. A material picked at random is only decoration.
- **One key on a flat colour, then all of them.** Close first, so people see the threads. Then the wall.
- **Give each press a note.** The ring around the pressed key answers a moment later, one step higher. `examples/press` does this.
- **Dark icons on light materials, light on dark.** Knit is the hardest to read: use simple icons and few lines.
- **One brand, one colour.** Many materials in one colour look like a set. Many colours look like a toy shop, which can also be the point.

## The same picture, printed again and again: `cutout()`

One subject with nothing behind it, a huge word standing behind its head, and on every beat another way to print it.

```js
film({ pictures: ['bust.png'], shots: [
  shot('photo', beat(0, 1), cutout('bust.png', { back: '#f0b429', behind: q => word(W / 2, 560, 620, 'LOOK', INK, 'middle') })),
  shot('banknote', beat(1, 2), cutout('bust.png', { as: 'lines', back: '#efe6d2', ink: '#1d3b2f', behind: q => word(W / 2, 560, 620, 'LOOK', '#1d3b2f', 'middle') })),
] })
```

`as` is `photo`, `lines` (a banknote), `dots` (a newspaper), `dither` (an old screen), `pencil` or `letters`. Light ink on dark paper works for letters and pencil.

- **The subject never moves between two prints.** Same place, same size, or one slow push that runs through all of them. Everything else may change.
- **Cover about a third of the letters.** Four to six letters, and the first and the last must be free.
- **Each print gets its own two colours.** Ink and back are enough. A third one is noise.
- **Good subjects have strong light and dark:** a stone head, a shoe, a hand, a machine. A flat logo has nothing to print.
- **Use a picture you may use.** Your own photo or render, or one in the public domain. Say where it is from.
