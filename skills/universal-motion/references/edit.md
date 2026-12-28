# The cinematic edit

Real clips, or scenes painted in code, crushed into very few colours and cut on the beat. See `examples/moth/film.js`, one circle through every cut, and `examples/storm/film.js`, a small story. Neither uses footage.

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
| 14 to 16 | Quiet. Almost nothing on screen, and `music: 0` |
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

**Start from `sight`**, in `engine/sights.js`: `eye sunset moon eclipse ripple clouds sea lighthouse lens`, and in colour, for `glsl()`: `star planet space`. They take times and strengths, so `sight.sea(1.1, 0, '.12 * sin(t)')` is a rough sea from a rolling deck. Give each a camera move with `zoom` or `shift`, and put your own silhouette in front with `drawn(..., { under: sight.sea() })`. Do not use two of them the same way.

Keep `zoom` at 1 or more: below 1 the picture runs out and its edges are mirrored. `lighthouse` is for wide and square pages. On a tall or portrait page the tower stands off the right edge, so use the sea, the lamp or the moon there.

**Tell a small story.** Somebody wants something, it looks lost, then it turns. A boat, the dark, a lamp. Mood without a story is a screensaver.

Then paint what only this film needs. `painted` is for light, water, sky, skin and anything with texture. `fbm(p)` and `noise(p)` are ready inside. `drawn` for silhouettes: draw half of a creature as one path and mirror it. Look at the real thing first. Moths have feathered antennae and long tails, and that is what turns a blob into a moth.

## Sound

## A brand film from real clips

The quiet kind, where a company says what it believes over footage of the world. It works for a launch too, with clips of real people doing the thing the product helps with.

1. **Write one sentence, or a few short questions,** that people would agree with before they know who is asking.
2. **One word for each clip.** The sentence is spread over the film, small and white, always in the same place, so the eye stays still while the world changes behind it. Give the word that matters a clip of its own and four times the size.
3. **Pick clips that argue with their word.** "Incurable" over somebody laughing says more than a hospital bed.
4. **Match the shapes.** Put the round thing in every clip in the middle at the same size with `zoom` and `shift`: an eye, a fruit cut in half, a coin, the Earth. Then ten clips from ten places feel like one.
5. **Give them one skin.** The same `grain`, and the same look, or none on all of them.
6. **Hold one shot far too long** near the end, almost silent. Then the name, small.

```js
clips: { laugh: { file: 'laugh.mp4', from: 3, time: 1 } }
shot('incurable?', 24, q => footage('laugh', { look: 'none', grain: .3, zoom: 1.4, shift: [.1, 0] })(q) + word(W / 2, 560, 64, 'incurable?', '#fff'))
```

**Only clips they made, bought or may use.** Ask where each one is from. Somebody else's launch film, a film scene or a clip saved from a social site is not theirs to cut, and changing the colours does not make it so. Their own old launch video is the best place to start: ask for the original file, take the five strongest seconds, and build round them. If there is no footage, use painted scenes and say the same sentence.

**End where you began.** If the last picture is the first one, the film plays in a circle and people watch it twice before they notice. Open through a shape, such as an eye or an eclipse, and close back into it. `check` says when a film loops. For a seamless one, make everything that sways fit the length exactly, as `examples/goodnight` does.

**One colour is enough.** Black and a single strong red hold ten wild shots together better than ten good colours do.

**Print it.** `{ print: 'dither', ramp: ['#0b0a12', '#5a1712', '#ff5b1f', '#ffb3dc', '#ffffff'] }` turns a painted sea or sunset into the brand's own five colours in small squares, and `print: 'dots'` into a newspaper. One look for the whole film, or one shot that stands out. Keep `size` at 10 or more, or video sites turn it to mush.

**Engrave it.** `painted(scene, { look: 'none', print: 'lines', ramp: [ink, ink, ink, paper, paper] })` draws the scene like a banknote: lines that swell in the dark and bend round every hill. Paint in two or three flat, bright colours, and give each form a light side and a dark side, because the lines are the shading. Keep `size` at 12 or more, or a phone turns the lines into shimmer, and keep words on a solid strip, never straight on the lines. See `examples/upnight/film.js`.

**Give every cut its own sound**, not the same whoosh. A thorn, a door and an eye do not sound alike.

If they have a song, run `MOTION beats` and cut to it. Without one, use `drive` for tension or `cinema` for a story, put a new `chord` on the best cuts, and let people hear what they see: `sea`, `rain`, `thunder`, `wind`. See `references/sound.md`.
