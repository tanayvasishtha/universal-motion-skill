# The cinematic edit

Real clips, or scenes painted in code, crushed into very few colours and cut on the beat. See `examples/moth/film.js`: 13 seconds, no footage, every picture painted.

## Why it works

- **Few colours.** Ink for most shots, heat for the peaks. Ordinary clips from different cameras now look like one film.
- **One shape runs through it.** Iris, sun, moon, wing spot, eclipse: the same circle, in the same place, on both sides of a cut. The viewer feels a link before they think about it. Find your shape first, then look for shots that hold it.
- **It moves the same way.** If something leaves on the right, the next shot carries on to the right.
- **Contrast.** Close then far. Full then empty. Loud then one quiet shot before the biggest one.

## Order

| beats | job |
|---|---|
| 0 to 3 | An image that stares back. An eye, a face, a hand. Move closer on beat 2 |
| 3 to 9 | The world, one idea per shot, two beats each. Bring in the thing that moves |
| 9 to 11 | Two one-beat shots that rhyme |
| 11 to 14 | The peak, with the most movement and the longest echo |
| 14 to 16 | Quiet. Almost nothing on screen, `{ quiet: true }` |
| 16 to 19 | The biggest picture, `{ thump: true }` |
| 19 on | Up to four words, then the name |

## With real footage

- Use clips they shot or have a licence for. Ask where a clip came from if you cannot tell. Pull stills first and look at them, then pick the second that matters: `ffmpeg -i dive.mp4 -vf fps=2,scale=320:-1,tile=8x5 -frames:v 1 look.png`.
- **Ink wants a clear outline.** A dark figure on a bright sky is perfect. If it turns to mud, move `cut`: lower for dark clips, about .35, higher for bright ones, about .6. Raise `hard` to bring greys back.
- **Echo wants a dark thing on a plain light ground**, moving across the picture. For a bright thing on dark, use `flip: true`. On a busy background use none.
- `speed: .5` with `echo: 5` for the leap. `back: true` for water that pulls itself together.
- `smear: q => [.15 * Math.exp(-q * 5), 0]` starts a shot in the middle of a whip pan. Give the shot before it the same direction.
- `keep: true` lets one strong colour through the ink, like a red eye or a red coat. Once per film.

## Without footage

`painted` for light, water, sky, skin and anything with texture. `drawn` for silhouettes: draw half of a creature as one path and mirror it. Look at the real thing first. Moths have feathered antennae and long tails, and that is what turns a blob into a moth.

## Sound

If they have a song, run `MOTION beats` and cut to it. Without one, `tune: { style: 'drive', bpm: 120, notes: [...] }` makes a heartbeat, a low string that changes with each cut, and air that gathers before every `thump`.
