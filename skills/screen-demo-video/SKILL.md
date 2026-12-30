---
name: screen-demo-video
description: "Makes a polished product demo from real screenshots: a pointer that moves like a person's, a camera that glides after it and goes close for each press, the result kept sharp while the rest goes soft, on a lit background with a click on every press. Use when someone wants to show how their app, site or feature works, asks for a demo, walkthrough, feature clip or screen recording look, or has screenshots of a product. Any size, with sound made in code. Needs Node 22, Google Chrome and ffmpeg."
---

# Screen demo

One style of Universal Motion: one job, done once, by a hand, in the real product. The engine, guides and example films are in the folder beside this one, `../universal-motion`. If it is not there, run `npx skills add tanayvasishtha/universal-motion-skill --skill universal-motion` first.

**Start with this question:** At which press would somebody say "oh, nice"?

1. Read `../universal-motion/SKILL.md`. The style is chosen, so leave out the table in its step 1. **Do the thinking in that step all the same:** `node ../universal-motion/engine/motion.mjs think my-film "what it is about"`, and `../universal-motion/references/think.md`. A style says how a film is made and never what happens in it.
2. Read `../universal-motion/references/demo.md`, the full guide to this style, and `../universal-motion/references/sound.md`.
3. Read `../universal-motion/examples/captions/film.js`. Your film should be as rich as that one and look nothing like it.
4. `node ../universal-motion/engine/motion.mjs new my-film demo`, in the folder where the film should live, then follow steps 2 to 5 of the main guide: make it, score it, look hard, render, listen and check.

Paths are from this skill's own folder.
