# The launch reveal

A keynote opening: one object, one light, a dark room. For hardware, apps that want to feel like hardware, and any product with a shape. See `examples/dusk/film.js`.

## Order

| beats | job |
|---|---|
| 0 to 4 | **An edge.** Black, then one light slides along a curve. Nobody knows what it is yet |
| 4 to 7 | **A detail, very close.** The part people will touch. It moves: a dial turns, a lid lifts |
| 7 to 10 | **All of it**, small in the dark, with four words or fewer |
| 10 to 15 | **Dark for one beat, then it does the thing it was made for.** Silence, a switch, a hit, and the camera falls back |
| 15 to 23 | **What it does for you**, shown and not listed. Same camera, the world changes around it, three short lines |
| last 3.5 s | Name, one sentence, and an address |

For 12 to 15 seconds keep the order and drop the detail or join it to the edge: 0 to 4, 4 to 8, 8 to 13, 13 to 19, then 3 seconds of name.

## What everybody else does

In a study of 3,080 launch films, the first word on screen is most often "Introducing", the words sit in the dead centre, the music is at 120 beats a minute, a shot lasts 4.2 seconds, the film lasts 50 seconds, and more than half end on the name. (Refs, "The average launch video", December 2026, refs.video/average-launch-video, CC BY 4.0.)

Keep the ending on the name, because people need it. Break at least two of the others on purpose. Never open with "Introducing": open with the light.

## Making the object

Build it in GLSL as a real solid, so light and reflections are worked out and not painted. `studio({ ... })` does the room, the light and the table for you, and the starter uses it. `glow` is how much light comes out of the object at the point `p`, and `spill` is the light it throws on the table. Both are GLSL colours made from `p`, `t` and your four colours `a` `b` `c` `d`, such as `b * exp(-9. * dot(p, p))`. For glass, or an object that glows, copy `lamp` from the example:

- **`map(p)`** is how far a point is from the object. Combine balls, boxes (`slab`) and rings with `min`. Two or three simple shapes with one fine detail look expensive. Ten shapes look like a toy.
- **`strip`** is a long studio light. You never see it, only what it does to the surface. Moving it is the shot.
- **`skin`** gives each part its material. Black glass: almost no colour, a sharp shine and a bright rim. Metal: the shine takes the colour of the metal.
- **The table reflects.** A faint mirror under the object is half of the effect.
- A flat product, such as an app, is a `slab` with rounded corners, or use `ui.screen` on a black page with the same slow camera.

## Rules

- **One light at first.** If you can see the whole object in the first two seconds, it is too bright.
- **One big camera move.** When it comes alive, fall back from very close to see all of it, with `{ blur: 1.5 }`. The rest of the film drifts.
- **Put it in a place.** For the shot about what it does, give it a window, a wall or a desk, out of focus (`back`), and let that light show in its surface. An object alone on black for a whole film looks unfinished.
- **The camera never stops and never hurries.** Move it a tenth of its distance each second.
- White type, few words, never on top of the object. Each line leaves before the next arrives.
- Every claim is one they can prove. Mark an invented product as imaginary, small, on the last shot.
- **Sound arrives with the light.** Start with held notes behind a door (`muffle: [260, 900]`), let `volume` fall to almost nothing, then `switch` and `hit`, and open `muffle` to 20000 as the camera falls back. Light itself can sound: `glow` plays the chord. Give each thing it does its own chord.
