---
name: data-story-video
description: "Makes a short film from numbers: one question, one surprise, and the data drawn as the thing it measures. Use when someone has a table, report, survey, results, year in review or a fact worth sharing, or asks for an animated chart, infographic video or data visualisation film. Any size, with music and sound made in code. Needs Node 22, Google Chrome and ffmpeg."
---

# Data story

One style of Universal Motion: true numbers, drawn as the thing itself. The engine, guides and example films are in the folder beside this one, `../universal-motion`. If it is not there, run `npx skills add tanayvasishtha/universal-motion-skill --skill universal-motion` first.

**Start with this question:** Finish the sentence: I thought ___, but really ___.

1. Read `../universal-motion/SKILL.md`. The style is chosen, so leave out the table in its step 1. **Do the thinking in that step all the same:** `node ../universal-motion/engine/motion.mjs think my-film "what it is about"`, and `../universal-motion/references/think.md`. A style says how a film is made and never what happens in it.
2. Read `../universal-motion/references/data.md`, the full guide to this style, and `../universal-motion/references/sound.md`.
3. Read `../universal-motion/examples/sunlight/film.js`. Your film should be as rich as that one and look nothing like it.
4. `node ../universal-motion/engine/motion.mjs new my-film data`, in the folder where the film should live, then follow steps 2 to 5 of the main guide: make it, score it, look hard, render, listen and check.

Paths are from this skill's own folder.
