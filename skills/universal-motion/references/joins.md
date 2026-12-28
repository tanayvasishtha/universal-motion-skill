# From one shot to the next

Read this when a film has more than one place in it. `examples/round` uses eight of these in twenty-one seconds.

**A plain cut on the beat is still the best way in.** Use one of these when the change itself says something: time passed, a page turned, the thing was sliced. Two or three kinds in a film are enough, unless the changes are the film.

```js
shot('the moon', beat(4, 8), moon, { enter: 'page' })
```

Pick by what is on screen, not by what looks exciting.

| | | |
|---|---|---|
| `match` | The camera lines up a thing in the old shot with a thing in the new one, and it becomes that | The best one. Coffee to a record, the moon to an egg |
| `portal` | Through a hole in the old shot: the o of a word, a ring, a keyhole. The new one was behind it all along | Into a product, a world, an answer |
| `whip` | The camera turns so fast that everything smears | Places, energy, a list of things |
| `dive` | Straight in through the old shot | Into a screen, an eye, a detail |
| `tear` | Torn down the middle, with paper fibres | A change of mind, before and after |
| `page` | A page turns | Stories, chapters, books |
| `slices` | Cut across, and the slices are pulled away | Food, music, anything sharp |
| `doors` | The old shot opens in the middle | A reveal |
| `blocks` | Squares in the film's colours run across like a sign at a station, and the new shot stands behind them. `enterColour: ['#10261f', '#ff8fb1', '#ffd34d']` | A full stop between chapters. Use the same one two or three times in a film and it becomes yours |
| `ink` | Ink lands, spreads, and the new shot is inside it | Thoughts, myths, drawings |
| `melt` | Both turn to liquid, and it sets as the new one | Time, heat, dreams |
| `leak` | Warm light gets into the camera | Memories, summer, weddings |
| `fade` | One becomes the other | Quiet films, time passing |
| `dip` | Down to a colour and up again | The end of a chapter |
| `push` `lift` `iris` `zoom` `slab` | Slides, a circle opens, a jump in, a bar of colour | Titles and product films |

## Match

Give the middle and the size of the thing in both shots, in page units: `[x, y, size]`. Size is a radius, or a height, as long as both are the same kind.

```js
shot('record', beat(4, 8), record, { enter: 'match', match: [[960, 540, 318], [860, 540, 420]] })
```

Look for the pairs while you plan: round and round, tall and tall, a road and a river, a door and a phone. The camera goes in close enough by itself that no edge of a picture comes into view. The nearer the two sizes are, the calmer it feels.

## Portal

Give the hole: its middle, and the largest circle that fits in it. For another shape, add its path, drawn round 0,0.

```js
shot('inside', beat(4, 8), inside, { enter: 'portal', portal: [1184, 520, 74] })
shot('inside', beat(4, 8), inside, { enter: 'portal', portal: { x: 960, y: 540, r: 90, path: 'M-90-150H90V150H-90z' } })
```

It starts slowly and gets faster, so let the shot before it stand still for a moment, with the hole in plain sight. The new shot can be seen through it from the first frames, so give it something bright in the middle.

## Time and sound

- Each has its own length. Change it with `enterFrames`: shorter for energy, longer for calm.
- The old shot keeps moving while it leaves, so its `draw` is asked for moments past its end. Nothing may break there.
- The new shot has already started, so leave the words out until the change is over: `from: .6` or later.
- Most bring a soft sound of their own, on the moment they are fastest. `enterSound: 'wind'` picks another effect, and `enterSound: false` is silence. `match`, `portal`, `fade`, `dip` and the last five in the table are silent: let the chord change do it.
- `enterColour` is the colour of `dip` and `slab`, and the paper of `tear` and `page`.
