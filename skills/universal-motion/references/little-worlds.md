# Little worlds, a pair of eyes, and things made of letters

Three tools for pictures that look modelled and lit, with nothing downloaded. `examples/twolines` uses all three.

## A small 3D world: `toy()`

You say what stands where, in simple shapes. It adds the sun, soft shadows, shine, sky, air and a camera.

```js
const DUCK = toy({
  coats: [['#3fa7e0', .7], ['#ffcf2e', .5], ['#ff7a2c', .4], ['#1a1420', .9]],   // [colour, shine 0 to 1, glow 0 to 1]
  things: `
    put(p.y + .03 * sin(p.x * 3. + t * 2.), 0.);                                // the ground is a thing too: here it is water
    vec3 d = p - vec3(0., .06 * sin(t * 3.), 0.);                                // everything after this bobs together
    put(join(egg(d - vec3(0., .4, 0.), vec3(.8, .45, .55)), length(d - vec3(.45, 1.05, 0.)) - .36, .15), 1.);
    put(egg(d - vec3(.88, 1., 0.), vec3(.2, .07, .16)), 2.);
    vec3 e = d; e.z = abs(e.z); put(length(e - vec3(.68, 1.15, .22)) - .055, 3.);  // abs() makes two of a thing`,
  eye: q => [-1 + q, 1.4, 5.5], aim: [0, .7, 0], near: 2.6,
});
film({ shots: [shot('duck', 60, q => DUCK(q))] });
```

- `put(distance, number)` places a thing in the coat with that number. Numbers in GLSL need a dot: `1.`, not `1`.
- Shapes: `slab(p, half sizes, round)` `egg(p, radii)` `drum(p, radius, half height)` `bar(p, from, to, radius)` `hoop(p, radius, thick)`, and `length(p - at) - r` for a ball. `join(a, b, .1)` melts two into one. `max(a, -b)` cuts b out of a.
- `skin` paints patterns: bricks, stripes, sprinkles. It knows `p`, `n` (the number of the coat) and `N`, and changes `k`: `if (n == 1.) k = fract(p.x * 5.) < .5 ? k : vec3(1.);`
- `sky` changes `k` behind everything: a moon, clouds, soft lights. `lamps: [[x, y, z, strength]]` are lights in the world.
- `also: { lid: q => ... }` gives your GLSL a number that moves. Coats, lamps, sun, `eye` and `aim` can be functions of `q` as well.
- `DUCK.spot([x, y, z], q)` says where a point of the world is on the page, for a glow or a word that belongs to it.

**What makes it look expensive.** Round every edge a little. Give one thing high shine and most things little. Put something small and real on it: a doorknob, raindrops, a stripe, a cherry. Fill the background with something out of focus. Move the camera slowly. Let one thing in each world act.

**If it looks wrong:** a thing that is cut off or has holes is stretched too far, so multiply its distance by `.7`. Thin things that vanish need `steps: 130`. If it is slow, use fewer things, because each one is worked out for every pixel. Draw one `frame` before you draw a `sheet`.

## Two lines that act: `eyes()`

`eyes([[0, 'pause'], [.6, 'open'], [1.4, 'blink'], [2, 'glad']], { x, y, size, c })(q)`

A pair of eyes can carry a whole film without a mouth or a body: a voice assistant that listens, a loader that thinks, a button that wakes up. Poses: `open` `wide` `small` `shut` `sleepy` `glad` `wink` `stern` `cross` `listen` `think` `work` `done` `pause` `play` `equals` `code` `round` `one`. Any pose turns into any other. `look: [-1, 0]` looks left, and `apart` moves them to fit something else, such as two lamps or the two l's in Hello.

Let them **look at the thing that matters** just before it happens. Blink on a change of thought. One pose for each idea.

## Things made of letters: `sculpt()`

`sculpt([model.block(400, 230, 170, { c: '#fff' }), model.ball(60, { at: [0, -180, 0] })], { text: code, size: 10, turn: q => q * 60, loose: q => 1 - go(q, 0, 1) })(q)`

Solids whose surface is real, readable text, or `dots`, or `dust`. `loose` lets the letters rain in and find their place. Use text that means something: the code of the product, the names of the people, the page of the book. Parts: `block` `ball` `turned` `tube` `pipe` `body` `cut` `picture`.
