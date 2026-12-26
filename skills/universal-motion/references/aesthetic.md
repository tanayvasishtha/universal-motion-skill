# The aesthetic film

Warm light, slow pictures, a few quiet words. For cafes, skincare, homeware, travel, books, music, a mood. See `examples/morning/film.js`.

## What makes it feel real

- **Light is the subject.** Sun through a window, a shadow of leaves, a thin curtain. Show what the light does before you show a thing.
- **Everything has a surface.** Plaster is uneven, linen has a weave, a glaze has a soft shine. Two sizes of `fbm` are usually enough.
- **Shadows are coloured.** In warm sun they lean blue or violet, never grey. This one change turns a drawing into a photograph.
- **Finish like film.** Roll off the bright parts so they never clip, darken the corners a little, add fine grain that changes twelve times a second. `film_` in the example does all of it.
- **Something is always barely moving.** Leaves sway, cream turns in the cup, the sun creeps. If you notice the movement, halve it.

## Words

- A thin serif in italics, small, low on the page, always in the same place. Five words at most.
- One pattern that turns at the end: *Let the light in. Let it go cold. Let the phone ring. Take your time.*
- Letters come into focus over more than a second. Nothing bounces, drops or slides.

## Pace

Three to four seconds a picture. Pictures melt into each other over nearly a second, since a hard cut is too loud here. Four or five pictures make a film, and they share one palette: pick three colours from the first and stay there.

Sound: `tune: { style: 'calm', bpm: 76 }`, with `wind`, `rain` or `fire` very low. Leave out thumps.

With their own clips or photos, use `footage(name, { look: 'none', grain: .12 })` and keep the same type, pace and melting.

**Sound:** `calm`, and the room itself: a spoon, birds outside, wind in a curtain. Quieter than you think, and never more than one at a time.
