# One small world

The surest way to a good film, for a product, an app, a place or a feeling. You draw one place once, with care, and then you only move the camera and let things happen. Copy `starter-scene.js` with `MOTION new my-film scene` and read it: about forty lines.

## 1. The place and the hero

Write one line each:

- **The hero.** The thing they sell, or what stands for it. It has to show what it *does*. An app that rings when the tea is ready is not a phone, it is a cup with a small bell of light over it.
- **The place** where somebody needs it, with three or four things in it that this person named or would own.
- **The change.** What is different after it works: dark to light, noisy to still, one to many. This is the big moment.

## 2. Draw it once

```js
const hero = b => form.glow(0, 0, 500, AMBER, b) + form.ball(0, 0, 90, '#584a6e');       // round 0,0 and about 300 high
const room = t => bg(NIGHT) + ... + form.shadow(HERO_X, FLOOR, 300) + at(HERO_X, FLOOR - 150, hero(bright(t)));
```

- `t` is the second of the **whole film**. What grew in shot one is still grown in shot four. With `q` it would grow again after every cut, which is the most common mistake there is.
- Every solid thing is a `form`, so all of them are lit from one side. Give the ground `form.block` too, and every thing on it a `form.shadow`.
- People, pets, a tree, a house, a table, a cup, a plant and a cake are ready: `actor.person({ how: 'lit' })`, in `engine/actors.js`. Draw what they do not have.
- As a black shape, would you still know what it is? If not, no light will save it. Build a thing from five to ten parts, not two. A cup has a rim, a handle, tea in it, a line of light on its side and steam. A leaf has a stem and a fold.
- Fill the page. In the wide shot the hero is a third to a half of the height. If a third of the page is empty floor, move the camera or raise the floor.
- Three colours and their darker sisters. The light has the warmest one.

## 3. Move the camera

| shot | camera | for |
|---|---|---|
| first | `'close'`, the hero half out of the page | what is that? |
| the change | `[[0, 'close'], [.1, 'wide']]` | oh. And all this is there too |
| the point | `'right'`, so the hero stands on that half | leaves the left free for words |
| another corner | `{ x, y, k: 2.5 }` on something else in the place | somebody lives here |
| the end | `say.end` with the hero as its `thing` | it stays |

The camera has to know the hero: `camera(room, moves, { hero: [x, y, width, height] })`, its middle and its size in the world. Then a framing is one word and you never work out a number.

Never the same framing twice in a row. A word never lies on the hero: the camera puts it on one half, and `say.beside(['Yawn,', 'it dims.'], { side: 'left' })` puts the words on the other one, as large as fits. In a tall film the hero goes to the `'bottom'` and the words to the `top`.

## 4. Before you render

Look at `strip`. Does anything grow, open or light up a second time? Are two rows the same picture? Could you say what the product does from the pictures alone? Then render.
