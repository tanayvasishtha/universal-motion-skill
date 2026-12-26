---
name: universal-motion
description: Makes motion graphics videos from code, footage and screenshots. Five styles - a cinematic edit (real clips or painted scenes in ink black and white or heat colours, with echo trails, matched shapes and cuts on the beat), a product film (moving type, a 3D camera over real screenshots, buttons that grow into windows, rolling numbers), moving words (every word acts out what it says), a data story (one question and true numbers, drawn as the thing itself), and a still-mark film (the logo never moves while the world cuts around it, and the ending says why). Use when someone wants a launch video, teaser, brand film, hype edit, logo video, animated chart or feature clip, wants to cut their own footage to music in a strong style, or shares a motion clip and wants something like it. Any size - wide, tall, portrait or square. Needs only Node 22, Google Chrome and ffmpeg. Not for talking-head edits, captions or long explainers.
---

# Universal Motion

`MOTION` below means `node <this skill's folder>/engine/motion.mjs`. A film is one file, `film.js`: a list of shots. A shot is a name, a length in thirtieths of a second, and a function of `q`, the seconds into it, that returns SVG.

## 1. Pick the style

| they have, or want | style | read |
|---|---|---|
| video clips, a song, a mood, "make it hit" | cinematic edit | `references/edit.md` |
| an app or site, a new feature, a number | product film | `references/product.md` |
| a quote, a slogan, a list, a lyric they wrote | moving words | `references/words.md` |
| figures, a report, a fact worth sharing | data story | `references/data.md` |
| a logo or mascot, and a promise that never changes | still mark | `references/story.md` |

Choose for them and say which in one line. Styles mix: a product film can open on two inked shots.

**Write one sentence before you draw: what should the viewer feel or know at the end?** Every shot moves towards it or goes. Look at their site or repo first. Use only true claims and numbers they can prove. Never invent users, reviews or results, and never put sample numbers on screen without saying so.

If they share somebody else's film, take the idea of why it works and not its shots.

Then **open the example film for that style** in `examples/` and read it before you write yours. It shows how much goes into one shot. Take the craft and leave the scenes.

## 2. Make it

```
MOTION new my-film edit     copies a starter into my-film/, in the folder you are in. Or: product, words, data, still
MOTION beats song.mp3       speed and first beat of a song they have the right to use
```

```js
size('tall');                          // wide (default), tall, portrait, square. First line of film.js
tempo(120);                            // then beat(2, 3) is the length from beat 2 to beat 3

film({
  font: 'Brand, sans-serif', fonts: [['Brand', 'brand-bold.woff2', '700']],
  pictures: ['app.png'], clips: { dive: { file: 'dive.mp4', from: 2, time: 3 } },
  music: { file: 'song.mp3', from: .62 },   // or leave it out and a tune is made in code
  shots: [
    shot('dive', beat(0, 2), footage('dive', { look: 'ink', echo: 5 })),
    shot('title', beat(2, 5), q => bg(INK) + say.rise('Made to move.', { c: '#fff' })(q), { enter: 'slab', thump: true }),
  ],
});
```

The style's starter already has a size, so change it if they asked for another. Places in the kit follow `W` and `H`.

**Everything is worked out from `q`.** No timers, no `Math.random()`: use `rnd(n)`. Then any frame can be drawn alone and always looks the same.

What is in the kit:

- **Looks**, `look.js`: `footage(clip, o)` for real video, `painted(glsl, o)` for scenes in GLSL, `drawn((c, q) => {}, o)` for canvas drawing. Options: `look` ('ink' 'heat' 'night' 'none'), `echo` (0 to 6), `gap`, `zoom`, `turn`, `shift`, `smear`, `flip` (negative), `cut` (where black becomes white), `hard`, `grain`, `keep` (strong colours stay), `fade`, `ramp` (your own five colours), `trail`. Clips also take `from`, `speed`, `back`. Any of them except `keep`, `ramp` and `trail` can be a function of `q`.
- **Sights**, `sights.js`: ready painted scenes for those looks, from a stormy sea to a planet. `references/edit.md` lists them.
- **Type**, `moves.js`: `say.rise`, `say.drop`, `say.swap`, `say.marker`, `say.strike`. Lines shrink to fit the page.
- **Numbers**: `show.count`, `show.chart` (bars that become a line).
- **Product**: `ui.screen` (3D camera over a screenshot), `ui.phone` (a phone to draw on when there is none), `ui.grow`, `ui.type`, `ui.click`.
- **Timing**: `go`, `spring`, `track`, `ease`. Arrive with `ease.out`, leave with `ease.in` and faster, travel with `ease.both`.
- **Between shots**: `{ enter: 'push' | 'lift' | 'iris' | 'zoom' | 'slab' }`. Most cuts should be plain cuts.
- **Shapes and stock scenes**, `kit.js`: `bg box dot path word image cursor`, `glsl()` for lit 3D, and `scene.*`.

Read the short comment above a helper before you use it. If the kit has nothing for a shot, draw it: the best shot in a film is usually one nobody else could have.

## 3. Look hard

```
MOTION sheet my-film        every shot in one picture
MOTION strip my-film 3 4    six moments of each shot in a row, here only shots 3 and 4
MOTION frame my-film 210    one frame at full size
```

The sheet shows each shot at 80% of its length. The strip shows how it moves, so look at both. Then ask of each shot:

1. Can I name it in half a second? One idea, one move.
2. Does something happen in the first five frames? An empty start is dead time, so give type a head start with `from: -.1`. Does it empty out before the end?
3. Does it differ from its neighbours in colour, size and how full it is?
4. Does the eye have somewhere to land after the cut? Match a shape, a place or a direction.
5. Would it still work with a rival's name on it? Then it is not theirs yet.
6. Is it a real drawing, or a blob? Redraw it before you move on.

Fix one shot at a time and look again. Do at least two rounds.

## 4. Render and check

```
MOTION render my-film       out/film.mp4 with sound
MOTION check my-film        flashing, words cut off or too small, length, ending, and whether a still mark moved
```

Every `FIX` has to go, or be explained. The last shot has to hold for 1.5 seconds. If words break up or leave the page on purpose, mark that shot `{ loose: true }`. A render takes one to four minutes, so run it in the background. For flashing, look at the shots around the time it names. Usually short bright and dark shots take turns there. Join two of them, make them longer, put two dark ones side by side, or dim the bright one with `fade`. It is a rough guide and not a medical test, so say so if they ask.

You cannot hear the sound. Tell them that, and ask them to play it once.

Hand over the video, the one sentence, and anything on screen that was sample data.
