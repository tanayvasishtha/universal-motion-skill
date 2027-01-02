# One cloud that becomes everything

`swarm.js` draws solid things out of a hundred thousand points of light. Between two things the points fly, so nothing is ever cut away: the heart **is** the bee. `examples/second` is a whole film in it.

Use it when the idea is about connection, scale, change, or many small things that make one. Do not use it because it looks expensive. If the film would say the same with plain cuts, this is only decoration.

## 1. What makes it strong

- **One sentence holds all the things together.** "Everything that happens between two beats of a heart." Five beautiful objects without that sentence are a screensaver.
- **Every thing is known by its outline.** The edge is brighter than the surface, so a bee, a boat and a hand work, and a box or a cloud on its own does not. Ask: would a child name it from its shadow?
- **Few things, held long.** About four seconds each: one to fly, two and a half to look and read, half a second with no words before the next flight.
- **Each one has its own colour,** and the next one is different. Red, gold, blue, green, red again.
- **They are alive.** A thing that only turns is a model. The heart wrings itself, the wings blur, the sea moves, the Earth rushes past the stars.
- **The words are plain, white and never made of points.** They stand on one side and the thing on the other.

## 2. Build a thing

```js
const HEART = { parts: [muscle, aorta, ...veins], move: 'p *= 1. - v.x * .06; c.a += v.x * .3;' };
const WORLD = swarm([[0, HEART, { see: { turn: q => q * 7, x: 1230 } }], [4.5, BEE, { fly: 1.2 }]], { many: 130000, v: q => [beatOf(q), 0, 0, 0] });
const left = (text, y, size, from, out) => q => say.rise(text, { x: 150 + wide(text, size) / 2, y, size, from, out })(q);   // wide() measures words, and y is the line they stand on
shot('the heart', 75, q => WORLD(NOW) + left('Your heart', 520, 92, .2, 2)(q));
```

A thing is a list of solids, `[model.ball(90), model.block(200, 80, 60)]`, or `{ parts: [...], move }` when it is alive. `model.*`, `swarm.melt` and `swarm.vine` give one solid. `swarm.field`, `swarm.words` and `swarm.copy` give a list, so spread them: `[hull, mast, ...SEA]`.

**How large, and where.** Build around 0, 0. `see.x` and `see.y` are where that middle lands on the page, 1920 by 1080 when it is wide. A thing about 700 across at `k: 1` fills a wide page well. Three small boats in a row are 900 across and 200 high: come closer with `k`, or put them at different depths, because a flat row looks like a diagram.

| for | use |
|---|---|
| anything that grew: a body, a fruit, a hand, a cloud | `swarm.melt([[[x, y, z], [rx, ry, rz], [tilt, turn, roll]], ...], { soft })`, eggs melted into one skin. `[[from], [to], thick, thick at the end]` is an arm |
| veins, branches, legs, cables, lightning | `swarm.vine(swarm.curve(points), thick, end)`. `skin.cling(points)` lays the points on a melted skin first |
| anything that was made: a wheel, a bottle, a house, a logo | `model.turned`, `model.block`, `model.tube`, `model.cut(svgPath, deep)` |
| a sea, a floor, a field, rain, a planet with a map | `swarm.field((u, v, r) => [x, y, z, nx, ny, nz], { area })` |
| a number | `swarm.words('44')` |
| the same again, smaller | `swarm.copy(parts, .44, [x, y, z])` |

Begin with the two or three largest lumps and look at one frame. Then the parts that stick out, then the small bright lines people know it by. The lines do most of the work: a heart without its vessels is a potato.

`move` is GLSL. It may change `p`, `n` and `c` (`c.a` is how much it glows), and it knows `t`, the seconds, `part`, the number of the solid, and `v`, four numbers of yours. Something faster than the eye, such as a wing, is not animated: give every point its own moment with `hash1(float(gl_VertexID))`, and the blur is there.

## 3. Light it

- `glow: .1` to `.3` for a thing that gives light, 2 to 4 for lightning. Much more, and it burns out to white.
- `dense` is for thin parts. If a line is dotted, give it `dense: 3`. A sea or a floor takes few points by itself, and `dense: 1` gives it as many as everything else.
- Pale and grey things look dim beside red, gold and blue. Give white ones `glow: .3`.
- `clear: true` for glass, wings and light: you see what is behind.
- Small copies burn out sooner, because the same points share less room.
- The ground is nearly black and never flat: leave `high` and `low` as they are, or tint them with the colour of the scene.

## 4. Time it

The flight starts on a beat and the thing is whole on a beat. Fly for 1.1 to 1.3 seconds. `lag` sends one side off before the other, so the eye has a direction to follow, and `wander` is how far they stray: 260 is a flock, 600 is an explosion, 0 only moves the camera.

Use `WORLD(NOW)` in every shot and let the shots carry the words and the sound. It builds its points once for each browser, which takes some seconds before the first frame. `many: 60000` is enough while you try things.

Sound: the flight is soft, and the thing arrives with one note. Find a number in the picture that is also a pitch. A bee beats its wings 230 times a second, so `root: 230` puts the whole film in its key.
