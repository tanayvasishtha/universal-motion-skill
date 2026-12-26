# Making it better

New styles, sights, sounds and fixes are welcome.

**A new style** needs four things, and all four have to be good:

1. `skills/<style-name>/SKILL.md`: when to use it, and the one question it starts with. Copy the shape of the others.
2. `skills/universal-motion/references/<style>.md`: how to make it well. Say why things work.
3. `skills/universal-motion/engine/starter-<style>.js`: three or four shots that already look good.
4. `skills/universal-motion/examples/<name>/film.js`: a finished film that somebody would send to a friend, with its video in `videos/`.

**A new sight, look or sound** goes in `sights.js`, `look.js`, `handmade.js`, `instruments.mjs` or `sound.mjs`, with a short comment above it that says how to use it.

## House rules

- No packages. Node, Chrome and ffmpeg are enough.
- Everything on screen is worked out from `q`, the seconds into the shot. No timers and no `Math.random()`.
- Only your own drawings, code, words and sounds, or ones whose licence allows it. Say where they came from.
- No real people, brands or invented claims in the examples. An imaginary product says so on screen.
- The sound follows the story. Put the `listen` picture in the pull request too.
- `motion.mjs check` has to pass. Put a `sheet` picture in the pull request, so people can see it at once.
- Plain words in the guides.
