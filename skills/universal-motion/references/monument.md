# Words as large as buildings

Most films with big words put flat type on a flat colour. Here the word is a place: stone letters as high as a building, real sun and shadow, and one small person walking under them. It is the fastest way to make a belief, a launch or a name feel important, and it needs no pictures from anybody. See `examples/permission/film.js`.

```js
const NO = monument('NO');
shot('no', beat(2, 4), q => NO({ light: 'red', eye: [0, .05, 2.5 - q * .22], aim: [0, .5, 0], near: 1.5, people: [[-.06 + q * .06, 1.3, q]] }))
```

A capital letter is 1 high and a person is .06. The word stands along x with its middle on 0 and looks towards +z, so the camera is on the +z side.

## First, find what the word does

A word that only stands there is a poster. Look at the letters until the word can act out the sentence. `PERMISSION` has `MISSION` in it, so three letters fall and the film turns round. Ways in:

- **A word inside the word.** Take the letters away with `letters`.
- **The same word again and again.** `rows: 40` is every time they heard it. Use the same shot later with the opposite word, and the second one answers the first.
- **It comes out of the ground**, letter by letter: something that did not exist a second ago.
- **It is cut in half.** `cut: [slide, .5, .2]` for prices, waiting, middlemen.
- **It is too large to read** from where they stand. Then the camera goes up, and it can be read.

Let the building finish a sentence that small type begins: "Stop asking for" above `PERMISSION`. Two lines of small type are enough for a whole film.

## The lights are the edit

A new light on a cut is a new picture, even with the same word. Put lights next to each other that fight: blue, then red, then white, then black, then pink. Never the same light twice in a row.

| light | feels like | the sun is |
|---|---|---|
| `noon` | clean, open, honest | in front |
| `gold` | late, warm, a journey | low, at the side |
| `pink` | loud, young, a poster | in front |
| `red` | a warning, or a beginning | huge, behind the word |
| `dawn` | hope, quiet | behind the word |
| `blue` | night, alone, waiting | a moon at the side |
| `white` | a studio, nothing to hide | everywhere |
| `black` | serious, cold | low, behind one side |

Your own: `{ ...SUNS.gold, stone: [.9, .2, .1] }`. For a hard dark shape against the sun, turn `stone` down to about `.12` and `haze` and `rays` to `.12`.

## Cameras that work

| shot | |
|---|---|
| Below it, from one end. The first letter towers and the rest run away | `eye: [-1.55, .05, 1.55], aim: [.1, .55, 0], near: 1.1` |
| Straight on, with the sun behind | `eye: [0, .05, 2.5], aim: [0, .5, 0], near: 1.5, light: 'red'` |
| Up and over the rows | `eye: [-1.9 + q * .5, .9 + q * .75, 2.6], aim: [.4, .2, -2.4], near: 1.45, rows: 40` |
| All of it, on any page, wide or tall | `eye: [0, .07, NO.far(1.5)], aim: [0, .6, 0], near: 1.5`. `far` works out how far back to stand. A push in ends there |

- **Two to seven letters.** From one end, a long word is a wall of edges. Show ten letters straight on, with `far`. On a phone page keep to five.
- **Keep somebody in every shot**, small, on their own piece of ground, with a little light round them. Put them in front of a gap and not in front of dark stone.
- **The camera is at the height of a knee**, and moves a tenth of its distance each second.
- **When something falls, hold the camera still.** Move after it has landed.

```js
// They rise                                                        // Three of them fall, one after the other, with the dust they make
letters: i => ({ up: -1.12 * (1 - spring(q + .08 - i * .05, 0, { damp: 24 })) })
letters: i => { const p = clamp((q - i * .3) / .62); return i > 2 ? {} : { lean: -78 * p ** 2.4, up: -.95 * clamp((q - i * .3 - .34) / .75) ** 1.6 }; }
dust: [-1.9, .1, clamp((q - .42) * 5) * clamp(1.6 - q * .5), 1 + q * .5]
```

## How it sounds

Stone, and air around it. `['knock', 0, { of: 'stone', size: 1, pitch: .5, gain: 2.4 }]` when a word appears, `['fall', t, { size: 1 }]` when one comes down, `steps` when it is quiet. Take the music away before the largest thing happens. `tune: { air: false }` keeps cymbals and rising hiss out of it.

It is the slowest picture in this engine, about half a second for each frame on a laptop. Look at it with `sheet`, `strip` and `frame`, and render when it is right.
